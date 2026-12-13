import { SAMPLE_LEADS } from "./sample.ts";
import type { Evidence, Lead, RunEvent, StepId } from "./types.ts";

const customer = (e: Evidence) => e.kind !== "website" && e.kind !== "listing";
const points = (list: Evidence[]) => list.reduce((n, e) => n + e.weight, 0);

/** Plays the sample run as [delay in ms, event], in the same order a live run streams. */
export function* replay(): Generator<[number, RunEvent]> {
  const step = (s: StepId, state: "active" | "done"): RunEvent => ({ type: "step", step: s, state });
  const at = (l: Lead, status: Lead["status"], evidence: Evidence[]): RunEvent => ({
    type: "lead", lead: { ...l, status, evidence, score: points(evidence), headline: undefined, skipReason: undefined, pitch: undefined, plan: [] },
  });
  const first = (l: Lead) => l.evidence.filter(customer).slice(0, 1);

  yield [300, step("find", "active")];
  for (const [phrase, found] of [["could not get an appointment", 3], ["never answers the phone to schedule", 2], ["wrong hours, website not working", 1]] as const) {
    yield [700, { type: "log", tool: "SEARCH", text: `“${phrase}” found 15 review pages`, credits: 15, pages: 15 }];
    yield [450, { type: "log", tool: "CHECK", text: `${found} complaint${found > 1 ? "s" : ""} you can fix, checked word for word`, removed: 2 }];
  }
  for (const l of SAMPLE_LEADS) yield [140, at(l, "queued", first(l))];
  yield [200, step("find", "done")];

  yield [100, step("audit", "active")];
  for (const l of SAMPLE_LEADS) {
    yield [240, at(l, "auditing", first(l))];
    if (l.status === "failed") {
      yield [500, { type: "log", tool: "SCRAPE", text: `${l.name}: could not confirm the right business`, credits: 2 }];
      yield [60, { type: "lead", lead: l }];
      continue;
    }
    const site = l.evidence.filter((e) => !customer(e));
    yield [450, { type: "log", tool: "SCRAPE", url: "https://google.com/maps", text: `${l.name}: confirmed on Google Maps, rated ${l.rating?.score}`, credits: 2, pages: 1 }];
    yield [450, { type: "log", tool: "SCRAPE", url: `https://${l.domain}`, text: `${l.domain}: ${site.length} problem${site.length > 1 ? "s" : ""} on the website`, credits: 1, pages: 1 }];
    yield [60, at(l, "queued", [...first(l), ...site])];
  }
  yield [200, step("audit", "done")];
  for (const l of SAMPLE_LEADS.filter((x) => x.status === "skipped")) yield [160, { type: "lead", lead: l }];

  yield [100, step("listen", "active")];
  yield [50, step("write", "active")];
  for (const l of SAMPLE_LEADS.filter((x) => x.status === "ready")) {
    const before = [...first(l), ...l.evidence.filter((e) => !customer(e))];
    const extra = l.evidence.length - before.length;
    yield [200, at(l, "listening", before)];
    yield [900, { type: "log", tool: "SEARCH", url: `https://${l.evidence.findLast(customer)!.source.toLowerCase()}.com`, text: `${l.name}: 4 of 10 pages on Reddit, Facebook and review sites match`, credits: 15, pages: 4 }];
    yield [650, { type: "log", tool: "CHECK", text: `${l.name}: ${extra} more complaint${extra === 1 ? "" : "s"} verified, 1 thrown out`, removed: 1 }];
    yield [100, at(l, "writing", l.evidence)];
    yield [850, { type: "log", tool: "WRITE", text: `${l.name}: pitch written, 1 unsupported claim removed`, removed: 1 }];
    yield [60, { type: "lead", lead: l }];
  }
  yield [100, step("listen", "done")];
  yield [50, step("write", "done")];
  yield [50, { type: "done", credits: 104, ms: 0 }];
}

/** The finished sample, built from the same events so the two can never disagree. */
export const replayEvents = () => [...replay()].map(([, e]) => e);
