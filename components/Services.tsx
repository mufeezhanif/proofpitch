"use client";

import { Check, Quote } from "lucide-react";
import { useRef, useState } from "react";
import { PRESETS } from "@/lib/presets";
import type { ServiceId } from "@/lib/types";

const DETAIL: Record<ServiceId, { title: string; quote: [string, string, string]; theme: string; checks: string[] }> = {
  website: { title: "Website redesigns", quote: ["Nice people, but the ", "website is unusable on a phone", ". I gave up looking for their hours."], theme: "Outdated website", checks: ["Phone layout", "Age of the copyright notice", "Leftover placeholder text", "Secure connection", "Tap-to-call or contact form"] },
  booking: { title: "Online booking", quote: ["I ", "called four days in a row to get an appointment", ". Took my kids somewhere else."], theme: "Hard to book", checks: ["Booking link or widget", "Appointment request form", "Tap-to-call number"] },
  chatbot: { title: "AI chat assistants", quote: ["Pipe burst on a Saturday. ", "Nobody answered until Monday", "."], theme: "No after-hours contact", checks: ["Live chat or text widget", "Contact form", "Tap-to-call number"] },
  seo: { title: "SEO", quote: ["Google showed the ", "old address and the wrong hours", ". Wasted a whole trip."], theme: "Wrong details online", checks: ["Page title", "Search description", "Main heading", "Business schema"] },
};
const IDS = Object.keys(PRESETS) as ServiceId[];

export function Services() {
  const [on, setOn] = useState<ServiceId>("website");
  const tabs = useRef<Partial<Record<ServiceId, HTMLButtonElement | null>>>({});
  const d = DETAIL[on];

  function keys(e: React.KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = IDS[(IDS.indexOf(on) + step + IDS.length) % IDS.length];
    setOn(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16">
      <div role="tablist" aria-label="What you sell" aria-orientation="vertical" onKeyDown={keys}>
        {IDS.map((id) => (
          <button
            key={id} ref={(el) => { tabs.current[id] = el; }} role="tab" id={`tab-${id}`} aria-selected={on === id} aria-controls="service-panel" tabIndex={on === id ? 0 : -1} onClick={() => setOn(id)}
            className={`block w-full border-l-2 py-3.5 pl-5 text-left font-display text-[22px] tracking-[-0.02em] transition-colors sm:text-[26px] ${on === id ? "border-pain-mark text-ink" : "border-line text-muted hover:text-ink"}`}
          >
            {DETAIL[id].title}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="service-panel" aria-labelledby={`tab-${on}`} className="wash rounded-3xl p-4 sm:p-10">
        <div key={on} className="rise grid gap-4 md:grid-cols-[1.15fr_1fr]">
          <figure className="flex flex-col rounded-2xl bg-white p-6 shadow-card">
            <figcaption className="flex items-center gap-2 text-[13px] text-muted"><Quote size={14} aria-hidden /> Complaints it listens for</figcaption>
            <blockquote className="mt-5 text-[19px] leading-8">“{d.quote[0]}<mark className="rounded bg-pain-soft px-1 text-pain">{d.quote[1]}</mark>{d.quote[2]}”</blockquote>
            <p className="mt-auto pt-6 text-[13px] text-muted"><span className="rounded-md bg-pain-soft px-2 py-1 font-medium text-pain">{d.theme}</span> <span className="ml-2">Example review</span></p>
          </figure>
          <div className="rounded-2xl bg-white p-6 shadow-card">
            <p className="text-[13px] text-muted">What it checks on their site</p>
            <ul className="mt-4 space-y-3 text-[15px]">{d.checks.map((c) => <li key={c} className="flex items-center gap-3"><Check size={16} aria-hidden className="text-fix" /> {c}</li>)}</ul>
          </div>
          <p className="px-2 pt-2 text-sm leading-6 text-ink-2 md:col-span-2">It leaves out complaints you can’t fix: staff attitude, quality of care, food and price level.</p>
        </div>
      </div>
    </div>
  );
}
