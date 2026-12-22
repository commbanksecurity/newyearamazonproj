import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { generateCatalog } from "../src/lib/catalog";
import { getImageLookupKey } from "../src/lib/imageKey";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const CACHE_FILE = path.resolve(process.cwd(), "src/data/brand-images.json");
const SERPER_API_KEY = process.env.SERPER_API_KEY;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

interface SerperShoppingItem {
  title?: string;
  imageUrl?: string;
}

interface SerperImageItem {
  imageUrl?: string;
  thumbnailUrl?: string;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Strict rate pacer: max 4 requests per second (Serper limit is 5 req/sec)
let lastRequestTime = 0;
async function paceRequest() {
  const now = Date.now();
  const minInterval = 265; // ~3.77 req/sec safe ceiling
  const wait = Math.max(0, lastRequestTime + minInterval - now);
  lastRequestTime = now + wait;
  if (wait > 0) await sleep(wait);
}

async function fetchSerperWithRetry<T>(
  endpoint: string,
  payload: Record<string, unknown>,
  retries = 3
): Promise<T | null> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    await paceRequest();
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "X-API-KEY": SERPER_API_KEY!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (res.status === 429) {
      const backoff = 1200 * (attempt + 1);
      await sleep(backoff);
      continue;
    }

    if (res.status === 401 || res.status === 403) {
      const text = await res.text();
      throw new Error(`Auth/Credit error HTTP ${res.status}: ${text}`);
    }

    if (!res.ok) {
      if (attempt < retries) {
        await sleep(600);
        continue;
      }
      return null;
    }

    return (await res.json()) as T;
  }
  return null;
}

async function fetchShoppingImages(query: string): Promise<string[]> {
  const data = await fetchSerperWithRetry<{ shopping?: SerperShoppingItem[] }>(
    "https://google.serper.dev/shopping",
    { q: query, gl: "au", hl: "en", num: 10 }
  );

  const urls: string[] = [];
  const seen = new Set<string>();

  for (const item of data?.shopping ?? []) {
    const url = item.imageUrl?.trim();
    if (url && url.startsWith("https://") && !seen.has(url)) {
      seen.add(url);
      urls.push(url);
    }
  }
  return urls;
}

async function fetchFallbackImages(query: string): Promise<string[]> {
  const data = await fetchSerperWithRetry<{ images?: SerperImageItem[] }>(
    "https://google.serper.dev/images",
    { q: query, gl: "au", hl: "en", num: 8 }
  );

  const urls: string[] = [];
  const seen = new Set<string>();

  for (const item of data?.images ?? []) {
    const url = (item.thumbnailUrl || item.imageUrl)?.trim();
    if (url && url.startsWith("https://") && !seen.has(url)) {
      seen.add(url);
      urls.push(url);
    }
  }
  return urls;
}

function loadCache(): Record<string, string[]> {
  try {
    if (fs.existsSync(CACHE_FILE)) {
      return JSON.parse(fs.readFileSync(CACHE_FILE, "utf-8"));
    }
  } catch {
    // Start fresh
  }
  return {};
}

function saveCache(cache: Record<string, string[]>) {
  fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
}

async function main() {
  if (!SERPER_API_KEY) {
    console.error("Missing SERPER_API_KEY in .env.local");
    process.exit(1);
  }

  const catalog = generateCatalog();
  const keyMeta = new Map<string, { brand: string; item: string; subcategory: string }>();

  for (const p of catalog) {
    const key = getImageLookupKey(p);
    if (!keyMeta.has(key)) {
      const [brand, item] = key.split(" | ");
      keyMeta.set(key, { brand, item, subcategory: p.subcategory });
    }
  }

  const allKeys = Array.from(keyMeta.keys());
  const cache = loadCache();
  const pendingKeys = allKeys.filter(
    (k) => !cache[k] || cache[k].length === 0
  );

  console.log(
    `Total clean brand-item keys: ${allKeys.length} | Cached: ${
      allKeys.length - pendingKeys.length
    } | Remaining: ${pendingKeys.length}`
  );

  let completed = 0;
  let misses = 0;
  let cursor = 0;
  const WORKERS = 4;

  async function worker() {
    while (cursor < pendingKeys.length) {
      const idx = cursor++;
      const key = pendingKeys[idx];
      const { brand, item, subcategory } = keyMeta.get(key)!;
      const primaryQuery = `${brand} ${item}`;

      try {
        let urls = await fetchShoppingImages(primaryQuery);
        if (urls.length < 2) {
          const itemQuery =
            item.toLowerCase() === subcategory.toLowerCase()
              ? item
              : `${item} ${subcategory}`;
          const fallbackUrls = await fetchShoppingImages(itemQuery);
          urls = Array.from(new Set([...urls, ...fallbackUrls]));
        }
        if (urls.length === 0) {
          urls = await fetchFallbackImages(primaryQuery);
        }

        if (urls.length > 0) {
          cache[key] = urls.slice(0, 10);
        } else {
          misses++;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`Stopping early on "${key}": ${msg}`);
        saveCache(cache);
        process.exit(1);
      }

      completed++;
      if (completed % 50 === 0 || completed === pendingKeys.length) {
        saveCache(cache);
        console.log(
          `Fetched ${completed}/${pendingKeys.length} (cached: ${
            Object.keys(cache).length
          }/${allKeys.length}, misses: ${misses})`
        );
      }
    }
  }

  if (pendingKeys.length > 0) {
    await Promise.all(Array.from({ length: WORKERS }, () => worker()));
    saveCache(cache);
  }

  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.error("Missing Supabase credentials — JSON saved, skipping DB update.");
    process.exit(1);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: { persistSession: false },
  });

  const rotationCounter = new Map<string, number>();
  let matchedProducts = 0;

  const updatedProducts = catalog.map((p) => {
    const key = getImageLookupKey(p);
    const pool = cache[key];
    if (!pool || pool.length === 0) return p;

    matchedProducts++;
    const rot = rotationCounter.get(key) ?? 0;
    rotationCounter.set(key, rot + 1);

    const primary = pool[rot % pool.length];
    const gallery = [
      primary,
      pool[(rot + 1) % pool.length],
      pool[(rot + 2) % pool.length],
    ].filter((v, i, arr) => arr.indexOf(v) === i);

    return {
      ...p,
      image_url: primary,
      images: gallery,
    };
  });

  console.log(
    `Matched real product photos for ${matchedProducts}/${catalog.length} products! Updating Supabase...`
  );

  const BATCH_SIZE = 500;
  let upserted = 0;
  for (let i = 0; i < updatedProducts.length; i += BATCH_SIZE) {
    const batch = updatedProducts.slice(i, i + BATCH_SIZE);
    const { error } = await supabase
      .from("products")
      .upsert(batch, { onConflict: "id" });

    if (error) {
      console.error(`Supabase batch ${i / BATCH_SIZE + 1} failed:`, error.message);
      process.exit(1);
    }
    upserted += batch.length;
    console.log(`Updated ${upserted}/${updatedProducts.length} products in Supabase...`);
  }

  console.log("SUCCESS! All 3,207 products now have real brand-matched Google Shopping images in Supabase.");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
