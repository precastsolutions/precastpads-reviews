// Builds reviews.json from:
//   1. pinned.json  (hand-picked reviews, always shown first)
//   2. Google Places API (the latest 5 reviews Google returns), if GOOGLE_MAPS_API_KEY is set
// Runs daily from .github/workflows/update-reviews.yml, or locally: node scripts/fetch-reviews.mjs
import { readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = async (f) => JSON.parse(await readFile(new URL(f, root), "utf8"));

const config = await read("config.json");
const pinned = (await read("pinned.json")).reviews || [];
let previous = {};
try { previous = await read("reviews.json"); } catch {}

const KEY = process.env.GOOGLE_MAPS_API_KEY;
let placeId = process.env.PLACE_ID || config.placeId || "";

let place = previous.place || config.fallbackPlace || null;
let googleReviews = [];

async function places(path, { method = "GET", fields, body } = {}) {
  const res = await fetch("https://places.googleapis.com/v1/" + path, {
    method,
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": KEY, "X-Goog-FieldMask": fields },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Places API ${res.status}: ${JSON.stringify(json)}`);
  return json;
}

if (KEY) {
  if (!placeId) {
    const found = await places("places:searchText", {
      method: "POST",
      fields: "places.id,places.displayName,places.formattedAddress",
      body: { textQuery: config.placeQuery },
    });
    const first = found.places?.[0];
    if (!first) throw new Error("No place found for: " + config.placeQuery);
    placeId = first.id;
    console.log(`Found place: ${first.displayName?.text} | ${first.formattedAddress} | PLACE_ID=${placeId}`);
    console.log("Tip: save this PLACE_ID as a repo secret so the search step is skipped.");
  }
  const d = await places(`places/${placeId}?languageCode=en`, {
    fields: "displayName,rating,userRatingCount,googleMapsUri,reviews",
  });
  place = {
    name: d.displayName?.text || config.businessName,
    rating: d.rating,
    count: d.userRatingCount,
    url: d.googleMapsUri,
    writeReviewUrl: `https://search.google.com/local/writereview?placeid=${placeId}`,
  };
  googleReviews = (d.reviews || []).map((r) => ({
    id: r.name,
    source: "google",
    author: r.authorAttribution?.displayName || "Google user",
    authorUrl: r.authorAttribution?.uri || "",
    photo: r.authorAttribution?.photoUri || "",
    rating: r.rating,
    text: (r.text?.text || r.originalText?.text || "").trim(),
    when: r.relativePublishTimeDescription || "",
    date: r.publishTime || "",
  }));
  console.log(`Google returned ${googleReviews.length} reviews (rating ${place.rating}, ${place.count} total).`);
} else {
  console.log("No GOOGLE_MAPS_API_KEY set: using pinned reviews only.");
}

const key = (r) => (r.author + "|" + r.text.slice(0, 40)).toLowerCase().replace(/\s+/g, " ");
const seen = new Set();
const out = [];
const minRating = config.minRating ?? 5;

for (const r of pinned) {
  if (!r.text) continue;
  const item = { source: "google", rating: 5, ...r, pinned: true };
  if (!seen.has(key(item))) { seen.add(key(item)); out.push(item); }
}
googleReviews
  .filter((r) => r.text && r.rating >= minRating)
  .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
  .forEach((r) => { if (!seen.has(key(r))) { seen.add(key(r)); out.push(r); } });

const result = {
  updated: new Date().toISOString(),
  place,
  reviews: out.slice(0, config.maxReviews ?? 12),
};

const before = JSON.stringify({ ...previous, updated: "" });
const after = JSON.stringify({ ...result, updated: "" });
if (before === after) {
  console.log("No changes.");
} else {
  await writeFile(new URL("reviews.json", root), JSON.stringify(result, null, 2) + "\n");
  console.log(`Wrote reviews.json with ${result.reviews.length} reviews.`);
}
