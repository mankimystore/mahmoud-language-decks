# Worker verification checklist

Run these checks from a trusted terminal that can reach the public Worker URL.

Set the base URL:

```bash
BASE="https://mahmoud-anki-site-agent.mankimystore.workers.dev"
```

## Public health

```bash
curl -i "$BASE/health"
```

Expected: HTTP 200 with `ok: true`.

## Protected read endpoints

Without an authorization header, both requests must return HTTP 401:

```bash
curl -i "$BASE/tasks"
curl -i "$BASE/reports"
```

## Enqueue authorization

Without a token, POST must return HTTP 401:

```bash
curl -i -X POST "$BASE/enqueue" \
  -H "Content-Type: application/json" \
  -d '{"title":"Unauthorized test","instructions":"This must not be queued."}'
```

For an authorized test, set `ADMIN_TOKEN` in the terminal environment using the Cloudflare secret value. Do not paste it into chat, shell history, a screenshot, or a ticket.

```bash
curl -i -X POST "$BASE/enqueue" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Worker verification","instructions":"Return a short confirmation that the queue is working."}'

curl -i -X POST "$BASE/admin/run" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

curl -i "$BASE/admin/status" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

Expected: enqueue returns HTTP 201; admin run returns HTTP 202; admin status returns HTTP 200. A second manual run within 60 seconds should return HTTP 429.

## Cleanup

Use the authenticated `/tasks` and `/reports` endpoints to verify the test result. Do not delete production records manually. Mark the test as complete in the report and leave the normal task history intact.

## Important

These checks verify HTTP behavior only after a deployment. A successful GitHub Actions source check does not prove the live Worker has been updated. Verify the deployed version ID and repeat these checks after any approved deployment.
