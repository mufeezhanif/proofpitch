"use client";

import { useEffect, useRef, useState } from "react";
import { SAMPLE_LEADS } from "@/lib/sample";
import { EvidenceCard } from "./EvidenceCard";
import { Thread } from "./Thread";

const lead = SAMPLE_LEADS[0];
const pitch = lead.pitch!;
const links = pitch.paragraphs.flatMap((p, i) => p.cites.map((c) => ({ ev: c, p: i })));
const GENERIC = [
  "Hi there,",
  "I came across your business and was really impressed by what you do!",
  "We help companies like yours take their online presence to the next level with stunning, modern websites.",
  "Our clients see amazing results. Do you have 15 minutes this week for a quick call?",
];

export function ProofDemo() {
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<"proof" | "generic">("proof");
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const proof = view === "proof";
  const current = links[at];

  useEffect(() => {
    if (held || !proof || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setAt((i) => (i + 1) % links.length), 2600);
    return () => clearInterval(t);
  }, [held, proof]);

  const choose = (test: (l: (typeof links)[number]) => boolean) => { const i = links.findIndex(test); if (i >= 0) { setAt(i); setHeld(true); } };
  const tab = (v: typeof view, label: string) => (
    <button aria-pressed={view === v} onClick={() => setView(v)} className={`min-h-11 rounded-lg px-4 text-sm font-medium ${view === v ? "bg-white text-ink shadow-card" : "text-ink-2 hover:text-ink"}`}>{label}</button>
  );

  return (
    <div>
      <div role="group" aria-label="Compare emails" className="mb-8 inline-flex rounded-xl bg-hover p-1">{tab("proof", "With ProofPitch")}{tab("generic", "Usual cold email")}</div>
      <div ref={box} onMouseLeave={() => setHeld(false)} className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-24">
        <ul className="space-y-2.5">
          {lead.evidence.filter((e) => links.some((l) => l.ev === e.id)).map((e) => (
            <EvidenceCard key={e.id} e={e} domId={`demo-${e.id}`} link={false} active={proof && current.ev === e.id} dim={!proof} onHover={(on) => on && choose((l) => l.ev === e.id)} />
          ))}
        </ul>
        <article aria-live="off" className="self-center rounded-2xl border border-line bg-white shadow-float">
          <p className="border-b border-line px-6 py-4 text-sm"><span className="mr-3 text-muted">Subject</span><span className="font-medium">{proof ? pitch.subject : "Quick question"}</span></p>
          <div className="space-y-1 p-3 text-[16px] leading-7 sm:min-h-[380px]">
            {proof ? pitch.paragraphs.map((p, i) => (
              <p key={i} id={`demo-p${i}`} onMouseEnter={() => choose((l) => l.p === i)} className={`rounded-lg px-3 py-2 transition-colors duration-200 ${current.p === i ? "bg-fix-soft" : ""}`}>
                {p.text}{p.cites.map((c) => <span key={c} className="ml-1.5 rounded-md bg-white px-1.5 py-0.5 text-xs font-semibold text-fix ring-1 ring-fix/20">{c}</span>)}
              </p>
            )) : GENERIC.map((t) => <p key={t} className="px-3 py-2 text-muted">{t}</p>)}
          </div>
          <p className={`border-t border-line px-6 py-4 text-sm ${proof ? "text-fix" : "text-pain"}`}>{proof ? "Every fact links to the page it came from." : "Nothing here is about them. It could go to anyone."}</p>
        </article>
        <Thread container={box} from={proof ? `demo-${current.ev}` : undefined} to={proof ? `demo-p${current.p}` : undefined} />
      </div>
    </div>
  );
}
