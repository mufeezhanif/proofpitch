"use client";

import { Clock, FlaskConical, KanbanSquare, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { savedRuns, type SavedRun } from "@/lib/use-run";
import { Logo } from "./Logo";

export function Sidebar({ query, refresh }: { query: string; refresh: string }) {
  const [runs, setRuns] = useState<SavedRun[]>([]);
  useEffect(() => setRuns(savedRuns()), [refresh, query]);
  const item = (active: boolean) => `flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-sm lg:min-h-9 ${active ? "bg-ink/[0.06] font-medium text-ink" : "text-ink-2 hover:bg-hover"}`;

  return (
    <nav aria-label="Runs" className="flex items-center gap-3 border-b border-line bg-canvas px-4 py-2 lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:items-stretch lg:border-b-0 lg:border-r lg:px-3 lg:py-3">
      <div className="lg:px-1.5"><Logo /></div>
      <Link href="/" className="ml-auto flex min-h-11 items-center gap-2 rounded-lg border border-line-2 bg-white px-3 text-sm font-medium hover:bg-hover lg:ml-0"><Plus size={16} aria-hidden /> New search</Link>
      <div className="hidden lg:block">
        <Link href="/pipeline" aria-current={query === "pipeline" ? "page" : undefined} className={`${item(query === "pipeline")} mt-2`}><KanbanSquare size={15} aria-hidden className="text-muted" /> Pipeline</Link>
        <p className="px-2.5 pb-1 pt-3 text-xs font-medium text-muted">Your runs</p>
        {runs.map((r) => (
          <Link key={r.query} href={`/run?${r.query}`} aria-current={r.query === query ? "page" : undefined} className={item(r.query === query)}><Clock size={15} aria-hidden className="shrink-0 text-muted" /><span className="truncate">{r.label}</span></Link>
        ))}
        {!runs.length && <p className="px-2.5 py-1 text-[13px] leading-5 text-muted">Finished runs are saved in this browser.</p>}
        <Link href="/run?sample=1" aria-current={query === "sample=1" ? "page" : undefined} className={item(query === "sample=1")}><FlaskConical size={15} aria-hidden className="text-muted" /> Sample run</Link>
      </div>
    </nav>
  );
}
