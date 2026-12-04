// AMY town search. Finds any city, town or village by name (OpenStreetMap data via the
// Photon geocoder), then gives it a time zone from the nearest place in our own city list,
// so a birth in Media, PA gets Media's real coordinates and the right historical clock.
// The visitor's search goes through our server, so their browser never talks to a third party.
export const config = { runtime: "edge" };

const STATES = { AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming", PR: "Puerto Rico" };
const KINDS = new Set(["city", "town", "village", "hamlet", "suburb", "borough", "neighbourhood", "quarter", "municipality", "locality", "isolated_dwelling"]);

let CITIES = null;
async function cityList(base) {
  if (CITIES) return CITIES;
  try { CITIES = await (await fetch(new URL("/cities.json", base))).json(); } catch (e) { CITIES = []; }
  return CITIES;
}
function nearestZone(list, lat, lng) {
  let best = null, bd = Infinity;
  const cl = Math.cos((lat * Math.PI) / 180);
  for (const c of list) { const dy = c[2] - lat, dx = (c[3] - lng) * cl, d = dy * dy + dx * dx; if (d < bd) { bd = d; best = c; } }
  return best ? best[4] : null;
}
const json = (status, body, cache) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": cache ? "public, max-age=86400, s-maxage=86400" : "no-store" } });

export default async function handler(req) {
  const url = new URL(req.url);
  const raw = String(url.searchParams.get("q") || "").trim().slice(0, 80);
  if (raw.length < 2) return json(200, { places: [] }, true);
  const [name, ...rest] = raw.split(",").map((x) => x.trim());
  const hint = rest.join(" ").trim();
  const hintFull = (STATES[hint.toUpperCase()] || hint).toLowerCase();
  const q = hint ? `${name} ${STATES[hint.toUpperCase()] || hint}` : name;

  let feats = [];
  try {
    const api = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=15&lang=en&layer=city&layer=locality&layer=district`;
    const r = await fetch(api, { headers: { "user-agent": "AMY birth-sky (amy-web)" } });
    if (r.ok) feats = (await r.json()).features || [];
  } catch (e) { return json(502, { places: [], error: "lookup_failed" }); }

  const list = await cityList(req.url);
  const seen = new Set();
  let places = feats
    .filter((f) => f && f.properties && f.geometry && (!f.properties.osm_value || KINDS.has(f.properties.osm_value)))
    .map((f) => {
      const p = f.properties, [lng, lat] = f.geometry.coordinates;
      return { name: p.name, region: p.state || p.county || "", country: p.country || "", lat: +lat.toFixed(4), lng: +lng.toFixed(4), tz: nearestZone(list, lat, lng) };
    })
    .filter((p) => p.name && p.tz && !seen.has(`${p.name}|${p.region}|${p.country}`) && seen.add(`${p.name}|${p.region}|${p.country}`));
  if (hint) {
    const match = places.filter((p) => p.region.toLowerCase().startsWith(hintFull) || p.country.toLowerCase().startsWith(hintFull));
    if (match.length) places = match;
  }
  return json(200, { places: places.slice(0, 7), attribution: "Places from OpenStreetMap contributors" }, true);
}
