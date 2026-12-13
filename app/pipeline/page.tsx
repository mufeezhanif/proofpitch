"use client";

import { CalendarClock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { dueLabel, readPipeline, STAGES, stagePatch, update, type Tracked } from "@/lib/pipeline-store";

export default function Pipeline() {
  const [items, setItems] = useState<Tracked[]>([]);
  useEffect(() => setItems(readPipeline()), []);
  const due = items.filter((t) => t.stage === "Contacted" && dueLabel(t.followUp).urgent).length;
  const move = (t: Tracked, stage: Tracked["stage"]) => { update(t.id, stagePatch(stage)); setItems(readPipeline()); };

  return (
    <div className="min-h-dvh lg:flex">
      <Sidebar query="pipeline" refresh="pipeline" />
      <main className="min-w-0 flex-1">
        <header className="border-b border-line px-6 py-5">
          <h1 className="font-display text-2xl font-medium tracking-[-0.025em]">Pipeline</h1>
          <p className="mt-1 text-sm text-muted">{items.length} leads tracked. {due ? `${due} follow-up${due > 1 ? "s" : ""} due.` : "No follow-ups due."} Saved in this browser.</p>
        </header>
        {!items.length && <p className="px-6 py-10 text-sm text-muted">Open a lead and press Add to pipeline. <Link href="/run?sample=1" className="font-medium text-ink underline">Open the sample run</Link></p>}
        <div className="grid gap-3 overflow-x-auto p-4 lg:grid-cols-5">
          {STAGES.map((stage) => {
            const col = items.filter((t) => t.stage === stage);
            return (
              <section key={stage} aria-label={stage} className="min-w-56 rounded-xl bg-canvas p-2">
                <h2 className="flex items-center justify-between px-2 py-2 text-sm font-semibold">{stage}<span className="font-normal text-muted">{col.length}</span></h2>
                <ul className="space-y-2">
                  {col.map((t) => {
                    const d = dueLabel(t.followUp);
                    return (
                      <li key={t.id} className="rise rounded-lg border border-line bg-white p-3 shadow-card">
                        <Link href={t.link} className="block text-sm font-medium hover:underline">{t.name}</Link>
                        <p className="mt-0.5 text-[13px] leading-5 text-ink-2">{t.theme}</p>
                        <p className="mt-2 flex items-center justify-between text-xs text-muted"><span>{t.market}</span><span className="tabular-nums">Need {t.score}</span></p>
                        {stage === "Contacted" && <p className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${d.urgent ? "text-pain" : "text-muted"}`}><CalendarClock size={13} aria-hidden /> {d.text}</p>}
                        <label className="sr-only" htmlFor={`m-${t.id}`}>Move {t.name}</label>
                        <select id={`m-${t.id}`} value={t.stage} onChange={(e) => move(t, e.target.value as Tracked["stage"])} className="mt-2 h-9 w-full rounded-md border border-line px-2 text-[13px]">
                          {STAGES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
