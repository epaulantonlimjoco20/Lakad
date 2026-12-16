import type { Point } from "./network";
export type Path = { name: string; id: string; path: number[] };
export type Feed = { routes: Path[]; stops: Point[] };
export const km = (a: Point, b: Point) =>
  Math.hypot(111 * (a.lat - b.lat), 107.7 * (a.lng - b.lng));
export type Ride = {
  route: Path;
  i: number;
  j: number;
  cost: number;
  dist: number;
  minutes: number;
  walk: number;
};
type Journey = { rides: Ride[]; min: number; cost: number; finish: number };
export function ride(
  route: Path,
  i: number,
  j: number,
  stops: Point[],
  walk = 0,
  dist?: number,
): Ride {
  const d =
    dist ??
    route.path
      .slice(i + 1, j + 1)
      .reduce((t, v, k) => t + km(stops[route.path[i + k]], stops[v]), 0);
  return {
    route,
    i,
    j,
    walk,
    dist: d,
    cost: 14 + Math.max(0, Math.ceil(d) - 4) * 2,
    minutes: Math.ceil(6 + 4.3 * d + 16 * walk),
  };
}
export function indexFeed(feed: Feed) {
  const { routes, stops } = feed;
  const grid = new Map<string, number[]>();
  const key = (p: Point, x = 0, y = 0) =>
    Math.floor(p.lat * 300) + x + "," + (Math.floor(p.lng * 300) + y);
  stops.forEach((p, i) => {
    const k = key(p);
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k)!.push(i);
  });
  const neighbors = stops.map((p) => {
    let list: number[] = [];
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (const i of grid.get(key(p, x, y)) || [])
          if (km(p, stops[i]) <= 0.25) list.push(i);
    return list;
  });
  const lengths = routes.map((r) => {
    let sum = 0;
    return r.path.map((v, i) => {
      if (i) sum += km(stops[v], stops[r.path[i - 1]]);
      return sum;
    });
  });
  const text = routes.map((r) =>
    [r.name, r.id, ...r.path.map((s) => stops[s].name)].join(" ").toLowerCase(),
  );
  return { neighbors, lengths, text, ...feed };
}
// Each round boards one more jeep. Only ordered stop pairs are considered.
export function journey(
  db: ReturnType<typeof indexFeed>,
  a: Point,
  b: Point,
  cheap = false,
) {
  const { routes, stops, neighbors, lengths } = db;
  if (km(a, b) < 0.02) return null;
  type Step = { prev: Journey; walk: number };
  let board: (Step | undefined)[] = stops.map((p) =>
    km(a, p) <= 0.85
      ? { prev: { min: 0, cost: 0, rides: [], finish: 0 }, walk: km(a, p) }
      : undefined,
  );
  let best: Journey | null = null;
  const rank = (cost: number, min: number) =>
    cheap ? cost * 10000 + min : min * 10000 + cost;
  const score = (s: Journey) => rank(s.cost, s.min);
  for (let round = 0; round < 3; round++) {
    const reached: (Journey | undefined)[] = [];
    for (let n = 0; n < routes.length; n++) {
      const r = routes[n],
        path = r.path;
      for (let i = 0; i < path.length - 1; i++) {
        const start = board[path[i]];
        if (!start || start.prev.rides.some((l) => l.route.id === r.id))
          continue;
        for (let j = i + 1; j < path.length; j++) {
          const id = path[j],
            d = lengths[n][j] - lengths[n][i];
          if (d < 0.08) continue;
          const leg = ride(r, i, j, stops, start.walk, d);
          const cost = start.prev.cost + leg.cost,
            min = start.prev.min + leg.minutes;
          if (best && rank(cost, min) >= score(best)) break;
          if (!reached[id] || score(reached[id]!) > rank(cost, min))
            reached[id] = {
              cost,
              min,
              rides: [...start.prev.rides, leg],
              finish: 0,
            };
        }
      }
    }
    board = [];
    reached.forEach((prev, id) => {
      if (!prev) return;
      const finish = km(stops[id], b);
      if (finish <= 0.85) {
        const candidate = {
          ...prev,
          finish,
          min: prev.min + Math.ceil(finish * 16),
        };
        if (!best || score(candidate) < score(best)) best = candidate;
      }
      for (const v of neighbors[id]) {
        const old = board[v],
          walk = km(stops[id], stops[v]);
        if (
          !old ||
          score(prev) + rank(0, walk * 16) <
            score(old.prev) + rank(0, old.walk * 16)
        )
          board[v] = { prev, walk };
      }
    });
  }
  return best;
}
