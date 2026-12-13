"use client";

import { ArrowUp, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { PRESETS } from "@/lib/presets";
import type { ServiceId } from "@/lib/types";

const EXAMPLES: { service: ServiceId; niche: string; city: string }[] = [
  { service: "chatbot", niche: "auto repair shops", city: "Austin, TX" },
  { service: "booking", niche: "dental clinics", city: "Lahore" },
  { service: "website", niche: "restaurants", city: "Leeds" },
];

const slot = "h-11 rounded-lg border border-line-2 bg-white font-medium text-ink hover:border-ink/40";

export function SearchBox() {
  const router = useRouter();
  const id = useId();
  const [mode, setMode] = useState<"market" | "company">("market");
  const [service, setService] = useState<ServiceId>("chatbot");
  const [niche, setNiche] = useState("auto repair shops");
  const [city, setCity] = useState("Austin, TX");
  const [company, setCompany] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams({ service, niche: niche.trim(), city: city.trim() });
    if (mode === "company") q.set("company", company.trim());
    router.push(`/run?${q}`);
  }

  const tab = (value: typeof mode, label: string) => (
    <button
      type="button"
      aria-pressed={mode === value}
      onClick={() => setMode(value)}
      className={`min-h-11 whitespace-nowrap rounded-lg px-3 text-sm font-medium ${mode === value ? "bg-hover text-ink" : "text-muted hover:text-ink"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="mx-auto w-full max-w-[720px]">
      <form onSubmit={submit} className="rounded-2xl border border-line bg-white p-3 text-left shadow-float">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-3 px-2 pb-5 pt-3 text-[17px] text-ink-2">
          <label htmlFor={`${id}-s`}>I sell</label>
          <span className="relative">
            <select id={`${id}-s`} value={service} onChange={(e) => setService(e.target.value as ServiceId)} className={`${slot} [field-sizing:content] appearance-none pl-3 pr-9`}>
              {Object.values(PRESETS).map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
            <ChevronDown size={16} aria-hidden className="pointer-events-none absolute right-3 top-3.5 text-muted" />
          </span>
          <label htmlFor={`${id}-n`}>to</label>
          <input id={`${id}-n`} required minLength={2} maxLength={60} value={niche} onChange={(e) => setNiche(e.target.value)} className={`${slot} w-[168px] px-3`} />
          <label htmlFor={`${id}-c`}>in</label>
          <input id={`${id}-c`} required minLength={2} maxLength={60} value={city} onChange={(e) => setCity(e.target.value)} className={`${slot} w-[132px] px-3`} />
          {mode === "company" && (
            <span className="flex w-full flex-wrap items-center gap-2.5">
              <label htmlFor={`${id}-w`}>and I want to check</label>
              <input id={`${id}-w`} required placeholder="theirwebsite.com" value={company} onChange={(e) => setCompany(e.target.value)} className={`${slot} min-w-52 flex-1 px-3 placeholder:font-normal placeholder:text-muted`} />
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <div className="flex gap-1" role="group" aria-label="Search type">
            {tab("market", "Find leads")}
            {tab("company", "Check one company")}
          </div>
          <button className="flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-ink px-4 sm:w-auto text-sm font-medium text-white hover:bg-black">
            {mode === "market" ? "Find leads" : "Check company"} <ArrowUp size={16} aria-hidden />
          </button>
        </div>
      </form>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
        {EXAMPLES.map((e) => (
          <button
            key={e.niche + e.city}
            type="button"
            onClick={() => { setMode("market"); setService(e.service); setNiche(e.niche); setCity(e.city); }}
            className="min-h-11 rounded-full border border-ink/10 bg-white/60 px-4 text-ink-2 hover:bg-white"
          >
            {e.niche[0].toUpperCase() + e.niche.slice(1)} in {e.city}
          </button>
        ))}
      </div>
    </div>
  );
}
