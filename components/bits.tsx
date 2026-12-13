import { Facebook, Globe, MapPin, MessageSquareQuote, MessagesSquare, type LucideIcon } from "./icons";
import type { EvidenceKind, Lead } from "@/lib/types";

export const KIND: Record<EvidenceKind, { label: string; Icon: LucideIcon }> = {
  website: { label: "Website", Icon: Globe },
  listing: { label: "Google listing", Icon: MapPin },
  review: { label: "Review", Icon: MessageSquareQuote },
  reddit: { label: "Reddit", Icon: MessagesSquare },
  social: { label: "Social", Icon: Facebook },
};

const STATUS: Record<Lead["status"], { label: string; tone: string; busy?: boolean }> = {
  queued: { label: "Queued", tone: "text-muted" },
  auditing: { label: "Reading site", tone: "text-ink-2", busy: true },
  listening: { label: "Reading reviews", tone: "text-ink-2", busy: true },
  writing: { label: "Writing pitch", tone: "text-ink-2", busy: true },
  ready: { label: "Pitch ready", tone: "text-fix" },
  skipped: { label: "Skipped", tone: "text-muted" },
  failed: { label: "Left out", tone: "text-muted" },
};

export function Status({ status }: { status: Lead["status"] }) {
  const s = STATUS[status];
  const dot = status === "ready" ? "bg-fix-mark" : s.busy ? "bg-pain-mark pulse-dot" : "bg-line-2";
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap text-[13px] font-medium ${s.tone}`}>
      <span className={`size-2 rounded-full ${dot}`} aria-hidden /> {s.label}
    </span>
  );
}

export function Need({ score }: { score: number }) {
  return (
    <span className="inline-flex items-center gap-2.5 tabular-nums">
      <span className="w-6 text-right text-sm font-semibold">{score}</span>
      <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-line sm:block" aria-hidden>
        <span className="block h-full rounded-full bg-pain-mark" style={{ width: `${score}%` }} />
      </span>
    </span>
  );
}

export function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-lg border border-line bg-canvas font-semibold text-ink-2" style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {name[0]?.toUpperCase()}
    </span>
  );
}
