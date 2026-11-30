/**
 * Publish the sitemap under two more names, derived from the generated one.
 *
 * ## Why
 *
 * Two problems, one fix.
 *
 * The first is conventional. `@astrojs/sitemap` emits `sitemap-index.xml` and
 * `sitemap-0.xml`, so `/sitemap.xml` is a 404 here. That is the path almost
 * every crawler, validator and SEO tool guesses first when robots.txt is not
 * consulted, and a 404 there is a silent dead end.
 *
 * The second is specific to this host. Google Search Console has reported
 * "Couldn't fetch" for both submitted sitemaps since they were first
 * submitted, with no Last read date, while the files serve `200
 * application/xml` to anyone who asks, Bing reads them, and pages from them do
 * get indexed through other routes. It is a widely reported `*.github.io`
 * failure with no established cause. The one workaround in those reports that
 * came with a control was renaming: a sitemap submitted under a name that had
 * never been submitted before was fetched on the first try, while the old name
 * sat beside it still failing. That points at a stuck record keyed on the URL
 * rather than at anything wrong with the file, so the remedy is simply to have
 * more than one URL to offer.
 *
 * A plain-text sitemap is the second shot, and a cheap one: Google and Bing
 * both accept a list of URLs one per line, and it is a different format served
 * from a different path, so it fails independently of the XML.
 *
 * Both are generated from the XML the sitemap integration already produced, so
 * there is one source of truth and the copies cannot drift from it.
 *
 * Emits, into `dist/`:
 *   - `sitemap.xml`   every URL as one urlset, at the conventional path
 *   - `sitemap.txt`   the same URLs, one per line
 */

import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Matches the per-chunk files the sitemap integration writes. */
const CHUNK = /^sitemap-\d+\.xml$/;

/**
 * Every `<loc>` in a sitemap chunk, in document order.
 *
 * Deliberately a regex rather than an XML parser: the input is a file this
 * build just wrote with a known shape, and adding a parser dependency to read
 * it back would be the more fragile choice.
 *
 * @param {string} xml
 * @returns {string[]}
 */
function locations(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

/**
 * Escape the five XML entities.
 *
 * The URLs come from a file that already escaped them, so they are read back
 * decoded and re-escaped here rather than being passed through, which would
 * double-encode an ampersand.
 *
 * @param {string} value
 * @returns {string}
 */
function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** @returns {import('astro').AstroIntegration} */
export function sitemapAliases() {
  return {
    name: 'sitemap-aliases',
    hooks: {
      /**
       * Runs after `@astrojs/sitemap`, which is why this integration is
       * registered after it in `astro.config.mjs`. Reading its output rather
       * than the route list keeps the two in step by construction.
       */
      'astro:build:done': async ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const chunks = (await readdir(out)).filter((name) => CHUNK.test(name)).sort();

        if (chunks.length === 0) {
          logger.warn('no sitemap chunks in dist; skipping aliases');
          return;
        }

        /** @type {string[]} */
        const urls = [];
        for (const chunk of chunks) {
          urls.push(...locations(await readFile(path.join(out, chunk), 'utf8')));
        }

        const unique = [...new Set(urls)];

        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...unique.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`),
          '</urlset>',
          '',
        ].join('\n');

        await writeFile(path.join(out, 'sitemap.xml'), xml, 'utf8');
        await writeFile(path.join(out, 'sitemap.txt'), unique.join('\n') + '\n', 'utf8');

        logger.info(`sitemap.xml and sitemap.txt written with ${unique.length} URLs`);
      },
    },
  };
}
