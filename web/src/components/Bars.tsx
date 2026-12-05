import { fmtNumber, fmtTime } from '../lib/format';
import type { TermCount } from '../lib/types';

/** Time histogram as accessible buttons: each bar has a text label and can apply a time filter. */
export function TimeBars({ buckets, onSelect }: { buckets: { ts: string; count: number }[]; onSelect?: (from: string, to: string) => void }) {
  const max = Math.max(1, ...buckets.map((b) => b.count));
  const total = buckets.reduce((s, b) => s + b.count, 0);
  if (buckets.length === 0) return <p className="text-sm text-muted">No data for this range.</p>;
  const step = buckets.length > 1 ? new Date(buckets[1]!.ts).getTime() - new Date(buckets[0]!.ts).getTime() : 60_000;
  return (
    <figure>
      <div role="group" aria-label="Events over time" className="flex h-40 items-end gap-px">
        {buckets.map((b) => {
          const label = `${fmtTime(b.ts)}: ${fmtNumber(b.count)} events`;
          return (
            <button key={b.ts} type="button" title={label} aria-label={label} disabled={!onSelect}
              onClick={() => onSelect?.(b.ts, new Date(new Date(b.ts).getTime() + step).toISOString())}
              className="group flex h-full min-w-0 flex-1 items-end">
              <span className="w-full rounded-t-sm bg-primary/70 group-hover:bg-primary" style={{ height: `${b.count === 0 ? 0 : Math.max(2, (b.count / max) * 100)}%` }} />
            </button>
          );
        })}
      </div>
      <figcaption className="mt-2 flex justify-between text-xs text-muted">
        <span>{fmtTime(buckets[0]!.ts)}</span>
        <span>{fmtNumber(total)} events · peak {fmtNumber(max)} per bucket</span>
        <span>{fmtTime(buckets[buckets.length - 1]!.ts)}</span>
      </figcaption>
    </figure>
  );
}

export function TermBars({ items, onSelect, label }: { items: TermCount[]; onSelect?: (term: string) => void; label: string }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  if (items.length === 0) return <p className="text-sm text-muted">No data for this range.</p>;
  return (
    <ul aria-label={label} className="space-y-1.5">
      {items.map((i) => (
        <li key={i.term}>
          <button type="button" onClick={() => onSelect?.(i.term)} className="group block w-full text-left">
            <span className="flex justify-between text-xs">
              <span className="truncate font-mono group-hover:text-primary">{i.term}</span>
              <span className="text-muted">{fmtNumber(i.count)}</span>
            </span>
            <span className="mt-0.5 block h-1.5 rounded bg-elevated">
              <span className="block h-full rounded bg-primary/70" style={{ width: `${(i.count / max) * 100}%` }} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
