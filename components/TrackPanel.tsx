"use client";

import { CalendarClock, KanbanSquare, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { dueLabel, readPipeline, STAGES, stagePatch, track, update, type Stage, type Tracked } from "@/lib/pipeline-store";
import type { Lead } from "@/lib/types";

export function TrackPanel({ lead, market, link }: { lead: Lead; market: string; link: string }) {
  const [item, setItem] = useState<Tracked>();
  useEffect(() => setItem(readPipeline().find((t) => t.id === lead.id)), [lead.id]);

  if (!item)
    return (
      <button onClick={() => setItem(track(lead, market, link))} className="flex min-h-11 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-black">
        <Plus size={16} aria-hidden /> Add to pipeline
      </button>
    );
  const due = dueLabel(item.followUp);
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <label className="sr-only" htmlFor="stage">Stage</label>
      <select id="stage" value={item.stage} onChange={(e) => setItem(update(item.id, stagePatch(e.target.value as Stage)))} className="h-11 rounded-lg border border-line-2 bg-white px-3 font-medium">
        {STAGES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <label className={`flex h-11 items-center gap-2 rounded-lg border px-3 ${due.urgent ? "border-pain/30 bg-pain-soft text-pain" : "border-line-2 text-ink-2"}`}>
        <CalendarClock size={15} aria-hidden /> <span className="sr-only">Follow-up date</span>
        <input type="date" value={item.followUp} onChange={(e) => setItem(update(item.id, { followUp: e.target.value }))} className="bg-transparent" />
      </label>
      <Link href="/pipeline" className="flex h-11 items-center gap-2 rounded-lg border border-line-2 px-3 font-medium hover:bg-hover"><KanbanSquare size={15} aria-hidden /> Pipeline</Link>
    </div>
  );
}
