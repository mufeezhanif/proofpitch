"use client";

import { Download, Play, RotateCw } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { toCsv } from "@/lib/csv";
import { PRESETS } from "@/lib/presets";
import type { RunInput, ServiceId } from "@/lib/types";
import { useRun } from "@/lib/use-run";
import { Activity, Steps } from "./Activity";
import { LeadTable } from "./LeadTable";
import { LeadView } from "./LeadView";
import { NowReading, RunStats } from "./RunStats";
import { Sidebar } from "./Sidebar";

export function RunScreen() {
  const params = useSearchParams();
  const router = useRouter();
  const leadId = params.get("lead");
  const sample = params.has("sample");

  const { input, query, label } = useMemo(() => {
    if (sample) return { input: null, query: "sample=1", label: "Dental clinics in Lahore" };
    const service = (params.get("service") ?? "website") as ServiceId;
    const companyUrl = params.get("company") ?? undefined;
    const i: RunInput = { service: service in PRESETS ? service : "website", niche: params.get("niche") ?? "", city: params.get("city") ?? "", companyUrl };
    const q = new URLSearchParams({ service: i.service, niche: i.niche, city: i.city, ...(companyUrl ? { company: companyUrl } : {}) }).toString();
    return { input: i, query: q, label: companyUrl ?? `${i.niche.charAt(0).toUpperCase()}${i.niche.slice(1)} in ${i.city}` };
  }, [params, sample]);

  const run = useRun(input, query, label, sample && !leadId);
  const [filter, setFilter] = useState<"all" | "ready" | "skipped">("all");
  const lead = run.leads.find((l) => l.id === leadId && l.status === "ready");
  const ready = run.leads.filter((l) => l.status === "ready").length;
  const shown = run.leads.filter((l) => filter === "all" || (filter === "ready" ? l.status === "ready" : l.status === "skipped" || l.status === "failed"));
  const counts = { all: run.leads.length, ready, skipped: run.leads.filter((l) => l.status === "skipped" || l.status === "failed").length };

  function download() {
    const url = URL.createObjectURL(new Blob(["\ufeff", toCsv(run.leads)], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "proofpitch-leads.csv" }).click();
    URL.revokeObjectURL(url);
  }
  const action = "flex min-h-11 items-center gap-2 rounded-lg border border-line-2 px-3.5 text-sm font-medium hover:bg-hover";
  const open = (id?: string) => router.push(`/run?${query}${id ? `&lead=${encodeURIComponent(id)}` : ""}`);
  const summary = run.status === "running"
    ? run.leads.length ? `Checking ${run.leads.length} businesses` : "Looking for unhappy customers"
    : `${ready} of ${run.leads.length} worth pitching`;

  return (
    <div className="min-h-dvh lg:flex">
      <Sidebar query={query} refresh={run.status} />
      <main className="min-w-0 flex-1">
        {sample && <p className="border-b border-line bg-fix-soft px-4 py-2 text-center text-[13px] text-fix">Sample data. These businesses and reviews are invented, and nothing is being fetched. <Link href="/" className="font-medium underline">Run a live search</Link></p>}
        {lead ? (
          <LeadView key={lead.id} lead={lead} onBack={() => open()} market={label} href={`/run?${query}&lead=${encodeURIComponent(lead.id)}`} />
        ) : (
          <div className="xl:flex">
            <section className="min-w-0 flex-1">
              <header className="border-b border-line px-4 py-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="font-display text-2xl font-medium tracking-[-0.025em]">{label}</h1>
                    <p className="mt-1 text-sm text-muted" role="status">{summary}{input ? `, selling ${PRESETS[input.service].label}` : ""}{run.credits ? `. ${run.credits} Olostep credits used` : ""}</p>
                  </div>
                  {run.status !== "running" && (
                    <div className="flex gap-2">
                      <button onClick={run.restart} className={action}>{sample ? <><Play size={15} aria-hidden /> Replay</> : <><RotateCw size={15} aria-hidden /> Run again</>}</button>
                      {ready > 0 && <button onClick={download} className={action}><Download size={15} aria-hidden /> Export CSV</button>}
                    </div>
                  )}
                </div>
                <div className="mt-5"><Steps steps={run.steps} /></div>
              </header>
              {run.error && (
                <div role="alert" className="m-4 rounded-xl border border-pain/25 bg-pain-soft p-4 text-sm sm:m-6">
                  <p className="font-medium text-pain">{run.error}</p>
                  <Link href="/run?sample=1" className="mt-1 inline-flex min-h-11 items-center font-medium underline">Open the sample run</Link>
                </div>
              )}
              {run.status === "running" && <NowReading run={run} />}
              {run.leads.length > 0 && <RunStats run={run} />}
              {run.leads.length > 0 && (
                <div role="group" aria-label="Filter leads" className="flex gap-1 border-b border-line px-3 py-1.5">
                  {(["all", "ready", "skipped"] as const).map((f) => (
                    <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`min-h-11 rounded-lg px-3 text-sm font-medium sm:min-h-9 ${filter === f ? "bg-hover text-ink" : "text-muted hover:text-ink"}`}>
                      {{ all: "All", ready: "Pitch ready", skipped: "Skipped" }[f]} <span className="ml-1 tabular-nums text-muted">{counts[f]}</span>
                    </button>
                  ))}
                </div>
              )}
              {run.leads.length > 0 && !shown.length && <p className="px-4 py-10 text-sm text-muted">{run.status === "running" ? "Nothing here yet. The agent is still working." : "No leads in this view."}</p>}
              {run.leads.length > 0 ? <LeadTable leads={shown} onOpen={open} caption={`Leads: ${label}`} /> : run.status === "running" && (
                <div role="status" aria-label="Looking for unhappy customers">
                  {[0, 1, 2, 3, 4].map((i) => <div key={i} className="flex h-14 items-center gap-3 border-b border-line px-4"><span className="pulse-dot size-7 rounded-lg bg-hover" /><span className="pulse-dot h-3 w-48 rounded bg-hover" /></div>)}
                </div>
              )}
            </section>
            <aside aria-label="Agent activity" className="border-t border-line bg-canvas xl:sticky xl:top-0 xl:h-dvh xl:w-[320px] xl:shrink-0 xl:overflow-y-auto xl:border-l xl:border-t-0">
              <h2 className="sticky top-0 border-b border-line bg-canvas px-4 py-3.5 text-sm font-semibold">Agent activity</h2>
              <Activity log={run.log} busy={run.status === "running"} />
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
