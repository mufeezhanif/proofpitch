import { COMPLAINT_SEARCHES, CREDITS_PER_RUN, DEEP_LIMIT, LOOKUP_LIMIT } from "@/lib/limits";

interface Stage { title: string; body: string; calls: { n: number; label: string; big?: boolean }[] }

const STAGES: Stage[] = [
  { title: "Find the complaints", body: "Searches Yelp, Oladoc, Marham, Tripadvisor and others for the exact problem you solve.", calls: [{ n: COMPLAINT_SEARCHES, label: "Olostep searches", big: true }] },
  { title: "Find the business", body: "Confirms each one on Google Maps, skips national chains, then checks its website.", calls: [{ n: LOOKUP_LIMIT, label: "Google Maps lookups" }, { n: LOOKUP_LIMIT, label: "website scrapes" }] },
  { title: "Look for a pattern", body: "Searches Reddit, Facebook, Instagram and more review sites for the same pain.", calls: [{ n: DEEP_LIMIT, label: "Olostep searches", big: true }] },
  { title: "Write and check", body: "Deletes any paragraph with a quote, number or source that isn’t in the evidence.", calls: [] },
];
const CALLS = STAGES.flatMap((s) => s.calls).reduce((n, c) => n + c.n, 0);

export function RunMap() {
  return (
    <div>
      <ol className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((s, i) => (
          <li key={s.title} className={`flex flex-col border-b border-line py-7 sm:px-6 lg:border-b-0 ${i ? "lg:border-l" : "sm:pl-0"}`}>
            <div aria-hidden className={`flex h-20 flex-wrap content-end items-end gap-1.5 ${s.calls.length > 1 ? "max-w-[216px]" : ""}`}>
              {s.calls.flatMap((c) => Array.from({ length: c.n }, (_, k) => <span key={c.label + k} className={c.big ? "h-11 w-8 rounded-md bg-pain-mark" : "size-4 rounded bg-fix-mark"} />))}
              {!s.calls.length && <span className="h-11 w-full max-w-40 rounded-md border border-dashed border-line-2" />}
            </div>
            <p className="mt-3 min-h-10 text-[13px] leading-5 text-muted">{s.calls.map((c) => `${c.n} ${c.label}`).join(", ") || "No web calls, only checks"}</p>
            <h3 className="mt-5 text-[17px] font-semibold tracking-[-0.01em]">{s.title}</h3>
            <p className="mt-2 text-[15px] leading-6 text-ink-2">{s.body}</p>
          </li>
        ))}
      </ol>
      <p className="border-t border-line pt-5 text-sm text-ink-2">A full run makes up to <strong className="font-semibold text-ink">{CALLS} Olostep calls</strong> and uses about <strong className="font-semibold text-ink">{CREDITS_PER_RUN} credits</strong>.</p>
    </div>
  );
}
