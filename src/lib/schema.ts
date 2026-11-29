/**
 * schema.org builders.
 *
 * Structured data is the one piece of SEO that is purely code-level: it tells
 * a search engine what a page *is* without putting a single extra word on the
 * screen. That makes it the right lever for a site where the restraint of the
 * design is part of the point — the page stays as spare as it was, and the
 * crawler gets the full picture anyway.
 *
 * Everything here returns plain objects destined for `structuredData` on
 * `BaseLayout`, which serialises them into one `<script type="application/ld+json">`.
 *
 * One rule holds across all of it: never describe something here that a
 * visitor cannot also find on the page. Structured data that disagrees with
 * the rendered content is a manual-action risk, not a clever shortcut.
 */
import { SITE } from '../data/site';
import type { ToolEntry } from '../data/tools';
import { absolute } from './url';

/** A JSON-LD node. Loose by design: schema.org shapes vary by type. */
export type Schema = Record<string, unknown>;

/**
 * The author, as referenced from a work rather than described in full.
 *
 * The complete `Person` is emitted once, on the home page. Everywhere else
 * points at it by `@id` so the graph has one node for the person instead of a
 * dozen near-duplicates that an engine has to reconcile.
 */
export const AUTHOR_ID = `${SITE.url}/#person`;

/** A reference to the author, for `author` and `creator` fields. */
export function authorRef(): Schema {
  return { '@type': 'Person', '@id': AUTHOR_ID, name: SITE.name, url: SITE.url };
}

/** The publisher of everything here, which is the same person. */
export function publisherRef(): Schema {
  return authorRef();
}

/** One step in a breadcrumb trail: what it is called and where it lives. */
export interface Crumb {
  readonly name: string;
  /** Root-relative path, e.g. `/tools/regex-lab/`. */
  readonly path: string;
}

/**
 * `BreadcrumbList` for a page's position in the site.
 *
 * Worth emitting even though the rail is the real navigation: it is what turns
 * a bare URL in a search result into a readable `coronring.github.io › Tools ›
 * Regex Lab` path, which measurably lifts click-through.
 */
export function breadcrumbs(trail: readonly Crumb[]): Schema {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: absolute(crumb.path, SITE.url),
    })),
  };
}

/** One entry in a page's question list. */
export interface FaqItem {
  readonly q: string;
  readonly a: string;
}

/**
 * `FAQPage` for the accordion at the foot of a page.
 *
 * Only call this where the questions are genuinely rendered. The accordion and
 * this function read the same array for exactly that reason.
 */
export function faqPage(items: readonly FaqItem[]): Schema {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

/**
 * `SoftwareApplication` for one tool.
 *
 * `offers` with a zero price is not a formality: it is what lets a result
 * carry a "Free" annotation, and every tool here is free with no account, so
 * the claim is true as well as useful.
 */
export function toolApplication(tool: ToolEntry): Schema {
  const path = `/tools/${tool.slug}/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': absolute(path, SITE.url) + '#app',
    name: tool.name,
    alternateName: tool.seoTitle,
    description: tool.seoDescription ?? tool.summary,
    url: absolute(path, SITE.url),
    applicationCategory: 'DeveloperApplication',
    applicationSubCategory: 'Artificial Intelligence',
    operatingSystem: 'Any browser',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    keywords: tool.keywords?.join(', '),
    creator: authorRef(),
    publisher: publisherRef(),
    inLanguage: SITE.locale,
    // Stated here because it is also stated on the page, in the line under the
    // title. A tool that reaches the network says so in both places.
    ...(tool.offline ? { permissions: 'No network access required' } : {}),
  };
}

/**
 * `ItemList` for an index page.
 *
 * Gives an engine the shape of a collection — how many entries, in what order,
 * pointing where — which is how a listing page earns sitelinks rather than
 * being treated as one more article.
 */
export function itemList(
  name: string,
  description: string,
  entries: readonly { name: string; path: string; description?: string }[],
): Schema {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    description,
    numberOfItems: entries.length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: entries.map((entry, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: entry.name,
      description: entry.description,
      url: absolute(entry.path, SITE.url),
    })),
  };
}

/**
 * `SoftwareSourceCode` for a project that ships as a package or a repository.
 *
 * Projects here are mostly open-source libraries, and that is a different
 * thing from an article about a library. Saying so is what lets a search for
 * the package name surface the project page rather than burying it under
 * everyone else's write-up.
 */
export function projectSource(options: {
  name: string;
  description: string;
  path: string;
  codeRepository?: string;
  language?: readonly string[];
  keywords?: readonly string[];
}): Schema {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: options.name,
    description: options.description,
    url: absolute(options.path, SITE.url),
    ...(options.codeRepository ? { codeRepository: options.codeRepository } : {}),
    ...(options.language?.length ? { programmingLanguage: [...options.language] } : {}),
    ...(options.keywords?.length ? { keywords: options.keywords.join(', ') } : {}),
    author: authorRef(),
    isAccessibleForFree: true,
    inLanguage: SITE.locale,
  };
}
