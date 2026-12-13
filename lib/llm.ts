import { generateText, Output, type LanguageModel } from "ai";
import { createGoogle } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";
import { z } from "zod";

/** Free-tier friendly: try each configured model in order and move on when one is rate limited. */
function models(): { name: string; model: LanguageModel }[] {
  const list: { name: string; model: LanguageModel }[] = [];
  const g = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  const q = process.env.GROQ_API_KEY;
  if (g) {
    const google = createGoogle({ apiKey: g });
    for (const id of (process.env.GEMINI_MODELS ?? "gemini-3.5-flash-lite,gemini-3.1-flash-lite").split(","))
      list.push({ name: id, model: google(id.trim()) });
  }
  if (q) {
    const groq = createGroq({ apiKey: q });
    for (const id of (process.env.GROQ_MODELS ?? "qwen/qwen3.8-27b,openai/gpt-oss-120b").split(","))
      list.push({ name: id, model: groq(id.trim()) });
  }
  return list;
}

export const hasModel = () => models().length > 0;

export async function ask<T extends z.ZodType>(
  schema: T,
  system: string,
  prompt: string,
  signal?: AbortSignal,
): Promise<z.infer<T>> {
  let last: unknown;
  for (const { name, model } of models()) {
    try {
      const timeout = AbortSignal.timeout(25_000);
      const { output } = await generateText({
        model,
        instructions: system,
        prompt,
        output: Output.object({ schema }),
        maxRetries: 0,
        abortSignal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });
      return output as z.infer<T>;
    } catch (e) {
      if (signal?.aborted) throw e;
      console.warn(`[llm] ${name} failed: ${e instanceof Error ? e.message.slice(0, 200) : "unknown"}`);
      last = e;
    }
  }
  throw last ?? new Error("No model key configured");
}
