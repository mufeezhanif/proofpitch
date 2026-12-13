import { z } from "zod";
import { domainOf } from "@/lib/signals";
import { OlostepError } from "@/lib/olostep";
import { run } from "@/lib/pipeline";
import type { RunEvent } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 300;

const text = z.string().trim().min(2).max(60).regex(/^[\p{L}\p{N} .,'&()/-]+$/u);
const Body = z.object({
  service: z.enum(["website", "booking", "chatbot", "seo"]),
  niche: text,
  city: text,
  companyUrl: z.string().trim().max(200).refine((u) => domainOf(u) !== null).optional(),
});

/** Best-effort guard for shared credits. It is per server instance, not global. */
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const hour = Date.now() - 3_600_000;
  const hits = (recent.get(ip) ?? []).filter((t) => t > hour);
  if (hits.length >= Number(process.env.RUNS_PER_HOUR ?? 5)) return true;
  recent.set(ip, [...hits, Date.now()]);
  return false;
}

const explain = (e: unknown) => {
  if (e instanceof OlostepError) {
    if (e.status === 402) return "The Olostep account is out of credits. Open the recorded run instead.";
    if (e.status === 401 || e.status === 403) return "The Olostep API key was rejected. Check OLOSTEP_API_KEY.";
    return "Olostep could not finish this request. Try again in a minute.";
  }
  if (e instanceof Error && e.message.startsWith("No ")) return e.message;
  console.error("[run]", e);
  return "The run stopped unexpectedly. Try again.";
};

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Enter a business type and a city, using letters and numbers." }, { status: 400 });
  const key = process.env.OLOSTEP_API_KEY;
  if (!key) return Response.json({ error: "Live runs need OLOSTEP_API_KEY in .env.local. Open the sample run to look around." }, { status: 503 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (process.env.NODE_ENV === "production" && tooMany(ip))
    return Response.json({ error: "You have used this hour's live runs. Open the sample run, or try again later." }, { status: 429 });

  const abort = new AbortController();
  req.signal.addEventListener("abort", () => abort.abort());
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (e: RunEvent) => {
        if (!abort.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`));
      };
      try {
        await run(parsed.data, key, emit, abort.signal);
      } catch (e) {
        if (!abort.signal.aborted) emit({ type: "error", message: explain(e) });
      }
      if (!abort.signal.aborted) controller.close();
    },
    cancel: () => abort.abort(),
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
}
