import type { Evidence } from "@/lib/types";

/** Shows where the need score comes from: one segment per fact, coral for customers, teal for the website. */
export function ScoreBar({ evidence, score, onPick }: { evidence: Evidence[]; score: number; onPick: (id: string) => void }) {
  const said = evidence.filter((e) => e.kind !== "website" && e.kind !== "listing");
  const site = evidence.filter((e) => e.kind === "website" || e.kind === "listing");
  const total = (list: Evidence[]) => list.reduce((n, e) => n + e.weight, 0);
  const scale = Math.max(100, total(evidence));
  const key = (color: string, label: string, n: number) => (
    <span className="flex items-center gap-2"><span aria-hidden className={`size-2.5 rounded-[3px] ${color}`} />{label} <span className="font-medium tabular-nums text-ink">{n}</span></span>
  );

  return (
    <div className="w-full max-w-[400px]">
      <p className="flex items-baseline justify-between text-[13px] text-muted">Need score <span><span className="font-display text-[34px] font-medium leading-none tracking-[-0.03em] text-ink tabular-nums">{score}</span> of 100</span></p>
      <div className="mt-2.5 flex h-3 gap-0.5 rounded bg-hover" role="group" aria-label="Score by fact">
        {[...said, ...site].map((e) => (
          <button
            key={e.id} onClick={() => onPick(e.id)} title={`${e.theme}: +${e.weight}`} aria-label={`${e.theme}, ${e.weight} points`}
            className={`relative h-full first:rounded-l last:rounded-r after:absolute after:-inset-y-2 after:inset-x-0 hover:brightness-90 ${e.kind === "website" || e.kind === "listing" ? "bg-data-site" : "bg-data-customer"}`}
            style={{ width: `${(e.weight / scale) * 100}%` }}
          />
        ))}
      </div>
      <p className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
        {said.length > 0 && key("bg-data-customer", "From customers", total(said))}
        {site.length > 0 && key("bg-data-site", "From their web presence", total(site))}
      </p>
    </div>
  );
}
