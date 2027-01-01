const siteUrl = process.env.SITE_URL || "https://mankimystore.github.io/mahmoud-language-decks/";
const base = new URL(siteUrl);
const checks = [];
const warnings = [];

function check(name, ok, detail) {
  checks.push({ name, ok, detail });
}

async function fetchText(url) {
  const response = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(20000),
    headers: { "user-agent": "Manki-Site-Monitor/1.0 (+https://github.com/mankimystore/mahmoud-language-decks)" }
  });
  return { response, text: await response.text() };
}

let page;
try {
  page = await fetchText(base.href);
} catch (error) {
  console.error(`CRITICAL: storefront request failed: ${error.message}`);
  process.exit(1);
}

check("Homepage responds", page.response.ok, `HTTP ${page.response.status}; final URL: ${page.response.url}`);
if (!page.response.ok) {
  console.error(`CRITICAL: homepage returned HTTP ${page.response.status}`);
  process.exit(1);
}

const html = page.text;
const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/\s+/g, " ").trim();
const description = html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i)?.[1]
  || html.match(/<meta\s+[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i)?.[1];
const canonical = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i)?.[1]
  || html.match(/<link\s+[^>]*href=["']([^"']+)["'][^>]*rel=["']canonical["'][^>]*>/i)?.[1];

check("HTML title exists", Boolean(title), title || "Missing <title>");
check("Meta description exists", Boolean(description?.trim()), description?.trim() || "Missing meta description");
check("Canonical URL exists", Boolean(canonical), canonical || "Missing canonical link");

for (const [path, label] of [["robots.txt", "robots.txt responds"], ["sitemap.xml", "sitemap.xml responds"]]) {
  try {
    const { response, text } = await fetchText(new URL(path, base).href);
    const ok = response.ok && text.trim().length > 0;
    check(label, ok, `HTTP ${response.status}; ${text.length} bytes`);
  } catch (error) {
    check(label, false, error.message);
  }
}

const failed = checks.filter(item => !item.ok);
const lines = [
  "# Manki storefront health check",
  "",
  `- Checked at: ${new Date().toISOString()}`,
  `- URL: ${page.response.url}`,
  `- HTTP status: ${page.response.status}`,
  "",
  "| Check | Result | Detail |",
  "|---|---|---|",
  ...checks.map(item => `| ${item.name} | ${item.ok ? "PASS" : "WARN"} | ${String(item.detail).replace(/[|\n\r]/g, " ").slice(0, 300)} |`),
  "",
  failed.length
    ? `Warnings: ${failed.length}. These are advisory and do not necessarily mean the site is unavailable.`
    : "All checks passed."
];

console.log(lines.join("\n"));
if (process.env.GITHUB_STEP_SUMMARY) {
  const fs = await import("node:fs/promises");
  await fs.appendFile(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
}
