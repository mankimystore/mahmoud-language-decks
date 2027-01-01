# Manki AI Engine — Cloud-first V1

Manki AI Engine is the cloud automation layer for the Manki Anki deck store. It is designed to run without a local computer and to stay within free service allowances where possible.

## What is already present

The existing `automation/cloudflare-worker/` project is the AI planning/reporting service:
- Cloudflare Worker scheduled every six hours.
- Cloudflare D1 task queue and report history.
- Cloudflare Workers AI binding using `@cf/zai-org/glm-4.7-flash`.
- Authenticated task/report endpoints.
- Read-only public storefront audits.

This V1 deliberately preserves that working system and does not modify the production storefront.

## What this addition provides

- A GitHub Actions cloud monitor that checks the public storefront every six hours.
- Manual workflow dispatch for on-demand checks.
- Checks for availability, page title, meta description, canonical URL, robots.txt and sitemap.xml.
- Automatic GitHub issue creation for a storefront availability failure, with duplicate-open-issue suppression.
- A written agent policy defining what future AI-generated code changes may and may not do.

## Current operating model

| Layer | Responsibility | Runs where |
|---|---|---|
| Cloudflare Worker + Workers AI | AI audit, task queue, Arabic recommendations | Cloudflare |
| Cloudflare D1 | Task state and report history | Cloudflare |
| GitHub Actions monitor | Independent uptime and SEO surface checks | GitHub-hosted runner |
| GitHub Issues | Actionable alert inbox | GitHub |
| GitHub Pages | Public storefront hosting | GitHub |

## Important limits

- This repository addition does not deploy or configure Cloudflare resources.
- The existing Worker must already be deployed and have its D1 schema and bindings configured in Cloudflare.
- Free allowances are quota-limited and may change. No provider guarantees unlimited free AI inference or uninterrupted execution.
- The monitor is deterministic; the existing Worker supplies AI-generated recommendations. The monitor itself does not call a paid AI API.
- Autonomous source-code editing and production publishing are not enabled in this V1. The next safe stage is an AI-generated branch/PR flow with strict path allowlists and automated checks. It requires a GitHub credential stored as a Cloudflare Worker secret; never commit that credential.

## How to operate

1. Open the **Actions** tab in the repository.
2. Select **Manki Site Monitor**.
3. Choose **Run workflow** for an immediate check.
4. Scheduled runs execute every six hours.
5. If the public site cannot be reached, the workflow opens a GitHub issue. Close the issue after the incident is resolved; a later distinct outage can create a new issue.

## Site target

`https://mankimystore.github.io/mahmoud-language-decks/`

## Safety defaults

- Monitoring is read-only.
- The workflow has read access to repository contents and write access only to GitHub Issues.
- It does not deploy, merge pull requests, edit website files, touch payments, or access private customer data.
- AI recommendations are advisory and must be validated against real evidence.
