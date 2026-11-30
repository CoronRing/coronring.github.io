/**
 * Tools registry.
 *
 * The tools index renders straight from this array, so shipping a new utility
 * is: build the island, add the route, add one entry here. Nothing else.
 *
 * `offline` is not decoration. `ToolLayout` reads it to decide what the page
 * promises about the network, and one tool here — the MCP tester — genuinely
 * cannot be offline, because talking to a server is the entire job.
 *
 * ## The search fields
 *
 * `name` and `summary` are written for someone already on the site; `seoTitle`
 * and `seoDescription` are written for someone typing a query into a search
 * box, and they are usually not the same sentence. Keeping both means the page
 * can be found without the interface starting to read like an advertisement.
 *
 * `faq` is rendered as a collapsed accordion *and* emitted as `FAQPage`
 * structured data. Both come from this one array on purpose: text that search
 * engines are shown but visitors cannot reach is cloaking, and the accordion
 * is what keeps this honest — every answer a crawler reads is one click away
 * for a reader.
 */

export type ToolStatus = 'live' | 'planned';

/** One question a visitor actually asks, with the answer. */
export interface ToolFaq {
  readonly q: string;
  readonly a: string;
}

export interface ToolEntry {
  readonly slug: string;
  readonly name: string;
  readonly summary: string;
  /** Longer "why this exists" line, shown on the tool page itself. */
  readonly rationale: string;
  readonly status: ToolStatus;
  /** Grouping label on the index. */
  readonly group: 'tokens' | 'prompt' | 'data' | 'text' | 'protocol' | 'runtime' | 'generate';
  /**
   * True when the tool does all of its work in-browser with no network calls.
   * Surfaced in the UI — it matters when someone pastes a real prompt in.
   */
  readonly offline: boolean;
  /**
   * What the page does touch, when `offline` is false. One sentence, shown in
   * place of the blanket privacy note.
   */
  readonly network?: string;
  /**
   * The whole `<title>`, replacing the `Name · Site` default.
   *
   * Written as the thing someone searches for. Aim for 60 characters or so,
   * past which Google rewrites it anyway.
   */
  readonly seoTitle?: string;
  /** Meta description. 150–160 characters; longer is truncated in results. */
  readonly seoDescription?: string;
  /**
   * Terms this page should answer for.
   *
   * Emitted inside structured data, never as a `meta name="keywords"` tag,
   * which no engine has read for over a decade.
   */
  readonly keywords?: readonly string[];
  /** Shown as an accordion under the tool, and as `FAQPage` structured data. */
  readonly faq?: readonly ToolFaq[];
  /** Slugs worth trying next. Drives the cross-link strip at the page foot. */
  readonly related?: readonly string[];
}

export const TOOLS: readonly ToolEntry[] = [
  {
    slug: 'token-counter',
    name: 'Token Counter',
    summary: 'Count tokens and price them against 2,400 models from every major provider.',
    rationale:
      'Context budgeting is guesswork without a real count, and model choice is guesswork without a real price. Paste a prompt, see tokens, then compare projected cost across the whole hosted-model catalogue rather than the four models you happen to remember.',
    status: 'live',
    group: 'tokens',
    offline: false,
    network:
      'Reads LiteLLM’s public price list from GitHub, or its jsDelivr mirror, each time the page opens. Your text is never sent anywhere, and the request carries nothing but its own URL.',
    seoTitle: 'Token Counter for GPT, Claude & Gemini: Free LLM Pricing',
    seoDescription:
      'Free token counter and price calculator for GPT, Claude, Gemini and 2,400 more LLMs. Paste a prompt, see tokens and compare cost per provider, in your browser.',
    keywords: [
      'token counter',
      'llm token counter',
      'gpt token counter',
      'claude token counter',
      'gemini token counter',
      'llm pricing calculator',
      'ai cost calculator',
      'context window calculator',
      'free token counter',
    ],
    faq: [
      {
        q: 'How accurate is the token count?',
        a: 'Within about 10% on prose and 15% on code. It weights by character class (code, CJK, digits, whitespace) rather than using a flat chars/4 rule, which is where naive estimators go wrong. For billing reconciliation use your provider’s reported usage; this is built for sizing a context window and projecting cost before you spend it.',
      },
      {
        q: 'Which models and providers are covered?',
        a: 'Over 2,400 models from 80+ providers, including OpenAI GPT, Anthropic Claude, Google Gemini, Meta Llama, Mistral, Cohere, and every hosted endpoint in LiteLLM’s public price index. Prices are standardised to USD per million input, output and cached tokens so they can be compared directly.',
      },
      {
        q: 'Is my prompt sent anywhere?',
        a: 'No. Counting and pricing both run in this tab. The only network request the page makes is for the public price list itself, and that request carries nothing but its own URL. Paste a real production prompt if you want to.',
      },
      {
        q: 'Does it include cache and volume discounts?',
        a: 'The cache slider applies published cache-read rates, but excludes one-time cache-write costs. List pricing only: volume tiers, enterprise commitments and tool-call add-on fees are not modelled, so treat the number as a ceiling rather than an invoice.',
      },
    ],
    related: ['chunk-visualizer', 'text-diff', 'string-kit'],
  },
  {
    slug: 'text-diff',
    name: 'Text Diff',
    summary: 'Compare two revisions lexically and semantically, with a real change ratio.',
    rationale:
      'Paste or drop two files and see exactly what moved: Myers line alignment, word-level highlighting inside modified lines, and a character-level similarity ratio that does not call a one-word edit a rewritten paragraph. Then ask the other question, whether the meaning moved, and watch the two answers disagree.',
    status: 'live',
    group: 'text',
    offline: false,
    network:
      'The diff itself runs in this tab. The semantic comparison is opt-in per click: pressing it sends both texts to this site’s backend to be embedded, and nothing is stored there.',
    seoTitle: 'Free Text Diff: Compare Two Texts by Word and by Meaning',
    seoDescription:
      'Free online text diff. Compare two revisions with Myers alignment, word-level highlighting and a real similarity ratio, then check whether the meaning moved.',
    keywords: [
      'text diff',
      'compare two texts online',
      'diff checker',
      'free diff tool',
      'semantic diff',
      'text comparison tool',
      'word level diff',
    ],
    faq: [
      {
        q: 'What is a semantic diff, and how is it different?',
        a: 'A normal diff tells you which characters moved. A semantic diff tells you whether the meaning moved. Rewording a sentence without changing what it says produces a large lexical diff and a small semantic one, and a single flipped "not" produces the opposite. Seeing both at once is the point.',
      },
      {
        q: 'Are my documents uploaded?',
        a: 'The lexical diff runs entirely in this tab and nothing leaves the page. The semantic comparison is opt-in per click: only when you press it are the two texts sent to this site’s backend to be embedded, and nothing is stored there.',
      },
      {
        q: 'What does the similarity ratio mean?',
        a: 'A character-level ratio, so a one-word edit in a long paragraph reads as a small change rather than a rewrite. It is computed over the aligned text rather than per line, which is why it disagrees with the percentage your version-control tool shows.',
      },
    ],
    related: ['string-kit', 'regex-lab', 'token-counter'],
  },
  {
    slug: 'chunk-visualizer',
    name: 'Chunk Visualizer',
    summary: 'See how a splitter carves a document, and where it cuts badly.',
    rationale:
      'Retrieval quality dies at chunk boundaries. Run seven real chunking strategies over your own document and see the cuts painted in place, with size distribution, the overlap you actually got, and every boundary that lands mid-sentence.',
    status: 'live',
    group: 'text',
    offline: true,
    seoTitle: 'RAG Chunk Visualizer: Compare 7 Text Splitters, Free',
    seoDescription:
      'Free RAG chunking visualizer. Run seven text splitters over your own document and catch every boundary that lands mid-sentence before it hurts retrieval.',
    keywords: [
      'rag chunking',
      'chunk visualizer',
      'text splitter visualizer',
      'rag chunk size',
      'recursive character text splitter',
      'semantic chunking',
      'langchain text splitter',
      'free rag tool',
    ],
    faq: [
      {
        q: 'Which chunking strategies can I compare?',
        a: 'Seven real ones, including fixed-size, recursive character, sentence, paragraph and structure-aware splitting, each with configurable size and overlap. They run over the same document at once so the differences are visible rather than described.',
      },
      {
        q: 'What chunk size should I use for RAG?',
        a: 'There is no universal answer, which is why this exists. Larger chunks keep context but dilute the embedding; smaller ones retrieve precisely but lose the surrounding argument. Run your own document, look at the size distribution and the bad-boundary count, and pick the setting where neither number is ugly.',
      },
      {
        q: 'Why do bad boundaries matter?',
        a: 'A chunk that starts mid-sentence embeds a fragment, and a fragment retrieves badly no matter how good the model is. This paints every boundary that lands inside a sentence so you can see how many your current settings produce, which is usually more than people expect.',
      },
      {
        q: 'Is my document uploaded anywhere?',
        a: 'No. Everything runs in this tab with no network requests at all. You can paste a confidential document, or disconnect from the network first and it still works.',
      },
    ],
    related: ['token-counter', 'string-kit', 'doc-viewer'],
  },
  {
    slug: 'mcp-tester',
    name: 'MCP Tester',
    summary: 'Probe an MCP endpoint: handshake, tools, schema conformance, latency.',
    rationale:
      'An MCP server that returns 200 is not the same as an MCP server that works. Point this at an endpoint and it negotiates a protocol era, identifies the server, validates every tool schema, checks error handling, samples latency, and lets you call a tool by hand.',
    status: 'live',
    group: 'protocol',
    offline: false,
    network:
      'Sends requests to the endpoint you name, straight from this tab. No proxy, no relay, nothing stored. Tokens you paste go only to that server.',
    seoTitle: 'MCP Server Tester: Validate Tools, Schemas & Latency',
    seoDescription:
      'Free MCP server tester. Check the handshake, validate every tool schema, probe error codes and sample latency from your browser. No install, works on localhost.',
    keywords: [
      'mcp server tester',
      'test mcp server',
      'mcp inspector',
      'model context protocol',
      'mcp debugging',
      'mcp tools schema',
      'mcp endpoint validator',
      'claude mcp',
      'free mcp tool',
    ],
    faq: [
      {
        q: 'How is this different from the official MCP Inspector?',
        a: 'The official inspector runs locally through npx and is built for interactive exploration. This runs in a browser tab with nothing installed, and goes further on validation: it checks every tool schema for conformance, confirms the server returns the right JSON-RPC error codes, samples latency over several calls, and generates a reproducible curl command for each step.',
      },
      {
        q: 'Can I test a server running on localhost?',
        a: 'Yes. Requests are dispatched straight from your browser, so a server on localhost is reachable exactly as it would be from any other page on your machine. Hosted testers that proxy through their own backend cannot do this.',
      },
      {
        q: 'Which protocol versions does it support?',
        a: 'It negotiates down a ladder: the modern server/discover flow first, falling back to the legacy initialize handshake when a server does not answer. That means it works against both recently built servers and ones deployed against an older spec, and it reports which era answered.',
      },
      {
        q: 'Are my auth tokens safe to paste?',
        a: 'A token you paste goes only to the endpoint you named, directly from this tab. There is no proxy, no relay and no logging. Note that tool invocations are real calls, so a destructive tool on a production server will actually run.',
      },
    ],
    related: ['run-viewer', 'doc-viewer', 'python-runner'],
  },
  {
    slug: 'run-viewer',
    name: 'Run Viewer',
    summary: 'Open a Railtracks run and see the map of what your agent did.',
    rationale:
      'An agent run is a tree of calls: which agent called which tool, with what, and what came back. Railtracks records every run to disk, and this draws one with the official visualizer at the version you ran, fetched live from npm. Drop a file, or open the whole folder and watch new runs arrive while your agent is still working.',
    status: 'live',
    group: 'protocol',
    offline: false,
    network:
      'Downloads the Railtracks visualizer from npm through esm.sh, and the version lists from npm and PyPI. Run files are read in this tab and never sent anywhere.',
    seoTitle: 'AI Agent Run Viewer: Visualize Railtracks Traces, Free',
    seoDescription:
      'Open a Railtracks agent run in your browser and see the call tree: which agent called which tool, with what, and what came back. Free, and files stay local.',
    keywords: [
      'agent run viewer',
      'railtracks',
      'ai agent trace',
      'agent debugging',
      'llm call tree',
      'agent observability',
      'multi agent trace viewer',
    ],
    faq: [
      {
        q: 'What is a Railtracks run file?',
        a: 'Railtracks is an open-source framework for building agent systems, and it records every run to disk as a structured trace: the tree of agent and tool calls, the arguments each one received, and what came back. This page renders one of those files.',
      },
      {
        q: 'Do I need to upload my run?',
        a: 'No. Run files are read in this tab and never sent anywhere. The page does fetch the official visualizer from npm so it can draw your run with the same version you recorded it on, but the trace itself stays local.',
      },
      {
        q: 'Can I watch runs as they happen?',
        a: 'Yes. Open the whole run folder rather than a single file and new runs appear as your agent writes them, so you can leave it open beside a job that is still working.',
      },
    ],
    related: ['mcp-tester', 'python-runner', 'token-counter'],
  },
  {
    slug: 'python-runner',
    name: 'Python Runner',
    summary: 'Run Python in the tab, with real packages from PyPI.',
    rationale:
      'Most of the work here is a Python package with no interface, and the fastest way to show what one does is to let you run it. This is CPython compiled to WebAssembly with a package installer attached, so a wheel from PyPI runs in the same tab you are reading this in.',
    status: 'live',
    group: 'runtime',
    offline: false,
    network:
      'Downloads the Python runtime and any packages from public CDNs on first use. Your code runs in this tab and is never sent anywhere.',
    seoTitle: 'Run Python in Your Browser, Free, with Real PyPI Packages',
    seoDescription:
      'Run real Python in a browser tab with packages from PyPI. CPython compiled to WebAssembly: no account, no install, and your code never leaves the page.',
    keywords: [
      'run python in browser',
      'online python interpreter',
      'python no install',
      'pyodide',
      'webassembly python',
      'pypi in browser',
      'free python runner',
    ],
    faq: [
      {
        q: 'Is this a real Python interpreter?',
        a: 'Yes. It is CPython compiled to WebAssembly, running in your browser rather than on a server, with a package installer attached. Code that works here works the same way locally, with the exception of anything needing threads, sockets or the filesystem outside the sandbox.',
      },
      {
        q: 'Can I install packages from PyPI?',
        a: 'Pure-Python wheels and anything with a prebuilt WebAssembly build install and import normally. Packages with compiled C extensions that have not been ported will not, which rules out most of the heavier scientific stack beyond what ships prebuilt.',
      },
      {
        q: 'Where does my code run?',
        a: 'In your own tab. Nothing is sent to a server, there is no account, and no execution quota. The only network traffic is the one-time download of the runtime and any packages you ask for.',
      },
    ],
    related: ['run-viewer', 'random-kit', 'regex-lab'],
  },
  {
    slug: 'string-kit',
    name: 'String Kit',
    summary: 'Raw HTML to clean Markdown, plus thirty text transforms.',
    rationale:
      'The converter is the reason to come here: paste a page’s source and get Markdown with the navigation, banners and share bars stripped out. Behind it sits a shelf of transforms for the things that waste ten minutes at a time, each one saying where it stops being safe.',
    status: 'live',
    group: 'text',
    offline: true,
    seoTitle: 'HTML to Markdown Converter + 30 Free Text Tools',
    seoDescription:
      'Paste raw HTML, get clean Markdown with navigation and banners stripped, plus thirty text transforms: case, slug, encode, escape, sort. Free and offline.',
    keywords: [
      'html to markdown',
      'markdown converter',
      'text transform tools',
      'case converter',
      'slugify',
      'url encode decode',
      'free text tools',
      'offline text tools',
    ],
    faq: [
      {
        q: 'Why convert HTML to Markdown in the browser?',
        a: 'Because the thing you are usually converting is a page you did not write, and sending it to a server to be processed is an unnecessary risk for a job that takes milliseconds locally. This runs entirely in your tab with no network requests at all.',
      },
      {
        q: 'Does it strip navigation and boilerplate?',
        a: 'Yes. That is the reason the converter exists rather than being one transform among thirty. Navigation, banners, cookie notices and share bars are removed, so what comes out is the content rather than the page.',
      },
      {
        q: 'What else is in the kit?',
        a: 'Around thirty transforms for the jobs that quietly waste ten minutes: case conversion, slugs, URL and HTML encoding, escaping, sorting, deduplication, whitespace normalisation and line operations. Each one states where it stops being safe rather than silently mangling an edge case.',
      },
    ],
    related: ['text-diff', 'regex-lab', 'doc-viewer'],
  },
  {
    slug: 'doc-viewer',
    name: 'Document Viewer',
    summary:
      'Render Markdown, HTML, video, audio, and code from GitHub or web URLs for clean sharing.',
    rationale:
      'Sharing a user manual, design draft, or demo recording with a non-technical stakeholder shouldn’t require them to navigate raw GitHub trees or decipher raw markdown. Paste any GitHub URL, raw link, or shorthand repo path to render sanitized markdown with relative images, isolated HTML in a sandboxed viewport, or responsive video/audio players, and copy an unlisted link to share.',
    status: 'live',
    group: 'text',
    offline: false,
    network:
      'Fetches document content directly from GitHub or the specified public URL in your browser. No intermediary proxy or telemetry.',
    seoTitle: 'GitHub Markdown Viewer: Render Docs, HTML & Video',
    seoDescription:
      'Paste a GitHub or raw URL and get a clean rendered page: Markdown with working images, sandboxed HTML, or a video player. Free, and the link is shareable.',
    keywords: [
      'github markdown viewer',
      'render markdown from url',
      'markdown preview online',
      'share github readme',
      'html viewer online',
      'free document viewer',
    ],
    faq: [
      {
        q: 'What can I paste in?',
        a: 'Any GitHub URL, a raw file link, a shorthand owner/repo path, or a direct URL to a Markdown, HTML, video or audio file. It works out what it is looking at and picks the right renderer.',
      },
      {
        q: 'Can I share the rendered page?',
        a: 'Yes. Copy an unlisted link and send it to someone who should not have to navigate a GitHub tree or read raw Markdown. The link encodes the source URL, so the page always renders the current version of the document.',
      },
      {
        q: 'Is the HTML it renders safe?',
        a: 'Markdown is sanitised before rendering, and raw HTML is isolated inside a sandboxed viewport rather than injected into this page. Content is fetched directly from the source in your browser, with no proxy in between and no telemetry.',
      },
    ],
    related: ['string-kit', 'chunk-visualizer', 'read-time'],
  },
  {
    slug: 'regex-lab',
    name: 'Regex Lab',
    summary: 'Match, replace, filter and explain, with a guard against the patterns that hang.',
    rationale:
      'Four questions about one piece of text: what matches, what a replacement would do, which lines survive an include and exclude list, and what the pattern actually says. Patterns shaped like a catastrophic backtrack are flagged before they run, because nothing in a browser can interrupt one that has started.',
    status: 'live',
    group: 'text',
    offline: true,
    seoTitle: 'Free Regex Tester & Explainer: Match, Replace, Filter',
    seoDescription:
      'Free regex tester that explains the pattern in English, previews replacements, filters lines, and warns about catastrophic backtracking before it hangs.',
    keywords: [
      'regex tester',
      'regex explainer',
      'regular expression tester',
      'regex replace preview',
      'catastrophic backtracking',
      'regex online free',
      'javascript regex tester',
    ],
    faq: [
      {
        q: 'What is catastrophic backtracking, and why warn about it?',
        a: 'Some patterns take exponential time on inputs that look harmless, usually from nested quantifiers like (a+)+. Once one starts in a browser there is no way to interrupt it; the tab simply stops responding. Patterns shaped this way are flagged before they are allowed to run.',
      },
      {
        q: 'Does it explain what my pattern does?',
        a: 'Yes, in English, piece by piece. That is often more useful than the match list when you have inherited a pattern someone else wrote and need to know what it was meant to do before you change it.',
      },
      {
        q: 'Which regex flavour is it?',
        a: 'JavaScript regular expressions, as implemented by your browser. Most patterns are portable, but lookbehind support, named groups and Unicode property escapes differ from PCRE and Python, so check before copying a pattern between them.',
      },
    ],
    related: ['string-kit', 'text-diff', 'random-kit'],
  },
  {
    slug: 'random-kit',
    name: 'Random Kit',
    summary: 'Numbers, lists, strings and dice, from a source you pick.',
    rationale:
      'Every other generator hides where its randomness comes from, which leaves the only two questions that matter unanswered: can I reproduce this, and is it safe to use as a secret. Here the source is the first control on the page, and both answers are stated.',
    status: 'live',
    group: 'generate',
    offline: true,
    seoTitle: 'Random Generator: Numbers, Strings & Dice, Seeded or Secure',
    seoDescription:
      'Free random generator for numbers, lists, strings, passwords and dice, where you pick the source: a seeded sequence you can reproduce, or a secure one.',
    keywords: [
      'random number generator',
      'random string generator',
      'secure password generator',
      'seeded random',
      'list shuffler',
      'dice roller',
      'free random generator',
    ],
    faq: [
      {
        q: 'Can I reproduce the same output twice?',
        a: 'Yes, if you pick the seeded source. The same seed gives the same sequence every time, which is what you want for test fixtures and reproducible sampling. The cryptographic source deliberately cannot be reproduced.',
      },
      {
        q: 'Is the output safe to use as a password or key?',
        a: 'Only when the source is set to the cryptographic one, which draws from the browser’s own secure generator. The seeded source is fast and reproducible and therefore completely unsuitable as a secret. The page says which one is active rather than leaving you to guess.',
      },
      {
        q: 'Does anything leave my browser?',
        a: 'No. There are no network requests at all, which matters more here than almost anywhere else: a generated secret that was transmitted to a server is not a secret.',
      },
    ],
    related: ['regex-lab', 'python-runner', 'string-kit'],
  },
  {
    slug: 'read-time',
    name: 'Read Time',
    summary: 'How long to read, and how long to say, measured from a real voice.',
    rationale:
      'A word count against a published rate gets you close. Speaking rate varies by more than double across the voices on one machine, so this drives the browser’s own speech engine, watches its progress events, and fits the real rate in about two seconds regardless of how long the text is.',
    status: 'live',
    group: 'text',
    offline: true,
    seoTitle: 'Read Time Calculator: Reading & Speaking Time',
    seoDescription:
      'Estimate reading and speaking time for any text. Rather than a published words-per-minute rate, it measures your browser’s speech engine and fits the real one.',
    keywords: [
      'reading time calculator',
      'speech time calculator',
      'words per minute',
      'speaking time estimator',
      'script timer',
      'free reading time tool',
    ],
    faq: [
      {
        q: 'Why not just divide by 200 words per minute?',
        a: 'Because speaking rate varies by more than double across the voices available on a single machine, so a published constant is wrong for whichever voice you will actually use. This drives the browser’s speech engine, watches its progress events and fits the real rate.',
      },
      {
        q: 'How long does the measurement take?',
        a: 'About two seconds, regardless of how long the text is. It fits the rate from a sample rather than reading the whole thing aloud.',
      },
      {
        q: 'What is it useful for?',
        a: 'Timing a talk or a script against a slot, estimating how long a voiceover will run before recording it, and putting an honest reading time on an article instead of a guessed one.',
      },
    ],
    related: ['string-kit', 'doc-viewer', 'rest-reminder'],
  },
  {
    slug: 'rest-reminder',
    name: 'Rest Reminder',
    summary: 'A break clock that still fires when the window is minimised.',
    rationale:
      'Browser timers stop counting the moment a window is minimised, which is exactly when a break reminder has to work. This one keeps its deadline.',
    status: 'live',
    group: 'runtime',
    offline: true,
    seoTitle: 'Free Break Reminder That Still Fires When Minimised',
    seoDescription:
      'A break and rest timer that keeps its deadline after you minimise the window, which is exactly when ordinary browser timers stop counting. Free, no install.',
    keywords: [
      'break reminder',
      'rest timer',
      'pomodoro timer browser',
      'eye strain reminder',
      '20-20-20 rule timer',
      'background timer',
      'free break timer',
    ],
    faq: [
      {
        q: 'Why do other browser timers fail when minimised?',
        a: 'Browsers throttle or suspend timers in a backgrounded tab to save power, so a countdown written the obvious way simply stops. That is precisely the moment a break reminder has to work, so this one holds a real deadline and checks against the clock instead of counting ticks.',
      },
      {
        q: 'Will it notify me if I am in another application?',
        a: 'Yes, if you allow notifications. The reminder fires against the wall clock, so it arrives on time whether the tab is in front, behind another window or minimised entirely.',
      },
      {
        q: 'Does it need an account or an install?',
        a: 'Neither. It is a page, it runs entirely in your browser, and nothing about your schedule leaves the tab.',
      },
    ],
    related: ['read-time', 'random-kit', 'python-runner'],
  },
  {
    slug: 'context-budget',
    name: 'Context Budgeter',
    summary: 'Model a context window as a budget across system, tools, and history.',
    rationale:
      'Shows what actually fits: allocate a window between system prompt, tool schemas, retrieved chunks, and conversation history.',
    status: 'planned',
    group: 'tokens',
    offline: true,
    keywords: ['context window budget', 'llm context planning', 'prompt budget'],
  },
  {
    slug: 'json-schema-forge',
    name: 'JSON Schema Forge',
    summary: 'Turn sample JSON into a strict tool-use schema.',
    rationale:
      'Structured-output schemas are tedious to hand-write. Paste representative JSON, get a tightened schema with enums and required fields inferred.',
    status: 'planned',
    group: 'data',
    offline: true,
    keywords: ['json schema generator', 'tool use schema', 'structured output schema'],
  },
] as const;

export const TOOL_GROUPS: Record<ToolEntry['group'], string> = {
  tokens: 'Tokens & Cost',
  prompt: 'Prompt Engineering',
  data: 'Structured Data',
  text: 'Text Processing',
  protocol: 'Protocol & Agents',
  runtime: 'Run Code',
  generate: 'Generators',
};

/** Look a tool up by slug, or `undefined` when it is not registered. */
export function findTool(slug: string): ToolEntry | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

/**
 * The live tools a given tool points at, in registry order.
 *
 * Planned entries are dropped rather than rendered as dead cards, so a
 * `related` list can name a tool before it ships without the cross-link strip
 * growing a hole.
 */
export function relatedTools(tool: ToolEntry): readonly ToolEntry[] {
  return (tool.related ?? [])
    .map(findTool)
    .filter((t): t is ToolEntry => t !== undefined && t.status === 'live');
}
