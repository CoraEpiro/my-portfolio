// An independent, deterministic simulation. No external or observed customer data.
export const STORES = ["Harbor Lane", "Juniper Square", "Meadow Walk", "Cedar Corner"] as const;
export const CHANNELS = ["Organic search", "Paid social", "Email", "Direct"] as const;
export const CATEGORIES = ["Stationery", "Garden", "Textiles", "Tableware"] as const;
export const STAGES = ["Visit", "Product view", "Add to cart", "Purchase"] as const;
export const DAYS = 90;
const START = Date.UTC(2026, 6, 1);
const DAY = 86_400_000;

type Stage = (typeof STAGES)[number];
export type RetailEvent = { journeyId: string; stage: Stage; timestamp: number; channel: string; valueCents: number };
export type Journey = {
  id: string;
  store: string;
  category: string;
  firstChannel: string;
  cohortDay: number;
  returning: boolean;
  events: RetailEvent[];
};
export type Filters = { days: number; store: string; channel: string; category: string };
export const DEFAULT_FILTERS: Filters = { days: 90, store: "All stores", channel: "All channels", category: "All categories" };
export function cohortDate(day: number) {
  return new Date(START + day * DAY).toISOString().slice(0, 10);
}

function rng(seed: number) {
  let x = seed >>> 0;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

export function simulate(seed = 202701, count = 5600): Journey[] {
  const rand = rng(seed);
  const pick = <T>(a: readonly T[]): T => a[Math.floor(rand() * a.length)];
  const clamp = (n: number) => Math.min(.95, Math.max(.05, n));
  return Array.from({ length: count }, (_, i) => {
    const id = "J" + (i + 1).toString().padStart(5, "0");
    const store = pick(STORES), category = pick(CATEGORIES), firstChannel = pick(CHANNELS);
    const cohortDay = Math.floor(rand() * DAYS);
    const returning = rand() < .28;
    const origin = START + cohortDay * DAY + Math.floor(rand() * DAY * .7);
    const events: RetailEvent[] = [{ journeyId: id, stage: "Visit", timestamp: origin, channel: firstChannel, valueCents: 0 }];
    const score = (returning ? .09 : 0) + STORES.indexOf(store) * .022;
    if (rand() < clamp(.66 + score + (firstChannel === "Organic search" ? .06 : 0))) {
      const view = origin + Math.round((1 + rand() * 45) * 60_000);
      events.push({ journeyId: id, stage: "Product view", timestamp: view, channel: firstChannel, valueCents: 0 });
      if (rand() < clamp(.43 + score + (category === "Stationery" ? .08 : 0))) {
        const cart = view + Math.round((2 + rand() * 140) * 60_000);
        events.push({ journeyId: id, stage: "Add to cart", timestamp: cart, channel: pick([firstChannel, firstChannel, "Direct"]), valueCents: 0 });
        if (rand() < clamp(.58 + score + (firstChannel === "Email" ? .1 : 0))) {
          const base = { Stationery: 1800, Garden: 5200, Textiles: 6800, Tableware: 4000 }[category];
          const long = rand() < .42;
          const elapsed = long ? 1 + Math.pow(rand(), 1.6) * 14 : .02 + rand() * .8;
          events.push({
            journeyId: id,
            stage: "Purchase",
            timestamp: cart + Math.round(elapsed * DAY),
            channel: pick([firstChannel, firstChannel, "Direct", "Email"]),
            valueCents: Math.round(base * (.55 + rand() * 1.4)),
          });
        }
      }
    }
    return { id, store, category, firstChannel, cohortDay, returning, events };
  });
}
export function filterJourneys(journeys: Journey[], filter: Filters) {
  return journeys.filter(j => j.cohortDay >= DAYS - filter.days
    && (filter.store === "All stores" || j.store === filter.store)
    && (filter.channel === "All channels" || j.firstChannel === filter.channel)
    && (filter.category === "All categories" || j.category === filter.category));
}
function ratio(a: number, b: number) { return b ? a / b : 0; }
function median(a: number[]) {
  if (!a.length) return null;
  const n = [...a].sort((a,b) => a-b), m = Math.floor(n.length / 2);
  return n.length % 2 ? n[m] : (n[m - 1] + n[m]) / 2;
}
export function purchase(j: Journey) { return j.events.find(e => e.stage === "Purchase"); }
export const LAG_BUCKETS = ["<1 day", "1–3 days", "3–7 days", "7+ days"] as const;
export function summarise(journeys: Journey[]) {
  const orders = journeys.flatMap(j => {
    const p = purchase(j);
    return p ? [{ cents: p.valueCents, lag: (p.timestamp - j.events[0].timestamp) / DAY }] : [];
  });
  const cents = orders.reduce((s, o) => s + o.cents, 0);
  const counts = STAGES.map(stage => journeys.filter(j => j.events.some(e => e.stage === stage)).length);
  const funnel = STAGES.map((stage, i) => ({
    stage, count: counts[i], cohortShare: ratio(counts[i], counts[0]),
    stepShare: i ? ratio(counts[i], counts[i-1]) : 1,
  }));
  const lagBuckets = LAG_BUCKETS.map((label, i) => {
    const lower = [0, 1, 3, 7][i], upper = [1, 3, 7, Infinity][i];
    const count = orders.filter(o => o.lag >= lower && o.lag < upper).length;
    return { label, count, share: ratio(count, orders.length) };
  });
  return { count: journeys.length, orders: orders.length, cents,
    conversion: ratio(orders.length, journeys.length),
    aovCents: orders.length ? cents / orders.length : 0,
    medianLag: median(orders.map(o => o.lag)), funnel, lagBuckets };
}
export function breakdown(journeys: Journey[], dimension: "store" | "firstChannel" | "category" | "segment") {
  const names: readonly string[] = dimension === "store" ? STORES
    : dimension === "firstChannel" ? CHANNELS
    : dimension === "category" ? CATEGORIES : ["New", "Returning"];
  return names.map(name => ({
    label: name, ...summarise(journeys.filter(j => dimension === "segment"
      ? (j.returning ? "Returning" : "New") === name : j[dimension] === name)),
  })).filter(row => row.count > 0);
}
export function trend(journeys: Journey[], days: number) {
  const start = DAYS - days;
  return Array.from({ length: Math.ceil(days / 7) }, (_, i) => {
    const from = start + i * 7, to = Math.min(from + 7, DAYS);
    return { label: cohortDate(from).slice(5), ...summarise(journeys.filter(j => j.cohortDay >= from && j.cohortDay < to)) };
  });
}
export function csv(journeys: Journey[]) {
  // Synthetic event grain. Export the entire selected acquisition cohort and its follow-up events.
  return ["journey_id,cohort_date,store,category,first_channel,segment,event,utc_timestamp,event_channel,revenue_eur",
    ...journeys.flatMap(j => j.events.map(e => [
      j.id, cohortDate(j.cohortDay), j.store, j.category, j.firstChannel, j.returning ? "Returning" : "New",
      e.stage, new Date(e.timestamp).toISOString(), e.channel, (e.valueCents / 100).toFixed(2),
    ].join(",")))].join("\n");
}
