import { emphasize } from '../../lib/emphasis';

/**
 * A line of copy with its key phrases picked out. See `lib/emphasis.ts` for
 * how the phrases are named and matched.
 *
 * ## Why these are links and not bold
 *
 * Mid-sentence bolding is the most recognisable fingerprint of generated
 * prose, and it is also inert: it shouts a phrase at the reader and then
 * gives them nowhere to go with it. A phrase worth picking out is almost
 * always a phrase with a page behind it, so `links` maps a phrase to its
 * destination and it is set as a link instead — a dashed accent underline,
 * which reads as deliberate at body size without turning the paragraph into
 * a row of blue text.
 *
 * A phrase with no destination renders as plain text. That is the point: if
 * there is nothing to point at, the emphasis was decoration.
 *
 * Usable from Astro as well as React: with no `client:` directive it renders
 * to static HTML.
 */
export default function Emph({
  text,
  phrases,
  links,
}: {
  text: string;
  phrases?: readonly string[];
  /** Phrase, exactly as it appears in `text`, to the href it should link to. */
  links?: Readonly<Record<string, string>>;
}): React.ReactElement {
  return (
    <>
      {emphasize(text, phrases).map((run, i) => {
        const to = run.key ? links?.[run.text] : undefined;
        return to ? (
          <a key={i} href={to} className="emph-link">
            {run.text}
          </a>
        ) : (
          run.text
        );
      })}
    </>
  );
}
