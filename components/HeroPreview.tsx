"use client";

import { useRouter } from "next/navigation";
import { SAMPLE_LEADS } from "@/lib/sample";
import { LeadTable } from "./LeadTable";

export function HeroPreview() {
  const router = useRouter();
  return (
    <div className="rounded-[20px] border border-white/70 bg-white/45 p-2 shadow-float backdrop-blur">
      <div className="overflow-hidden rounded-xl border border-line bg-white text-left">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 text-sm">
          <p className="font-semibold">Dental clinics in Lahore <span className="ml-2 font-normal text-muted">3 of 5 worth pitching</span></p>
          <p className="text-[13px] text-muted">Sample data, invented businesses</p>
        </div>
        <LeadTable leads={SAMPLE_LEADS} caption="Sample leads: dental clinics in Lahore" onOpen={(id) => router.push(`/run?sample=1&lead=${id}`)} />
      </div>
    </div>
  );
}
