# Free scheduled AI agent for the Anki deck store

This folder contains an isolated Cloudflare Worker agent. It does not modify the public storefront.

## What V1 does

- Runs on a Cloudflare Cron Trigger every six hours.
- Stores tasks, retries, and reports in Cloudflare D1.
- Uses Cloudflare Workers AI model `@cf/zai-org/glm-4.7-flash`.
- Audits the public storefront and produces Arabic recommendations.
- Exposes authenticated endpoints to enqueue tasks and read reports.
- Does not publish website changes or access private accounts. Workers AI may incur charges if usage exceeds the account's included allowance; verify current pricing and set account usage limits before enabling recurring runs.

## Free-tier design

The design is intended to run within low-cost/free allowances when usage stays below the current plan quotas, but this is not guaranteed. Workers, Workers AI, and D1 have plan-specific quotas, model pricing, and limits that can change. The agent processes one task per scheduled run to keep usage conservative. Check current Cloudflare pricing and configure spending/usage alerts or limits before enabling the Cron Trigger. If an allowance is exhausted, work may be delayed until it resets. This is not guaranteed 24/7 compute and does not promise unlimited AI usage.

## Cloudflare resources

- Worker name: `mahmoud-anki-site-agent`
- D1 database name: `mahmoud-anki-agent`
- D1 database ID: `1f1dcf88-992e-4b8c-9644-639aad353bce`
- Worker project directory: `automation/cloudflare-worker`
- Cron: `0 */6 * * *` (every six hours, UTC)
- D1 binding: `DB`
- Workers AI binding: `AI`
- Required secret: `ADMIN_TOKEN`

## Deploy from the Cloudflare dashboard

1. In Workers & Pages, create a Worker from the GitHub repository `mankimystore/mahmoud-language-decks`.
2. Set the project path/root directory to `/automation/cloudflare-worker`.
3. Leave the build command empty. Keep the deploy command as `npx wrangler deploy`.
4. Keep the Wrangler configuration in this directory as the source of Worker, D1, AI, and Cron settings.
5. Before the first scheduled run, open the D1 database `mahmoud-anki-agent`, go to its Console, and execute the complete contents of `automation/cloudflare-worker/schema.sql`.
6. Add a Worker secret named `ADMIN_TOKEN` with a long, randomly generated value. Never put this value in GitHub or in this repository.
7. Deploy the Worker. Confirm that the deployment succeeds, then open its `/health` endpoint.
8. Check that the Worker has the Cron Trigger `0 */6 * * *` and that D1 and Workers AI bindings are present.

The Wrangler configuration already contains the D1 database ID and binding names. Do not create duplicate bindings with different names.

## Endpoints

- `GET /health` — public health and task counts.
- `GET /reports` — requires `Authorization: Bearer <ADMIN_TOKEN>`.
- `GET /tasks` — requires the same authorization.
- `POST /enqueue` — requires the same authorization; JSON body: `{"title":"...","instructions":"...","priority":50}`.

## Safety

V1 is read-only with respect to the storefront. It only fetches the public page and writes its own D1 records. Later versions can prepare Git branches and pull requests, but production publishing, deletion, payments, and account changes must remain approval-gated.

## Project

Storefront repository: https://github.com/mankimystore/mahmoud-language-decks
