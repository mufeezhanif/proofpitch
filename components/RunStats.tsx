import { Globe } from "lucide-react";
import type { RunState } from "@/lib/use-run";

export function RunStats({ run }: { run: RunState }) {
  const sum = (k: "pages" | "removed") => run.log.reduce((n, l) => n + (l[k] ?? 0), 0);
  const stats = [
    ["Businesses found", run.leads.length],
    ["Public pages read", sum("pages")],
    ["Facts kept", run.leads.reduce((n, l) => n + l.evidence.length, 0)],
    ["Unproven claims removed", sum("removed")],
  ] as const;
  return (
    <dl className="grid grid-cols-2 border-b border-line sm:grid-cols-4">
      {stats.map(([label, n], i) => (
        <div key={label} className={`flex flex-col-reverse justify-end px-4 py-4 ${i % 2 ? "border-l border-line" : ""} ${i === 2 ? "sm:border-l" : ""} ${i > 1 ? "border-t border-line sm:border-t-0" : ""}`}>
          <dt className="text-[13px] leading-5 text-muted">{label}</dt>
          <dd className="font-display text-[28px] font-medium leading-9 tracking-[-0.03em] tabular-nums">{n}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Shows which public page the agent touched last while a run is live. */
export function NowReading({ run }: { run: RunState }) {
  const last = [...run.log].reverse().find((l) => l.url);
  const busy = run.leads.find((l) => ["listening", "writing", "auditing"].includes(l.status));
  return (
    <div className="relative overflow-hidden border-b border-line bg-canvas px-4 py-2.5 text-[13px]">
      <p className="flex items-center gap-2">
        <Globe size={14} aria-hidden className="shrink-0 text-muted" />
        <span className="truncate font-medium">{last?.url?.replace(/^https?:\/\/(www\.)?/, "") ?? "Searching public reviews"}</span>
        {busy && <span className="ml-auto hidden shrink-0 text-muted sm:block">{busy.status === "writing" ? "Writing to" : "Reading about"} {busy.name}</span>}
      </p>
      <span aria-hidden className="scan absolute bottom-0 left-0 h-0.5 w-1/3 bg-gradient-to-r from-pain-mark to-fix-mark" />
    </div>
  );
}
