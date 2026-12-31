import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { SEED, SEED_SETTINGS } from "@/content/seed";
import { latin } from "./phone";
import { ACTIVE_STATUS, OPEN_STATUS, type Client, type CollectionName, type EntryOf, type Message, type Payment, type PayNotice, type Project, type Renewal, type Settings } from "./schema";

export const DATA_DIR = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || "./data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

// Changes to the tables after the site was first put to use, oldest first. A database remembers
// how many it has had. Only ever add to the end; never edit one that has been released.
const MIGRATIONS = [
  `ALTER TABLE messages ADD COLUMN follow_up TEXT NOT NULL DEFAULT '';
   ALTER TABLE messages ADD COLUMN amount INTEGER NOT NULL DEFAULT 0;
   ALTER TABLE messages ADD COLUMN source TEXT NOT NULL DEFAULT 'site';`,
  `ALTER TABLE users ADD COLUMN name TEXT NOT NULL DEFAULT '';
   ALTER TABLE users ADD COLUMN photo TEXT NOT NULL DEFAULT '';`,
  `CREATE TABLE codes (
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, purpose TEXT NOT NULL,
     email TEXT NOT NULL, hash TEXT NOT NULL, expires INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0,
     PRIMARY KEY (user_id, purpose)
   );`,
  `CREATE TABLE smtp (
     id INTEGER PRIMARY KEY CHECK (id = 1), host TEXT NOT NULL, port INTEGER NOT NULL,
     user TEXT NOT NULL, password TEXT NOT NULL
   );`,
  `CREATE TABLE clients (
     id INTEGER PRIMARY KEY, name TEXT NOT NULL, organisation TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL,
     address TEXT NOT NULL, note TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
   );
   CREATE TABLE projects (
     id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
     message_id INTEGER UNIQUE REFERENCES messages(id) ON DELETE SET NULL,
     title TEXT NOT NULL, price INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'waiting',
     start_on TEXT NOT NULL DEFAULT '', due_on TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
   );
   CREATE INDEX projects_client ON projects (client_id);`,
  `CREATE TABLE payments (
     id INTEGER PRIMARY KEY, project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
     amount INTEGER NOT NULL CHECK (amount > 0), method TEXT NOT NULL, reference TEXT NOT NULL DEFAULT '',
     paid_on TEXT NOT NULL, note TEXT NOT NULL DEFAULT '',
     voided_at TEXT NOT NULL DEFAULT '', void_reason TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
   );
   CREATE INDEX payments_project ON payments (project_id);
   CREATE INDEX payments_day ON payments (paid_on);`,
  `CREATE TABLE renewals (
     id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
     kind TEXT NOT NULL, title TEXT NOT NULL, amount INTEGER NOT NULL DEFAULT 0, due_on TEXT NOT NULL,
     months INTEGER NOT NULL DEFAULT 12, active INTEGER NOT NULL DEFAULT 1, note TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
   );
   CREATE INDEX renewals_client ON renewals (client_id);
   ALTER TABLE projects ADD COLUMN renewal_id INTEGER REFERENCES renewals(id) ON DELETE SET NULL;
   ALTER TABLE projects ADD COLUMN renewal_due TEXT NOT NULL DEFAULT '';
   CREATE UNIQUE INDEX projects_renewal ON projects (renewal_id, renewal_due) WHERE renewal_id IS NOT NULL;`,
  `CREATE TABLE counts (
     day TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1,
     PRIMARY KEY (day, kind, name)
   ) WITHOUT ROWID;`,
  `ALTER TABLE projects ADD COLUMN pay_token TEXT NOT NULL DEFAULT '';
   CREATE UNIQUE INDEX projects_token ON projects (pay_token) WHERE pay_token <> '';
   CREATE TABLE pay_notices (
     id INTEGER PRIMARY KEY, project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
     amount INTEGER NOT NULL CHECK (amount > 0), method TEXT NOT NULL, reference TEXT NOT NULL, paid_on TEXT NOT NULL,
     status TEXT NOT NULL DEFAULT 'new', reason TEXT NOT NULL DEFAULT '',
     payment_id INTEGER REFERENCES payments(id) ON DELETE SET NULL,
     created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
   );
   CREATE INDEX pay_notices_project ON pay_notices (project_id);`,
];

function migrate(db: DatabaseSync) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const { user_version: done } = db.prepare("PRAGMA user_version").get() as { user_version: number };
    for (const sql of MIGRATIONS.slice(done)) db.exec(sql);
    if (done < MIGRATIONS.length) db.exec(`PRAGMA user_version = ${MIGRATIONS.length}`);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

// Kept across reloads while developing, and opened again when there are new migrations to run.
const globals = globalThis as unknown as { __db?: { db: DatabaseSync; version: number } };

function open() {
  mkdirSync(UPLOAD_DIR, { recursive: true });
  const db = new DatabaseSync(path.join(DATA_DIR, "site.db"));
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY, collection TEXT NOT NULL, slug TEXT NOT NULL, data TEXT NOT NULL,
      sort INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE (collection, slug)
    );
    CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL,
      topic TEXT NOT NULL, body TEXT NOT NULL, lang TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new',
      note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS hits (key TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS hits_key ON hits (key, at);
  `);
  migrate(db);
  // First start only: the settings row marks that the starting content has been put in, so
  // content the admin deletes later never comes back.
  if (!db.prepare("SELECT 1 FROM settings").get()) {
    db.exec("BEGIN IMMEDIATE");
    const add = db.prepare("INSERT OR IGNORE INTO entries (collection, slug, data, sort) VALUES (?, ?, ?, ?)");
    for (const [name, rows] of Object.entries(SEED)) {
      rows.forEach(({ slug, ...data }, i) => add.run(name, slug, JSON.stringify(data), i));
    }
    db.prepare("INSERT OR IGNORE INTO settings (id, data) VALUES (1, ?)").run(JSON.stringify(SEED_SETTINGS));
    db.exec("COMMIT");
  }
  return db;
}

export function db() {
  if (globals.__db?.version !== MIGRATIONS.length) globals.__db = { db: open(), version: MIGRATIONS.length };
  return globals.__db.db;
}

export const all = <T>(sql: string, ...args: SQLInputValue[]) => db().prepare(sql).all(...args) as T[];
export const get = <T>(sql: string, ...args: SQLInputValue[]) => db().prepare(sql).get(...args) as T | undefined;
export const run = (sql: string, ...args: SQLInputValue[]) => db().prepare(sql).run(...args);

type Row = { id: number; slug: string; data: string; published: number; updated_at: string };
const toEntry = <C extends CollectionName>(r: Row) =>
  ({ ...JSON.parse(r.data), id: r.id, slug: r.slug, published: !!r.published, updatedAt: r.updated_at }) as EntryOf[C];

export function list<C extends CollectionName>(name: C, opts: { drafts?: boolean } = {}): EntryOf[C][] {
  const order = name === "post" ? "json_extract(data, '$.date') DESC, id DESC" : "sort, id";
  return all<Row>(
    `SELECT * FROM entries WHERE collection = ? ${opts.drafts ? "" : "AND published = 1"} ORDER BY ${order}`, name,
  ).map(toEntry<C>);
}

export function bySlug<C extends CollectionName>(name: C, slug: string) {
  const r = get<Row>("SELECT * FROM entries WHERE collection = ? AND slug = ? AND published = 1", name, slug);
  return r && toEntry<C>(r);
}

export function byId<C extends CollectionName>(name: C, id: number) {
  const r = get<Row>("SELECT * FROM entries WHERE collection = ? AND id = ?", name, id);
  return r && toEntry<C>(r);
}

export const settings = (): Settings => ({
  ...SEED_SETTINGS, ...JSON.parse(get<{ data: string }>("SELECT data FROM settings WHERE id = 1")!.data),
});

/** A search box's text as words, and as the start or middle of a phone number when it looks like one. */
function search(q: string) {
  const word = q.trim().toLowerCase();
  // Numbers are kept as 01…, however they are typed.
  const digits = latin(word).replace(/[\s+()-]/g, "").replace(/^88(?=01)/, "");
  return { word, tel: /^\d{3,}$/.test(digits) ? digits : "" };
}

/** Messages, newest first, narrowed by status and by words found in the name, phone, topic, text or note. */
export function messages({ status = "", q = "" }: { status?: string; q?: string } = {}) {
  const { word, tel } = search(q);
  return all<Message>(
    `SELECT * FROM messages
     WHERE (?1 = '' OR status = ?1)
       AND (?2 = '' OR instr(lower(name || char(10) || topic || char(10) || body || char(10) || note || char(10) || email), ?2)
         OR (?3 <> '' AND instr(phone, ?3)))
     ORDER BY id DESC LIMIT 500`, status, word, tel,
  );
}

const OPEN = OPEN_STATUS.map((s) => `'${s}'`).join(", ");

/** Who to talk to today: follow-ups that are due, and new messages with no day set yet. Longest waiting first. */
export const todo = (today: string) =>
  all<Message>(
    `SELECT * FROM messages
     WHERE status IN (${OPEN}) AND ((follow_up <> '' AND follow_up <= ?) OR (follow_up = '' AND status = 'new'))
     ORDER BY CASE WHEN follow_up = '' THEN date(created_at, '+6 hours') ELSE follow_up END, id`, today,
  );

/** Follow-ups after today, up to and including `until`. */
export const upcoming = (today: string, until: string) =>
  all<Message>(
    `SELECT * FROM messages WHERE status IN (${OPEN}) AND follow_up > ? AND follow_up <= ? ORDER BY follow_up, id`, today, until,
  );

export function clients(q = "") {
  const { word, tel } = search(q);
  return all<Client & { projects: number }>(
    `SELECT c.*, (SELECT count(*) FROM projects WHERE client_id = c.id) projects FROM clients c
     WHERE ?1 = '' OR instr(lower(name || char(10) || organisation || char(10) || email || char(10) || address || char(10) || note), ?1)
       OR (?2 <> '' AND instr(phone, ?2))
     ORDER BY c.id DESC LIMIT 500`, word, tel,
  );
}

/** `paid` is what has come in so far, without cancelled payments. What is due is never stored, always price - paid. */
export type ProjectRow = Project & { client: string; organisation: string; phone: string; paid: number };
const PROJECTS = `SELECT p.*, c.name client, c.organisation, c.phone,
  (SELECT coalesce(sum(amount), 0) FROM payments WHERE project_id = p.id AND voided_at = '') paid
  FROM projects p JOIN clients c ON c.id = p.client_id`;
const ACTIVE = ACTIVE_STATUS.map((s) => `'${s}'`).join(", ");

/** Projects being worked on, the nearest last day first; those without one come after. */
export const activeProjects = () => all<ProjectRow>(`${PROJECTS} WHERE p.status IN (${ACTIVE}) ORDER BY p.due_on = '', p.due_on, p.id`);
export const projectsWith = (status: string) => all<ProjectRow>(`${PROJECTS} WHERE p.status = ? ORDER BY p.id DESC LIMIT 500`, status);
export const projectsOf = (clientId: number) => all<ProjectRow>(`${PROJECTS} WHERE p.client_id = ? ORDER BY p.id DESC`, clientId);

export const project = (id: number) => get<ProjectRow>(`${PROJECTS} WHERE p.id = ?`, id);
/** Money still to come, the largest first. Work that was stopped isn't expected to be paid. */
export const unpaidProjects = () =>
  all<ProjectRow>(`SELECT * FROM (${PROJECTS}) WHERE price > paid AND status <> 'stopped' ORDER BY price - paid DESC, id`);

export type PaymentRow = Payment & { title: string; client_id: number; client: string };
const PAYMENTS = `SELECT y.*, p.title, p.client_id, c.name client FROM payments y
  JOIN projects p ON p.id = y.project_id JOIN clients c ON c.id = p.client_id`;
export const payment = (id: number) => get<PaymentRow>(`${PAYMENTS} WHERE y.id = ?`, id);
export const paymentsOf = (projectId: number) => all<PaymentRow>(`${PAYMENTS} WHERE y.project_id = ? ORDER BY y.paid_on, y.id`, projectId);
export const paymentsIn = (month: string) => all<PaymentRow>(`${PAYMENTS} WHERE substr(y.paid_on, 1, 7) = ? ORDER BY y.paid_on DESC, y.id DESC`, month);
export const paidIn = (month: string) =>
  get<{ n: number }>("SELECT coalesce(sum(amount), 0) n FROM payments WHERE voided_at = '' AND substr(paid_on, 1, 7) = ?", month)!.n;

/** The bill a client's link opens. */
export const projectByToken = (token: string) =>
  /^[\w-]{43}$/.test(token) ? get<ProjectRow>(`${PROJECTS} WHERE p.pay_token = ?`, token) : undefined;

/** `used` names another project where the same transaction number is already written down. */
export type NoticeRow = PayNotice & { title: string; client_id: number; client: string; phone: string; due: number; used: string | null };
const NOTICES = `SELECT n.*, p.title, p.client_id, c.name client, c.phone,
  p.price - (SELECT coalesce(sum(amount), 0) FROM payments WHERE project_id = p.id AND voided_at = '') due,
  (SELECT q.title FROM payments y JOIN projects q ON q.id = y.project_id
   WHERE y.voided_at = '' AND upper(trim(y.reference)) = n.reference LIMIT 1) used
  FROM pay_notices n JOIN projects p ON p.id = n.project_id JOIN clients c ON c.id = p.client_id`;
/** Payments clients say they have made that nobody has checked yet, oldest first. */
export const newNotices = () => all<NoticeRow>(`${NOTICES} WHERE n.status = 'new' ORDER BY n.id`);
export const newNoticesOf = (projectId: number) => all<NoticeRow>(`${NOTICES} WHERE n.status = 'new' AND n.project_id = ? ORDER BY n.id`, projectId);
export const noticesOf = (projectId: number) => all<PayNotice>("SELECT * FROM pay_notices WHERE project_id = ? ORDER BY id", projectId);

/** With the bill for the period that is about to end, when one has been made. */
export type RenewalRow = Renewal & { client: string; organisation: string; phone: string; bill_id: number | null; bill_price: number; bill_paid: number; bill_token: string | null };
const RENEWALS = `SELECT r.*, c.name client, c.organisation, c.phone, b.id bill_id, coalesce(b.price, 0) bill_price, b.pay_token bill_token,
  (SELECT coalesce(sum(amount), 0) FROM payments WHERE project_id = b.id AND voided_at = '') bill_paid
  FROM renewals r JOIN clients c ON c.id = r.client_id LEFT JOIN projects b ON b.renewal_id = r.id AND b.renewal_due = r.due_on`;
export const renewal = (id: number) => get<RenewalRow>(`${RENEWALS} WHERE r.id = ?`, id);
export const renewals = (active: boolean) => all<RenewalRow>(`${RENEWALS} WHERE r.active = ? ORDER BY r.due_on, r.id`, active ? 1 : 0);
export const renewalsOf = (clientId: number) => all<RenewalRow>(`${RENEWALS} WHERE r.client_id = ? ORDER BY r.active DESC, r.due_on, r.id`, clientId);
/** Everything that ends on or before this day, what has already ended included. */
export const renewalsBy = (day: string) => all<RenewalRow>(`${RENEWALS} WHERE r.active = 1 AND r.due_on <= ? ORDER BY r.due_on, r.id`, day);

/** Counts one try for this key; false once there have been more than `max` in the window. */
export function allow(key: string, max: number, minutes: number) {
  const now = Date.now();
  run("DELETE FROM hits WHERE at < ?", now - 24 * 3600_000);
  run("INSERT INTO hits (key, at) VALUES (?, ?)", key, now);
  return get<{ n: number }>("SELECT count(*) n FROM hits WHERE key = ? AND at > ?", key, now - minutes * 60_000)!.n <= max;
}
