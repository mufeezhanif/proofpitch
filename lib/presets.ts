import type { ServiceId } from "./types.ts";

export interface Preset {
  id: ServiceId;
  label: string;
  /** Review themes this service can honestly fix. Anything else is not pitched. */
  fixes: string;
  /** What unhappy customers type when this service is the fix. */
  complaints: string[];
  /** Multiplier per website signal, so each seller sees the leads that fit them. */
  boost: Record<string, number>;
}

export const PRESETS: Record<ServiceId, Preset> = {
  website: {
    id: "website",
    label: "website redesigns",
    fixes: "outdated or broken website, hard to find information, no online booking, unreachable by phone, confusing pricing",
    complaints: ["website wrong hours no prices could not find information", "never answers the phone no response", "website not working could not book online"],
    boost: { mobile: 1.3, stale: 1.2, contact: 1.2, https: 1.2 },
  },
  booking: {
    id: "booking",
    label: "online booking systems",
    fixes: "cannot get an appointment, phone not answered, long waits, double bookings, no reminders, hard to reschedule",
    complaints: ["could not get an appointment", "never answers the phone to schedule", "appointment cancelled no notice waited"],
    boost: { booking: 1.8, contact: 1.2 },
  },
  chatbot: {
    id: "chatbot",
    label: "AI chat assistants",
    fixes: "phone not answered, slow replies, repeated questions, no after-hours contact, unclear pricing or insurance answers",
    complaints: ["never answers the phone no call back", "no response to messages or emails", "nobody replied left voicemail several times"],
    boost: { chat: 1.8, contact: 1.2 },
  },
  seo: {
    id: "seo",
    label: "SEO",
    fixes: "hard to find online, wrong hours or address online, missing page information, thin website content",
    complaints: ["wrong address wrong hours online", "website outdated could not find information", "showed up and they were closed"],
    boost: { seo: 2, stale: 1.2, https: 1.2 },
  },
};
