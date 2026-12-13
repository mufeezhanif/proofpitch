export type ServiceId = "website" | "booking" | "chatbot" | "seo";

export interface RunInput {
  service: ServiceId;
  niche: string;
  city: string;
  /** When set, skip discovery and investigate this one company. */
  companyUrl?: string;
}

export type EvidenceKind = "website" | "listing" | "review" | "reddit" | "social";

/** One checkable fact. Everything the pitch claims must point at one of these. */
export interface Evidence {
  id: string;
  kind: EvidenceKind;
  source: string;
  url: string;
  /** Verbatim text for reviews; a plain description for website checks. */
  quote: string;
  theme: string;
  date?: string;
  rating?: number;
  weight: number;
}

export interface PlanStep {
  when: string;
  action: string;
  fixes: string[];
}

export interface PitchParagraph {
  text: string;
  cites: string[];
}

export interface Pitch {
  subject: string;
  paragraphs: PitchParagraph[];
}

export type LeadStatus =
  | "queued"
  | "auditing"
  | "listening"
  | "writing"
  | "ready"
  | "skipped"
  | "failed";

export interface Lead {
  id: string;
  name: string;
  domain: string;
  url: string;
  status: LeadStatus;
  score: number;
  headline?: string;
  skipReason?: string;
  phone?: string;
  email?: string;
  /** Public Google rating, when the listing was confirmed. */
  rating?: { score: number; count: number };
  socials: string[];
  evidence: Evidence[];
  plan: PlanStep[];
  pitch?: Pitch;
}

export type StepId = "find" | "audit" | "listen" | "write";
export type ToolTag = "SEARCH" | "SCRAPE" | "CHECK" | "WRITE";

export interface LogLine {
  tool: ToolTag;
  text: string;
  url?: string;
  credits?: number;
  /** Public pages read in this step. */
  pages?: number;
  /** Quotes or claims thrown out because they could not be proven. */
  removed?: number;
}

export type RunEvent =
  | { type: "step"; step: StepId; state: "active" | "done" }
  | ({ type: "log" } & LogLine)
  | { type: "lead"; lead: Lead }
  | { type: "error"; message: string }
  | { type: "done"; credits: number; ms: number };
