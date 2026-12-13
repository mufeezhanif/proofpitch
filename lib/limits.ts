/** How much one run does. The home page shows these numbers, so they live in one place. */
export const COMPLAINT_SEARCHES = 3;
export const LOOKUP_LIMIT = 10;
export const DEEP_LIMIT = 4;

/** Olostep list prices, in credits. */
export const COST = { search: 15, scrape: 1, maps: 2 };
export const CREDITS_PER_RUN =
  COMPLAINT_SEARCHES * COST.search + LOOKUP_LIMIT * (COST.maps + COST.scrape) + DEEP_LIMIT * COST.search;
