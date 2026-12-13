import type { Pitch, PlanStep } from "./types.ts";

const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[*_`>#\\]/g, "")
    .replace(/[^a-z0-9']+/g, " ")
    .trim();

/** True only when the quote appears word for word in the page we scraped. */
export function isVerbatim(quote: string, sourceText: string): boolean {
  // A quote the site itself cut off or redacted would look broken in an email.
  if (/(\.\.\.|\u2026)\s*$|REMOVED|\[redacted/.test(quote.trim())) return false;
  const raw = sourceText.indexOf(quote.trim());
  if (raw >= 0 && /[a-z]$/i.test(quote.trim()) && /^\s?(\.\.\.|\u2026)/.test(sourceText.slice(raw + quote.trim().length))) return false;
  const q = normalise(quote);
  return q.split(" ").length >= 4 && normalise(sourceText).includes(q);
}

/** Digits a pitch may not invent: every number must exist in the cited evidence. */
function inventsNumber(text: string, evidenceText: string): boolean {
  const known = new Set(evidenceText.match(/\d+/g) ?? []);
  return (text.match(/\d+/g) ?? []).some((n) => !known.has(n));
}

/**
 * Drops citations that do not exist, then drops any paragraph that quotes a
 * customer or states a number its citations do not contain.
 */
export function enforceCitations(pitch: Pitch, evidence: { id: string; quote: string; source: string; date?: string; rating?: number }[]): { pitch: Pitch; removed: number } {
  const byId = new Map(evidence.map((e) => [e.id, e]));
  let removed = 0;
  const paragraphs = pitch.paragraphs.flatMap((p) => {
    const cites = [...new Set(p.cites)].filter((c) => byId.has(c));
    const support = cites.map((c) => Object.values(byId.get(c)!).join(" ")).join(" ");
    const quoted = [...p.text.matchAll(/["\u201c]([^"\u201d]{12,})["\u201d]/g)].map((m) => m[1]);
    const badQuote = quoted.some((q) => !normalise(support).includes(normalise(q)));
    if (badQuote || (cites.length > 0 && inventsNumber(p.text, support)) || (p.cites.length > 0 && cites.length === 0)) {
      removed++;
      return [];
    }
    return [{ text: p.text.trim(), cites }];
  });
  return { pitch: { ...pitch, paragraphs }, removed };
}

export function cleanPlan(plan: PlanStep[], ids: Set<string>): PlanStep[] {
  return plan.map((s) => ({ ...s, fixes: s.fixes.filter((f) => ids.has(f)) })).slice(0, 3);
}

/** Words many businesses share, so they cannot prove two names are the same business. */
const GENERIC = new Set(
  "the and of in at for a llc inc co company pllc pc ltd group services service center centre shop store home family care solutions pro pros best local mobile dental dentist dentistry dds orthodontics implant cosmetic smile smiles plumbing plumber plumbers heating cooling air hvac drain sewer electric electrical auto automotive car cars repair repairs mechanic mechanics transmission tire collision body complete restaurant restaurants bar grill kitchen cafe clinic medical health salon spa studio moving movers roofing cleaning law office offices".split(" "),
);
const words = (s: string) => normalise(s).replace(/'/g, "").split(" ").filter((w) => w.length > 1);
const stem = (w: string) => w.replace(/(ers|ists|ing|s)$/, "").slice(0, 6);

/**
 * True when a review page and a map listing are about the same business.
 * A wrong match would send one company's complaint to another, so doubt means no.
 */
export function samePlace(name: string, input: { niche: string; city: string }, place: { title: string; address: string; category?: string }): boolean {
  const city = new Set(words(input.city));
  const distinct = (s: string) => words(s).filter((w) => !GENERIC.has(w) && !city.has(w));
  const address = ` ${normalise(place.address)} `;
  const inArea = !place.address || input.city.split(",").map((p) => normalise(p)).filter(Boolean).some((p) => address.includes(` ${p} `));
  if (!inArea) return false;

  const mine = distinct(name);
  const theirs = distinct(place.title);
  if (!mine.length) return [...new Set(words(name))].sort().join() === [...new Set(words(place.title))].sort().join();
  if (!mine.every((w) => theirs.includes(w))) return false;
  if (theirs.length === mine.length) return true;
  // The listing has extra words, such as "Realty": accept only when its trade matches the search.
  const trade = normalise(`${place.title} ${place.category ?? ""}`);
  return words(input.niche).some((w) => stem(w).length > 3 && trade.includes(stem(w)));
}

/** A complaint from before last year is not a reason to write today. Undated ones are kept and shown without a date. */
export function isTooOld(text: string, now = new Date()): boolean {
  const years = [...text.matchAll(/\b(20\d{2})\b|\b\d{1,2}\/\d{1,2}\/(\d{2})\b/g)].map((m) => Number(m[1] ?? `20${m[2]}`));
  const ago = text.match(/\b(\d{1,2})\s*(?:years?|yrs?|y) ago\b/i);
  return (years.length > 0 && Math.max(...years) < now.getFullYear() - 1) || (ago !== null && Number(ago[1]) >= 2);
}
