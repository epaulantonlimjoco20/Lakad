import { storage } from "./storage";
import { useEffect, useState } from "react";
import { CloudSun, Download } from "lucide-react";
import { Place, distance } from "./model";
type Reading = {
  temperature_2m: number;
  weather_code: number;
  precipitation: number;
  time: string;
};
function sky(c: number) {
  return c === 0
    ? "Clear"
    : c <= 3
      ? "Cloudy"
      : c <= 48
        ? "Fog"
        : c < 60
          ? "Drizzle"
          : c < 80
            ? "Rain"
            : c < 95
              ? "Showers"
              : "Thunderstorms";
}
export function Weather() {
  const [now, set] = useState<Reading | null>(null),
    [state, msg] = useState("Checking weather…");
  async function refresh() {
    try {
      const res = await fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=14.59&longitude=120.98&current=temperature_2m,weather_code,precipitation&timezone=Asia%2FManila",
        { signal: AbortSignal.timeout(24000) },
      );
      const x = (await res.json()).current;
      if (!Number.isFinite(x?.temperature_2m) || !x.time) throw Error();
      set(x);
      storage.setItem("lakadForecast", JSON.stringify(x));
      msg("");
    } catch {
      msg("Unavailable · retry");
      if (storage.getItem("lakadForecast"))
        try {
          set(JSON.parse(storage.getItem("lakadForecast")));
        } catch {
          storage.removeItem("lakadForecast");
        }
    }
  }
  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 900000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="weather">
      <CloudSun />
      <b>Manila</b>
      {now && (
        <span>
          {Math.round(now.temperature_2m)}°C · {sky(now.weather_code)} ·{" "}
          {now.precipitation} mm · {now.time.replace("T", " ")}
        </span>
      )}
      <button onClick={refresh}>{state || "Refresh"}</button>
    </div>
  );
}
export function Install() {
  const [prompt, save] = useState<any>(null),
    [guide, toggle] = useState(false);
  useEffect(() => {
    function handle(e: Event) {
      e.preventDefault();
      save(e);
    }
    window.addEventListener("beforeinstallprompt", handle);
    return () => window.removeEventListener("beforeinstallprompt", handle);
  }, []);
  return (
    <div>
      <button
        onClick={async () => {
          if (prompt) {
            await prompt.prompt();
            save(null);
          } else toggle(!guide);
        }}
      >
        <Download />
        Install Lakad
      </button>
      {guide && (
        <p>
          On HTTPS or localhost, choose Install app in Chrome or Edge. On
          iPhone, open in Safari and use Share → Add to Home Screen. A
          computer’s localhost address does not open on a phone.
        </p>
      )}
    </div>
  );
}
