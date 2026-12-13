"use client";

import type { Lead } from "./types";

export const STAGES = ["New", "Contacted", "Replied", "Won", "Not a fit"] as const;
export type Stage = (typeof STAGES)[number];

export interface Tracked {
  id: string;
  name: string;
  market: string;
  link: string;
  theme: string;
  score: number;
  stage: Stage;
  followUp: string;
  note: string;
  added: number;
}

const KEY = "proofpitch:pipeline";
export const readPipeline = (): Tracked[] => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
};
const write = (all: Tracked[]) => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* storage blocked */ } };
const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

export function track(lead: Lead, market: string, link: string): Tracked {
  const all = readPipeline();
  const found = all.find((t) => t.id === lead.id);
  if (found) return found;
  const item: Tracked = { id: lead.id, name: lead.name, market, link, theme: lead.headline ?? lead.evidence[0]?.theme ?? "", score: lead.score, stage: "New", followUp: inDays(3), note: "", added: Date.now() };
  write([item, ...all]);
  return item;
}

export function update(id: string, patch: Partial<Tracked>): Tracked | undefined {
  const all = readPipeline().map((t) => (t.id === id ? { ...t, ...patch } : t));
  write(all);
  return all.find((t) => t.id === id);
}

/** Moving a lead to Contacted books the follow-up three days out. */
export const stagePatch = (stage: Stage): Partial<Tracked> => (stage === "Contacted" ? { stage, followUp: inDays(3) } : { stage });

export function dueLabel(date: string): { text: string; urgent: boolean } {
  const days = Math.round((new Date(date).getTime() - new Date(new Date().toISOString().slice(0, 10)).getTime()) / 86_400_000);
  if (days < 0) return { text: `Follow-up ${-days}d overdue`, urgent: true };
  if (days === 0) return { text: "Follow up today", urgent: true };
  return { text: `Follow up in ${days}d`, urgent: false };
}

/** A short second email built only from facts already in the first one. */
export function followUpEmail(lead: Lead) {
  const quote = lead.evidence.find((e) => e.kind !== "website" && e.kind !== "listing");
  const fix = lead.plan[0]?.action.replace(/\.$/, "").toLowerCase();
  return {
    subject: `Re: ${lead.pitch?.subject ?? lead.name}`,
    body: [
      `Hi ${lead.name} team,`,
      quote ? `Following up on my note about what a customer wrote on ${quote.source}: “${quote.quote}”` : `Following up on my note from earlier this week.`,
      fix ? `The first step would be to ${fix}. It takes about a week, and I can show you a mockup before you decide anything.` : `I can show you a mockup before you decide anything.`,
      `Is this worth a 10-minute call, or should I close the loop?`,
    ].join("\n\n"),
  };
}
