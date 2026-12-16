# Lakad | Metro Manila

A local travel planner for Metro Manila. Browse 10,329 listings, plan a multi-day trip, compare transit options and track a group budget.

## Open the app

Extract the entire archive and double-click **Lakad-Inside.html**. This is the original ready-to-run release. No account, API key or package installation is needed to open it.

## Edit and build

Use Node.js 22 or 24 with npm. Open a terminal in this folder and run

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173 and refresh after editing. Stop the server with Ctrl+C. To generate a portable single-file build, run

```sh
npm run build
```

Open **dist/index.html** to see your changes. The build leaves the original release untouched. Internet access is needed for the first dependency installation.

## Project guide

- `src/page.tsx` contains the dashboard, search, saved places, trip editor and budget.
- `src/style.css` and `src/template.html` control the page styling and HTML shell.
- `src/Map.tsx` and `src/Streets.ts` render Leaflet maps with OpenFreeMap tiles.
- `src/Planner.tsx`, `network.ts`, `Jeep.tsx` and `routeEngine.ts` handle commute options.
- `src/model.ts` contains featured destinations and the starter itinerary.
- `src/discovery.json`, `gallery.json` and `streets.json` contain local listings, credited photography and bundled map tiles.
- `public/` contains the original illustrations, icons, jeepney feed and nearby venue data.
- `build.mjs` bundles the app with esbuild. Generated output and installed packages are ignored by Git.

## Data and limitations

This edition runs in guest mode. Trips and favorites use browser storage. Export a trip before moving files or switching browsers or origins. No account server is included. The regional map works offline. Additional street detail, weather and live nearby updates require internet access. Location access requires browser permission and may work better on localhost.

Route lines connect stops. They are approximate and do not provide turn-by-turn navigation. The jeepney archive uses historical DOTC data via Sakay.ph. Its service calendar ended in June 2020. Verify current service and fares before travel. Places may have changed or closed.

See public/Data-notes.txt, public/DOTC-license.md and licenses/ for credits and terms. Map and venue data come from OpenFreeMap, OpenMapTiles and © OpenStreetMap contributors under ODbL. Boundary data comes from faeldon/philippines-json-maps. Photo credits, source links and licenses are included in gallery.json and the place details. Category illustrations are labeled separately.
