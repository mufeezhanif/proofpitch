import assert from "node:assert/strict";
import { test } from "node:test";
import { detectSignals, domainOf, findEmail, fingerprint, isLeadDomain } from "./signals.ts";
import { toCsv } from "./csv.ts";
import { replayEvents } from "./replay.ts";
import { SAMPLE_LEADS } from "./sample.ts";
import { enforceCitations, isTooOld, isVerbatim, samePlace } from "./verify.ts";

const page = (html: string) => ({ html: html.padEnd(600, " "), markdown: "", links: [], statusCode: 200 });
const now = new Date("2026-12-13");

test("directories are not leads, look-alike names are", () => {
  assert.equal(isLeadDomain("yelp.com"), false);
  assert.equal(isLeadDomain("m.facebook.com"), false);
  assert.equal(isLeadDomain("austintexas.gov"), false);
  assert.equal(isLeadDomain("smileaustin.com"), true);
  assert.equal(domainOf("www.Smile.com/about"), "smile.com");
  assert.equal(domainOf("not a url"), null);
});

test("old site raises signals, healthy site raises none", () => {
  const old = detectSignals(page("<html><body>Copyright 2009 - 2019 Smile Dental</body></html>"), "http://a.com", now).map((s) => s.key);
  for (const k of ["mobile", "stale", "booking", "seo", "https", "contact"]) assert.ok(old.includes(k), k);
  const good = detectSignals(
    page(`<title>Smile</title><meta name="viewport"><meta name="description" content="x"><h1>Hi</h1><script type="application/ld+json">{}</script><script src="https://widget.intercom.io"></script><a href="tel:5125550100">Call</a><a href="/b">Book online</a><footer>© 2026</footer>`),
    "https://a.com", now);
  assert.deepEqual(good, []);
});

test("server error is the only signal for a broken page", () => {
  assert.deepEqual(detectSignals({ ...page(""), statusCode: 503 }, "https://a.com", now).map((s) => s.key), ["broken"]);
});

test("fingerprint reads structured data", () => {
  const f = fingerprint(page(`<script type="application/ld+json">{"@graph":[{"name":"Smile","telephone":"(512) 555-0100"}]}</script><a href="https://facebook.com/smileatx">f</a>`));
  assert.equal(f.name, "Smile");
  assert.equal(f.phone, "(512) 555-0100");
  assert.deepEqual(f.socials, ["https://facebook.com/smileatx"]);
});

test("quotes must be word for word", () => {
  const src = "I called **three times** and nobody’s picking up the phone.";
  assert.ok(isVerbatim("called three times and nobody's picking up", src));
  assert.equal(isVerbatim("called four times and nobody's picking up", src), false);
  assert.equal(isVerbatim("picking up", src), false);
});

test("unsupported claims are removed from the pitch", () => {
  const evidence = [{ id: "R1", quote: "nobody picks up the phone here", source: "Yelp" }];
  const { pitch, removed } = enforceCitations(
    { subject: "s", paragraphs: [
      { text: "Hi team,", cites: [] },
      { text: "One patient wrote “nobody picks up the phone here”.", cites: ["R1", "R9"] },
      { text: "You lose 40% of patients.", cites: ["R1"] },
      { text: "Another said “this place is a total disaster”.", cites: ["R1"] },
      { text: "Invented source.", cites: ["R7"] },
    ] }, evidence);
  assert.equal(removed, 3);
  assert.deepEqual(pitch.paragraphs.map((p) => p.cites), [[], ["R1"]]);
});

test("sample pitches pass the same checks as live ones, and scores add up", () => {
  for (const l of SAMPLE_LEADS) {
    assert.equal(l.score, l.evidence.reduce((n, e) => n + e.weight, 0), l.name);
    if (l.pitch) assert.equal(enforceCitations(l.pitch, l.evidence).removed, 0, l.name);
  }
});

test("sample replay ends on the finished sample", () => {
  const last = new Map(replayEvents().flatMap((e) => (e.type === "lead" ? [[e.lead.id, e.lead] as const] : [])));
  assert.deepEqual([...last.values()].sort((a, b) => a.id.localeCompare(b.id)), SAMPLE_LEADS);
});

test("csv defuses spreadsheet formulas", () => {
  const csv = toCsv([{ ...SAMPLE_LEADS[0], name: '=HYPERLINK("x")' }]);
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`));
});

test("a map listing must be the reviewed business, not a similar one", () => {
  const same = (name: string, niche: string, city: string, title: string, address: string, category = "") => samePlace(name, { niche, city }, { title, address, category });
  assert.ok(same("Just Jeeps", "auto repair shops", "Austin, TX", "Just Jeeps", "8408 Burleson Rd, Austin, TX 78744"));
  assert.ok(same("JC's One Stop", "auto repair shops", "Austin, TX", "JC's One Stop", "Austin, TX"));
  assert.ok(same("Estabulo", "restaurants", "Leeds", "Estabulo Rodizio & Bar - Leeds The Light", "The Light, Leeds LS1 8TL", "Brazilian restaurant"));
  assert.ok(same("Diamond Dental Family and Implant Dentistry", "dentists", "Austin, TX", "Diamond Dental", "Austin, TX"));
  assert.equal(same("Good Neighbor Home Services", "plumbers", "Denver, CO", "Good Neighbor Realty", "Denver, CO 80202", "Real estate agency"), false);
  assert.equal(same("Austin Auto Medic-mobile Auto", "auto repair shops", "Austin, TX", "Mobile Mechanic Austin", "Austin, TX", "Mechanic"), false);
  assert.equal(same("Just Jeeps", "auto repair shops", "Austin, TX", "Just Jeeps", "Toronto, ON"), false);
});

test("old, cut off and redacted quotes are rejected", () => {
  const now = new Date("2026-12-13");
  assert.ok(isTooOld("towed on 4/24/23", now));
  assert.ok(isTooOld("3 years ago", now));
  assert.equal(isTooOld("12/09/2025", now), false);
  assert.equal(isTooOld("never called me back", now), false);
  assert.equal(isVerbatim("We kept calling and got no truthful a", "We kept calling and got no truthful a... read more"), false);
  assert.equal(isVerbatim("We kept calling and got no truthful a...", "We kept calling and got no truthful a..."), false);
});

test("email search skips asset names", () => {
  assert.equal(findEmail("logo@2x.png info@shop.com", "shop.com"), "info@shop.com");
  assert.equal(findEmail("nothing here"), undefined);
});
