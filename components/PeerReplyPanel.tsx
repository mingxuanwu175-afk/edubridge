import type { CheckedPick } from "@/lib/peer-link";
import type { UiCopy } from "@/lib/types";
import { fillTemplate } from "@/lib/viewmodel";

interface Props {
  copy: UiCopy["peer"];
  boardName: string;
  checkpoints: ReadonlyArray<{ id: string; name: string }>;
  picks: readonly CheckedPick[];
  /** on /peer there is no draft to check quotes against: no quote is shown, only where to see them */
  withQuotes: boolean;
}

/**
 * F18 the author's view of a classmate's reply (design §4.1). Only the picks and, on the board
 * page, the quotes found word for word in the author's current draft. It writes nothing: no
 * checklist mark, count, progress bar or "can I submit" changes, and closing it keeps nothing.
 */
export function PeerReplyPanel({ copy, boardName, checkpoints, picks, withQuotes }: Props) {
  const byCp = new Map(picks.map((p) => [p.cp, p]));
  return (
    <section className="card p-4">
      <h2 className="text-lg font-black text-ink">{fillTemplate(copy.reply_heading_template, { board: boardName })}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">{copy.reply_not_tool}</p>
      <ul className="mt-3 flex flex-col gap-3">
        {checkpoints.map((cp) => {
          const p = byCp.get(cp.id);
          return (
            <li key={cp.id} className="rounded-xl border-2 border-line px-3 py-2">
              <p className="font-extrabold text-ink">{cp.name}</p>
              <p className="text-sm text-muted">{!p ? copy.reply_unpicked : p.pick === "found" ? copy.reply_found : copy.reply_not_found}</p>
              {withQuotes && p?.quote && (
                <p className="mt-1 text-sm text-ink">
                  <span className="text-muted">{copy.reply_quote_label}</span> <span className="whitespace-pre-wrap">{p.quote}</span>
                </p>
              )}
              {withQuotes && p?.quoteMissing && <p className="mt-1 text-sm text-muted">{copy.reply_quote_missing}</p>}
            </li>
          );
        })}
      </ul>
      {!withQuotes && <p className="mt-3 text-sm leading-relaxed text-muted">{copy.reply_open_in_board}</p>}
    </section>
  );
}
