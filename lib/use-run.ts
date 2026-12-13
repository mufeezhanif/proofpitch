"use client";

import { useCallback, useEffect, useState } from "react";
import { replay, replayEvents } from "./replay";
import type { Lead, LogLine, RunEvent, RunInput, StepId } from "./types";

export interface RunState {
  status: "running" | "done" | "error";
  leads: Lead[];
  log: LogLine[];
  steps: Partial<Record<StepId, "active" | "done">>;
  credits: number;
  ms: number;
  error?: string;
}
export interface SavedRun { query: string; label: string; at: number }

const INDEX = "proofpitch:runs";
const empty: RunState = { status: "running", leads: [], log: [], steps: {}, credits: 0, ms: 0 };

function read<T>(key: string): T | null {
  try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; }
}
function store(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked: the run still works */ }
}
export const savedRuns = () => read<SavedRun[]>(INDEX) ?? [];

function apply(s: RunState, e: RunEvent): RunState {
  switch (e.type) {
    case "step": return { ...s, steps: { ...s.steps, [e.step]: e.state } };
    case "log": return { ...s, log: [...s.log, e], credits: s.credits + (e.credits ?? 0) };
    case "lead": return { ...s, leads: s.leads.some((l) => l.id === e.lead.id) ? s.leads.map((l) => (l.id === e.lead.id ? e.lead : l)) : [...s.leads, e.lead] };
    case "error": return { ...s, status: "error", error: e.message };
    case "done": return { ...s, status: "done", credits: e.credits, ms: e.ms };
  }
}

const finishedSample = () => replayEvents().reduce(apply, empty);

/** Streams a run. Finished runs are kept in this browser, so a refresh does not spend credits again. */
export function useRun(input: RunInput | null, query: string, label: string, playSample = false) {
  const [state, setState] = useState<RunState>(() => (input || playSample ? empty : finishedSample()));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!input) {
      if (attempt === 0 && !playSample) { setState(finishedSample()); return; }
      const script = replay();
      let current = empty;
      let timer: ReturnType<typeof setTimeout>;
      setState(empty);
      const next = () => {
        const { value } = script.next();
        if (!value) return;
        timer = setTimeout(() => { current = apply(current, value[1]); setState(current); next(); }, value[0]);
      };
      next();
      return () => clearTimeout(timer);
    }
    const key = `proofpitch:run:${query}`;
    const cached = attempt === 0 ? read<RunState>(key) : null;
    if (cached) { setState(cached); return; }

    const abort = new AbortController();
    setState(empty);
    // Deferred so React's development double-mount cannot start two paid runs.
    const timer = setTimeout(async () => {
      let current = empty;
      const push = (e: RunEvent) => { current = apply(current, e); setState(current); };
      try {
        const res = await fetch("/api/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input), signal: abort.signal });
        if (!res.ok || !res.body) {
          push({ type: "error", message: (await res.json().catch(() => null))?.error ?? "The run could not start. Try again." });
          return;
        }
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        for (;;) {
          const { value, done: end } = await reader.read();
          if (end) break;
          const lines = (buffer + value).split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) if (line) push(JSON.parse(line));
        }
        if (current.status === "running") push({ type: "error", message: "The connection closed before the run finished. Try again." });
        if (current.status === "done") {
          store(key, current);
          store(INDEX, [{ query, label, at: Date.now() }, ...savedRuns().filter((r) => r.query !== query)].slice(0, 8));
        }
      } catch {
        if (!abort.signal.aborted) push({ type: "error", message: "The connection dropped. Check your internet and try again." });
      }
    }, 50);
    return () => { clearTimeout(timer); abort.abort(); };
    // `query` fully describes `input`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, attempt]);

  const restart = useCallback(() => setAttempt((a) => a + 1), []);
  return { ...state, restart };
}
