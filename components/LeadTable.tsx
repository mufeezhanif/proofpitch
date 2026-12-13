import { ChevronRight } from "lucide-react";
import type { Lead } from "@/lib/types";
import { Avatar, KIND, Need, Status } from "./bits";

const ORDER: Record<Lead["status"], number> = { ready: 0, writing: 1, listening: 1, auditing: 2, queued: 2, skipped: 3, failed: 4 };

export const rank = (leads: Lead[]) =>
  [...leads].sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.score - a.score);

function Sources({ lead }: { lead: Lead }) {
  const kinds = [...new Set(lead.evidence.map((e) => e.kind))];
  if (!kinds.length) return <span className="text-sm text-muted">None yet</span>;
  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap text-[13px] text-ink-2">
      {kinds.map((k) => { const { Icon, label } = KIND[k]; return <Icon key={k} size={15} aria-label={label} className="text-muted" />; })}
      {lead.evidence.length} {lead.evidence.length === 1 ? "fact" : "facts"}
    </span>
  );
}

export function LeadTable({ leads, onOpen, caption }: { leads: Lead[]; onOpen?: (id: string) => void; caption: string }) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-[13px] text-muted [&>th]:h-10 [&>th]:px-4 [&>th]:font-medium">
            <th scope="col">Business</th>
            <th scope="col" className="hidden sm:table-cell">What hurts</th>
            <th scope="col">Need</th>
            <th scope="col" className="hidden md:table-cell">Evidence</th>
            <th scope="col" className="hidden sm:table-cell">Status</th>
            <th scope="col"><span className="sr-only">Open</span></th>
          </tr>
        </thead>
        <tbody>
          {rank(leads).map((lead) => {
            const open = onOpen && lead.status === "ready";
            const quiet = lead.status === "skipped" || lead.status === "failed";
            const what = lead.headline ?? lead.skipReason ?? lead.evidence[0]?.theme ?? "Checking";
            return (
              <tr key={lead.id} onClick={open ? () => onOpen(lead.id) : undefined} className={`rise border-b border-line [&>td]:h-14 [&>td]:px-4 [&>td]:py-2.5 ${open ? "cursor-pointer hover:bg-canvas" : ""}`}>
                <td>
                  <span className="flex items-center gap-3">
                    <Avatar name={lead.name} />
                    <span className="min-w-0">
                      {open ? (
                        <button onClick={(e) => { e.stopPropagation(); onOpen(lead.id); }} className="block min-h-6 max-w-44 truncate text-sm font-medium sm:max-w-52">{lead.name}</button>
                      ) : (
                        <span className={`block max-w-44 truncate sm:max-w-52 text-sm font-medium ${quiet ? "text-muted" : ""}`}>{lead.name}</span>
                      )}
                      <span className="block max-w-44 truncate sm:max-w-52 text-[13px] text-muted">{lead.domain || (lead.rating ? "No website" : lead.status === "failed" ? "Not confirmed" : "Checking on Google Maps")}{lead.rating ? `, ${lead.rating.score} on Google` : ""}</span>
                      <span className="mt-1 block text-[13px] leading-5 text-ink-2 sm:hidden">{what}</span>
                      <span className="mt-0.5 block sm:hidden"><Status status={lead.status} /></span>
                    </span>
                  </span>
                </td>
                <td className="hidden max-w-64 text-sm text-ink-2 sm:table-cell">
                  <span className={quiet ? "text-muted" : ""}>{what}</span>
                </td>
                <td>{lead.status === "failed" ? <span className="text-sm text-muted">Not scored</span> : <Need score={lead.score} />}</td>
                <td className="hidden md:table-cell"><Sources lead={lead} /></td>
                <td className="hidden sm:table-cell"><Status status={lead.status} /></td>
                <td className="w-8 text-muted">{open && <ChevronRight size={16} aria-hidden />}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
