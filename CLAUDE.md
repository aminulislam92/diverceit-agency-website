# Diverce IT website

Public site (Bangla and English) and admin panel of a web development agency in Jamalpur, Bangladesh. Runs at diverceit.com, on the same VPS as the school-management project.
The developer is learning Next.js and speaks Bangla: after each change, explain briefly in Bangla what changed and why.

@AGENTS.md

## Docs (read before a task)
- Requirements and decisions: `docs/01-PRD.md`
- Tables and migrations: `docs/02-database.md`
- Pages, actions, API: `docs/03-routes.md`
- Task list: `docs/04-task.md`. Write the steps there before starting, tick them when done
- Server: `docs/deploy.md`. Bill links (built) and payment gateway (not built): `docs/payment-gateway.md`

When code changes what a doc says, update the doc in the same change.

## Stack
Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4, SQLite through `node:sqlite` (no ORM), `marked`, `nodemailer`. Node 22.13 or newer. No UI library.

## Commands
- `npm run dev`, `npm run build`, `npm run typecheck`
- `npm run admin -- you@example.com`: makes an admin, or gives a new password. Open the site once first
- There are no automated tests yet. Before calling a change done: typecheck, build, and try it in a browser, also at phone width

## Where things are
- `src/app/[lang]`: public pages. `src/app/admin`: panel. `src/proxy.ts`: adds the language to addresses
- `src/lib/schema.ts`: collections, their fields, statuses. The admin forms and saving follow this list, so a new field is one line here plus showing it on the page
- `src/lib/db.ts`: tables, migrations, queries. `src/lib/auth.ts`: sessions, `requireAdmin()`
- `src/content/ui.ts`: fixed words on the public site. `src/content/ledger.ts`: the sample book on the home page. `src/content/seed.ts`: starting content, read only when the database is first made

## Rules
- Every admin action starts with `await requireAdmin()`. A protected page does not protect the action.
- SQL always with `?` parameters. Never put a value into the SQL text.
- Change tables only by adding to the end of `MIGRATIONS`; never edit a released one. Try it on a copy of an old database.
- Money is a whole number of taka (INTEGER), never a float. What is due is always computed (price minus payments that are not voided), never stored. Payments are voided with a reason, never deleted or edited.
- What a client reports on a bill link (`pay_notices`) is a claim, not money: only `acceptNotice` turns it into a payment. `pay_token` is a secret: never log it or put it in the sitemap.
- Times are stored in UTC; days the admin picks (`follow_up`) are Dhaka dates. Use `dhakaDay()` and `when()`.
- Form values go through `src/lib/parse.ts`: `text()`, `money()`, `isDay()`.
- Phone numbers go through `cleanPhone()`; Bangla digits must work wherever a number is typed.
- Public text exists in both languages, `{ bn, en }`, shown with `tr()`. The admin panel is Bangla only.
- What a visitor wrote in a message is never edited. A message is saved before any email is tried.
- Emails go through `sendMail()` / `tryMail()` in `src/lib/mail.ts`; check `mailReady()` first. In `npm run dev` without SMTP they are printed in the terminal.
- Secrets typed in the panel are stored with `seal()` from `src/lib/secret-box.ts` and never sent back to the browser. `data/secret.key` must stay out of backups.
- Emailed codes go through `src/lib/codes.ts`. `requestReset` must answer the same whether or not the email belongs to an admin.
- Every password box is `PasswordInput` (eye button), never a bare `<input type="password">`.
- Admin forms use `AdminForm` (keeps what was typed after an error). Deleting uses `Delete` (two presses).
- Uploaded files are checked by their first bytes (`src/lib/uploads.ts`). No SVG uploads.
- Never commit `data/` or `.env`: customer names, phone numbers and secrets.
- Honest content: "ডেমো চালু" only when a demo really opens. No invented clients, reviews or numbers.
- Visitor numbers are daily totals only (`src/lib/visits.ts`). Never add a cookie, address or anything that points to a person. A demo link needs `data-demo={slug}` to be counted.
- New data collected from visitors means updating the privacy page.

## Design
Halkhata (red cloth ledger): red cover with white stitching, white paper with blue rules, pink margin. Colours are tokens in `src/app/globals.css`; other Tailwind colours are switched off. Red means due, late or the main action. Avoid cards with shadows, gradients and decoration.

## Server
- The Docker service is named `diverceit-web`. Never name it `app`: it shares the school project's network, where `app` is the school, and visitors would be mixed up.
- Caddy belongs to the school project. A mistake in its Caddyfile takes every school offline: validate before restarting.
- Never run `docker compose down -v` or `docker volume prune` there.
