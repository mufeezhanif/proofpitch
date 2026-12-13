import { ArrowDown } from "lucide-react";
import type { Lead } from "@/lib/types";

export function Turnaround({ lead, onPick }: { lead: Lead; onPick: (id: string) => void }) {
  const byId = new Map(lead.evidence.map((e) => [e.id, e]));
  return (
    <section aria-labelledby="plan-h" className="mt-14 border-t border-line pt-10">
      <h2 id="plan-h" className="font-display text-[26px] font-medium tracking-[-0.025em]">How you turn it around</h2>
      <ol className="mt-6 grid gap-4 md:grid-cols-3">
        {lead.plan.map((s) => (
          <li key={s.when} className="flex flex-col rounded-xl border border-line">
            <div className="p-5">
              <p className="text-[13px] font-medium text-muted">{s.when}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {s.fixes.map((f) => byId.get(f)).filter((e) => !!e).filter((e, i, all) => all.findIndex((x) => x.theme === e.theme) === i).map((e) => (
                  <li key={e.id}><button onClick={() => onPick(e.id)} className="min-h-7 rounded-md bg-pain-soft px-2 text-left text-[13px] font-medium text-pain hover:bg-pain hover:text-white">{e.theme}</button></li>
                ))}
              </ul>
            </div>
            <div className="relative mt-auto rounded-b-xl border-t border-line bg-fix-soft p-5 pt-6">
              <span aria-hidden className="absolute -top-3.5 left-5 grid size-7 place-items-center rounded-full border border-line bg-white text-fix"><ArrowDown size={14} /></span>
              <p className="text-[16px] leading-6 text-ink">{s.action}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
