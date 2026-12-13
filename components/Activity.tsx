import { Check, FileText, PenLine, Search, type LucideIcon } from "lucide-react";
import type { LogLine, StepId, ToolTag } from "@/lib/types";

const TOOL: Record<ToolTag, { Icon: LucideIcon; label: string }> = {
  SEARCH: { Icon: Search, label: "Olostep search" },
  SCRAPE: { Icon: FileText, label: "Olostep scrape" },
  CHECK: { Icon: Check, label: "Check" },
  WRITE: { Icon: PenLine, label: "Write" },
};

const STEPS: { id: StepId; label: string }[] = [
  { id: "find", label: "Find complaints" },
  { id: "audit", label: "Check the business" },
  { id: "listen", label: "Read social and reviews" },
  { id: "write", label: "Write pitches" },
];

export type StepStates = Partial<Record<StepId, "active" | "done">>;

export function Steps({ steps }: { steps: StepStates }) {
  return (
    <ol className="flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
      {STEPS.map(({ id, label }) => {
        const s = steps[id];
        return (
          <li key={id} aria-current={s === "active" ? "step" : undefined} className={`flex items-center gap-2 font-medium ${s ? "text-ink" : "text-muted"}`}>
            <span aria-hidden className={`grid size-[18px] place-items-center rounded-full border ${s === "done" ? "border-fix bg-fix text-white" : s === "active" ? "border-pain-mark" : "border-line-2"}`}>
              {s === "done" ? <Check size={11} strokeWidth={3} /> : s === "active" ? <span className="pulse-dot size-2 rounded-full bg-pain-mark" /> : null}
            </span>
            {label}<span className="sr-only">{s === "done" ? ", done" : s === "active" ? ", in progress" : ", waiting"}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function Activity({ log, busy }: { log: LogLine[]; busy: boolean }) {
  return (
    <ol className="flex flex-col gap-4 p-4">
      {busy && <li className="flex items-center gap-2 text-[13px] text-muted"><span className="pulse-dot size-2 rounded-full bg-pain-mark" aria-hidden /> Working</li>}
      {[...log].reverse().map((l, i) => {
        const { Icon, label } = TOOL[l.tool];
        return (
          <li key={log.length - i} className="rise flex gap-3">
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-lg border border-line bg-white text-ink-2"><Icon size={14} /></span>
            <div className="min-w-0 text-[13px] leading-5">
              <p className="break-words text-ink">{l.text}</p>
              <p className="text-muted">{label}{l.credits ? `, ${l.credits} credit${l.credits > 1 ? "s" : ""}` : ""}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
