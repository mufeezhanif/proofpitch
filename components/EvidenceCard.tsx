import { ExternalLink } from "lucide-react";
import type { Evidence } from "@/lib/types";
import { KIND } from "./bits";

interface Props { e: Evidence; domId: string; active?: boolean; dim?: boolean; onHover?: (on: boolean) => void; link?: boolean }

export function EvidenceCard({ e, domId, active, dim, onHover, link = true }: Props) {
  const { Icon, label } = KIND[e.kind];
  const fact = e.kind === "website" || e.kind === "listing";
  const source = <><Icon size={14} aria-label={label} /> {e.source}{e.date ? `, ${e.date}` : ""}</>;
  return (
    <li
      id={domId} tabIndex={-1}
      onMouseEnter={() => onHover?.(true)} onMouseLeave={() => onHover?.(false)}
      className={`relative scroll-mt-24 rounded-xl border p-4 transition-[border-color,opacity,box-shadow] duration-200 ${active ? "border-pain-mark bg-white shadow-card" : "border-line bg-white"} ${dim ? "opacity-45" : ""}`}
    >
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-fix-soft px-1.5 py-0.5 text-xs font-semibold text-fix">{e.id}</span>
        <span className="rounded-md bg-pain-soft px-2 py-0.5 text-xs font-medium text-pain">{e.theme}</span>
        <span className="ml-auto text-xs tabular-nums text-muted">+{e.weight} need</span>
      </div>
      <p className={`mt-2.5 text-[15px] leading-6 ${fact ? "text-ink-2" : "text-ink"}`}>{fact ? e.quote : `“${e.quote}”`}</p>
      {link ? (
        <a href={e.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-8 items-center gap-1.5 text-[13px] text-muted underline-offset-4 hover:text-ink hover:underline">{source} <ExternalLink size={12} aria-hidden /></a>
      ) : (
        <p className="mt-2 flex items-center gap-1.5 text-[13px] text-muted">{source}</p>
      )}
    </li>
  );
}
