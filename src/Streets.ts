import L from "leaflet";
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";
import packs from "./streets.json";
const local = packs as Record<string, string>;
const cache = new Map<string, VectorTile>(),
  pending = new Map<string, Promise<VectorTile>>();
let meta: Promise<string> | undefined;
function decode(id: string, data: Uint8Array) {
  const v = new VectorTile(new Pbf(data));
  if (cache.size >= 54) cache.delete(cache.keys().next().value!);
  cache.set(id, v);
  return v;
}
function bundled(id: string) {
  if (cache.has(id)) return cache.get(id);
  if (local[id])
    return decode(
      id,
      Uint8Array.from(atob(local[id]), (c) => c.charCodeAt(0)),
    );
}
function load(z: number, x: number, y: number) {
  const id = [z, x, y].join("-");
  if (!pending.has(id)) {
    const job = (async () => {
      const url = await (meta ??= fetch(
        "https://tiles.openfreemap.org/planet",
        { signal: AbortSignal.timeout(15000) },
      )
        .then((r) => r.json())
        .then((m) => m.tiles[0])
        .catch((e) => {
          meta = undefined;
          throw e;
        }));
      if (!url.startsWith("https://tiles.openfreemap.org/")) throw Error();
      const r = await fetch(
        url
          .replace("{z}", String(z))
          .replace("{x}", String(x))
          .replace("{y}", String(y)),
        { signal: AbortSignal.timeout(20000) },
      );
      if (!r.ok) throw Error();
      return decode(id, new Uint8Array(await r.arrayBuffer()));
    })().finally(() => pending.delete(id));
    pending.set(id, job);
  }
  return pending.get(id)!;
}
function paint(el: HTMLCanvasElement, c: L.Coords, t: VectorTile, z: number) {
  const g = el.getContext("2d")!,
    k = 2 ** (c.z - z);
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.fillStyle = "#f5f1e7";
  g.fillRect(0, 0, 256, 256);
  g.lineJoin = "round";
  g.lineCap = "round";
  const labels: any[] = [];
  for (const key of [
    "landuse",
    "landcover",
    "park",
    "water",
    "waterway",
    "building",
    "transportation",
    "transportation_name",
    "place",
  ]) {
    const l = t.layers[key];
    if (!l || (key === "building" && c.z < 15)) continue;
    const a = (256 * k) / l.extent,
      dx = 256 * (c.x % k),
      dy = 256 * (c.y % k);
    for (let i = 0; i < l.length; i++) {
      const f = l.feature(i),
        p = f.properties,
        cl = String(p.class);
      const [x, y, u, v] = f.bbox();
      if (
        u * a < dx - 4 ||
        v * a < dy - 4 ||
        x * a > dx + 260 ||
        y * a > dy + 260
      )
        continue;
      const main = ["trunk", "motorway", "primary", "secondary"].includes(cl);
      if (key === "place" || key === "transportation_name") {
        const city = key === "place";
        if (!p.name || (!city && (c.z < 13 || (!main && c.z < 15)))) continue;
        const line = f.loadGeometry()[0];
        if (!line?.length) continue;
        const pt = line[Math.floor(line.length / 2)];
        labels.push([String(p.name), pt.x * a - dx, pt.y * a - dy, city]);
        continue;
      }
      let color = "",
        width = 0;
      if (key === "water" || key === "waterway") {
        color = "#a6d6e7";
        if (f.type === 2) width = 2;
      } else if (key === "building") color = "#e0dbcf";
      else if (key === "transportation") {
        if (f.type !== 2 || cl === "rail" || cl === "transit") continue;
        color = main ? "#f1bc67" : "#fff";
        width =
          (main ? 3 : 1.5) *
          Math.min(2.6, Math.max(0.55, 2 ** ((c.z - 13) / 3)));
      } else if (
        key === "park" ||
        /grass|wood|forest|park|garden|cemetery|recreation/.test(cl)
      )
        color = "#c6dfb9";
      else continue;
      g.beginPath();
      for (const path of f.loadGeometry())
        path.forEach((q, j) =>
          j
            ? g.lineTo(q.x * a - dx, q.y * a - dy)
            : g.moveTo(q.x * a - dx, q.y * a - dy),
        );
      if (width) {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.stroke();
      } else {
        g.fillStyle = color;
        g.fill("evenodd");
      }
    }
  }
  const used: any[] = [];
  for (const [name, x, y, city] of labels.reverse()) {
    g.font = city ? "bold 13px sans-serif" : "11px sans-serif";
    const w = g.measureText(name).width / 2;
    if (
      x < w ||
      x > 256 - w ||
      y < 12 ||
      y > 250 ||
      used.some(
        ([xx, yy, ww]) =>
          Math.abs(x - xx) < w + ww + 6 && Math.abs(y - yy) < 20,
      )
    )
      continue;
    used.push([x, y, w]);
    g.textAlign = "center";
    g.lineWidth = 3;
    g.strokeStyle = "#fff";
    g.strokeText(name, x, y);
    g.fillStyle = city ? "#23483e" : "#60665f";
    g.fillText(name, x, y);
  }
  el.dataset.level = String(z);
}
export function streets() {
  const layer = L.gridLayer({
    minNativeZoom: 11,
    maxZoom: 19,
    keepBuffer: 1,
    updateWhenIdle: true,
    attribution: "OpenFreeMap · OpenMapTiles · © OpenStreetMap contributors",
  });
  layer.createTile = (c, done) => {
    const el = document.createElement("canvas");
    el.width = el.height = 512;
    const top = Math.min(14, c.z);
    let ready = false;
    for (let z = top; z >= 11; z--) {
      const v = bundled([z, c.x >> (c.z - z), c.y >> (c.z - z)].join("-"));
      if (v) {
        paint(el, c, v, z);
        ready = true;
        break;
      }
    }
    if (!ready) {
      const g = el.getContext("2d")!;
      g.fillStyle = "#edece2";
      g.fillRect(0, 0, 512, 512);
    }
    queueMicrotask(() => done(undefined, el));
    if (navigator.onLine && Number(el.dataset.level || 0) < top)
      load(top, c.x >> (c.z - top), c.y >> (c.z - top))
        .then((v) => {
          if (el.isConnected) paint(el, c, v, top);
        })
        .catch(() => {});
    return el;
  };
  return layer;
}
