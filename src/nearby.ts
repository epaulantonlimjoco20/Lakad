import packagedData from "../public/venues.json";
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";
import type { Place } from "./model";
type Center = { lat: number; lng: number };
export type Venue = [string, number, number, string];
export function decode(bytes: Uint8Array, x: number, y: number) {
  const layer = new VectorTile(new Pbf(bytes)).layers.poi;
  const list: Venue[] = [];
  for (let i = 0; i < (layer?.length || 0); i++) {
    const f = layer.feature(i),
      name = f.properties.name,
      tag = String(f.properties.class);
    if (
      f.type !== 1 ||
      typeof name !== "string" ||
      !name.trim() ||
      ![
        "restaurant",
        "cafe",
        "fast_food",
        "attraction",
        "museum",
        "theme_park",
        "art_gallery",
        "park",
        "zoo",
      ].includes(tag)
    )
      continue;
    const g = f.toGeoJSON(x, y, 14).geometry;
    if (g.type !== "Point") continue;
    const [lon, lat] = g.coordinates;
    list.push([
      name.trim().slice(0, 88),
      +lat.toFixed(5),
      +lon.toFixed(5),
      tag,
    ]);
  }
  return list;
}
export function tiles(p: Center) {
  const x = (v: number) => Math.floor(((v + 180) / 360) * 16384);
  const y = (v: number) =>
    Math.floor(
      (1 - Math.asinh(Math.tan((v * Math.PI) / 180)) / Math.PI) * 8192,
    );
  const result: [number, number][] = [];
  for (let i = x(p.lng - 0.014); i <= x(p.lng + 0.014); i++)
    for (let j = y(p.lat + 0.0136); j <= y(p.lat - 0.0136); j++)
      result.push([i, j]);
  return result;
}
export function nearby(p: Center, data: Venue[]) {
  const d = (a: Center) =>
    Math.hypot((p.lat - a.lat) * 111, (p.lng - a.lng) * 107.7);
  const unique = new Map<string, Place>();
  for (const [name, lat, lng, tag] of data) {
    if (d({ lat, lng }) > 1.5) continue;
    const food = ["restaurant", "cafe", "fast_food"].includes(tag);
    const key =
      name.toLowerCase() + "|" + lat.toFixed(4) + "|" + lng.toFixed(4);
    unique.set(key, {
      name,
      lat,
      lng,
      area: "Metro Manila",
      kind: /mall|greenbelt|trinoma|sm city|megamall/i.test(name)
        ? "Malls"
        : tag === "museum"
          ? "Museums"
          : tag === "park"
            ? "Parks"
            : "Nearby venues",
      art: food ? "food" : "museum",
      tip:
        "OpenStreetMap · " +
        tag.replaceAll("_", " ") +
        ". Check opening hours before visiting.",
    });
  }
  return Array.from(unique.values()).sort((a, b) => d(a) - d(b));
}
const memo = new Map<string, Venue[]>();
export async function around(
  p: Center,
  report: (places: Place[], note: string) => void,
) {
  const found: Venue[] = [];
  const cache = (await Promise.resolve({
    json: () => Promise.resolve(packagedData),
  })
    .then((r) => r.json())
    .catch(() => [])) as Venue[];
  const cached = nearby(p, cache);
  report(cached, "Local guide · checking live data…");
  const fallback = () =>
    report(cached, "Local guide · live service unavailable");
  if (!navigator.onLine) return fallback();
  try {
    const meta = await fetch("https://tiles.openfreemap.org/planet", {
      signal: AbortSignal.timeout(20000),
    }).then((r) => r.json());
    const template: string = meta.tiles[0];
    if (!template.startsWith("https://tiles.openfreemap.org/")) throw Error();
    const jobs = tiles(p);
    let count = 0;
    await Promise.allSettled(
      jobs.map(async ([x, y]) => {
        const url = template
          .replace("{x}", String(x))
          .replace("{y}", String(y))
          .replace("{z}", "14");
        if (!memo.has(url)) {
          const r = await fetch(url, { signal: AbortSignal.timeout(28000) });
          if (!r.ok) throw Error();
          memo.set(url, decode(new Uint8Array(await r.arrayBuffer()), x, y));
        }
        count++;
        found.push(...memo.get(url)!);
        report(
          nearby(p, [...cache, ...found]),
          "Live coverage " + count + " / " + jobs.length + " tiles",
        );
      }),
    );
    if (!count) return fallback();
    report(
      nearby(p, count === jobs.length ? found : [...cache, ...found]),
      count === jobs.length
        ? "Live map data"
        : "Partial live data + local guide",
    );
  } catch {
    fallback();
  }
}
