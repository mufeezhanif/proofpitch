import type { Lead } from "./types.ts";

/** Invented businesses and reviews, used only for the sample run. The UI labels it as sample data. */
const base = { socials: [], plan: [], evidence: [] };

export const SAMPLE_LEADS: Lead[] = [
  {
    ...base, id: "s1", name: "Gulberg Smile Clinic", domain: "gulbergsmile.example", url: "https://example.com", status: "ready", score: 87,
    headline: "Patients can't get through to book", phone: "+92 300 0000143", rating: { score: 3.6, count: 118 }, email: "hello@gulbergsmile.example",
    evidence: [
      { id: "W1", kind: "website", source: "gulbergsmile.example", url: "https://example.com", quote: "We could not find a way to book online on the homepage.", theme: "No online booking", weight: 20 },
      { id: "W2", kind: "website", source: "gulbergsmile.example", url: "https://example.com", quote: "The homepage has no phone layout, so it shows up as a shrunken desktop page.", theme: "Not built for phones", weight: 13 },
      { id: "R1", kind: "review", source: "Oladoc", url: "https://example.com", quote: "Called three times this week and it just rings out. I ended up going somewhere else.", theme: "Phone not answered", date: "Oct 2026", weight: 18 },
      { id: "R2", kind: "review", source: "Marham", url: "https://example.com", quote: "Great dentist, but getting an appointment is a part-time job.", theme: "Hard to book", date: "Sep 2026", weight: 18 },
      { id: "R3", kind: "reddit", source: "Reddit", url: "https://example.com", quote: "Loved them but you cannot reach the front desk after 3pm.", theme: "Phone not answered", date: "Aug 2026", weight: 18 },
    ],
    plan: [
      { when: "Week 1", action: "Add a booking page that works on any phone.", fixes: ["W1", "W2"] },
      { when: "Week 2", action: "Send missed calls a text with the booking link.", fixes: ["R1", "R3"] },
      { when: "Week 3", action: "Show open slots on the homepage.", fixes: ["R2"] },
    ],
    pitch: {
      subject: "Patients are trying to book with you",
      paragraphs: [
        { text: "Hi Gulberg Smile team,", cites: [] },
        { text: "One of your patients wrote “Great dentist, but getting an appointment is a part-time job.” Another said they called three times and went elsewhere.", cites: ["R1", "R2"] },
        { text: "I checked your site on a phone. There is no way to book online, and the page shows up as a tiny desktop layout.", cites: ["W1", "W2"] },
        { text: "I build websites for local practices. I would start with a simple booking page, then send every missed call a text with the link.", cites: [] },
        { text: "Would a quick mockup of that page be useful?", cites: [] },
      ],
    },
  },
  {
    ...base, id: "s2", name: "Model Town Dental Care", domain: "modeltowndental.example", url: "https://example.com", status: "ready", score: 68,
    headline: "New patients can't find prices or hours", phone: "+92 300 0000188", rating: { score: 4.1, count: 64 },
    evidence: [
      { id: "W1", kind: "website", source: "modeltowndental.example", url: "https://example.com", quote: "The footer still says © 2019.", theme: "Looks abandoned", weight: 14 },
      { id: "W2", kind: "website", source: "modeltowndental.example", url: "https://example.com", quote: "Missing search basics: meta description, main heading, business schema.", theme: "Hard to find on search", weight: 18 },
      { id: "R1", kind: "review", source: "Oladoc", url: "https://example.com", quote: "Website said open Saturday. Drove there and the doors were locked.", theme: "Wrong hours online", date: "Nov 2026", weight: 18 },
      { id: "R2", kind: "review", source: "Marham", url: "https://example.com", quote: "I could not find what a cleaning costs anywhere on the site.", theme: "No prices online", date: "Sep 2026", weight: 18 },
    ],
    plan: [
      { when: "Week 1", action: "Correct the hours everywhere they appear.", fixes: ["R1"] },
      { when: "Week 2", action: "Rebuild the homepage with prices and insurance.", fixes: ["W1", "R2"] },
      { when: "Week 3", action: "Add the search basics.", fixes: ["W2"] },
    ],
    pitch: {
      subject: "Your website says you're open on Saturday",
      paragraphs: [
        { text: "Hi Model Town Dental team,", cites: [] },
        { text: "A patient wrote “Website said open Saturday. Drove there and the doors were locked.”", cites: ["R1"] },
        { text: "The footer also still says © 2019, so new patients may wonder if the rest is current.", cites: ["W1"] },
        { text: "I rebuild websites for local practices. Could I send you a one-page list of what I would correct first?", cites: [] },
      ],
    },
  },
  {
    ...base, id: "s3", name: "DHA Family Dentists", domain: "dhafamilydentists.example", url: "https://example.com", status: "ready", score: 44,
    headline: "Weekend messages go unanswered", phone: "+92 300 0000117", rating: { score: 4.4, count: 92 },
    evidence: [
      { id: "W1", kind: "website", source: "dhafamilydentists.example", url: "https://example.com", quote: "We could not find live chat or text messaging on the homepage.", theme: "No after-hours contact", weight: 8 },
      { id: "R1", kind: "social", source: "Facebook", url: "https://example.com", quote: "Messaged on Sunday with a broken crown, heard back on Thursday.", theme: "Slow replies", date: "Nov 2026", weight: 18 },
      { id: "R2", kind: "review", source: "Oladoc", url: "https://example.com", quote: "The contact form just says thank you and then nobody writes back.", theme: "Messages not answered", date: "Oct 2026", weight: 18 },
    ],
    plan: [
      { when: "Week 1", action: "Add an urgent-care form to the homepage.", fixes: ["W1", "R1"] },
      { when: "Week 2", action: "Reply to weekend messages automatically.", fixes: ["R1"] },
      { when: "Week 3", action: "Publish answers to the ten most common questions.", fixes: ["R2"] },
    ],
    pitch: {
      subject: "The broken crown message from Sunday",
      paragraphs: [
        { text: "Hi DHA Family Dentists team,", cites: [] },
        { text: "On Facebook a patient wrote “Messaged on Sunday with a broken crown, heard back on Thursday.”", cites: ["R1"] },
        { text: "Your homepage has no chat or urgent-care form, so weekend patients have nowhere to go.", cites: ["W1"] },
        { text: "I can add both in a week. Shall I show you how it would look?", cites: [] },
      ],
    },
  },
  { ...base, id: "s4", name: "Johar Town Dental", domain: "johartowndental.example", url: "https://example.com", status: "skipped", score: 26, rating: { score: 4.7, count: 203 }, skipReason: "Lower need than the top leads",
    evidence: [
      { id: "R1", kind: "review", source: "Oladoc", url: "https://example.com", quote: "Left a voicemail on Monday and nobody called me back.", theme: "Calls not returned", date: "Jul 2026", weight: 18 },
      { id: "W1", kind: "website", source: "johartowndental.example", url: "https://example.com", quote: "We could not find live chat or text messaging on the homepage.", theme: "No after-hours contact", weight: 8 },
    ] },
  { ...base, id: "s5", name: "Cantt Orthodontics", domain: "", url: "", status: "failed", score: 18, skipReason: "Could not confirm the right business",
    evidence: [{ id: "R1", kind: "review", source: "Tripadvisor", url: "https://example.com", quote: "Tried to move my appointment for a week and got no reply.", theme: "Hard to reschedule", weight: 18 }] },
];
