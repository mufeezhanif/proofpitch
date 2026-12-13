/** Thin client for the Olostep REST API. Docs: https://docs.olostep.com */
const BASE = "https://api.olostep.com/v1";

export class OlostepError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export interface ScrapeResult {
  html: string;
  markdown: string;
  links: string[];
  statusCode?: number;
  title?: string;
}

export interface SearchLink {
  url: string;
  title: string;
  description: string;
  markdown: string;
}

export interface MapsPlace {
  title: string;
  address: string;
  category: string;
  website?: string;
  phone?: string;
  rating?: number;
  reviews: number;
  bookable: boolean;
  closed: boolean;
  url: string;
}

export class Olostep {
  credits = 0;
  private key: string;
  private signal?: AbortSignal;

  constructor(key: string, signal?: AbortSignal) {
    this.key = key;
    this.signal = signal;
  }

  private async post(path: string, body: unknown, estimate: number, retries = 1): Promise<any> {
    const timeout = AbortSignal.timeout(58_000);
    const signal = this.signal ? AbortSignal.any([this.signal, timeout]) : timeout;
    const res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
    const data: any = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (retries > 0 && (res.status === 429 || res.status >= 500)) {
        await new Promise((r) => setTimeout(r, 1500));
        return this.post(path, body, estimate, retries - 1);
      }
      const err = data?.error ?? data;
      throw new OlostepError(res.status, err.code ?? "unknown", err.message ?? err.detail ?? `Olostep returned ${res.status}`);
    }
    this.credits += typeof data.credits_consumed === "number" ? data.credits_consumed : estimate;
    return data;
  }

  async scrape(
    url: string,
    opts: { formats?: string[]; wait?: number } = {},
  ): Promise<ScrapeResult> {
    const formats = opts.formats ?? ["html", "markdown"];
    const data = await this.post(
      "/scrapes",
      {
        url_to_scrape: url,
        formats,
        wait_before_scraping: opts.wait ?? 0,
        ...(formats.includes("html") ? { links_on_page: {}, remove_css_selectors: "none" } : {}),
      },
      1,
    );
    const r = data.result ?? {};
    return {
      html: r.html_content ?? "",
      markdown: r.markdown_content ?? "",
      links: (r.links_on_page ?? []).map((l: any) => (typeof l === "string" ? l : l?.url)).filter(Boolean),
      statusCode: r.page_metadata?.status_code,
      title: r.page_metadata?.title,
    };
  }

  /** Looks a business up on Google Maps with Olostep's parser. */
  async maps(query: string): Promise<MapsPlace | null> {
    const data = await this.post(
      "/scrapes",
      {
        url_to_scrape: `https://www.google.com/maps/search/${encodeURIComponent(query)}?hl=en`,
        formats: ["json"],
        parser: { id: "@olostep/google-maps" },
        remove_css_selectors: "none",
        wait_before_scraping: 4000,
      },
      2,
    );
    const raw = data.result?.json_content;
    const p = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!p?.title) return null;
    return {
      title: p.title,
      address: p.address ?? "",
      category: p.categoryName ?? "",
      website: p.website || undefined,
      phone: p.phone || undefined,
      rating: typeof p.totalScore === "number" ? p.totalScore : undefined,
      reviews: typeof p.reviewsCount === "number" ? p.reviewsCount : 0,
      bookable: Array.isArray(p.bookingLinks) && p.bookingLinks.length > 0,
      closed: Boolean(p.permanentlyClosed),
      url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.title} ${p.address ?? ""}`)}`,
    };
  }

  async search(
    query: string,
    opts: { limit?: number; include?: string[]; exclude?: string[]; scrape?: boolean } = {},
  ): Promise<SearchLink[]> {
    const limit = opts.limit ?? 10;
    const data = await this.post(
      "/searches",
      {
        query,
        limit,
        ...(opts.include ? { include_domains: opts.include } : {}),
        ...(opts.exclude ? { exclude_domains: opts.exclude } : {}),
        ...(opts.scrape ? { scrape_options: { formats: ["markdown"], timeout: 25 } } : {}),
      },
      15 + (opts.scrape ? limit : 0),
    );
    return (data.result?.links ?? []).map((l: any) => ({
      url: l.url ?? "",
      title: l.title ?? "",
      description: l.description ?? "",
      markdown: l.markdown_content ?? "",
    }));
  }
}
