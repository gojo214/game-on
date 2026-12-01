<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Database (Drizzle + Neon)

This project is in development and does not need backwards compatibility.
Do not run migrations or generate migration files (`npm run db:migrate`,
`npm run db:generate`, `npx drizzle-kit migrate`, or `npx drizzle-kit generate`).
Sync `lib/schema.ts` to the linked Neon branch with `npm run db:push`
(`drizzle-kit push`) instead.


`db:push` diffs the schema against the database and applies the change directly. If a change is destructive, Drizzle Kit will prompt – accept it and
move on; losing dev data is fine.

When a change replaces a table outright (drop one, add another), `db:push` cannot tell a new table from a rename and stops on an interactive prompt that
needs a TTY. Drop the obsolete table first, then push – that removes the ambiguity and push runs unattended.