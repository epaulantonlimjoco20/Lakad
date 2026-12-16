import { streets } from "./Streets";
("use client");
import { useEffect, useRef } from "react";
import L from "leaflet";
import { lines } from "./network";
import { Place } from "./model";
export default function MapPanel({
  items,
  pick,
  loc,
}: {
  items: Place[];
  pick: (p: Place) => void;
  loc: Place | null;
}) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    delete el.current!.dataset.error;
    const map = L.map(el.current!, {
      zoomAnimation: false,
      fadeAnimation: false,
      scrollWheelZoom: true,
      minZoom: 9,
      maxZoom: 19,
    }).setView([14.588, 120.992], 12);
    map.attributionControl.setPrefix(false);
    const bounds = L.latLngBounds([]);
    const layer = streets();
    const diagram = L.layerGroup();
    const regions: [string, number, number][] = [
      ["MANILA", 14.611, 120.985],
      ["QUEZON CITY", 14.636, 121.066],
      ["MAKATI", 14.568, 121.013],
      ["PASAY", 14.532, 120.995],
      ["TAGUIG", 14.536, 121.059],
      ["MANDALUYONG", 14.588, 121.026],
      ["SAN JUAN", 14.606, 121.033],
    ];
    regions.push(
      ["VALENZUELA", 14.7, 120.982],
      ["NAVOTAS", 14.665, 120.935],
      ["MALABON", 14.67, 120.96],
      ["CALOOCAN", 14.655, 120.99],
      ["MARIKINA", 14.644, 121.11],
      ["PASIG", 14.575, 121.088],
      ["PATEROS", 14.544, 121.068],
      ["PARAÑAQUE", 14.48, 121.02],
      ["LAS PIÑAS", 14.45, 120.99],
      ["MUNTINLUPA", 14.41, 121.04],
    );
    L.polygon(
      [
        [17.85, 117.65],
        [17.85, 120.91],
        [14.68, 120.93],
        [14.61, 120.95],
        [14.59, 120.968],
        [14.56, 120.98],
        [14.54, 120.975],
        [14.51, 120.985],
        [14.48, 120.972],
        [14.42, 120.91],
        [14.24, 120.86],
        [14.24, 117.65],
      ],
      {
        stroke: false,
        fillColor: "#acd9e5",
        fillOpacity: 1,
        interactive: false,
      },
    ).addTo(diagram);
    L.polygon(
      [
        [14.54, 121.11],
        [14.51, 121.08],
        [14.46, 121.065],
        [14.4, 121.055],
        [14.24, 121.055],
        [14.24, 121.32],
        [14.52, 121.32],
      ],
      {
        stroke: false,
        fillColor: "#acd9e5",
        fillOpacity: 1,
        interactive: false,
      },
    ).addTo(diagram);
    L.polyline(
      [
        [14.594, 120.95],
        [14.596, 120.977],
        [14.593, 120.995],
        [14.59, 121.01],
        [14.565, 121.035],
        [14.568, 121.06],
        [14.555, 121.08],
        [14.52, 121.09],
      ],
      { color: "#acd9e5", weight: 5, interactive: false },
    ).addTo(diagram);
    for (const [name, lat, lng] of regions)
      L.marker([lat, lng], {
        interactive: false,
        icon: L.divIcon({
          className: "district",
          html: name,
          iconSize: [100, 18],
        }),
      }).addTo(diagram);
    const overlays: Record<string, L.Layer> = {};
    for (const [i, l] of lines.entries()) {
      const group = L.layerGroup();
      L.polyline(
        l.stops.map(([, lat, lng]) => [lat, lng] as L.LatLngTuple),
        { color: l.color, weight: 4, dashArray: i > 2 ? "6 6" : undefined },
      )
        .bindTooltip(l.name)
        .addTo(group);
      l.stops.forEach(([name, lat, lng]) =>
        L.circleMarker([lat, lng], {
          radius: 5,
          color: l.color,
          fillColor: "white",
          fillOpacity: 1,
        })
          .bindTooltip(name)
          .addTo(group),
      );
      overlays[l.name] = group;
    }
    function draw() {
      Object.values(overlays)
        .slice(0, 3)
        .forEach((group) => group.addTo(map));
      if (!el.current) return;
      el.current.dataset.error = "Transit schematic";
      el.current.classList.add("diagram");
    }
    diagram.on("add", draw);
    diagram.on("remove", () => {
      if (el.current) {
        delete el.current.dataset.error;
        el.current.classList.remove("diagram");
      }
    });
    L.control
      .layers({ "Street map": layer, Diagram: diagram }, overlays, {
        collapsed: true,
      })
      .addTo(map);
    layer.addTo(map);
    const points = [...items, ...(loc ? [loc] : [])];
    for (const p of points) bounds.extend([p.lat, p.lng]);
    const pins = L.layerGroup().addTo(map);
    function renderPins() {
      pins.clearLayers();
      const cells = new Map<string, Place[]>();
      const view = map.getBounds().pad(0.2);
      for (const p of points) {
        if (!view.contains([p.lat, p.lng])) continue;
        const xy = map.project([p.lat, p.lng]);
        const size = map.getZoom() >= 17 ? 23 : 48;
        const key =
          p === loc
            ? "here"
            : Math.floor(xy.x / size) + "," + Math.floor(xy.y / size);
        const group = cells.get(key);
        if (group) group.push(p);
        else cells.set(key, [p]);
      }
      for (const group of cells.values()) {
        const p = group[0],
          pos: L.LatLngTuple = [p.lat, p.lng];
        if (group.length > 1) {
          const pt = map.project(pos);
          const size = map.getZoom() >= 17 ? 23 : 48;
          const center = map.unproject(
            L.point(
              (Math.floor(pt.x / size) + 0.5) * size,
              (Math.floor(pt.y / size) + 0.5) * size,
            ),
          );
          pos[0] = center.lat;
          pos[1] = center.lng;
        }
        if (group.length > 1) {
          L.marker(pos, {
            title: group.length + " places · zoom in",
            icon: L.divIcon({
              className: "cluster",
              html: String(group.length),
              iconSize: [32, 32],
            }),
          })
            .on("click", () => {
              if (map.getZoom() < 18) {
                map.setView([p.lat, p.lng], map.getZoom() + 2, {
                  animate: false,
                });
                return;
              }
              const panel = document.createElement("div");
              panel.style.cssText = "max-height:180px;overflow:auto";
              group.forEach((q) => {
                const b = document.createElement("button");
                b.textContent = q.name;
                b.style.display = "block";
                b.onclick = () => pick(q);
                panel.appendChild(b);
              });
              L.popup().setLatLng(pos).setContent(panel).openOn(map);
            })
            .addTo(pins);
          continue;
        }
        L.marker(pos, {
          title: p.name,
          icon: L.divIcon({
            className: "pin",
            html:
              p === loc
                ? "◎"
                : '<span style="background:' +
                  ({
                    Food: "#b64d28",
                    Museums: "#655297",
                    Heritage: "#194b44",
                    Parks: "#488038",
                    Malls: "#325da0",
                  }[p.kind] || "#194b44") +
                  '">' +
                  (items.length > 99 ? "•" : items.indexOf(p) + 1) +
                  "</span>",
            iconSize: [24, 24],
          }),
        })
          .bindTooltip(
            Object.assign(document.createElement("span"), {
              textContent: p.name,
            }),
          )
          .on("click", () => {
            if (p !== loc) pick(p);
          })
          .addTo(pins);
      }
    }
    map.on("moveend", renderPins);
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(el.current!);
    const frame = el.current!.parentElement!;
    const reset = () => {
      if (bounds.isValid())
        map.fitBounds(bounds, {
          padding: [38, 38],
          maxZoom: 16,
          animate: false,
        });
    };
    frame.addEventListener("resetview", reset);
    if (bounds.isValid())
      map.fitBounds(bounds, { padding: [38, 38], maxZoom: 16, animate: false });
    renderPins();
    return () => {
      observer.disconnect();
      frame.removeEventListener("resetview", reset);
      map.remove();
    };
  }, [items, loc]);
  return (
    <div className="mapFrame">
      <div className="map" ref={el} />
      <button
        className="resetview"
        onClick={() =>
          el.current?.parentElement?.dispatchEvent(new Event("resetview"))
        }
      >
        Fit pins
      </button>
    </div>
  );
}
