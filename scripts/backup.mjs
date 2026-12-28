// Writes a complete copy of the database to data/backup/site.db, safe while the site is running.
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const data = path.resolve(process.env.DATA_DIR || "./data");
const file = path.join(data, "backup", "site.db");
mkdirSync(path.dirname(file), { recursive: true });
rmSync(file, { force: true });
new DatabaseSync(path.join(data, "site.db")).prepare("VACUUM INTO ?").run(file);
