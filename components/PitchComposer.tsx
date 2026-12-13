"use client";

import { Check, Copy, Mail, Pencil } from "lucide-react";
import { useState } from "react";
import { followUpEmail } from "@/lib/pipeline-store";
import type { Lead, Pitch } from "@/lib/types";

export function PitchComposer({ lead, pitch, activeParagraph, onCite }: { lead: Lead; pitch: Pitch; activeParagraph?: number; onCite: (id: string, paragraph: number) => void }) {
  const [subject, setSubject] = useState(pitch.subject);
  const [draft, setDraft] = useState(() => pitch.paragraphs.map((p) => p.text).join("\n\n"));
  const [editing, setEditing] = useState(false);
  const [edited, setEdited] = useState(false);
  const [copied, setCopied] = useState(false);
  function followUp() { const f = followUpEmail(lead); setSubject(f.subject); setDraft(f.body); setEdited(true); setEditing(false); }

  const gmail = `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", to: lead.email ?? "", su: subject, body: draft })}`;

  async function copy() {
    await navigator.clipboard.writeText(`${subject}\n\n${draft}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  const quiet = "flex min-h-11 items-center gap-2 rounded-lg border border-line-2 bg-white px-3.5 text-sm font-medium hover:bg-hover";

  return (
    <section aria-labelledby="pitch-h" className="rounded-xl border border-line bg-white shadow-card">
      <header className="flex items-center justify-between border-b border-line px-5 py-2">
        <h2 id="pitch-h" className="text-sm font-semibold">Pitch email</h2>
        <button onClick={() => setEditing(!editing)} className="flex min-h-11 items-center gap-1.5 text-[13px] font-medium text-ink-2 hover:text-ink">
          {editing ? <><Check size={14} aria-hidden /> Done</> : <><Pencil size={14} aria-hidden /> Edit</>}
        </button>
      </header>
      <dl className="border-b border-line text-sm [&>div]:flex [&>div]:gap-3 [&>div]:px-5 [&>div]:py-2.5 [&_dt]:w-14 [&_dt]:shrink-0 [&_dt]:text-muted">
        <div className="border-b border-line"><dt>To</dt><dd className="truncate">{lead.email ?? (lead.phone ? <span><span className="text-muted">No public email. </span><a href={`tel:${(lead.phone ?? "").replace(/[^+\d]/g, "")}`} className="font-medium underline underline-offset-4">Call {lead.phone}</a></span> : <span className="text-muted">No public email found</span>)}</dd></div>
        <div><dt>Subject</dt><dd className="min-w-0 flex-1 font-medium">
          {editing ? <input aria-label="Subject" value={subject} onChange={(e) => { setSubject(e.target.value); setEdited(true); }} className="w-full" /> : subject}
        </dd></div>
      </dl>
      <div className={`text-[15px] leading-7 ${editing || edited ? "p-5" : "p-2.5"}`}>
        {editing ? (
          <textarea aria-label="Email body" value={draft} onChange={(e) => { setDraft(e.target.value); setEdited(true); }} rows={14} className="w-full resize-y" />
        ) : edited ? (
          <p className="whitespace-pre-wrap">{draft}</p>
        ) : (
          <div className="space-y-1">
            {pitch.paragraphs.map((p, i) => (
              <p key={i} id={`p-${i}`} className={`rounded-lg px-2.5 py-1.5 transition-colors duration-200 ${activeParagraph === i ? "bg-fix-soft" : ""}`}>
                {p.text}
                {p.cites.map((c) => (
                  <button key={c} onClick={() => onCite(c, i)} aria-label={`Show evidence ${c}`} className="ml-1.5 inline-flex h-6 items-center rounded-md bg-white px-1.5 align-[1px] ring-1 ring-fix/20 text-xs font-semibold text-fix hover:bg-fix hover:text-white">{c}</button>
                ))}
              </p>
            ))}
          </div>
        )}
      </div>
      <footer className="flex flex-wrap items-center gap-2 border-t border-line p-3">
        <a href={gmail} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-black"><Mail size={16} aria-hidden /> Open in Gmail</a>
        <button onClick={copy} className={quiet}><Copy size={15} aria-hidden /> <span aria-live="polite">{copied ? "Copied" : "Copy"}</span></button>
        <button onClick={followUp} className={quiet}>Write follow-up</button>
        <p className="ml-auto px-2 text-[13px] text-muted">You review it. You send it.</p>
      </footer>
    </section>
  );
}
