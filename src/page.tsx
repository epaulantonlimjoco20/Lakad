import assets from "./artwork";
("use client");
import { useEffect, useState, useRef, useMemo } from "react";
import { storage } from "./storage";
import { Planner } from "./Planner";
import { Weather, Install } from "./Live";
import { around } from "./nearby";

import {
  House,
  Coffee,
  Utensils,
  Landmark,
  Trees,
  Compass,
  Map as MapIcon,
  TrainFront,
  CalendarDays,
  Heart,
  UserRound,
  Search,
  ArrowRight,
  ArrowLeftRight,
  LocateFixed,
  Sun,
  Moon,
  Plus,
  Wallet,
  Trash2,
  Share2,
  Printer,
  X,
  MapPin,
  ChevronRight,
} from "lucide-react";
import {
  places,
  initial,
  distance,
  date,
  sum,
  valid,
  type Place,
  type Trip,
  type State,
  type Stop,
} from "./model";
import MapPanel from "./Map";
const nav = [
    Compass,
    MapIcon,
    TrainFront,
    CalendarDays,
    Wallet,
    Heart,
    UserRound,
  ],
  pages = ["Explore", "Map", "Commute", "Trips", "Budget", "Saved", "Profile"];
import directory from "./discovery.json";
import gallery from "./gallery.json";
const photos = gallery as Record<
  string,
  {
    src: string;
    author: string;
    license: string;
    link: string;
    file: string;
    area: string;
  }
>;
function photo(p: Place) {
  let f = Object.hasOwn(photos, p.name) && photos[p.name];
  return f && f.area === p.area ? f : null;
}
const highlights: Record<string, string> = {
  "Art In Island Interactive Museum":
    "Try the illusion scenes with a friend. Take turns posing and framing the shot from the suggested viewing angle.",
  "Ninoy Aquino Parks & Wildlife Center":
    "Follow the paths around the lagoon and watch for birds in the trees. Keep your distance from wildlife.",
  "Quiapo Church":
    "Look at the twin bell towers from Plaza Miranda, then explore the market streets nearby. Allow extra time on Fridays.",
  "Mehan Garden":
    "Take a break among the trees, then look for the nearby Metropolitan Theater’s colorful Art Deco façade.",
  "Manila Metropolitan Theater":
    "Study the patterned tiles and sculpted details from outside. Check the event calendar for a chance to see the auditorium.",
  "San Sebastian Church":
    "Look for the twin spires from the street. Inside, when open, study the slender steel columns and Gothic arches.",
  "Smart Araneta Coliseum":
    "Check the schedule for basketball games and concerts, then find your ticket’s entrance before the crowds arrive.",
  "Malate Church":
    "Study the layered stone façade from Plaza Rajah Sulayman, then head toward the bay for sunset.",
  "National Museum of Natural History":
    "Start under the Tree of Life in the courtyard, then look for the skeleton of Lolong and the exhibits on Philippine habitats.",
  "Quinta Market":
    "Browse the market stalls by the river, then cross into the surrounding Quiapo streets for a snack.",
  "Navotas Centennial Park":
    "Walk along the bayfront promenade and look for fishing boats on the horizon. Come late in the afternoon for softer light.",
  "Pasig City Museum":
    "Look for the wraparound balcony of the Concepcion Mansion. Check gallery access, then pair the visit with nearby Plaza Rizal.",
  "Marikina River Park":
    "Follow the riverside path and look out for public sculptures and bridges. Skip the riverbanks during heavy rain.",
  "Binondo Church":
    "Look up at the octagonal bell tower from Plaza San Lorenzo Ruiz. If the church is open, take a quiet look at the ceiling paintings.",
  "Escolta Street":
    "Compare the façades of the First United and Regina buildings, then continue toward Jones Bridge for a view over the river.",
  "Fort Santiago":
    "Walk through the carved stone gateway, follow the walls toward the river, and look for the bronze footsteps tracing José Rizal’s last walk.",
  "Ongpin Street":
    "Follow the shopfronts through Binondo. Compare hopia fillings at a bakery, split a plate of dumplings, then look up for the street’s arches and signs.",
  "Ayala Triangle Gardens":
    "Follow the shaded paths between Makati’s towers. Look for the Gabriela Silang monument at the corner of Ayala and Makati avenues.",
  "National Museum of Fine Arts":
    "Find Juan Luna’s Spoliarium in the old legislative hall. Step back to take in the scale, then move closer to study the figures in the shadows.",
  "Ayala Museum":
    "Follow Philippine history through miniature dioramas, then look at the fine detailing in the precolonial gold collection.",
  "Casa Manila":
    "Walk through a furnished colonial-era home. Compare the formal rooms upstairs with the courtyard and kitchen spaces.",
  "Marikina Shoe Museum":
    "Compare the shapes, materials and stitching in the footwear collection. Pair it with a walk past Kapitan Moy’s ancestral house.",
  "Museo El Deposito":
    "Explore the story of Manila’s water supply. Ask staff whether the underground reservoir tunnels are accessible during your visit.",
  "Bahay Nakpil-Bautista":
    "Look at the geometric woodwork on this Quiapo heritage house. Ask about tours covering the family’s links to the Katipunan.",
  "Quezon Heritage House":
    "Explore a reconstructed family home inside Quezon Memorial Circle. Look for period furniture and personal objects from the Quezon household.",
  "Yuchengco Museum":
    "Compare Philippine painting with the building’s modern architecture. Check the current exhibition list before heading to RCBC Plaza.",
  "Museo de Intramuros":
    "Look closely at carved religious figures and compare the materials and styles used by different artisans.",
  "Cubao Expo":
    "Walk the horseshoe of former shoe shops and look for vintage finds, art spaces and places to eat. Individual shops keep different hours.",
  "Manila American Cemetery":
    "Follow the rows of white headstones to the memorial courts and study the large mosaic campaign maps. Keep the visit quiet and respectful.",
  "Manila Cathedral":
    "Study the carved figures around the main doors, then step into Plaza de Roma for a full view of the façade and bell tower.",
  "Paco Park":
    "Follow the circular path around the former cemetery walls and look for the small domed chapel at the center.",
  "Rizal Park":
    "Start at the Rizal Monument and follow the broad lawns toward the gardens. Leave time for a nearby national museum.",
  "The Mind Museum":
    "Try the hands-on science exhibits and compare your height with the dinosaur skeleton. Check timed admission before setting out.",
  "Maginhawa Street":
    "Pick a few blocks around Teachers Village for a café and merienda crawl. Share small orders so you can try several kitchens.",
  "Pinaglabanan Shrine":
    "Walk around the sculptural memorial, then visit the nearby Katipunan museum for the history behind the site.",
  "Vargas Museum":
    "Pair the UP Diliman campus walk with the museum’s Philippine art collection. Check which temporary shows are on view.",
};
const activities: Record<string, string> = {
  restaurant:
    "Ask which dish regulars order. If you’re with friends, split a main and a side so you can try both.",
  cafe: "Stop for a coffee break and ask about the house drink or a pastry pairing.",
  bakery:
    "Ask what just came out of the oven and pick up a few pieces for merienda.",
  "ice cream":
    "Compare the day’s flavors and ask about a locally inspired scoop.",
  confectionery:
    "Browse the sweets and pick out a small box of treats to bring home.",
  library:
    "Check visitor access before going. Look for local authors, community history or a quiet reading corner.",
  "art gallery":
    "Look for the artist or title on the wall label or plaque. Compare the work up close and from across the space.",
  monument:
    "Read the inscription and look for symbols that tell you who or what the monument commemorates.",
  garden:
    "Take a slow walk along permitted paths and look for flowering plants or birds.",
  playground:
    "Plan a short family play break. Check the posted age and access rules first.",
  "dog park":
    "Check leash and entry rules before bringing a dog for a play session.",
  "place of worship":
    "Look for details in the façade and entrances. Visit outside services and ask before taking photos.",
  theatre:
    "Check the performance calendar and ticket availability before planning an evening here.",
  antiques:
    "Browse for old household objects and ask the seller about the history of a piece.",
  "second hand": "Look for vintage finds and check condition before buying.",
  toys: "Browse for collectibles or games and ask about specialist stock.",
  "escape game":
    "Check group sizes, puzzle themes and time slots before gathering your team.",
  cinema: "Compare screening times and book seats for a film.",
  Parks: "Take a short walk and scout a shaded spot for a break.",
  Museums:
    "Check which galleries are open and ask about guided visits. Pick one exhibit to explore in depth.",
  Sports:
    "Check whether casual visitors can book a session and whether you need your own gear.",
  Books:
    "Look for titles by Filipino authors or ask about local history collections.",
  Hobbies:
    "Ask about the specialty here and whether beginners can try a session or browse the collection.",
  Sights:
    "Look for interpretive signs and public viewpoints. Confirm entry arrangements before making a special trip.",
  Arts: "Look for locally made work and ask about exhibits or performances.",
  Food: "Ask for the house specialty or a small take-home treat.",
  Malls: "Check the directory for specialty stores, food stalls and events.",
  Faith:
    "Observe the architecture from public areas and respect service times.",
  Heritage:
    "Look for a historical marker and compare the original structure with the surrounding streets.",
  "Mall area": "Check the exact entrance and floor before heading over.",
};
function description(p: Place) {
  if (Object.hasOwn(highlights, p.name)) return highlights[p.name];
  if (!p.tip.startsWith("Local listing") && !p.tip.startsWith("OpenStreetMap"))
    return p.tip;
  const tag = p.tip.split(" · ")[1]?.split(" in ")[0].split(".")[0] || p.kind;
  const idea =
    activities[tag] ||
    activities[p.kind] ||
    "Check visitor access and availability before you travel.";
  return (
    tag.charAt(0).toUpperCase() + tag.slice(1) + " in " + p.area + ". " + idea
  );
}
function Illustrated({ p }: { p: Place }) {
  const name = p.name.toLowerCase();
  const key = /market|bakery|café|coffee|restaurant/.test(name)
    ? "food"
    : /garden|park|playground/.test(name)
      ? "park"
      : /church|chapel|cathedral|parish/.test(name)
        ? "fort"
        : (
            {
              Faith: "fort",
              Hobbies: "mall",
              Sports: "park",
              Sights: "fort",
              Cinema: "mall",
            } as Record<string, string>
          )[p.kind] || p.art;
  return (
    <img
      className="classic"
      loading="lazy"
      alt={"Category illustration for " + p.name}
      src={artwork[key] || artwork.museum}
    />
  );
}
function Visit({ place: p }: { place: Place }) {
  const f = photo(p);
  return (
    <>
      {f ? (
        <figure className="real">
          <img src={f.src} alt={p.name} />
          <figcaption>
            {p.name === "Ongpin Street" ? "Chinese New Year, 2024 · " : ""}
            {f.author} · Wikimedia Commons ·{" "}
            <a href={f.link} target="_blank" rel="noreferrer">
              {f.license}
            </a>{" "}
            ·{" "}
            <a
              href={"https://commons.wikimedia.org/wiki/File:" + f.file}
              target="_blank"
              rel="noreferrer"
            >
              Source
            </a>
          </figcaption>
        </figure>
      ) : (
        <figure className="real">
          <Illustrated p={p} />
          <figcaption>Lakad illustration · Category artwork</figcaption>
        </figure>
      )}
      <small>
        {p.area} · {p.kind}
      </small>
      <h4>What to do</h4>
      <p>{description(p)}</p>
    </>
  );
}

const moreCategories = [
  "Arts",
  "Books",
  "Hobbies",
  "Sights",
  "Cinema",
  "Sports",
  "Faith",
  "Mall area",
];
const guide: Place[] = [
  ...places,
  ...directory.map((row) => {
    const [name, lat, lng, kind, area, tag] = row as [
      string,
      number,
      number,
      string,
      string,
      string,
    ];
    return {
      name,
      lat,
      lng,
      kind,
      area,
      art:
        kind === "Food"
          ? "food"
          : kind === "Parks"
            ? "park"
            : kind.startsWith("Mall")
              ? "mall"
              : kind === "Faith" || kind === "Heritage"
                ? "fort"
                : "museum",
      tip:
        "Local listing · " +
        tag +
        " in " +
        area +
        ". " +
        (kind === "Mall area" ? "Near a mapped shopping center. " : "") +
        "Check opening hours and public access before going.",
    };
  }),
];
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const venueKey = (p: Place) =>
  p.tip.startsWith("Local listing") || p.area === "Metro Manila"
    ? p.name + "|" + p.lat + "," + p.lng
    : p.name;
const peso = (x: number) =>
  "₱" + x.toLocaleString("en-PH", { maximumFractionDigits: 2 });
function cached(key: string) {
  try {
    const s = JSON.parse(storage.getItem(key) || "null");
    return Array.isArray(s?.trips) &&
      s.trips.length &&
      s.trips.every(valid) &&
      Array.isArray(s.saved)
      ? s
      : null;
  } catch {
    return null;
  }
}
async function api(path: string, data: object = {}) {
  const res = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw Error(result.error);
  return result;
}
export default function Home() {
  const [state, set] = useState<State>(initial),
    [page, go] = useState(7),
    [modal, show] = useState(""),
    [email, user] = useState(""),
    [dark, theme] = useState(false),
    [message, tell] = useState(""),
    [q, search] = useState(""),
    [kind, filter] = useState("All"),
    [loc, locate] = useState<Place | null>(null),
    [place, pick] = useState(places[0]),
    [target, setTarget] = useState(places[2]),
    [local, results] = useState<Place[]>([]),
    [busy, loading] = useState(false),
    [ti, select] = useState(0),
    [di, day] = useState(0),
    [si, stop] = useState(-1),
    [draft, edit] = useState<Stop>({
      name: "",
      cost: 0,
      time: "10:00",
      paid: false,
    }),
    [shared, share] = useState<Trip | null>(null),
    [ready, boot] = useState(false),
    [sync, status] = useState(""),
    [error, fail] = useState("");
  const [focus, zoom] = useState<Place | null>(null);

  const [finder, find] = useState(false);
  const [gps, requesting] = useState(false);
  const [settings, optionsOpen] = useState(false);
  const trip = state.trips[ti],
    stops = trip.days[di],
    queue = useRef(Promise.resolve());
  const saved = state.saved;
  const [note, report] = useState("");
  const compact = !!note && page !== 5;
  const stamp = useRef(0);
  function clearNearby() {
    stamp.current++;
    results([]);
    report("");
    loading(false);
  }
  async function runNearby(center: Place) {
    clearNearby();
    const n = stamp.current;
    loading(true);
    search("");
    setPictured(false);
    chooseCity("");
    filter("All");
    try {
      await around(center, (list, status) => {
        if (n !== stamp.current) return;
        results(list);
        report(status);
      });
    } finally {
      if (n === stamp.current) loading(false);
    }
  }
  const [pictured, setPictured] = useState(false);
  const [city, chooseCity] = useState("");
  const items = useMemo(
    () =>
      ![0, 1, 5].includes(page)
        ? []
        : [
            ...new Map(
              (note && page !== 5
                ? [
                    ...guide.filter((p) => loc && distance(loc, p) <= 1.5),
                    ...local,
                  ]
                : [...guide, ...(state.extra || [])]
              ).map((p) => [venueKey(p), p]),
            ).values(),
          ]
            .filter(
              (p) =>
                (!pictured || photo(p)) &&
                (page !== 5 || saved.includes(venueKey(p))) &&
                (!city || p.area.split(", ").pop() === city) &&
                (kind === "All"
                  ? page === 5 || !p.kind.startsWith("Mall")
                  : p.kind === kind) &&
                (!q ||
                  normalize(
                    p.name +
                      " " +
                      p.area +
                      " " +
                      p.kind +
                      " " +
                      (p.tip.startsWith("Local listing")
                        ? p.tip.split(" in ")[0]
                        : ""),
                  ).includes(normalize(q.trim()))),
            )
            .sort((x, y) => (loc ? distance(loc, x) - distance(loc, y) : 0)),
    [pictured, city, page, saved, kind, q, loc, state.extra, local, note],
  );
  const [limit, more] = useState(60);
  const visible = useMemo(
    () => (focus ? [focus] : items.slice(0, limit)),
    [items, limit, focus],
  );
  useEffect(() => more(60), [q, kind, page, loc, city]);
  const key = (e: string) => "metro:" + e;
  function put(data: State, e = email) {
    set(data);
    try {
      storage.setItem(key(e), JSON.stringify(data));
      if (storage.limited)
        tell("Storage limited. Export guest trips before closing.");
    } catch {
      tell("Browser storage full. Export your plan.");
    }
    if (e) {
      status("Saving…");
      storage.setItem("pending:" + e, "1");
      queue.current = queue.current.then(async () => {
        try {
          await api("save", { data, email: e });
          if (storage.getItem(key(e)) === JSON.stringify(data)) {
            storage.removeItem("pending:" + e);
            status("Synced");
          }
        } catch {
          status("Saved offline · reconnect to sync");
        }
      });
    }
  }
  function change(f: (s: State, t: Trip) => void) {
    const n = structuredClone(state);
    f(n, n.trips[ti]);
    put(n);
  }
  function open(name: string) {
    fail("");
    show(name);
  }
  function move(i: number) {
    zoom(null);

    find(false);
    optionsOpen(false);
    clearNearby();
    if (i !== 2) locate(null);

    go(i);
    search("");
    setPictured(false);
    chooseCity("");
    filter("All");
    show("");
    window.scrollTo(0, 0);
  }
  function account(e: string, data: State | null) {
    select(0);
    status("");
    setTarget(places[2]);
    day(0);
    user(e);
    storage.setItem("active", e);
    const local = cached(key(e));
    const chosen =
      storage.getItem("pending:" + e) && local
        ? local
        : data || local || initial();
    if (storage.limited)
      tell("Storage disabled. Export guest trips before closing.");
    set(chosen);
    storage.setItem(key(e), JSON.stringify(chosen));
    if (e && storage.getItem("pending:" + e)) put(chosen, e);
  }
  useEffect(() => {
    theme(storage.getItem("theme") === "dark");
    async function start() {
      account("", null);
      boot(true);
      if (location.hash.startsWith("#plan=")) {
        try {
          const t = JSON.parse(decodeURIComponent(location.hash.slice(6)));
          if (!valid(t)) throw Error();
          share(t);
          open("Import trip");
        } catch {
          tell("Invalid trip link");
        }
      }
    }
    start();
  }, []);
  useEffect(() => {
    const fn = () => {
      if (email && storage.getItem("pending:" + email)) put(state);
    };
    window.addEventListener("online", fn);
    return () => window.removeEventListener("online", fn);
  }, [state, email]);
  useEffect(() => {
    if (message) {
      let id = setTimeout(() => tell(""), 3600);
      return () => clearTimeout(id);
    }
  }, [message]);
  function favorite(p: Place) {
    change((s) => {
      s.saved = s.saved.includes(venueKey(p))
        ? s.saved.filter((x) => x !== venueKey(p))
        : [...s.saved, venueKey(p)];
      s.extra = (s.extra || []).filter((x) => venueKey(x) !== venueKey(p));
      if (!guide.includes(p) && s.saved.includes(venueKey(p))) s.extra.push(p);
    });
  }
  function detail(p: Place) {
    pick(p);
    open("Place");
  }
  function add(name = "", cost = 0) {
    edit({ name: name.slice(0, 120), cost, time: "10:00", paid: false });
    stop(-1);
    open("Add stop");
  }
  function switchTrip(i: number) {
    select(i);
    day(0);
  }
  function insert(t: Trip) {
    change((s) => s.trips.push(t));
    switchTrip(state.trips.length);
    move(3);
  }
  const chooser = (
    <div className="row">
      <select
        aria-label="Trip"
        value={ti}
        onChange={(e) => switchTrip(+e.target.value)}
      >
        {state.trips.map((t, i) => (
          <option key={i} value={i}>
            {t.name}
          </option>
        ))}
      </select>
      <button onClick={() => open("New trip")}>
        <Plus /> New trip
      </button>
    </div>
  );
  function near() {
    find(true);
    if (!navigator.geolocation)
      return tell("GPS unavailable. Choose a landmark.");
    requesting(true);
    const id = ++stamp.current;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        requesting(false);
        if (id !== stamp.current) return;
        const center = {
          ...places[0],
          lat: coords.latitude,
          lng: coords.longitude,
          name: "You",
        };
        locate(center);
        runNearby(center);
      },
      () => {
        requesting(false);
        tell("Choose a landmark or allow location access.");
      },
      { timeout: 9000 },
    );
  }
  useEffect(() => {
    if (!modal) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") show("");
    };
    document.addEventListener("keydown", escape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", escape);
      document.body.style.overflow = "";
    };
  }, [modal]);
  function summary(t: Trip) {
    return (
      <>
        <h3>{t.name}</h3>
        <p>
          {t.date} · {t.people} traveler(s) · {peso(sum(t))}
        </p>
        {t.days.map((d, i) => (
          <div key={i}>
            <strong>
              Day {i + 1} · {date(t, i)}
            </strong>
            {d.map((s, k) => (
              <p key={k}>
                {s.time}　{s.name} · {peso(s.cost * t.people)}
              </p>
            ))}
          </div>
        ))}
      </>
    );
  }
  return (
    <div className={dark ? "metro dark" : "metro"}>
      <header>
        <div className="shell row">
          <button className="logo" onClick={() => move(7)}>
            <i>✺</i>lakad
          </button>
          <nav aria-label="Main">
            <button
              className={page === 7 ? "on" : ""}
              aria-current={page === 7 ? "page" : undefined}
              onClick={() => move(7)}
            >
              <House />
              Home
            </button>
            {pages.map((p, i) => {
              if (i === 4 || i === 6) return null;
              const I = nav[i];
              return (
                <button
                  key={p}
                  aria-current={page === i ? "page" : undefined}
                  className={page === i ? "on" : ""}
                  onClick={() => move(i)}
                >
                  <I />
                  {p}
                </button>
              );
            })}
          </nav>
          <button
            className="account"
            aria-label="Profile"
            onClick={() => move(6)}
          >
            <UserRound />
            {email ? "Account" : "Profile"}
          </button>
        </div>
      </header>
      {!ready ? (
        <main>Opening Lakad…</main>
      ) : (
        <main className="shell">
          {page === 7 && (
            <>
              <section className="hero">
                <small>METRO MANILA　 /　 CITY GUIDE</small>
                <h1>Tara, lakad!</h1>
                <p>Plan a day around Metro Manila.</p>
                <button className="primary" onClick={() => move(3)}>
                  Plan a trip <ArrowRight />
                </button>
              </section>
              <section className="homeLinks" aria-label="Trip tools">
                <button onClick={() => move(3)}>
                  <CalendarDays />
                  <span>
                    My trips
                    <small>
                      {state.trips.length}{" "}
                      {state.trips.length === 1 ? "itinerary" : "itineraries"}
                    </small>
                  </span>
                  <ChevronRight />
                </button>
                <button onClick={() => move(2)}>
                  <TrainFront />
                  <span>
                    Commute<small>Compare routes and fares</small>
                  </span>
                  <ChevronRight />
                </button>
                <button onClick={() => move(5)}>
                  <Heart />
                  <span>
                    Saved places
                    <small>
                      {saved.length
                        ? saved.length + " saved"
                        : "Your collection"}
                    </small>
                  </span>
                  <ChevronRight />
                </button>
              </section>
              <section className="tripStrip" aria-label="Trip overview">
                <div className="dayView">
                  <div className="dayHeading">
                    <div>
                      <small>YOUR ITINERARY</small>
                      <h2>{trip.name}</h2>
                    </div>
                    <select
                      aria-label="Itinerary day"
                      value={di}
                      onChange={(e) => day(+e.target.value)}
                    >
                      {trip.days.map((_, i) => (
                        <option key={i} value={i}>
                          Day {i + 1} · {date(trip, i)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="stopList">
                    {stops.slice(0, 3).map((stop, i) => {
                      const place = guide.find(
                        (p) => p.name === stop.name && photo(p),
                      );
                      return (
                        <button key={i} onClick={() => move(3)}>
                          {place ? (
                            <img src={photo(place)!.src} alt="" />
                          ) : (
                            <span className="stepNo">{i + 1}</span>
                          )}
                          <span>
                            <time>{stop.time}</time>
                            <strong>{stop.name}</strong>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {stops.length === 0 && <p>No stops yet for this day.</p>}
                  <button className="tripAction" onClick={() => move(3)}>
                    {stops.length ? "View full itinerary" : "Plan this day"}{" "}
                    <ArrowRight />
                  </button>
                </div>
                <div className="spend">
                  <small>TRIP BUDGET</small>
                  <h2>{peso(Math.abs(trip.budget - sum(trip)))}</h2>
                  <span>
                    {sum(trip) > trip.budget
                      ? "over budget"
                      : "left after planned costs"}
                  </span>
                  <progress
                    aria-label="Planned spending"
                    max={trip.budget || 1}
                    value={sum(trip)}
                  />
                  <div>
                    {peso(sum(trip))} planned of {peso(trip.budget)}
                  </div>
                  <button className="tripAction" onClick={() => move(4)}>
                    Review budget <ArrowRight />
                  </button>
                </div>
              </section>
            </>
          )}
          {[0, 1, 5].includes(page) && (
            <>
              <div className="line">
                <h2>
                  {page === 5
                    ? "Saved places"
                    : page === 1
                      ? "Map"
                      : note
                        ? "Nearby"
                        : "Explore"}
                </h2>
                <div className="row">
                  <label className="search">
                    <Search />
                    <input
                      aria-label="Search places"
                      placeholder="Place, barangay or interest"
                      value={q}
                      onChange={(e) => {
                        zoom(null);
                        search(e.target.value);
                      }}
                    />
                  </label>
                  {page !== 5 && (
                    <button
                      className={finder ? "on" : ""}
                      disabled={gps}
                      onClick={() => {
                        zoom(null);
                        if (finder) {
                          clearNearby();
                          locate(null);
                          find(false);
                        } else {
                          chooseCity("");
                          near();
                        }
                      }}
                    >
                      <LocateFixed />
                      {gps ? "Locating…" : finder ? "Close nearby" : "Near me"}
                    </button>
                  )}
                </div>
              </div>
              {page !== 5 && finder && (
                <div className="nearPanel">
                  <div className="row">
                    <select
                      aria-label="Search around a landmark"
                      value={loc ? places.indexOf(loc) : -1}
                      onChange={(e) => {
                        const center = places[+e.target.value];
                        zoom(null);
                        locate(center || null);
                        if (center) runNearby(center);
                        else clearNearby();
                      }}
                    >
                      <option value={-1}>
                        {loc?.name === "You"
                          ? "My location"
                          : "Choose a landmark"}
                      </option>
                      {places.map((p, i) => (
                        <option key={i} value={i}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    {!gps && loc?.name !== "You" && (
                      <button onClick={near}>Use GPS</button>
                    )}
                    <span aria-live="polite">
                      {note
                        ? items.length +
                          " within 1.5 km · " +
                          (busy ? "Updating…" : note)
                        : "Choose a location to search nearby."}
                    </span>
                  </div>
                </div>
              )}
              {focus && (
                <button onClick={() => zoom(null)}>← All places</button>
              )}
              {!focus && (
                <div className="filters">
                  {!finder && (
                    <select
                      aria-label="City or municipality"
                      value={city}
                      onChange={(e) => chooseCity(e.target.value)}
                    >
                      <option value="">Metro Manila</option>
                      {Array.from(
                        new Set(places.map((p) => p.area.split(", ").pop())),
                      )
                        .sort()
                        .map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                    </select>
                  )}
                  {[
                    "All",
                    "Malls",
                    ...(note ? ["Nearby venues"] : []),
                    "Heritage",
                    "Food",
                    "Parks",
                    "Museums",
                  ].map((x) => (
                    <button
                      key={x}
                      className={kind === x ? "active" : ""}
                      onClick={() => filter(x)}
                    >
                      {x === "All" && page !== 5 ? "Non-mall" : x}
                    </button>
                  ))}
                  <button
                    aria-pressed={pictured}
                    className={pictured ? "active" : ""}
                    onClick={() => {
                      setPictured(!pictured);
                      zoom(null);
                    }}
                  >
                    With photos
                  </button>
                  <select
                    aria-label="More categories"
                    value={moreCategories.includes(kind) ? kind : ""}
                    onChange={(e) => filter(e.target.value || "All")}
                  >
                    <option value="">More categories</option>
                    {moreCategories.map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="mapnote">
                {(focus ? 1 : items.length).toLocaleString("en-US")}{" "}
                {focus || items.length === 1 ? "place" : "places"} ·{" "}
                {kind === "All" && page !== 5
                  ? "Malls listed separately · "
                  : ""}
                Approximate pins
                {page === 1 ? " · Street detail depends on connection" : ""}
              </div>
              <div className={page === 1 ? "split" : ""}>
                {page === 1 && (
                  <MapPanel
                    items={focus ? visible : items}
                    loc={focus ? null : loc}
                    pick={detail}
                  />
                )}
                <div className={compact ? "cards localList" : "cards"}>
                  {visible.map((p) => (
                    <article key={venueKey(p)}>
                      <button className="card" onClick={() => detail(p)}>
                        {compact ? (
                          <span
                            className={
                              "badge " +
                              (p.kind !== "Restaurants"
                                ? "cool"
                                : p.tip.includes("cafe")
                                  ? "cafe"
                                  : "")
                            }
                          >
                            {p.kind === "Restaurants" ? (
                              p.tip.includes("cafe") ? (
                                <Coffee />
                              ) : (
                                <Utensils />
                              )
                            ) : p.tip.includes("park") ? (
                              <Trees />
                            ) : (
                              <Landmark />
                            )}
                          </span>
                        ) : photo(p) ? (
                          <img
                            loading="lazy"
                            className="shot"
                            alt=""
                            src={photo(p)!.src}
                          />
                        ) : (
                          <Illustrated p={p} />
                        )}
                        <div>
                          <small>
                            {page === 1 ? visible.indexOf(p) + 1 + " · " : ""}
                            {compact && p.area === "Metro Manila"
                              ? p.tip.split(" · ")[1]?.split(".")[0]
                              : p.tip.startsWith("Local listing")
                                ? p.tip.split(" · ")[1].split(" in ")[0]
                                : p.kind}
                          </small>
                          <h3>{p.name}</h3>
                          {!compact && page !== 1 && (
                            <span className="summary">{description(p)}</span>
                          )}
                          <p>
                            <MapPin />
                            {p.area}
                            {loc
                              ? " · " +
                                (compact
                                  ? Math.round(distance(loc, p) * 1000) +
                                    " m away"
                                  : distance(loc, p).toFixed(1) + " km away")
                              : ""}
                          </p>
                        </div>
                      </button>
                      <button
                        className="heart"
                        aria-label={"Save " + p.name}
                        onClick={() => favorite(p)}
                      >
                        <Heart
                          fill={
                            saved.includes(venueKey(p)) ? "#ed5c36" : "none"
                          }
                        />
                      </button>
                    </article>
                  ))}
                  {!focus && items.length > limit && (
                    <button onClick={() => more(limit + 60)}>
                      Show more ({items.length - limit})
                    </button>
                  )}
                  {!items.length && (
                    <p>
                      {page === 5 && !saved.length
                        ? "Tap a heart in Explore to save a place."
                        : "No matches. Try another area or clear filters."}
                    </p>
                  )}
                  {!items.length && (
                    <button onClick={() => move(page)}>Clear filters</button>
                  )}
                </div>
              </div>
            </>
          )}
          {page === 2 && (
            <>
              <div className="line">
                <h2>Commute</h2>
                <button onClick={() => optionsOpen(!settings)}>
                  {trip.name} · {trip.people}{" "}
                  {trip.people === 1 ? "traveler" : "travelers"} ▾
                </button>
                {settings && chooser}
              </div>
              <Planner
                target={target}
                add={add}
                people={trip.people}
                loc={loc}
              />
            </>
          )}
          {(page === 3 || page === 4) && (
            <>
              <div className="line">
                <h2>{page === 3 ? "My trips" : "Budget tracker"}</h2>
                {chooser}
              </div>
              <div className="row">
                <button onClick={() => open("Trip settings")}>
                  Trip settings
                </button>
                <button onClick={() => open("Share trip")}>
                  <Share2 />
                  Share
                </button>
                <button onClick={() => window.print()}>
                  <Printer />
                  Print / PDF
                </button>
              </div>
              <div className="columns">
                <section className="box">
                  <div className="line">
                    <h3>{trip.name}</h3>
                    <button className="primary" onClick={() => add()}>
                      <Plus />
                      Add stop
                    </button>
                  </div>
                  <div className="filters">
                    {trip.days.map((d, i) => (
                      <button
                        key={i}
                        className={i === di ? "active" : ""}
                        onClick={() => day(i)}
                      >
                        Day {i + 1} · {date(trip, i)}
                      </button>
                    ))}
                  </div>
                  {stops.map((s, i) => (
                    <div className="item" key={i}>
                      <span>{s.time}</span>
                      <strong>{s.name}</strong>
                      <b>{peso(s.cost * trip.people)}</b>
                      <button
                        onClick={() =>
                          change((_, t) => (t.days[di][i].paid = !s.paid))
                        }
                      >
                        {s.paid ? "✓ Paid" : "Planned"}
                      </button>
                      <button
                        onClick={() => {
                          edit(s);
                          stop(i);
                          open("Edit stop");
                        }}
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                  {!stops.length && (
                    <p>No stops yet. Add one here or browse Explore.</p>
                  )}
                  <div className="row">
                    <button
                      disabled={trip.days.length >= 31}
                      onClick={() => {
                        change((_, t) => t.days.push([]));
                        day(trip.days.length);
                      }}
                    >
                      ＋ Day
                    </button>
                    <button
                      disabled={trip.days.length === 1}
                      onClick={() => {
                        if (confirm("Delete this day and all its stops?")) {
                          change((_, t) => t.days.splice(di, 1));
                          day(0);
                        }
                      }}
                    >
                      Remove day
                    </button>
                  </div>
                </section>
                <section className="box">
                  <small>
                    Trip budget · {trip.people}{" "}
                    {trip.people === 1 ? "traveler" : "travelers"}
                  </small>
                  <h2>{peso(trip.budget)}</h2>
                  <progress max={trip.budget || 1} value={sum(trip)} />
                  {[
                    ["Planned incl. paid", sum(trip)],
                    ["Paid", sum(trip, true)],
                    ["Remaining after plan", trip.budget - sum(trip)],
                    ...trip.days.map((d, i) => [
                      "Day " + (i + 1),
                      sum({ ...trip, days: [d] }),
                    ]),
                  ].map(([k, v]) => (
                    <div className="item" key={k}>
                      <strong>{k}</strong>
                      {peso(+v)}
                    </div>
                  ))}
                  <p>
                    Mark a stop paid after editing its cost to match your
                    receipt.
                  </p>
                </section>
              </div>
            </>
          )}
          {page === 6 && (
            <>
              <div className="line">
                <h2>Profile</h2>
                <button
                  aria-label="Toggle theme"
                  onClick={() => {
                    storage.setItem("theme", dark ? "light" : "dark");
                    theme(!dark);
                  }}
                >
                  {dark ? <Sun /> : <Moon />}
                  {dark ? "Light mode" : "Dark mode"}
                </button>
              </div>
              <section className="box">
                <h3>{email || "Guest traveler"}</h3>
                <p>
                  {email
                    ? "" + (sync || "Connected")
                    : "Your trips are saved on this device."}
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const name = new FormData(e.currentTarget).get("name");
                    change((s) => (s.profile = String(name)));
                    tell("Name saved");
                  }}
                >
                  <label>
                    Display name
                    <input
                      key={email}
                      name="name"
                      defaultValue={state.profile}
                      maxLength={40}
                    />
                  </label>
                  <button>Save name</button>
                </form>
                <p>
                  {state.trips.length} trips · {saved.length} saved places
                </p>
                <p>
                  Guest preview · Use Share in Trips to back up your itinerary.
                </p>
              </section>
            </>
          )}
          <div hidden={page !== 6} className="profileTools">
            <Weather />
            <details>
              <summary>Data credits</summary>
              <p>
                Neighborhood boundaries from faeldon/philippines-json-maps.
                Local directory from OpenFreeMap and OpenMapTiles, ©
                OpenStreetMap contributors (ODbL, openstreetmap.org/copyright).
                Weather from Open-Meteo (CC BY 4.0). Maps displayed with
                Leaflet. Historical jeepney records provided by DOTC via
                Sakay.ph.
              </p>
            </details>
          </div>
          {email && sync.includes("offline") && <p role="status">{sync}</p>}
        </main>
      )}
      {modal && (
        <div
          className="overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) show("");
          }}
        >
          <section role="dialog" aria-modal="true" className="box dialog">
            <div className="line">
              <h3>{modal === "Place" ? place.name : modal}</h3>
              <button aria-label="Close" onClick={() => show("")}>
                <X />
              </button>
            </div>
            {modal === "Place" && (
              <>
                <Visit place={place} />
                <div className="row">
                  <button className="primary" onClick={() => add(place.name)}>
                    Add to trip
                  </button>
                  <button onClick={() => favorite(place)}>
                    {saved.includes(venueKey(place)) ? "Unsave" : "Save"}
                  </button>
                  <button
                    onClick={() => {
                      setTarget(place);
                      move(2);
                    }}
                  >
                    Commute
                  </button>
                  <button
                    onClick={() => {
                      move(1);
                      zoom(place);
                    }}
                  >
                    Show on map
                  </button>
                </div>
              </>
            )}
            {["Sign in", "Register"].includes(modal) && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const reg = modal === "Register";
                  try {
                    const r = await api(
                      reg ? "register" : "login",
                      Object.fromEntries(new FormData(e.currentTarget)),
                    );
                    account(r.email, r.data);
                    if (reg) put(state, r.email);
                    move(6);
                  } catch (e) {
                    fail(
                      e instanceof TypeError
                        ? "Can’t reach Lakad. Check your connection and try again."
                        : (e as Error).message,
                    );
                  }
                }}
              >
                <label>
                  Email
                  <input name="email" type="email" required />
                </label>
                <label>
                  Password
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={10}
                    maxLength={128}
                    placeholder="At least 10 characters"
                  />
                </label>
                <button className="primary">{modal}</button>
                <button
                  type="button"
                  onClick={() =>
                    open(modal === "Register" ? "Sign in" : "Register")
                  }
                >
                  {modal === "Register"
                    ? "Already registered? Sign in"
                    : "Create account"}
                </button>
              </form>
            )}
            {["New trip", "Trip settings"].includes(modal) && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = Object.fromEntries(new FormData(e.currentTarget)),
                    t = {
                      name: String(f.name).trim(),
                      date: String(f.date),
                      budget: +String(f.budget),
                      people: +String(f.people),
                      days: modal === "New trip" ? [[]] : trip.days,
                    };
                  if (!t.name) return fail("Name your trip.");
                  if (modal === "New trip") insert(t);
                  else change((s) => (s.trips[ti] = t));
                  show("");
                }}
              >
                <label>
                  Trip name
                  <input
                    name="name"
                    required
                    maxLength={65}
                    defaultValue={modal === "New trip" ? "" : trip.name}
                  />
                </label>
                <label>
                  Departure
                  <input
                    type="date"
                    name="date"
                    required
                    defaultValue={trip.date}
                  />
                </label>
                <label>
                  Travelers
                  <input
                    type="number"
                    name="people"
                    required
                    min={1}
                    max={99}
                    defaultValue={trip.people}
                  />
                </label>
                <label>
                  Group budget (₱)
                  <input
                    name="budget"
                    required
                    type="number"
                    min="0"
                    max="99999999"
                    step=".01"
                    defaultValue={trip.budget}
                  />
                </label>
                <button className="primary">Save trip</button>
                {modal === "Trip settings" && state.trips.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Delete trip?")) {
                        change((s) => s.trips.splice(ti, 1));
                        switchTrip(0);
                        show("");
                      }
                    }}
                  >
                    Delete trip
                  </button>
                )}
              </form>
            )}
            {modal.endsWith("stop") && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  let f = Object.fromEntries(new FormData(e.currentTarget));
                  const s = {
                    ...draft,
                    name: String(f.name).trim(),
                    time: String(f.time),
                    cost: Number(f.cost),
                  };
                  if (!s.name) return fail("Enter a stop name");
                  if (si === -1 && stops.length >= 150)
                    return fail("This day is full. Choose another day.");
                  change((_, t) => {
                    const list = t.days[di];
                    if (si === -1) list.push(s);
                    else list[si] = s;
                    list.sort((a, b) => a.time.localeCompare(b.time));
                  });
                  move(3);
                }}
              >
                {si === -1 && (
                  <>
                    <select
                      aria-label="Trip"
                      value={ti}
                      onChange={(e) => switchTrip(+e.target.value)}
                    >
                      {state.trips.map((t, i) => (
                        <option key={i} value={i}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Day"
                      value={di}
                      onChange={(e) => day(+e.target.value)}
                    >
                      {trip.days.map((_, i) => (
                        <option key={i} value={i}>
                          Day {i + 1} · {date(trip, i)}
                        </option>
                      ))}
                    </select>
                  </>
                )}
                <label>
                  Stop
                  <input
                    name="name"
                    required
                    maxLength={120}
                    defaultValue={draft.name}
                  />
                </label>
                <label>
                  Time
                  <input
                    name="time"
                    type="time"
                    required
                    defaultValue={draft.time}
                  />
                </label>
                <label>
                  Cost per person (₱)
                  <input
                    name="cost"
                    required
                    type="number"
                    min="0"
                    max="999999"
                    step=".01"
                    defaultValue={draft.cost}
                  />
                </label>
                <button className="primary">Save stop</button>
                {si >= 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      change((_, t) => t.days[di].splice(si, 1));
                      show("");
                    }}
                  >
                    <Trash2 />
                    Delete stop
                  </button>
                )}
              </form>
            )}
            {modal === "Share trip" && (
              <>
                <p>Download a copy or import a saved trip.</p>
                <button
                  onClick={() => {
                    const a = document.createElement("a");
                    a.href =
                      "data:application/json;charset=utf-8," +
                      encodeURIComponent(JSON.stringify(trip));
                    a.download = "Lakad-trip.json";
                    a.click();
                  }}
                >
                  Download JSON
                </button>
                <label>
                  Import a trip file
                  <input
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      try {
                        const t = JSON.parse(await e.target.files![0].text());
                        if (!valid(t)) throw Error();
                        share(t);
                        open("Import trip");
                      } catch {
                        fail("Invalid trip file");
                      }
                    }}
                  />
                </label>
              </>
            )}
            {modal === "Import trip" && shared && (
              <>
                {summary(shared)}
                <button
                  className="primary"
                  onClick={() => {
                    history.replaceState(null, "", "/");
                    insert(shared);
                  }}
                >
                  Import copy
                </button>
              </>
            )}
            {error && <p role="alert">{error}</p>}
          </section>
        </div>
      )}
      {message && <div className="toast">{message}</div>}
      <div className="paper">{summary(trip)}</div>
    </div>
  );
}

const artwork: Record<string, string> = Object.fromEntries(
  Object.entries(assets).map(([path, src]) => [
    path.split("/").pop()!.slice(0, -4),
    src,
  ]),
);
