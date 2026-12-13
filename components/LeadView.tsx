"use client";

import { ArrowLeft, Phone, Star } from "lucide-react";
import { useRef, useState } from "react";
import type { Evidence, Lead } from "@/lib/types";
import { Avatar } from "./bits";
import { EvidenceCard } from "./EvidenceCard";
import { PitchComposer } from "./PitchComposer";
import { ScoreBar } from "./ScoreBar";
import { Thread } from "./Thread";
import { TrackPanel } from "./TrackPanel";
import { Turnaround } from "./Turnaround";

export function LeadView({ lead, onBack, market, href }: { lead: Lead; onBack: () => void; market: string; href: string }) {
  const paragraphs = lead.pitch?.paragraphs ?? [];
  const firstUse = (id: string) => paragraphs.findIndex((p) => p.cites.includes(id));
  const [link, setLink] = useState<{ ev: string; p: number } | null>(() => {
    const e = lead.evidence.find((x) => x.kind !== "website" && firstUse(x.id) >= 0) ?? lead.evidence.find((x) => firstUse(x.id) >= 0);
    return e ? { ev: e.id, p: firstUse(e.id) } : null;
  });
  const board = useRef<HTMLDivElement>(null);
  const said = lead.evidence.filter((e) => e.kind !== "website" && e.kind !== "listing");
  const site = lead.evidence.filter((e) => e.kind === "website" || e.kind === "listing");

  const hover = (id: string) => setLink({ ev: id, p: firstUse(id) });
  function reveal(id: string, p = firstUse(id)) {
    setLink({ ev: id, p });
    const el = document.getElementById(`ev-${id}`);
    el?.scrollIntoView({ block: "center" });
    el?.focus({ preventScroll: true });
  }

  const group = (title: string, items: Evidence[]) => items.length > 0 && (
    <section>
      <h2 className="mb-3 text-sm font-semibold">{title} <span className="font-normal text-muted">{items.length}</span></h2>
      <ul className="space-y-2.5">{items.map((e) => <EvidenceCard key={e.id} e={e} domId={`ev-${e.id}`} active={link?.ev === e.id} onHover={(on) => on && hover(e.id)} />)}</ul>
    </section>
  );

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-20 sm:px-8">
      <button onClick={onBack} className="mt-3 flex min-h-11 items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft size={15} aria-hidden /> All leads</button>
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-7 border-b border-line pb-8 pt-2">
        <div className="min-w-0 max-w-xl">
          <div className="flex items-center gap-3 text-sm">
            <Avatar name={lead.name} size={36} />
            <div>
              <p className="font-medium">{lead.name}</p>
              <p className="flex flex-wrap gap-x-4 text-[13px] text-muted">
                <a href={lead.url} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">{lead.domain || "Google listing"}</a>
                {lead.rating && <span className="flex items-center gap-1"><Star size={12} aria-hidden fill="currentColor" className="text-pain-mark" /> {lead.rating.score} on Google ({lead.rating.count})</span>}
                {lead.phone && <span className="flex items-center gap-1"><Phone size={12} aria-hidden /> {lead.phone}</span>}
              </p>
            </div>
          </div>
          <h1 className="mt-5 font-display text-[34px] font-medium leading-[1.08] tracking-[-0.03em] text-balance sm:text-[44px]">{lead.headline}</h1>
        </div>
        <div className="flex w-full max-w-[400px] flex-col gap-5"><ScoreBar evidence={lead.evidence} score={lead.score} onPick={reveal} /><TrackPanel lead={lead} market={market} link={href} /></div>
      </header>

      <div ref={board} className="relative mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="order-2 space-y-9 lg:order-1">
          {group("What customers say", said)}
          {group("What their web presence shows", site)}
        </div>
        <div className="order-1 lg:order-2">
          <div className="lg:sticky lg:top-6">
            {lead.pitch && <PitchComposer lead={lead} pitch={lead.pitch} activeParagraph={link?.p} onCite={reveal} />}
          </div>
        </div>
        <Thread container={board} from={link ? `ev-${link.ev}` : undefined} to={link && link.p >= 0 ? `p-${link.p}` : undefined} />
      </div>
      <Turnaround lead={lead} onPick={reveal} />
    </div>
  );
}
