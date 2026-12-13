import type { Evidence, ServiceId } from "./types.ts";
import { PRESETS } from "./presets.ts";
import type { ScrapeResult } from "./olostep.ts";

/** Directories and platforms that show up in local search but are never a lead. */
const NOT_A_LEAD =
  /(^|\.)(yelp|healthgrades|zocdoc|facebook|instagram|linkedin|twitter|x|tiktok|youtube|reddit|google|bing|apple|mapquest|yellowpages|superpages|bbb|trustpilot|tripadvisor|opentable|thumbtack|angi|homeadvisor|houzz|nextdoor|webmd|vitals|ratemds|opencare|expertise|threebestrated|usnews|wikipedia|indeed|glassdoor|ziprecruiter|groupon|foursquare|amazon|birdeye|podium|superlawyers|avvo|findlaw|justia|zillow|realtor|niche|patch|eventbrite|quora|medium|pinterest|porch|bark|clutch|booksy|vagaro|styleseat|mindbodyonline|delta-dental|deltadental|dentists|1800dentist|emergencydentist247|ada|todaysdentist|carecredit)\.[a-z.]+$/i;
const NOT_A_LEAD_TLD = /\.(gov|edu|mil)(\.[a-z]{2})?$/i;

export function domainOf(url: string): string | null {
  try {
    const u = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
    if (!u.hostname.includes(".")) return null;
    return u.hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

export function isLeadDomain(domain: string): boolean {
  return !NOT_A_LEAD.test(domain) && !NOT_A_LEAD_TLD.test(domain);
}

const BOOKING =
  /(calendly|zocdoc|localmed|nexhealth|acuityscheduling|setmore|opentable|resy|booksy|vagaro|mindbody|squareup\.com\/appointments|simplybook|getweave|dentrix|solutionreach|flexbook|jane\.?app|housecallpro|servicetitan|book[\s-]*(online|now|an? appointment|your|a visit)|schedule[\s-]*(online|now|an? appointment|your|a visit)|request[\s-]*(an? )?appointment|reserve[\s-]*(now|a table))/i;
const CHAT =
  /(intercom|drift\.com|tawk\.to|crisp\.chat|livechatinc|tidio|zendesk|zdassets|hubspot.*conversations|podium\.com|birdeye|olark|gorgias|freshchat|chatbot|smith\.ai|simplifeye|webchat|chat-widget)/i;
const PLACEHOLDER = /(lorem ipsum|coming soon|under construction|just another wordpress site|default web page)/i;

interface RawSignal {
  key: string;
  theme: string;
  text: string;
  weight: number;
}

/** Reads the page source. Code decides these, not a model, so they are repeatable. */
export function detectSignals(page: ScrapeResult, url: string, now = new Date()): RawSignal[] {
  const { html, markdown } = page;
  const out: RawSignal[] = [];
  const add = (key: string, theme: string, text: string, weight: number) => out.push({ key, theme, text, weight });

  if (page.statusCode && page.statusCode >= 400) {
    add("broken", "Broken site", `The homepage returned an error (HTTP ${page.statusCode}).`, 40);
    return out;
  }
  if (html.length < 500) return out;

  if (!/<meta[^>]+name=["']?viewport/i.test(html))
    add("mobile", "Not built for phones", "The homepage has no phone layout, so it shows up as a shrunken desktop page.", 22);

  const visible = `${markdown}\n${html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")}`;
  const years = [...visible.matchAll(/(?:©|&copy;|copyright)[^\n]{0,40}?((?:19|20)\d{2})(?:\s*[-–]\s*((?:19|20)\d{2}))?/gi)]
    .flatMap((m) => [m[1], m[2]])
    .filter(Boolean)
    .map(Number)
    .filter((y) => y <= now.getFullYear());
  const newest = years.length ? Math.max(...years) : null;
  if (newest && newest <= now.getFullYear() - 2)
    add("stale", "Looks abandoned", `The footer still says © ${newest}.`, 12);

  if (PLACEHOLDER.test(visible.slice(0, 20_000)))
    add("stale", "Unfinished page", "Placeholder text is live on the homepage.", 16);

  const haystack = `${html}\n${page.links.join("\n")}`;
  if (!BOOKING.test(haystack))
    add("booking", "No online booking", "We could not find a way to book online on the homepage.", 20);
  if (!CHAT.test(haystack))
    add("chat", "No after-hours contact", "We could not find live chat or text messaging on the homepage.", 8);

  const missing: string[] = [];
  if (!/<title[^>]*>\s*[^<\s]/i.test(html)) missing.push("title");
  if (!/<meta[^>]+name=["']?description/i.test(html)) missing.push("meta description");
  if (!/<h1[\s>]/i.test(html)) missing.push("main heading");
  if (!/application\/ld\+json/i.test(html)) missing.push("business schema");
  if (missing.length >= 2)
    add("seo", "Hard to find on search", `Missing search basics: ${missing.join(", ")}.`, 6 + missing.length * 3);

  if (/^http:/i.test(url)) add("https", "Not secure", "The site loads without HTTPS.", 14);
  if (!/(tel:|mailto:|<form)/i.test(html))
    add("contact", "Hard to contact", "The homepage has no tap-to-call number, email link or contact form.", 16);
  return out;
}

export function toEvidence(signals: RawSignal[], url: string, domain: string, service: ServiceId): Omit<Evidence, "id">[] {
  const { boost } = PRESETS[service];
  return signals.map((s) => ({
    kind: "website", source: domain, url, quote: s.text, theme: s.theme, weight: Math.round(s.weight * (boost[s.key] ?? 1)),
  }));
}

export interface Fingerprint {
  name?: string;
  phone?: string;
  email?: string;
  socials: string[];
}

/** Name, phone and official profiles from structured data and links, used to match reviews to the right business. */
export function fingerprint(page: ScrapeResult): Fingerprint {
  const socials = new Set<string>();
  let name: string | undefined;
  let phone: string | undefined;

  for (const m of page.html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const root = JSON.parse(m[1]);
      const nodes = [root, ...(Array.isArray(root) ? root : []), ...(root["@graph"] ?? [])];
      for (const n of nodes) {
        if (!n?.telephone && !n?.address) continue;
        if (typeof n.name === "string") name ??= n.name.trim();
        if (typeof n.telephone === "string") phone ??= n.telephone.trim();
      }
    } catch {
      // Malformed structured data is common; links below still give us enough.
    }
  }
  const tel = page.html.match(/href=["']tel:([^"']{7,24})["']/i);
  phone ??= tel ? decodeURIComponent(tel[1]).trim() : undefined;
  const mail = page.html.match(/href=["']mailto:([^"'?]+@[^"'?]+\.[a-z]{2,})/i);

  for (const link of page.links.concat([...page.html.matchAll(/href=["'](https?:[^"']+)["']/gi)].map((m) => m[1]))) {
    if (/(facebook|instagram|linkedin|yelp|tiktok|x|twitter)\.com\/[^?]{2,}/i.test(link) && !/(sharer|share\?|intent)/i.test(link))
      socials.add(link.split("?")[0]);
  }
  return { name, phone, email: mail?.[1].trim(), socials: [...socials].slice(0, 5) };
}

/** First public address on a page, ignoring template and image noise. */
export function findEmail(text: string, domain = ""): string | undefined {
  const all = [...text.matchAll(/[a-z0-9._%+-]{2,}@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/gi)]
    .map((m) => m[0].toLowerCase())
    .filter((e) => !/\.(png|jpe?g|gif|webp|svg|css|js)$|example\.|sentry|wixpress|godaddy|yourdomain|domain\.com|email\.com/.test(e));
  return all.find((e) => domain && e.endsWith(domain)) ?? all[0];
}

export function scoreOf(evidence: Evidence[]): number {
  return Math.min(100, evidence.reduce((sum, e) => sum + e.weight, 0));
}
