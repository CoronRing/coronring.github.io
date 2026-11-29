#!/usr/bin/env node
/**
 * Ping IndexNow with every URL in the built sitemap.
 *
 * ## Why this exists
 *
 * Google decides when to crawl and offers no way to ask in bulk; Search
 * Console's "Request indexing" is one URL at a time behind a daily quota.
 * IndexNow is the opposite: one request names every changed URL, and Bing,
 * Yandex, Seznam and Naver all read from the same endpoint. For a site on a
 * `*.github.io` subdomain, where Google has historically been slow to fetch
 * sitemaps at all, it is the only push-based option available.
 *
 * It is not a ranking signal and it does not guarantee indexing. It removes
 * the discovery delay, nothing more.
 *
 * ## Using it
 *
 *   node scripts/indexnow.mjs            # submit every URL in the sitemap
 *   node scripts/indexnow.mjs --dry-run  # print what would be sent
 *   node scripts/indexnow.mjs /tools/ /tools/mcp-tester/   # just these paths
 *
 * Run it after a deploy has gone live. Submitting a URL whose new content is
 * not yet served only means the crawler reads the old page and comes back
 * later on its own schedule.
 *
 * ## The key
 *
 * `KEY` must match a file served at `https://<host>/<KEY>.txt` whose entire
 * body is the key. That file is what proves the submitter controls the site,
 * so it lives in `public/` and ships with every build. Changing one means
 * changing both.
 */

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Must equal the name and contents of the key file in `public/`. */
const KEY = '3f248af347b479a5eabc51f002c0525b';
const HOST = 'coronring.github.io';
const ENDPOINT = 'https://api.indexnow.org/IndexNow';

/** IndexNow caps a single submission; well above what this site has. */
const MAX_URLS = 10_000;

/** Read every `<loc>` out of the built sitemap. */
function urlsFromSitemap() {
  const path = join(ROOT, 'dist', 'sitemap-0.xml');
  let xml;
  try {
    xml = readFileSync(path, 'utf8');
  } catch {
    throw new Error(`No sitemap at ${path}. Run \`npm run build\` first.`);
  }
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  if (urls.length === 0) throw new Error('Sitemap contained no <loc> entries.');
  return urls;
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const paths = args.filter((a) => !a.startsWith('--'));

  const urlList = paths.length
    ? paths.map((p) => new URL(p, `https://${HOST}`).toString())
    : urlsFromSitemap();

  if (urlList.length > MAX_URLS) {
    throw new Error(`${urlList.length} URLs exceeds the ${MAX_URLS} cap for one submission.`);
  }

  const body = {
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList,
  };

  console.log(`${urlList.length} URL(s) for ${HOST}:`);
  for (const u of urlList) console.log(`  ${u}`);

  if (dryRun) {
    console.log('\n--dry-run: nothing sent.');
    return;
  }

  // The key file has to be reachable or the endpoint rejects the whole batch,
  // and it answers 403 without saying which half was wrong. Checking here
  // turns that into a message that names the cause.
  const keyUrl = body.keyLocation;
  const probe = await fetch(keyUrl);
  if (!probe.ok) {
    throw new Error(`Key file not reachable at ${keyUrl} (HTTP ${probe.status}). Deploy it first.`);
  }
  const served = (await probe.text()).trim();
  if (served !== KEY) {
    throw new Error(`Key file at ${keyUrl} holds "${served}", expected "${KEY}".`);
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });

  // 200 accepted, 202 accepted but the key is still being validated. Both fine.
  const text = await res.text();
  console.log(`\n${res.status} ${res.statusText}${text ? ` — ${text}` : ''}`);
  if (![200, 202].includes(res.status)) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(`indexnow: ${err.message}`);
  process.exitCode = 1;
});
