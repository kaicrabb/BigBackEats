#!/usr/bin/env node
/**
 * KaiBigBackEats — Reusable Multi-City OpenStreetMap Restaurant Importer
 *
 * Fetches real restaurants, diners, food trucks, and eateries from OpenStreetMap's
 * free Overpass API (ODbL) and imports them cleanly into Supabase.
 *
 * Usage:
 *   node --env-file=.env.local scripts/import-osm-city.mjs --city=omaha --dry-run
 *   node --env-file=.env.local scripts/import-osm-city.mjs --city=omaha
 *   node --env-file=.env.local scripts/import-osm-city.mjs --city=lincoln --bbox=40.72,-96.82,40.91,-96.56
 */

import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";

const CITY_PRESETS = {
  omaha: {
    name: "Omaha",
    stateCode: "NE",
    // Omaha metro bounding box: south, west, north, east
    bbox: [41.12, -96.26, 41.39, -95.86],
  },
};

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

const CATEGORY_IMAGES = {
  burgers:
    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900",
  bbq: "https://images.unsplash.com/photo-1544025162-d76694265947?w=900",
  wings: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=900",
  tacos: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=900",
  pizza: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900",
  seafood:
    "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=900",
  chicken:
    "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=900",
  desserts:
    "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=900",
  "food-trucks":
    "https://images.unsplash.com/photo-1565123409695-7b5ef63a2efb?w=900",
  default:
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900",
};

function parseArgs(argv) {
  const args = {
    city: "omaha",
    dryRun: false,
    bbox: null,
    limit: 2000,
    sqlOut: null,
  };

  for (const raw of argv) {
    if (raw === "--dry-run") args.dryRun = true;
    else if (raw.startsWith("--city=")) args.city = raw.slice(7).toLowerCase();
    else if (raw.startsWith("--bbox=")) {
      const parts = raw.slice(7).split(",").map(Number);
      if (parts.length === 4 && parts.every(Number.isFinite)) args.bbox = parts;
    } else if (raw.startsWith("--limit=")) {
      args.limit = Math.max(1, Number(raw.slice(8)) || 2000);
    } else if (raw.startsWith("--sql-out=")) {
      args.sqlOut = raw.slice(10);
    }
  }
  return args;
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function inferCategorySlug(tags) {
  const raw = `${tags.cuisine ?? ""} ${tags.name ?? ""} ${tags.amenity ?? ""}`.toLowerCase();

  if (/\b(bbq|barbecue|barbeque|smokehouse|brisket)\b/.test(raw)) return "bbq";
  if (/\b(wing|wings)\b/.test(raw)) return "wings";
  if (/\b(taco|mexican|tex-mex|burrito|taqueria|birria|latin)\b/.test(raw))
    return "tacos";
  if (/\b(pizza|pizzeria|italian)\b/.test(raw)) return "pizza";
  if (/\b(seafood|sushi|fish|oyster|poke|cajun|crab|shrimp)\b/.test(raw))
    return "seafood";
  if (/\b(burger|hamburger|smash)\b/.test(raw)) return "burgers";
  if (/\b(chicken|fried chicken|hot chicken|poultry)\b/.test(raw))
    return "chicken";
  if (/\b(soul food|southern)\b/.test(raw)) return "soul-food";
  if (
    /\b(ice_cream|ice cream|bakery|donut|doughnut|dessert|cupcake|gelato|pastry|boba)\b/.test(
      raw
    )
  )
    return "desserts";
  if (/\b(food_truck|food truck)\b/.test(raw)) return "food-trucks";
  return null;
}

function formatCuisineLabel(tags) {
  if (!tags.cuisine) {
    if (tags.amenity === "cafe") return "Cafe & Bakery";
    if (tags.amenity === "ice_cream") return "Desserts & Ice Cream";
    if (tags.amenity === "bar" || tags.amenity === "pub") return "Pub & Grill";
    return "Local Eats";
  }

  const first = tags.cuisine.split(";")[0].replace(/_/g, " ").trim();
  if (!first) return "Local Eats";
  return first
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function inferOmahaNeighborhood(lat, lng, zip) {
  if (zip === "68022") return "Elkhorn";
  if (zip === "68046") return "Papillion";
  if (zip === "68128") return "La Vista";
  if (zip === "68005" || zip === "68123" || zip === "68147") return "Bellevue";
  if (zip === "68127") return "Ralston";
  if (zip === "68137" || zip === "68135" || zip === "68144") return "Millard";
  if (zip === "68102") return lat < 41.258 ? "Old Market" : "Downtown";
  if (zip === "68131") return "Blackstone";
  if (zip === "68132") return "Dundee";
  if (zip === "68104") return "Benson";
  if (zip === "68106") return "Aksarben";
  if (zip === "68107" || zip === "68108") return "South Omaha";

  // Coordinate fallback for Omaha metro
  if (lng < -96.18) return "Elkhorn";
  if (lng < -96.08 && lat < 41.22) return "Millard";
  if (lng < -96.06) return "West Omaha";
  if (lat < 41.18 && lng > -95.97) return "Bellevue";
  if (lat < 41.19) return "Papillion / La Vista";
  if (lat >= 41.25 && lat <= 41.262 && lng >= -95.94 && lng <= -95.925)
    return "Old Market";
  if (lat >= 41.252 && lat <= 41.266 && lng >= -95.98 && lng <= -95.955)
    return "Blackstone";
  if (lat >= 41.275 && lat <= 41.295 && lng >= -96.02 && lng <= -95.985)
    return "Benson";
  if (lat < 41.23) return "South Omaha";
  if (lat > 41.295) return "North Omaha";
  return "Midtown";
}

function inferPriceTier(tags) {
  if (tags.amenity === "fast_food" || tags.amenity === "ice_cream") return 1;
  if (tags.cuisine && /steak|fine_dining|seafood|sushi/i.test(tags.cuisine))
    return 3;
  return 2;
}

async function fetchFromOverpass(bbox) {
  const [s, w, n, e] = bbox;
  const query = `
[out:json][timeout:60];
(
  node["amenity"~"^(restaurant|fast_food|cafe|bar|pub|food_court|ice_cream)$"]["name"](${s},${w},${n},${e});
  way["amenity"~"^(restaurant|fast_food|cafe|bar|pub|food_court|ice_cream)$"]["name"](${s},${w},${n},${e});
);
out center tags;
`;

  let lastError = null;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "KaiBigBackEatsImporter/1.0 (https://kaibigbackeats.com)",
        },
        body: `data=${encodeURIComponent(query)}`,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} from ${endpoint}`);
      }
      const json = await response.json();
      return json.elements ?? [];
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError ?? new Error("Failed to query Overpass API.");
}

function sqlEscape(val) {
  if (val === null || val === undefined) return "null";
  return `'${String(val).replace(/'/g, "''")}'`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const preset = CITY_PRESETS[args.city];
  const bbox = args.bbox ?? preset?.bbox;

  if (!bbox) {
    console.error(
      `Unknown city "${args.city}". Provide --bbox=south,west,north,east.`
    );
    process.exit(1);
  }

  console.log(
    `Fetching OpenStreetMap restaurants for "${args.city}" in bbox [${bbox.join(", ")}]...`
  );
  const elements = await fetchFromOverpass(bbox);
  console.log(`Raw Overpass elements received: ${elements.length}`);

  const seenKeys = new Set();
  const usedSlugs = new Set();
  const cleaned = [];

  for (const el of elements) {
    const tags = el.tags ?? {};
    const name = (tags.name ?? "").trim();
    if (!name || name.length < 2) continue;

    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    // Deduplicate nearby locations with identical normalized name
    const dedupeKey = `${slugify(name)}@${lat.toFixed(3)},${lng.toFixed(3)}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    let baseSlug = slugify(name);
    if (!baseSlug) continue;
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }
    usedSlugs.add(slug);

    const streetParts = [tags["addr:housenumber"], tags["addr:street"]].filter(
      Boolean
    );
    const addressLine1 = streetParts.length > 0 ? streetParts.join(" ") : null;
    const postalCode = tags["addr:postcode"]?.trim() || null;
    const neighborhood =
      args.city === "omaha"
        ? inferOmahaNeighborhood(lat, lng, postalCode)
        : tags["addr:suburb"] || null;

    const categorySlug = inferCategorySlug(tags);
    const cuisine = formatCuisineLabel(tags);
    const coverImageUrl =
      CATEGORY_IMAGES[categorySlug] ?? CATEGORY_IMAGES.default;

    cleaned.push({
      slug,
      name,
      description: `${name} — ${cuisine} spot${neighborhood ? ` in ${neighborhood}` : ""} (${preset?.name ?? args.city}, ${preset?.stateCode ?? ""}).`,
      cuisine,
      price_tier: inferPriceTier(tags),
      address_line1: addressLine1,
      neighborhood,
      postal_code: postalCode,
      lat,
      lng,
      phone: tags.phone || tags["contact:phone"] || null,
      website_url: tags.website || tags["contact:website"] || null,
      cover_image_url: coverImageUrl,
      category_slug: categorySlug,
    });

    if (cleaned.length >= args.limit) break;
  }

  console.log(`Cleaned & deduplicated restaurants ready: ${cleaned.length}`);

  // Print category breakdown
  const catCounts = {};
  for (const r of cleaned) {
    const key = r.category_slug ?? "local-eats";
    catCounts[key] = (catCounts[key] ?? 0) + 1;
  }
  console.log("Category breakdown:", catCounts);
  console.log("Sample 5 spots:", cleaned.slice(0, 5).map((r) => `${r.name} (${r.neighborhood} · ${r.cuisine})`));

  if (args.sqlOut) {
    const lines = [
      `-- Generated OpenStreetMap import for ${args.city} (${cleaned.length} spots)`,
      `with target_city as (select id from public.cities where slug = ${sqlEscape(args.city)} limit 1)`,
      `insert into public.restaurants (city_id, slug, name, description, cuisine, price_tier, address_line1, neighborhood, postal_code, location, phone, website_url, cover_image_url, status)`,
      `select target_city.id, v.slug, v.name, v.description, v.cuisine, v.price_tier, v.address_line1, v.neighborhood, v.postal_code, st_setsrid(st_makepoint(v.lng, v.lat), 4326)::geography, v.phone, v.website_url, v.cover_image_url, 'published'`,
      `from target_city cross join (values`,
      cleaned
        .map(
          (r) =>
            `  (${sqlEscape(r.slug)}, ${sqlEscape(r.name)}, ${sqlEscape(r.description)}, ${sqlEscape(r.cuisine)}, ${r.price_tier}, ${sqlEscape(r.address_line1)}, ${sqlEscape(r.neighborhood)}, ${sqlEscape(r.postal_code)}, ${r.lng}, ${r.lat}, ${sqlEscape(r.phone)}, ${sqlEscape(r.website_url)}, ${sqlEscape(r.cover_image_url)})`
        )
        .join(",\n"),
      `) as v(slug, name, description, cuisine, price_tier, address_line1, neighborhood, postal_code, lng, lat, phone, website_url, cover_image_url)`,
      `on conflict (slug) do nothing;`,
      "",
    ];
    fs.writeFileSync(args.sqlOut, lines.join("\n"), "utf8");
    console.log(`Wrote SQL import file to ${args.sqlOut}`);
  }

  if (args.dryRun) {
    console.log("Dry run complete — no database writes performed.");
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.\n" +
        "Tip: Add SUPABASE_SERVICE_ROLE_KEY (server-only) to .env.local, or run with --sql-out=supabase/omaha_osm_import.sql"
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: cityRow, error: cityError } = await supabase
    .from("cities")
    .select("id")
    .eq("slug", args.city)
    .maybeSingle();

  if (cityError || !cityRow) {
    console.error(`City "${args.city}" not found in public.cities.`);
    process.exit(1);
  }

  const { data: catRows } = await supabase
    .from("categories")
    .select("id, slug");
  const catIdBySlug = new Map((catRows ?? []).map((c) => [c.slug, c.id]));

  const BATCH_SIZE = 200;
  let insertedOrSkipped = 0;

  for (let i = 0; i < cleaned.length; i += BATCH_SIZE) {
    const batch = cleaned.slice(i, i + BATCH_SIZE);
    const rows = batch.map((r) => ({
      city_id: cityRow.id,
      slug: r.slug,
      name: r.name,
      description: r.description,
      cuisine: r.cuisine,
      price_tier: r.price_tier,
      address_line1: r.address_line1,
      neighborhood: r.neighborhood,
      postal_code: r.postal_code,
      location: `SRID=4326;POINT(${r.lng} ${r.lat})`,
      phone: r.phone,
      website_url: r.website_url,
      cover_image_url: r.cover_image_url,
      status: "published",
    }));

    const { data: upserted, error } = await supabase
      .from("restaurants")
      .upsert(rows, { onConflict: "slug", ignoreDuplicates: true })
      .select("id, slug");

    if (error) {
      console.error(`Batch ${i}-${i + batch.length} error:`, error.message);
      continue;
    }

    insertedOrSkipped += batch.length;

    // Link categories for newly inserted rows
    if (upserted && upserted.length > 0) {
      const catBySlugMap = new Map(
        batch.map((b) => [b.slug, b.category_slug])
      );
      const joinRows = [];
      for (const row of upserted) {
        const cSlug = catBySlugMap.get(row.slug);
        const catId = cSlug ? catIdBySlug.get(cSlug) : null;
        if (catId) {
          joinRows.push({ restaurant_id: row.id, category_id: catId });
        }
      }
      if (joinRows.length > 0) {
        await supabase
          .from("restaurant_categories")
          .upsert(joinRows, {
            onConflict: "restaurant_id,category_id",
            ignoreDuplicates: true,
          });
      }
    }

    console.log(`Processed ${insertedOrSkipped}/${cleaned.length}...`);
  }

  console.log("Omaha OpenStreetMap import complete!");
}

main().catch((err) => {
  console.error("Importer failed:", err);
  process.exit(1);
});
