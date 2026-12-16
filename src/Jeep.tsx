import packagedData from "../public/jeeps.json";
import { streets } from "./Streets";
import { useEffect, useState, useMemo, useRef } from "react";
import {
  indexFeed,
  journey,
  ride,
  km,
  type Ride,
  type Path,
} from "./routeEngine.ts";
import type { Point } from "./network";
type Data = ReturnType<typeof indexFeed>;
type Props = {
  a: Point;
  b: Point;
  people: number;
  add: (s: string, n: number) => void;
  set: (p: Point, isOrigin: boolean) => void;
};
let cache: Data;
export function LineMap({ path }: { path: Point[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let gone = false,
      cleanup = () => {};
    import("leaflet").then(({ default: L }) => {
      if (gone || !ref.current) return;
      const m = L.map(ref.current, {
        scrollWheelZoom: false,
        maxZoom: 19,
        zoomAnimation: false,
        fadeAnimation: false,
      });
      m.attributionControl.setPrefix(false);
      const coords = path.map((p) => [p.lat, p.lng] as [number, number]);
      const line = L.polyline(coords, { color: "#d75120", weight: 5 }).addTo(m);
      m.fitBounds(line.getBounds(), { padding: [25, 25], maxZoom: 17 });
      streets().addTo(m);
      coords.forEach((pos, i) =>
        L.circleMarker(pos, {
          radius: !i || i === coords.length - 1 ? 8 : 4,
          color: "#124b3b",
          fillOpacity: 1,
          fillColor: i === 0 ? "#ffba4c" : "white",
        })
          .bindTooltip(
            Object.assign(document.createElement("span"), {
              textContent: i + 1 + ". " + path[i].name,
            }),
          )
          .addTo(m),
      );
      cleanup = () => m.remove();
    });
    return () => {
      gone = true;
      cleanup();
    };
  }, [path]);
  return <div ref={ref} className="jeepmap" />;
}
function Body({ db, a, b, people, add, set }: Props & { db: Data }) {
  const [query, search] = useState(""),
    [offset, skip] = useState(0),
    [selected, select] = useState<Path | null>(null),
    [start, begin] = useState(0),
    [end, finish] = useState(1),
    [near, sort] = useState(false),
    [view, tab] = useState(0);
  const { routes, stops } = db;
  const pair = useMemo(
    () => (view === 0 ? [journey(db, a, b), journey(db, a, b, true)] : []),
    [a, b, db, view],
  );
  const found = useMemo(() => {
    const parts = query.toLowerCase().trim().split(/\s+/);
    return routes
      .flatMap((r, i) =>
        parts.every((q) => db.text[i].includes(q))
          ? [
              {
                r,
                d: near ? Math.min(...r.path.map((k) => km(stops[k], a))) : 0,
              },
            ]
          : [],
      )
      .sort((x, y) => x.d - y.d);
  }, [query, near, db, a]);
  function open(r: Path, i = 0, j = r.path.length - 1) {
    select(r);
    begin(i);
    finish(j);
    tab(1);
  }
  const path = useMemo(
    () => selected?.path.slice(start, end + 1).map((v) => stops[v]) || [],
    [selected, start, end, stops],
  );
  const leg = selected ? ride(selected, start, end, stops) : null;
  function info(l: Ride) {
    const p = stops[l.route.path[l.i]],
      q = stops[l.route.path[l.j]];
    return (
      <div className="leg" key={l.route.id}>
        <small>
          {l.route.id} · ₱{people * l.cost} est.
        </small>
        <h4>{l.route.name}</h4>
        {l.walk > 0 && (
          <p>
            Walk to boarding area (~{Math.round(l.walk * 1000)} m straight
            line).
          </p>
        )}
        <p>
          Board at <b>{p.name}</b>. Ride toward{" "}
          {stops[l.route.path.at(-1)!].name}. Alight at <b>{q.name}</b>.
        </p>
        <button onClick={() => open(l.route, l.i, l.j)}>
          View {l.j - l.i + 1} stops & map
        </button>
      </div>
    );
  }
  return (
    <>
      <div className="line">
        <h3>Jeepney archive</h3>
        <div className="row">
          <button
            className={view === 0 ? "primary" : ""}
            onClick={() => tab(0)}
          >
            Connections
          </button>
          <button
            className={view === 1 ? "primary" : ""}
            onClick={() => {
              tab(1);
              select(null);
            }}
          >
            Browse routes
          </button>
        </div>
      </div>
      <p className="archive">
        Routes recorded through June 2020. Confirm service before boarding.{" "}
      </p>
      {view === 0 ? (
        <>
          <p>
            Using the From and To selections above. Up to two transfers, 850 m
            access and 250 m between stops. Walking distances are approximate.
          </p>
          {!pair[0] && (
            <p>
              No connection within these limits. Browse by street or terminal
              instead.
            </p>
          )}
          {pair.map((r, i) =>
            !r ||
            (i === 1 &&
              JSON.stringify(r) === JSON.stringify(pair[0])) ? null : (
              <div key={i} className="result">
                <h3>
                  {i
                    ? "Lower fare"
                    : JSON.stringify(pair[0]) === JSON.stringify(pair[1])
                      ? "Fastest & lowest fare"
                      : "Shorter time"}{" "}
                  · ₱{r.cost * people} · ~{r.min} min
                </h3>
                {r.rides.map((l, j) => (
                  <div key={j}>
                    {j > 0 && <small>Transfer {j}</small>}
                    {info(l)}
                  </div>
                ))}
                <p>
                  From the last stop to {b.name} · ~
                  {Math.round(r.finish * 1000)} m straight line
                </p>
                <button
                  onClick={() =>
                    add(
                      (
                        "Jeep " +
                        r.rides.map((x) => x.route.id).join(" → ") +
                        " to " +
                        b.name
                      ).slice(0, 120),
                      r.cost,
                    )
                  }
                >
                  ＋ Add estimate to trip
                </button>
              </div>
            ),
          )}
        </>
      ) : selected && leg ? (
        <>
          <button onClick={() => select(null)}>← Back to results</button>
          <h3>
            {selected.id} · {selected.name}
          </h3>
          <div className="row">
            <label>
              Board
              <select
                value={start}
                onChange={(e) => {
                  begin(+e.target.value);
                  finish(Math.max(end, +e.target.value + 1));
                }}
              >
                {selected.path.slice(0, -1).map((k, i) => (
                  <option key={i} value={i}>
                    {i + 1}. {stops[k].name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Alight
              <select value={end} onChange={(e) => finish(+e.target.value)}>
                {selected.path.map(
                  (k, i) =>
                    i > start && (
                      <option key={i} value={i}>
                        {i + 1}. {stops[k].name}
                      </option>
                    ),
                )}
              </select>
            </label>
          </div>
          <p>
            {path.length} stops · ~{leg.dist.toFixed(1)} km · ₱
            {leg.cost * people} estimated traditional fare
          </p>
          <LineMap path={path} />
          <div className="row">
            <button onClick={() => set(path[0], true)}>Use as origin</button>
            <button onClick={() => set(path[path.length - 1], false)}>
              Use as destination
            </button>
            <button
              onClick={() =>
                add(
                  (selected.id + " · " + selected.name).slice(0, 120),
                  leg.cost,
                )
              }
            >
              ＋ Add to trip
            </button>
          </div>
          <ol>
            {path.map((p, i) => (
              <li key={i}>
                {start + i + 1}. {p.name}{" "}
              </li>
            ))}
          </ol>
        </>
      ) : (
        <>
          <div className="row">
            <input
              type="search"
              placeholder="Route, PUJ code, street or stop"
              aria-label="Search jeepneys"
              value={query}
              onChange={(e) => {
                search(e.target.value);
                skip(0);
              }}
            />
            <button
              className={near ? "on" : ""}
              onClick={() => {
                sort(!near);
                skip(0);
              }}
            >
              Nearest to origin
            </button>
          </div>
          <div className="row">
            {found.length} matches{" "}
            <button disabled={!offset} onClick={() => skip(offset - 10)}>
              Previous
            </button>
            {offset / 10 + 1} / {Math.max(1, Math.ceil(found.length / 10))}
            <button
              disabled={offset + 10 >= found.length}
              onClick={() => skip(offset + 10)}
            >
              Next
            </button>
          </div>
          {found.slice(offset, offset + 10).map(({ r, d }) => (
            <button className="jeepRow" key={r.id} onClick={() => open(r)}>
              <small>
                {r.id} · {r.path.length} stops{" "}
                {near ? " · " + d.toFixed(1) + " km" : ""}
              </small>
              <strong>{r.name}</strong>
              {stops[r.path[0]].name} → {stops[r.path.at(-1)!].name}
            </button>
          ))}
        </>
      )}
    </>
  );
}
export function Jeep(props: Props) {
  const [db, load] = useState(cache),
    [error, fail] = useState(false);
  useEffect(() => {
    if (!cache)
      Promise.resolve({ json: () => Promise.resolve(packagedData) })
        .then((r) => r.json())
        .then((data) => {
          cache = indexFeed(data);
          load(cache);
        })
        .catch(() => fail(true));
  }, []);
  return (
    <div className="jeeps">
      {db ? (
        <Body {...props} db={db} />
      ) : error ? (
        "Route index unavailable. Reconnect and reload."
      ) : (
        "Opening jeepney routes…"
      )}
    </div>
  );
}
