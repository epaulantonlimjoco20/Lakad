export type Place = {
  name: string;
  area: string;
  kind: string;
  lat: number;
  lng: number;
  tip: string;
  art: string;
};
const raw: [string, string, string, number, number, string, string][] = [
  [
    "Fort Santiago",
    "Intramuros, Manila",
    "Heritage",
    14.5942,
    120.9703,
    "Start at the stone gate, then take a slow walk toward the Pasig River. Leave time for the Rizal Shrine.",
    "fort",
  ],
  [
    "Ongpin Street",
    "Binondo, Manila",
    "Food",
    14.601,
    120.9769,
    "Build a tasting walk around dumplings, noodles and hopia. Split portions with friends to try more stops.",
    "food",
  ],
  [
    "Ayala Triangle Gardens",
    "Makati",
    "Parks",
    14.5576,
    121.0235,
    "Take a shaded break in the business district. Pair a garden loop with the nearby museum.",
    "park",
  ],
  [
    "National Museum of Fine Arts",
    "Ermita, Manila",
    "Museums",
    14.5869,
    120.9812,
    "Set aside a morning for Philippine painting and sculpture. Pair it with a walk through Rizal Park.",
    "museum",
  ],
  [
    "Manila Cathedral",
    "Intramuros, Manila",
    "Heritage",
    14.5915,
    120.9736,
    "Look up at the bell tower from Plaza Roma. Keep visits quiet during services.",
    "fort",
  ],
  [
    "San Agustin Church",
    "Intramuros, Manila",
    "Heritage",
    14.5889,
    120.9753,
    "Follow General Luna Street to the church façade. Allow extra time for the museum.",
    "museum",
  ],
  [
    "Rizal Park",
    "Ermita, Manila",
    "Parks",
    14.5826,
    120.9789,
    "Walk from the monument toward the gardens and the museum district.",
    "park",
  ],
  [
    "Binondo Church",
    "Binondo, Manila",
    "Heritage",
    14.6002,
    120.9747,
    "Use Plaza San Lorenzo Ruiz as a meeting point before a food walk along Ongpin.",
    "fort",
  ],
  [
    "Escolta Street",
    "Binondo, Manila",
    "Heritage",
    14.598,
    120.9786,
    "Look for Art Deco façades and old commercial buildings along the street.",
    "museum",
  ],
  [
    "Ayala Museum",
    "Makati",
    "Museums",
    14.5538,
    121.0232,
    "Explore Philippine history through miniature dioramas. Combine with a café stop in Greenbelt.",
    "museum",
  ],
  [
    "Bonifacio High Street",
    "Taguig",
    "Malls",
    14.5507,
    121.05,
    "Browse the pedestrian strip and pick a dinner spot near the public art.",
    "mall",
  ],
  [
    "Quezon Memorial Circle",
    "Quezon City",
    "Parks",
    14.651,
    121.0493,
    "Plan a morning loop around the monument and gardens. Use designated pedestrian access.",
    "park",
  ],
  [
    "Paco Park",
    "Paco, Manila",
    "Parks",
    14.5811,
    120.9888,
    "Explore the circular paths and old stone walls at a quiet pace.",
    "park",
  ],
  [
    "Greenbelt",
    "Makati",
    "Malls",
    14.5525,
    121.0214,
    "Meet for lunch around the landscaped courtyard before visiting the museum.",
    "mall",
  ],
  [
    "Jones Bridge",
    "Manila",
    "Heritage",
    14.5963,
    120.9766,
    "Look over the Pasig River from the pedestrian side of the bridge.",
    "fort",
  ],
  [
    "National Museum of Natural History",
    "Ermita, Manila",
    "Museums",
    14.5829,
    120.9817,
    "Start in the central courtyard and work through the biodiversity galleries.",
    "museum",
  ],
  [
    "Wai Ying Fastfood",
    "Binondo, Manila",
    "Food",
    14.6018,
    120.9766,
    "Look for the Benavidez Street branch. Save room for dim sum.",
    "food",
  ],
  [
    "Ristorante delle Mitre",
    "Intramuros, Manila",
    "Food",
    14.589,
    120.9757,
    "Pair a meal on Real Street with a walk around San Agustin.",
    "food",
  ],
  [
    "Dong Bei Dumplings",
    "Binondo, Manila",
    "Food",
    14.6005,
    120.9741,
    "Try a dumpling stop near Binondo Church.",
    "food",
  ],
  [
    "Bonifacio Monument",
    "Caloocan",
    "Heritage",
    14.6572,
    120.9839,
    "Look for the sculpted figures from the perimeter of Monumento.",
    "fort",
  ],
  [
    "San Roque Cathedral",
    "Caloocan",
    "Heritage",
    14.6497,
    120.973,
    "See the historic parish in the old city center.",
    "fort",
  ],
  [
    "Sangandaan Market",
    "Caloocan",
    "Food",
    14.657,
    120.972,
    "Browse market snacks around the crossroads.",
    "food",
  ],
  [
    "Bamboo Organ Church",
    "Las Piñas",
    "Heritage",
    14.4818,
    120.9815,
    "Visit St. Joseph Parish and ask about viewing the bamboo organ.",
    "fort",
  ],
  [
    "Sarao Motors",
    "Las Piñas",
    "Heritage",
    14.477,
    120.981,
    "See the jeepney workshop exterior. Arrange access before visiting.",
    "fort",
  ],
  [
    "SM Southmall",
    "Las Piñas",
    "Malls",
    14.433,
    121.0112,
    "A shopping stop along Alabang–Zapote Road.",
    "mall",
  ],
  [
    "Salcedo Saturday Market",
    "Makati",
    "Food",
    14.5604,
    121.0249,
    "Plan a Saturday morning food walk through the stalls at Jaime Velasquez Park.",
    "food",
  ],
  [
    "Legazpi Sunday Market",
    "Makati",
    "Food",
    14.554,
    121.016,
    "Go on Sunday morning for small bites and local produce.",
    "food",
  ],
  [
    "Nuestra Señora de Gracia Church",
    "Makati",
    "Heritage",
    14.5666,
    121.042,
    "Look for the stone façade in Guadalupe Viejo.",
    "fort",
  ],
  [
    "Museo ng Makati",
    "Makati",
    "Museums",
    14.567,
    121.03,
    "Explore local history in Poblacion. Check gallery access first.",
    "museum",
  ],
  [
    "San Bartolome Church",
    "Malabon",
    "Heritage",
    14.6575,
    120.9568,
    "Visit the old town center and its parish church.",
    "fort",
  ],
  [
    "Concepcion Market",
    "Malabon",
    "Food",
    14.6698,
    120.958,
    "Look for local kakanin and pancit around the market.",
    "food",
  ],
  [
    "San Felipe Neri Church",
    "Mandaluyong",
    "Heritage",
    14.578,
    121.023,
    "Start an old-town walk in Poblacion.",
    "fort",
  ],
  [
    "Maysilo Circle",
    "Mandaluyong",
    "Parks",
    14.5778,
    121.035,
    "Visit the civic grounds and plaza by City Hall.",
    "park",
  ],
  [
    "SM Megamall",
    "Mandaluyong",
    "Malls",
    14.5848,
    121.0568,
    "A shopping stop opposite the Ortigas business district.",
    "mall",
  ],
  [
    "Marikina Shoe Museum",
    "Marikina",
    "Museums",
    14.6302,
    121.096,
    "See the city’s shoemaking heritage and footwear collections.",
    "museum",
  ],
  [
    "Marikina River Park",
    "Marikina",
    "Parks",
    14.632,
    121.091,
    "Walk the riverside in dry weather.",
    "park",
  ],
  [
    "Lilac Street",
    "Marikina",
    "Food",
    14.651,
    121.121,
    "Explore the neighborhood dining strip in SSS Village.",
    "food",
  ],
  [
    "Kapitan Moy House",
    "Marikina",
    "Heritage",
    14.631,
    121.096,
    "Look for the ancestral house near the parish church.",
    "fort",
  ],
  [
    "Museo ng Muntinlupa",
    "Muntinlupa",
    "Museums",
    14.389,
    121.047,
    "Explore local history in Tunasan.",
    "museum",
  ],
  [
    "Filinvest City Central Park",
    "Muntinlupa",
    "Parks",
    14.42,
    121.033,
    "Take an afternoon walk in Alabang.",
    "park",
  ],
  [
    "Festival Mall",
    "Muntinlupa",
    "Malls",
    14.417,
    121.04,
    "A shopping stop in Filinvest City.",
    "mall",
  ],
  [
    "Navotas Centennial Park",
    "Navotas",
    "Parks",
    14.649000000000001,
    120.947,
    "Catch the sunset along Manila Bay.",
    "park",
  ],
  [
    "San Jose de Navotas Church",
    "Navotas",
    "Heritage",
    14.655,
    120.948,
    "Visit the parish on the old town route.",
    "fort",
  ],
  [
    "Navotas Agora Market",
    "Navotas",
    "Food",
    14.65,
    120.951,
    "Browse the public market for seafood and local produce.",
    "food",
  ],
  [
    "St. Andrew Cathedral",
    "Parañaque",
    "Heritage",
    14.501,
    120.991,
    "Visit the historic center of La Huerta.",
    "fort",
  ],
  [
    "Aguirre Avenue",
    "Parañaque",
    "Food",
    14.454,
    121.025,
    "Try neighborhood eateries along the BF Homes dining strip.",
    "food",
  ],
  [
    "Baclaran Church",
    "Parañaque",
    "Heritage",
    14.531,
    120.994,
    "Plan around busy Wednesday devotional services.",
    "fort",
  ],
  [
    "CCP Complex waterfront",
    "Pasay",
    "Parks",
    14.555,
    120.981,
    "Take in bay views from public walkways. Check construction closures.",
    "park",
  ],
  [
    "SM Mall of Asia",
    "Pasay",
    "Malls",
    14.535,
    120.982,
    "Browse the shopping complex by Manila Bay.",
    "mall",
  ],
  [
    "Cuneta Astrodome",
    "Pasay",
    "Heritage",
    14.546,
    120.994,
    "See the city’s longtime events arena from the street.",
    "fort",
  ],
  [
    "Pasig City Museum",
    "Pasig",
    "Museums",
    14.56,
    121.08,
    "Check access to the historic Concepcion Mansion before visiting.",
    "museum",
  ],
  [
    "Pasig Rainforest Park",
    "Pasig",
    "Parks",
    14.574,
    121.098,
    "Set aside time for a walk through the recreation grounds.",
    "park",
  ],
  [
    "Kapitolyo food district",
    "Pasig",
    "Food",
    14.572,
    121.059,
    "Explore independent restaurants along East Capitol Drive.",
    "food",
  ],
  [
    "Pasig Cathedral",
    "Pasig",
    "Heritage",
    14.559,
    121.081,
    "Visit the parish near Plaza Rizal.",
    "fort",
  ],
  [
    "San Roque Parish Church",
    "Pateros",
    "Heritage",
    14.545,
    121.068,
    "Start a town-center walk near the parish.",
    "fort",
  ],
  [
    "Pateros Public Market",
    "Pateros",
    "Food",
    14.544,
    121.068,
    "Look for balut and salted eggs from local vendors.",
    "food",
  ],
  [
    "La Mesa Ecopark",
    "Quezon City",
    "Parks",
    14.712,
    121.075,
    "Check visitor reservations before heading to the park.",
    "park",
  ],
  [
    "Vargas Museum",
    "Quezon City",
    "Museums",
    14.653,
    121.064,
    "Explore Philippine art on the UP Diliman campus.",
    "museum",
  ],
  [
    "Maginhawa Street",
    "Quezon City",
    "Food",
    14.648,
    121.059,
    "Build a short food crawl around Teachers Village.",
    "food",
  ],
  [
    "Bantayog ng mga Bayani",
    "Quezon City",
    "Heritage",
    14.643,
    121.039,
    "Visit the memorial grounds near Quezon Avenue.",
    "fort",
  ],
  [
    "UP Diliman Academic Oval",
    "Quezon City",
    "Parks",
    14.655,
    121.066,
    "Take a shaded campus walk and respect university access rules.",
    "park",
  ],
  [
    "SM North EDSA",
    "Quezon City",
    "Malls",
    14.656,
    121.03,
    "A shopping stop near North Avenue.",
    "mall",
  ],
  [
    "Pinaglabanan Shrine",
    "San Juan",
    "Heritage",
    14.605,
    121.029,
    "Walk the grounds of the Philippine Revolution memorial.",
    "fort",
  ],
  [
    "Museo ng Katipunan",
    "San Juan",
    "Museums",
    14.6058,
    121.029,
    "Pair the galleries with the adjacent shrine.",
    "museum",
  ],
  [
    "Little Baguio food walk",
    "San Juan",
    "Food",
    14.598,
    121.039,
    "Try neighborhood restaurants around Wilson Street.",
    "food",
  ],
  [
    "Greenhills Shopping Center",
    "San Juan",
    "Malls",
    14.600999999999999,
    121.049,
    "Explore the shopping arcades and tiangge.",
    "mall",
  ],
  [
    "The Mind Museum",
    "Taguig",
    "Museums",
    14.552,
    121.045,
    "Reserve a science gallery session before your visit.",
    "museum",
  ],
  [
    "Manila American Cemetery",
    "Taguig",
    "Heritage",
    14.541,
    121.05,
    "Allow time for a quiet visit to the memorial and mosaic maps.",
    "fort",
  ],
  [
    "Track 30th",
    "Taguig",
    "Parks",
    14.552,
    121.052,
    "Walk the small green loop in BGC.",
    "park",
  ],
  [
    "Mercado del Lago",
    "Taguig",
    "Food",
    14.491,
    121.061,
    "Check current lakeside dining operations before traveling.",
    "food",
  ],
  [
    "Valenzuela City People’s Park",
    "Valenzuela",
    "Parks",
    14.692,
    120.968,
    "Visit the civic park along MacArthur Highway.",
    "park",
  ],
  [
    "San Diego de Alcala Church",
    "Valenzuela",
    "Heritage",
    14.707,
    120.947,
    "Look for the old bell tower in Polo.",
    "fort",
  ],
  [
    "Museo Valenzuela",
    "Valenzuela",
    "Museums",
    14.681000000000001,
    120.98,
    "Check exhibit schedules at the local history museum in Fatima.",
    "museum",
  ],
  [
    "Valenzuela City Family Park",
    "Valenzuela",
    "Parks",
    14.705,
    120.984,
    "Plan an outdoor family break in Karuhatan.",
    "park",
  ],
  [
    "Quinta Market",
    "Manila",
    "Food",
    14.597,
    120.983,
    "Explore the food stalls near the Quiapo riverside.",
    "food",
  ],
  [
    "National Museum of Anthropology",
    "Manila",
    "Museums",
    14.584,
    120.981,
    "Visit the ethnography and archaeology collections near Rizal Park.",
    "museum",
  ],
  [
    "Arroceros Forest Park",
    "Manila",
    "Parks",
    14.594,
    120.982,
    "Take a shaded walk beside the Pasig River.",
    "park",
  ],
];
export const places: Place[] = raw.map(
  ([name, area, kind, lat, lng, tip, art]) => ({
    name,
    area,
    kind,
    lat,
    lng,
    tip,
    art,
  }),
);
export type Stop = { name: string; time: string; cost: number; paid: boolean };
export type Trip = {
  name: string;
  date: string;
  budget: number;
  people: number;
  days: Stop[][];
};
export type State = {
  extra?: Place[];
  trips: Trip[];
  saved: string[];
  profile: string;
};
export function initial(): State {
  return {
    profile: "",
    saved: [],
    trips: [
      {
        name: "Metro Manila",
        date: new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10),
        budget: 2000,
        people: 1,
        days: [
          [0, 4, 5],
          [7, 1, 8],
          [2, 13, 9],
        ].map((list, j) =>
          list.map((id, k) => ({
            name: places[id].name,
            time: ["09:00", "12:30", "16:00"][k],
            cost: [
              [100, 0, 250],
              [0, 450, 100],
              [0, 500, 350],
            ][j][k],
            paid: false,
          })),
        ),
      },
    ],
  };
}
export function sum(t: Trip, paid = false) {
  return (
    (t.days
      .flat()
      .reduce(
        (v, s) => v + (!paid || s.paid ? Math.round(s.cost * 100) : 0),
        0,
      ) *
      t.people) /
    100
  );
}
export function date(t: Trip, i: number) {
  let d = new Date(t.date + "T12:00Z");
  d.setUTCDate(d.getUTCDate() + i);
  return d.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
export function distance(a: { lat: number; lng: number }, b: Place) {
  return Math.hypot((a.lat - b.lat) * 111, (a.lng - b.lng) * 107.7);
}
export function valid(t: Trip) {
  return (
    !!t &&
    typeof t.name === "string" &&
    t.name.length <= 70 &&
    /^\d{4}-\d\d-\d\d$/.test(t.date) &&
    Number.isFinite(Date.parse(t.date)) &&
    Number.isInteger(t.people) &&
    t.people > 0 &&
    t.people <= 99 &&
    Number.isFinite(t.budget) &&
    t.budget >= 0 &&
    Array.isArray(t.days) &&
    t.days.length > 0 &&
    t.days.length <= 31 &&
    t.days.every(
      (day) =>
        Array.isArray(day) &&
        day.length <= 150 &&
        day.every(
          (s) =>
            s &&
            typeof s.name === "string" &&
            s.name.length <= 120 &&
            /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time) &&
            Number.isFinite(s.cost) &&
            s.cost >= 0 &&
            typeof s.paid === "boolean",
        ),
    )
  );
}
