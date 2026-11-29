import { useMemo, type Ref } from 'react';
import { syntaxClasses, syntaxRuns, SYNTAX_CLASS } from '../latex/highlight';

interface Props {
  text: string;
  /** Characters from this index on are marked incorrect. */
  correct?: number;
  /** Characters before this index are dimmed (hint progress). */
  dimBefore?: number;
  selStart?: number;
  selEnd?: number;
  /** Where to place the caret anchor, if any. */
  caretAt?: number;
  anchorRef?: Ref<HTMLSpanElement>;
}

/** LaTeX source with restrained syntax colouring and correctness/selection marks. */
export function SourceText({ text, correct = text.length, dimBefore = 0, selStart = 0, selEnd = 0, caretAt, anchorRef }: Props) {
  const classes = useMemo(() => syntaxClasses(text), [text]);
  const cuts = [...new Set([0, correct, dimBefore, selStart, selEnd, caretAt ?? 0, text.length])]
    .filter((x) => x >= 0 && x <= text.length)
    .sort((a, b) => a - b);

  const parts: React.ReactNode[] = [];
  for (let i = 0; i < cuts.length; i++) {
    const from = cuts[i];
    if (from === caretAt) parts.push(<span key="anchor" ref={anchorRef} className="anchor" />);
    const to = cuts[i + 1];
    if (to === undefined || to === from) continue;
    const state = from >= correct ? 'bad' : 'ok';
    const sel = selStart !== selEnd && from >= selStart && to <= selEnd ? ' sel' : '';
    const dim = to <= dimBefore ? ' dim' : '';
    for (const run of syntaxRuns(classes, from, to)) {
      parts.push(
        <span key={`${run.from}`} className={`${state}${sel}${dim} ${SYNTAX_CLASS[run.syntax]}`}>
          {text.slice(run.from, run.to)}
        </span>,
      );
    }
  }
  return <>{parts}</>;
}
