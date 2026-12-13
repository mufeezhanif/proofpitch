import { ArrowRight, Star } from "lucide-react";

const CARDS = [
  { stars: 1, quote: "Called three times this week. Nobody ever picks up.", fix: "Online booking", place: "left-[max(1rem,calc(50%-690px))] top-[150px] -rotate-3" },
  { stars: 2, quote: "The website wouldn't load properly on my phone.", fix: "Mobile redesign", place: "left-[max(1rem,calc(50%-650px))] top-[400px] rotate-2" },
  { stars: 2, quote: "No idea what it costs until you drive there.", fix: "Clear price page", place: "right-[max(1rem,calc(50%-690px))] top-[170px] rotate-3" },
  { stars: 1, quote: "Messaged on Sunday, heard back on Thursday.", fix: "After-hours chat", place: "right-[max(1rem,calc(50%-650px))] top-[420px] -rotate-2" },
];

/** Decorative: the kind of complaint the agent looks for, each with the job hiding inside it. */
export function HeroCards() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block">
      {CARDS.map((c, i) => (
        <div key={c.quote} style={{ animationDelay: `${i * -1.7}s` }} className={`drift absolute w-[230px] rounded-xl border border-white/80 bg-white/75 p-4 text-left shadow-card backdrop-blur ${c.place}`}>
          <div className="flex gap-0.5 text-pain-mark">
            {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} fill={n <= c.stars ? "currentColor" : "none"} />)}
          </div>
          <p className="mt-2 text-[13px] leading-5 text-ink-2">“{c.quote}”</p>
          <p className="mt-3 inline-flex items-center gap-1 rounded-md bg-fix-soft px-2 py-1 text-xs font-medium text-fix"><ArrowRight size={12} /> {c.fix}</p>
        </div>
      ))}
    </div>
  );
}
