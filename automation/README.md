# Free scheduled AI agent for the Anki deck store

This folder contains an isolated Cloudflare Worker agent. It does not modify the public storefront.

## What V1 does

- Runs on a Cloudflare Cron Trigger every six hours.
- Stores tasks, retries, and reports in Cloudflare D1.
- Uses Cloudflare Workers AI model `@cf/zai-org/glm-4.7-flash`.
- Audits the public storefront and produces Arabic recommendations.
- Exposes authenticated endpoints to enqueue tasks and read reports.
- Does not publish website changes, access private accounts, or spend money.

## Free-tier design

The design targets Cloudflare's Free plan:
- Workers: 100,000 requests/day; Free CPU time is limited.
- Workers AI: 10,000 Neurons/day free allocation.
- D1: 5 million rows read/day, 100,000 rows written/day, 5 GB total storage.

The agent processes one task per scheduled run to keep usage conservative. Free allocations and availability can change; if an allowance is exhausted, the run may wait until the quota resets. This is not guaranteed 24/7 compute and does not promise unlimited AI usage.

## Deploy

1. Create a free Cloudflare account: https://dash.cloudflare.com/sign-up
2. In Workers & Pages, create a D1 database named `mahmoud-anki-agent`.
3. Open the database console and run `schema.sql`.
4. Copy the D1 database ID into `cloudflare-worker/wrangler.toml`, replacing `REPLACE_WITH_D1_DATABASE_ID`.
5. In Cloudflare Workers & Pages, create a Worker named `mahmoud-anki-site-agent` and deploy the contents of `cloudflare-worker/src/index.js`.
6. Add the D1 binding named `DB` and Workers AI binding named `AI` in the Worker settings.
7. Add a Worker secret named `ADMIN_TOKEN` with a long random value. Never put this value in GitHub or in this repository.
8. Set the Cron Trigger to `0 */6 * * *` (UTC).
9. Add the variable `SITE_URL` with the current public storefront URL.

For CLI deployment, install Wrangler and use the configuration in `cloudflare-worker/wrangler.toml` after replacing the D1 database ID. Authenticate with `npx wrangler login`, then run `npx wrangler deploy`.

## Endpoints

- `GET /health` — public health and task counts.
- `GET /reports` — requires `Authorization: Bearer <ADMIN_TOKEN>`.
- `GET /tasks` — requires the same authorization.
- `POST /enqueue` — requires the same authorization; JSON body: `{"title":"...","instructions":"...","priority":50}`.

## Safety

V1 is read-only with respect to the storefront. It only fetches the public page and writes its own D1 records. Later versions can prepare Git branches and pull requests, but production publishing, deletion, payments, and account changes must remain approval-gated.

## Project

Storefront repository: https://github.com/mankimystore/mahmoud-language-decks
