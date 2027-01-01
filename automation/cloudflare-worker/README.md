# Manki Cloud Worker

Cloudflare Worker for scheduled store audits and queued AI tasks.

## Production bindings

- Worker: `mahmoud-anki-site-agent`
- D1 binding: `DB` → `mahmoud-anki-agent`
- Workers AI binding: `AI`
- Model: `@cf/zai-org/glm-4.7-flash`
- Cron: `0 */6 * * *`
- Site: `https://mankimystore.github.io/mahmoud-language-decks/`

The `ADMIN_TOKEN` value must be configured as a Cloudflare Worker secret. Never put it in source control, `wrangler.toml`, screenshots, or logs.

## Endpoints

| Endpoint | Method | Access | Purpose |
|---|---|---|---|
| `/health` | GET | Public | Minimal liveness response |
| `/enqueue` | POST | Admin token | Queue a manual task |
| `/reports` | GET | Admin token | Read recent reports |
| `/tasks` | GET | Admin token | Read recent task status |
| `/admin/status` | GET | Admin token | Queue counts and recent tasks |
| `/admin/run` | POST | Admin token | Start a processing batch |

Admin authentication uses `Authorization: Bearer <ADMIN_TOKEN>`.

## Queue safety

- Task claims use a conditional `UPDATE ... WHERE status = 'queued'`; only one runner can claim a queued task.
- A batch processes at most five tasks.
- Failed tasks are retried up to three attempts.
- Tasks left in `running` for more than 30 minutes are recovered on the next batch. Tasks that exhausted their attempts are marked failed.
- Manual batch starts are rate-limited to one per 60 seconds using the existing `agent_state` table.
- Request bodies are limited to 12 KiB and title/instruction fields are bounded.
- AI output is extracted from user-facing text fields only. Reasoning-only or empty responses are treated as failures rather than persisted as reports.

## Database

Use `schema.sql` for a new database only. It includes the three production indexes. Do not run it against the live database as part of routine deployment or reconciliation.

## Local development

1. Install dependencies with `npm install`.
2. Copy `.dev.vars.example` to `.dev.vars` and set a local-only `ADMIN_TOKEN`.
3. Use a separate development D1 database; do not bind local development to production accidentally.
4. Run `npm run dev`.

## Deployment

Production deployment is deliberately approval-gated. Before running `npm run deploy`:

1. Confirm the reviewed source commit and environment.
2. Confirm D1 binding points to the intended database.
3. Confirm `ADMIN_TOKEN` exists as a Worker secret without displaying it.
4. Run the endpoint verification checklist in `VERIFICATION.md`.
5. Verify queue behavior and endpoint access after deployment.

Never deploy from an unreviewed branch or use a local `.dev.vars` file as a production secret source.
