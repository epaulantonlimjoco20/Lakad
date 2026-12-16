import { Jeep, LineMap } from "./Jeep.tsx";
import { useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { plan, stations, roadFare, Point, lines } from "./network";
import { places } from "./model";
const money = (x: number) =>
  "₱" + x.toLocaleString("en-PH", { maximumFractionDigits: 2 });
export function Planner({
  target,
  people,
  add,
  loc,
}: {
  target: Point;
  people: number;
  add: (n: string, c: number) => void;
  loc: Point | null;
}) {
  const points: Point[] = [...places, ...stations, ...(loc ? [loc] : [])];
  if (!points.includes(target)) points.push(target);
  const [archive, toggle] = useState(false);
  const [a, from] = useState<Point>(
      loc ?? (target.name === places[0].name ? places[2] : places[0]),
    ),
    [b, to] = useState<Point>(target),
    [active, choose] = useState(0),
    [distance, change] = useState(5);
  for (const point of [a, b]) if (!points.includes(point)) points.push(point);
  const routes = useMemo(() => plan(a, b), [a, b]);
  const r = routes[active]?.r;
  const path = useMemo(
    () =>
      [
        a,
        ...(r?.legs || []).flatMap((l) => [
          ...(l.via
            .map((name) => stations.find((p) => p.name === name))
            .filter(Boolean) as Point[]),
          l.to,
        ]),
        b,
      ].filter(
        (p, i, list) =>
          !i || p.lat !== list[i - 1].lat || p.lng !== list[i - 1].lng,
      ),
    [a, b, r],
  );
  return (
    <section className="box planner">
      <div className="endpoints">
        {[a, b].map((v, i) => (
          <div key={i}>
            {i === 1 && (
              <button
                aria-label="Swap"
                onClick={() => {
                  from(b);
                  to(a);
                  choose(0);
                }}
              >
                <ArrowLeftRight />
              </button>
            )}
            <label>
              {i ? "To" : "From"}
              <select
                value={points.indexOf(v)}
                onChange={(e) => {
                  (i ? to : from)(points[+e.target.value]);
                  choose(0);
                }}
              >
                {points.map((p, j) => (
                  <option value={j} key={j}>
                    {p.name}
                    {j >= places.length && j < places.length + stations.length
                      ? " · transit"
                      : ""}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ))}
      </div>
      <div className="row tabbar">
        <button
          className={!archive ? "primary" : ""}
          onClick={() => toggle(false)}
        >
          Routes
        </button>
        <button
          className={archive ? "primary" : ""}
          onClick={() => toggle(true)}
        >
          Jeepneys
        </button>
      </div>
      {archive ? (
        <Jeep
          a={a}
          b={b}
          people={people}
          add={add}
          set={(p, first) => {
            (first ? from : to)(p);
            choose(0);
          }}
        />
      ) : r ? (
        <>
          <div className="choices">
            {routes.map(({ r: x, label }, i) => (
              <button
                key={i}
                onClick={() => choose(i)}
                className={active === i ? "picked" : ""}
              >
                <small>{label}</small>
                <b>
                  {money(x.cost * people)} · {x.min} min
                </b>
                <span>
                  {x.legs
                    .filter((l) => l.cost)
                    .map((l) => l.mode.split(" ·")[0])
                    .join(" + ") || "On foot"}
                </span>
              </button>
            ))}
          </div>
          <div className="routePreview">
            <LineMap path={path} />
            <small>
              Route overview · Straight lines connect stops. Walking paths are
              approximate.
            </small>
          </div>
          <div className="line">
            <h3>
              {a.name} → {b.name}
            </h3>
            <button
              className="primary"
              onClick={() =>
                add(
                  (r.legs
                    .filter((l) => l.cost)
                    .map((l) => l.mode.split(" ·")[0])
                    .join(" + ") || "Walk") +
                    " to " +
                    b.name,
                  r.cost,
                )
              }
            >
              ＋ Add to trip
            </button>
          </div>
          {r.legs.map((l, i) => (
            <div
              className="leg"
              key={i}
              style={{
                borderColor:
                  lines.find((x) => x.name === l.mode)?.color || "#91a794",
              }}
            >
              <b>{l.mode}</b>
              <span>
                {l.min} min · {money(l.cost * people)}
              </span>
              {l.cost ? (
                <>
                  <p>
                    {i && r.legs.slice(0, i).some((x) => x.cost)
                      ? "Transfer"
                      : "Board"}{" "}
                    at <strong>{l.from.name}</strong> toward{" "}
                    <strong>{l.dir}</strong>. Get off at{" "}
                    <strong>{l.to.name}</strong>.
                  </p>
                  {l.via.length > 0 && (
                    <details>
                      <summary>
                        {l.via.length} intermediate{" "}
                        {l.mode.startsWith("Jeep") ? "landmarks" : "stops"}
                      </summary>
                      {l.via.join(" → ")}
                    </details>
                  )}
                </>
              ) : (
                <p>
                  {l.from.name} → {l.to.name} · ~{l.km.toFixed(1)} km　
                </p>
              )}
            </div>
          ))}
          <p>Estimated times and fares. Check service before leaving.</p>
        </>
      ) : (
        <p>Pick two different locations.</p>
      )}
      <hr />
      <details>
        <summary>Fare calculator & coverage</summary>
        <label>
          Charged road distance (km)
          <input
            type="number"
            min="1"
            max="100"
            value={distance || ""}
            onChange={(e) =>
              change(Math.max(0, Math.min(100, +e.target.value)))
            }
          />
        </label>
        {distance > 0 && (
          <p>
            Traditional jeepney {money(roadFare(false, distance) * people)} ·
            Carousel {money(roadFare(true, distance) * people)} for {people}.
            Rounded up to the next km.
          </p>
        )}
        <p>
          Selected corridors only. A shared station name may require a walk
          between platforms. Jeepney stops are landmarks along the route. Verify
          the signboard with the driver.
        </p>
        {lines.map((l) => (
          <details key={l.name}>
            <summary>{l.name}</summary>
            {l.stops.map((s) => s[0]).join(" → ")}
            {l.name === "EDSA Carousel"
              ? " (southbound; northbound skips Tramo and substitutes City of Dreams for Ayala Malls Manila Bay)"
              : ""}
          </details>
        ))}
      </details>
    </section>
  );
}
