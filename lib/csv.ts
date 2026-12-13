import type { Lead } from "./types.ts";

/** Quotes every cell and defuses values a spreadsheet would run as a formula. */
const cell = (v: string | number | undefined) => {
  const s = String(v ?? "");
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export function toCsv(leads: Lead[]): string {
  const head = ["Business", "Website", "Phone", "Email", "Need score", "What hurts", "Subject", "Pitch", "Sources"];
  const rows = leads.filter((l) => l.status === "ready").map((l) => [
    l.name, l.url, l.phone, l.email, l.score, l.headline, l.pitch?.subject,
    l.pitch?.paragraphs.map((p) => p.text).join("\n\n"),
    [...new Set(l.evidence.map((e) => e.url))].join(" "),
  ]);
  return [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}
