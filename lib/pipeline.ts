import { extractComplaints, REVIEW_SITES, SOCIAL_SITES, type Complaint } from "./complaints.ts";
import { COMPLAINT_SEARCHES, COST, DEEP_LIMIT, LOOKUP_LIMIT } from "./limits.ts";
import { Olostep, OlostepError, type MapsPlace, type SearchLink } from "./olostep.ts";
import { PRESETS } from "./presets.ts";
import { detectSignals, domainOf, findEmail, fingerprint, isLeadDomain, scoreOf, toEvidence } from "./signals.ts";
import type { Evidence, Lead, RunEvent, RunInput } from "./types.ts";
import { samePlace } from "./verify.ts";
import { plainBrief, writeBrief } from "./write.ts";

type Emit = (e: RunEvent) => void;
interface Ctx { api: Olostep; input: RunInput; emit: Emit; signal: AbortSignal }

async function pool<T>(items: T[], size: number, work: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: Math.min(size, queue.length) }, async () => {
      for (let item = queue.shift(); item !== undefined; item = queue.shift()) await work(item);
    }),
  );
}

const isFatal = (e: unknown) => e instanceof OlostepError && [401, 402, 403].includes(e.status);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const newLead = (name: string, domain = "", url = ""): Lead => ({
  id: slug(domain || name), name, domain, url, status: "queued", score: 0, socials: [], evidence: [], plan: [],
});

/** Numbers evidence (R for customers, G for the Google listing, W for the website), strongest first, and rescores the lead. */
function setEvidence(lead: Lead, list: Omit<Evidence, "id">[]) {
  const letter = { website: "W", listing: "G", review: "R", reddit: "R", social: "R" } as const;
  const rank = { review: 0, reddit: 0, social: 0, listing: 1, website: 2 };
  const count: Record<string, number> = {};
  lead.evidence = [...list]
    .sort((a, b) => rank[a.kind] - rank[b.kind] || b.weight - a.weight)
    .map((e) => { const l = letter[e.kind]; count[l] = (count[l] ?? 0) + 1; return { ...e, id: `${l}${count[l]}` }; });
  lead.score = scoreOf(lead.evidence);
}

/** Starts from unhappy customers, not from a list of businesses. */
async function findComplaints({ api, input, emit, signal }: Ctx): Promise<Lead[]> {
  const grouped = new Map<string, { name: string; list: Complaint[] }>();
  const urls = new Set<string>();
  await Promise.all(
    PRESETS[input.service].complaints.slice(0, COMPLAINT_SEARCHES).map(async (phrase) => {
      const links = await api.search(`${input.niche} ${input.city} 1 star reviews ${phrase}`, { limit: 15, include: REVIEW_SITES });
      emit({ type: "log", tool: "SEARCH", text: `“${phrase}” found ${plural(links.length, "review page")}`, credits: COST.search, pages: links.length });
      const fresh = links.filter((l) => !urls.has(l.url) && urls.add(l.url));
      const { kept, removed } = await extractComplaints(fresh, input, signal);
      for (const c of kept) {
        const key = slug(c.business);
        const group = grouped.get(key) ?? { name: c.business, list: [] };
        const q = c.quote.toLowerCase();
        if (!group.list.some((x) => x.quote.toLowerCase().includes(q) || q.includes(x.quote.toLowerCase()))) group.list.push(c);
        grouped.set(key, group);
      }
      emit({ type: "log", tool: "CHECK", text: `${plural(kept.length, "complaint")} you can fix, checked word for word`, removed });
    }),
  );
  return [...grouped.values()]
    .sort((a, b) => b.list.length - a.list.length)
    .slice(0, LOOKUP_LIMIT)
    .map(({ name, list }) => {
      const lead = newLead(name);
      setEvidence(lead, [...list].sort((a, b) => Number(!!b.date) - Number(!!a.date)).slice(0, 5).map(({ business: _, ...e }) => e));
      return lead;
    });
}

function applyPlace(lead: Lead, place: MapsPlace) {
  lead.name = place.title;
  lead.phone = place.phone ?? lead.phone;
  if (place.rating) lead.rating = { score: place.rating, count: place.reviews };
  const domain = place.website ? domainOf(place.website) : null;
  lead.url = domain && isLeadDomain(domain) ? `https://${domain}` : place.url;
  lead.domain = domain && isLeadDomain(domain) ? domain : "";
}

function listingEvidence(place: MapsPlace, input: RunInput): Omit<Evidence, "id">[] {
  const base = { kind: "listing" as const, source: "Google Maps", url: place.url };
  const out: Omit<Evidence, "id">[] = [];
  if (place.rating && place.reviews >= 5 && place.rating < 4.2)
    out.push({ ...base, theme: "Low public rating", quote: `Rated ${place.rating} from ${place.reviews} Google reviews.`, weight: Math.min(20, Math.round((4.4 - place.rating) * 14)) });
  if (!place.website)
    out.push({ ...base, theme: "No website listed", quote: "The Google listing has no website link.", weight: input.service === "website" || input.service === "seo" ? 30 : 16 });
  return out;
}

/** Confirms the business on Google Maps, then reads its website. */
async function investigate(ctx: Ctx, lead: Lead) {
  const { api, input, emit } = ctx;
  lead.status = "auditing";
  emit({ type: "lead", lead });
  const found: Omit<Evidence, "id">[] = [...lead.evidence];
  let place: MapsPlace | null = null;

  if (!input.companyUrl) {
    try {
      place = await api.maps(`${lead.name} ${input.city}`);
    } catch (e) {
      if (isFatal(e)) throw e;
    }
    if (!place || place.closed || !samePlace(lead.name, input, place)) {
      lead.status = "failed";
      lead.skipReason = place?.closed ? "Permanently closed" : "Could not confirm the right business";
      emit({ type: "log", tool: "SCRAPE", text: `${lead.name}: ${lead.skipReason.toLowerCase()}`, credits: COST.maps });
      emit({ type: "lead", lead });
      return;
    }
    applyPlace(lead, place);
    found.push(...listingEvidence(place, input));
    emit({ type: "log", tool: "SCRAPE", text: `${lead.name}: confirmed on Google Maps${place.rating ? `, rated ${place.rating}` : ""}`, url: "https://google.com/maps", credits: COST.maps, pages: 1 });
  }

  if (lead.domain) {
    try {
      const page = await api.scrape(lead.url);
      const signals = detectSignals(page, lead.url).filter((s) => !(s.key === "booking" && place?.bookable));
      const print = fingerprint(page);
      lead.phone ??= print.phone;
      lead.email = print.email ?? findEmail(page.markdown, lead.domain);
      const contact = page.links.find((l) => /contact/i.test(l) && domainOf(l) === lead.domain);
      if (!lead.email && contact) {
        const more = await api.scrape(contact, { formats: ["markdown"] }).catch(() => null);
        lead.email = more ? findEmail(more.markdown, lead.domain) : undefined;
        emit({ type: "log", tool: "SCRAPE", url: contact, credits: COST.scrape, pages: 1, text: `${lead.domain}: ${lead.email ? "found an email on the contact page" : "no public email on the contact page"}` });
      }
      lead.socials = print.socials;
      if (input.companyUrl && print.name) lead.name = print.name;
      found.push(...toEvidence(signals, lead.url, lead.domain, input.service));
      emit({ type: "log", tool: "SCRAPE", url: lead.url, credits: COST.scrape, pages: 1, text: signals.length ? `${lead.domain}: ${plural(signals.length, "problem")} on the website` : `${lead.domain}: website looks healthy` });
    } catch (e) {
      if (isFatal(e)) throw e;
      emit({ type: "log", tool: "SCRAPE", text: `${lead.domain}: website could not be read`, url: lead.url });
    }
  }
  setEvidence(lead, found);
  lead.status = "queued";
  if (!lead.phone && !lead.email && !lead.domain) {
    lead.status = "failed";
    lead.skipReason = "No phone, email or website to reach them";
  }
  emit({ type: "lead", lead });
}

/** A source only counts when it names this business, not a similar one. */
function isAbout(lead: Lead, link: SearchLink): boolean {
  const text = `${link.title} ${link.url} ${link.description}`.toLowerCase();
  const phone = lead.phone?.replace(/\D/g, "").slice(-10);
  if (phone?.length === 10 && text.replace(/\D/g, "").includes(phone)) return true;
  if (lead.domain && text.includes(lead.domain)) return true;
  return text.replace(/[^a-z0-9]+/g, " ").includes(lead.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim());
}

/** Looks for the same pain on Reddit, Facebook, Instagram and other review sites. */
async function listenWider({ api, input, emit, signal }: Ctx, lead: Lead) {
  lead.status = "listening";
  emit({ type: "lead", lead });
  try {
    const links = await api.search(`${lead.name} ${input.city} reviews complaints`, { limit: 10, include: [...SOCIAL_SITES, ...REVIEW_SITES] });
    const about = links.filter((l) => isAbout(lead, l));
    emit({ type: "log", tool: "SEARCH", credits: COST.search, pages: about.length, url: about[0]?.url, text: `${lead.name}: ${about.length} of ${links.length} pages on Reddit, Facebook and review sites match` });
    const { kept, removed } = await extractComplaints(about, input, signal, lead.name);
    const known = lead.evidence.map((e) => e.quote.toLowerCase());
    const extra = kept.filter((c) => !known.some((k) => k.includes(c.quote.toLowerCase()) || c.quote.toLowerCase().includes(k)));
    const customers = [...lead.evidence.filter((e) => ["review", "reddit", "social"].includes(e.kind)), ...extra.map(({ business: _, ...e }) => e)].slice(0, 5);
    setEvidence(lead, [...customers, ...lead.evidence.filter((e) => e.kind === "website" || e.kind === "listing")]);
    emit({ type: "log", tool: "CHECK", removed, text: `${lead.name}: ${plural(extra.length, "more complaint")} verified, ${removed} thrown out` });
  } catch (e) {
    if (isFatal(e)) throw e;
    emit({ type: "log", tool: "CHECK", text: `${lead.name}: no extra sources could be read` });
  }
  emit({ type: "lead", lead });
}

async function write({ input, emit, signal }: Ctx, lead: Lead) {
  lead.status = "writing";
  emit({ type: "lead", lead });
  try {
    const { brief, removed } = await writeBrief(lead, input, signal);
    Object.assign(lead, brief);
    emit({ type: "log", tool: "WRITE", removed, text: `${lead.name}: pitch written, ${plural(removed, "unsupported claim")} removed` });
  } catch {
    Object.assign(lead, plainBrief(lead, input));
    emit({ type: "log", tool: "WRITE", text: `${lead.name}: pitch built directly from the evidence` });
  }
  lead.status = "ready";
  emit({ type: "lead", lead });
}

export async function run(input: RunInput, key: string, emitRaw: Emit, signal: AbortSignal) {
  const started = Date.now();
  // Leads keep changing while events are in flight, so each event carries its own copy.
  const emit: Emit = (e) => emitRaw(structuredClone(e));
  const ctx: Ctx = { api: new Olostep(key, signal), input, emit, signal };

  emit({ type: "step", step: "find", state: "active" });
  const direct = input.companyUrl ? domainOf(input.companyUrl) : null;
  const leads = direct ? [newLead(direct, direct, `https://${direct}`)] : await findComplaints(ctx);
  if (!leads.length) throw new Error(`No fixable complaints about ${input.niche} were found in ${input.city}. Try a bigger city or another service.`);
  leads.forEach((lead) => emit({ type: "lead", lead }));
  emit({ type: "step", step: "find", state: "done" });

  emit({ type: "step", step: "audit", state: "active" });
  await pool(leads, 5, (lead) => investigate(ctx, lead));
  emit({ type: "step", step: "audit", state: "done" });

  // Two review pages can lead to one business. Keep the stronger lead.
  const owner = new Map<string, Lead>();
  for (const lead of [...leads].sort((a, b) => b.score - a.score)) {
    if (lead.status === "failed") continue;
    const same = [lead.domain, lead.phone?.replace(/\D/g, "")].filter((k): k is string => !!k);
    const first = same.map((k) => owner.get(k)).find(Boolean);
    if (first) {
      lead.status = "failed";
      lead.skipReason = `Same business as ${first.name}`;
      emit({ type: "lead", lead });
    } else same.forEach((k) => owner.set(k, lead));
  }

  const ranked = leads.filter((l) => l.status !== "failed").sort((a, b) => b.score - a.score);
  const deep = ranked.slice(0, DEEP_LIMIT);
  for (const lead of ranked.slice(DEEP_LIMIT)) {
    lead.status = "skipped";
    lead.skipReason = "Lower need than the top leads";
    emit({ type: "lead", lead });
  }

  emit({ type: "step", step: "listen", state: "active" });
  emit({ type: "step", step: "write", state: "active" });
  await pool(deep, DEEP_LIMIT, async (lead) => {
    await listenWider(ctx, lead);
    if (!lead.evidence.length) {
      lead.status = "skipped";
      lead.skipReason = "No evidence of a problem you can fix";
    } else {
      await write(ctx, lead);
    }
    emit({ type: "lead", lead });
  });
  emit({ type: "step", step: "listen", state: "done" });
  emit({ type: "step", step: "write", state: "done" });
  emit({ type: "done", credits: ctx.api.credits, ms: Date.now() - started });
}
