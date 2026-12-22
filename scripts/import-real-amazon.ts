import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { CategoryInfo, Product } from "../src/types";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const HF_BASE =
  "https://huggingface.co/datasets/McAuley-Lab/Amazon-Reviews-2023/resolve/main/raw/meta_categories";

interface RawAmazonImage {
  thumb?: string | null;
  large?: string | null;
  hi_res?: string | null;
  variant?: string | null;
}

interface RawAmazonRow {
  main_category?: string;
  title?: string;
  average_rating?: number;
  rating_number?: number;
  features?: string[];
  description?: string[];
  price?: number | string | null;
  images?: RawAmazonImage[];
  store?: string | null;
  categories?: string[];
  details?: Record<string, unknown>;
  parent_asin?: string;
}

interface DeptConfig {
  slug: string;
  name: string;
  tagline: string;
  file: string;
  target: number;
  filter?: (row: RawAmazonRow) => boolean;
}

const DEPARTMENTS: DeptConfig[] = [
  {
    slug: "electronics",
    name: "Electronics",
    tagline: "Headphones, speakers, cameras & smart gear",
    file: "meta_Electronics.jsonl",
    target: 240,
    filter: (r) =>
      !(r.categories ?? []).some((c) =>
        /computer|laptop|keyboard|monitor/i.test(c)
      ),
  },
  {
    slug: "computers",
    name: "Computers & Accessories",
    tagline: "Laptops, keyboards, monitors & fast storage",
    file: "meta_Electronics.jsonl",
    target: 230,
    filter: (r) =>
      (r.categories ?? []).some((c) =>
        /computer|laptop|keyboard|monitor|tablet|data storage/i.test(c)
      ),
  },
  {
    slug: "home-kitchen",
    name: "Home & Kitchen",
    tagline: "Appliances, cookware, coffee & everyday essentials",
    file: "meta_Home_and_Kitchen.jsonl",
    target: 250,
  },
  {
    slug: "beauty",
    name: "Beauty & Personal Care",
    tagline: "Skincare serums, hair tools & luxury fragrances",
    file: "meta_Beauty_and_Personal_Care.jsonl",
    target: 230,
  },
  {
    slug: "clothing",
    name: "Clothing & Accessories",
    tagline: "Footwear, watches, bags & everyday apparel",
    file: "meta_Clothing_Shoes_and_Jewelry.jsonl",
    target: 230,
  },
  {
    slug: "sports",
    name: "Sports & Outdoors",
    tagline: "Fitness gear, camping equipment & outdoor essentials",
    file: "meta_Sports_and_Outdoors.jsonl",
    target: 230,
  },
  {
    slug: "lighting",
    name: "Lighting",
    tagline: "Desk lamps, smart LED bulbs & home lighting",
    file: "meta_Tools_and_Home_Improvement.jsonl",
    target: 215,
    filter: (r) =>
      (r.categories ?? []).some((c) => /light|lamp|bulb|ceiling fan/i.test(c)) ||
      /\b(lamp|light|led|bulb|sconce|chandelier|lantern)\b/i.test(r.title ?? ""),
  },
  {
    slug: "health",
    name: "Health & Household",
    tagline: "Wellness, vitamins, dental & household care",
    file: "meta_Health_and_Household.jsonl",
    target: 225,
  },
  {
    slug: "home-improvement",
    name: "Home Improvement",
    tagline: "Power tools, smart hardware & fixtures",
    file: "meta_Tools_and_Home_Improvement.jsonl",
    target: 225,
    filter: (r) =>
      !(r.categories ?? []).some((c) => /light|lamp|bulb/i.test(c)),
  },
  {
    slug: "garden",
    name: "Garden & Patio",
    tagline: "Outdoor furniture, BBQ grills & gardening",
    file: "meta_Patio_Lawn_and_Garden.jsonl",
    target: 220,
  },
  {
    slug: "toys",
    name: "Toys & Games",
    tagline: "Building sets, board games, STEM & plush",
    file: "meta_Toys_and_Games.jsonl",
    target: 225,
  },
  {
    slug: "baby",
    name: "Baby",
    tagline: "Strollers, monitors, nursery & feeding",
    file: "meta_Baby_Products.jsonl",
    target: 215,
  },
  {
    slug: "pet-supplies",
    name: "Pet Supplies",
    tagline: "Dog beds, cat trees, feeders & grooming",
    file: "meta_Pet_Supplies.jsonl",
    target: 220,
  },
  {
    slug: "office",
    name: "Office & Stationery",
    tagline: "Desk essentials, chairs, printers & organisers",
    file: "meta_Office_Products.jsonl",
    target: 220,
  },
];

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 68);
}

function cleanBrand(store?: string | null): string {
  if (!store) return "";
  let s = store.trim();
  s = s.replace(/^Visit the\s+/i, "").replace(/\s+Store$/i, "").trim();
  s = s.replace(/^Brand:\s*/i, "").trim();
  if (!s || s.length > 40 || /amazon/i.test(s)) return "";
  return s;
}

function parsePrice(raw: number | string | null | undefined): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return Number(raw.toFixed(2));
  }
  if (typeof raw === "string") {
    const cleaned = raw.replace(/[^0-9.]/g, "");
    const num = Number(cleaned);
    if (Number.isFinite(num) && num > 0) return Number(num.toFixed(2));
  }
  return null;
}

function extractImages(imgs?: RawAmazonImage[]): string[] {
  if (!Array.isArray(imgs)) return [];
  const mainUrls: string[] = [];
  const otherUrls: string[] = [];
  const seen = new Set<string>();

  for (const img of imgs) {
    const url = (img.hi_res || img.large || "").trim();
    if (
      !url.startsWith("https://m.media-amazon.com/images/I/") ||
      url.includes(".gif") ||
      url.includes("play-icon") ||
      seen.has(url)
    ) {
      continue;
    }
    seen.add(url);
    if (img.variant === "MAIN") {
      mainUrls.push(url);
    } else {
      otherUrls.push(url);
    }
  }

  return [...mainUrls, ...otherUrls].slice(0, 5);
}

function pickSubcategory(categories: string[] | undefined, fallback: string): string {
  if (!Array.isArray(categories) || categories.length === 0) return fallback;
  // Typically categories[0] is top dept, categories[1] or [2] is a clean subcategory
  const candidate =
    categories.length >= 2 ? categories[1] : categories[0];
  const cleaned = candidate.trim().slice(0, 42);
  return cleaned || fallback;
}

function buildSpecs(
  row: RawAmazonRow,
  brand: string,
  deptName: string,
  subcategory: string
): Record<string, string> {
  const specs: Record<string, string> = {
    Brand: brand,
    Department: deptName,
    Subcategory: subcategory,
  };

  if (row.details && typeof row.details === "object") {
    const skipKeys = /best sellers rank|customer reviews|date first available|asin|amazon/i;
    let added = 0;
    for (const [k, v] of Object.entries(row.details)) {
      if (added >= 6) break;
      if (skipKeys.test(k)) continue;
      if (typeof v !== "string" && typeof v !== "number") continue;
      const valStr = String(v).trim();
      if (!valStr || valStr.length > 90 || /amazon/i.test(valStr)) continue;
      const cleanKey = k.replace(/^Color$/i, "Colour").trim();
      specs[cleanKey] = valStr;
      added++;
    }
  }

  if (row.parent_asin) {
    specs["Product Code"] = row.parent_asin;
  }
  return specs;
}

function hashNumber(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

function formatBoughtPastMonth(reviews: number): string {
  if (reviews >= 15000) return "10K+ bought in past month";
  if (reviews >= 6000) return "5K+ bought in past month";
  if (reviews >= 2500) return "2K+ bought in past month";
  if (reviews >= 1000) return "1K+ bought in past month";
  if (reviews >= 400) return "500+ bought in past month";
  if (reviews >= 150) return "200+ bought in past month";
  return "100+ bought in past month";
}

async function fetchDeptProducts(
  dept: DeptConfig,
  globalAsins: Set<string>
): Promise<Product[]> {
  const url = `${HF_BASE}/${dept.file}`;
  const collected: Product[] = [];
  const CHUNK_SIZE = 4_500_000; // 4.5 MB per chunk
  const MAX_CHUNKS = dept.filter ? 14 : 6;

  let offset = 0;
  let leftover = "";

  for (let chunk = 0; chunk < MAX_CHUNKS && collected.length < dept.target; chunk++) {
    const end = offset + CHUNK_SIZE - 1;
    const res = await fetch(url, {
      headers: { Range: `bytes=${offset}-${end}` },
    });

    if (!res.ok && res.status !== 206) {
      console.warn(`[${dept.slug}] HTTP ${res.status} at byte ${offset}`);
      break;
    }

    const text = await res.text();
    if (!text) break;

    const combined = leftover + text;
    const lines = combined.split("\n");
    leftover = lines.pop() ?? "";
    offset = end + 1;

    // On chunk > 0, first line may have started mid-JSON if chunk boundary split — safe try/catch skips it
    for (const line of lines) {
      if (collected.length >= dept.target) break;
      if (!line.startsWith("{")) continue;

      let row: RawAmazonRow;
      try {
        row = JSON.parse(line) as RawAmazonRow;
      } catch {
        continue;
      }

      if (!row.parent_asin || globalAsins.has(row.parent_asin)) continue;
      if (dept.filter && !dept.filter(row)) continue;

      const title = (row.title ?? "").replace(/\s+/g, " ").trim();
      if (title.length < 18 || title.length > 210) continue;
      if (/amazon basics|amazon\b/i.test(title)) continue;

      const brand = cleanBrand(row.store);
      if (!brand) continue;

      const price = parsePrice(row.price);
      if (!price || price < 12 || price > 1200) continue;

      const rating = Number(row.average_rating ?? 0);
      const reviews = Number(row.rating_number ?? 0);
      if (rating < 4.0 || reviews < 40) continue;

      const features = (row.features ?? [])
        .map((f) => f.replace(/\s+/g, " ").trim())
        .filter((f) => f.length >= 15 && f.length <= 360 && !/amazon/i.test(f))
        .slice(0, 5);
      if (features.length < 2) continue;

      const images = extractImages(row.images);
      if (images.length < 3) continue; // Require genuine multi-angle gallery (3–5 photos!)

      const subcategory = pickSubcategory(row.categories, dept.name);

      const descParts = (row.description ?? [])
        .map((d) => d.replace(/\s+/g, " ").trim())
        .filter((d) => d.length >= 20 && !/amazon/i.test(d));
      const description = (
        descParts.join(" ").slice(0, 650) ||
        `${title}. ${features.slice(0, 2).join(" ")}`
      ).trim();

      const h = hashNumber(row.parent_asin);
      const isDeal = h < 0.24;
      const discountPercent = isDeal
        ? Math.floor(15 + (hashNumber(row.parent_asin + "d") * 34))
        : hashNumber(row.parent_asin + "s") < 0.2
        ? Math.floor(6 + hashNumber(row.parent_asin + "x") * 12)
        : 0;
      const originalPrice =
        discountPercent > 0
          ? Number((Math.ceil(price / (1 - discountPercent / 100)) - 0.01).toFixed(2))
          : null;

      const isBestSeller = rating >= 4.5 && reviews >= 800;
      const isPrime = hashNumber(row.parent_asin + "p") < 0.88;
      const stock = Math.floor(10 + hashNumber(row.parent_asin + "k") * 140);

      globalAsins.add(row.parent_asin);

      collected.push({
        id: row.parent_asin,
        slug: `${slugify(title)}-${row.parent_asin.toLowerCase()}`,
        name: title,
        brand,
        category: dept.name,
        category_slug: dept.slug,
        subcategory,
        price,
        original_price: originalPrice,
        discount_percent: discountPercent,
        rating: Number(rating.toFixed(1)),
        review_count: reviews,
        bought_past_month: formatBoughtPastMonth(reviews),
        is_deal: isDeal,
        is_best_seller: isBestSeller,
        is_prime: isPrime,
        image_url: images[0],
        images,
        description,
        features,
        specs: buildSpecs(row, brand, dept.name, subcategory),
        stock,
      });
    }
  }

  console.log(`[${dept.slug}] Collected ${collected.length}/${dept.target} real multi-angle products`);
  return collected;
}

async function verifyPrimaryImages(products: Product[]): Promise<Product[]> {
  console.log(`Verifying primary image URLs for ${products.length} products...`);
  const valid: Product[] = [];
  let cursor = 0;
  let checked = 0;
  const CONCURRENCY = 40;

  async function worker() {
    while (cursor < products.length) {
      const idx = cursor++;
      const p = products[idx];
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(p.image_url, {
          method: "HEAD",
          signal: controller.signal,
        });
        clearTimeout(timeout);
        if (res.ok) {
          valid.push(p);
        }
      } catch {
        // Drop dead image
      }
      checked++;
      if (checked % 500 === 0 || checked === products.length) {
        console.log(`Verified ${checked}/${products.length} (valid: ${valid.length})`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  return valid;
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
  }

  const globalAsins = new Set<string>();
  const allProducts: Product[] = [];

  // Process departments in small parallel batches of 3 to stay fast & friendly to HF CDN
  for (let i = 0; i < DEPARTMENTS.length; i += 3) {
    const slice = DEPARTMENTS.slice(i, i + 3);
    const results = await Promise.all(
      slice.map((dept) => fetchDeptProducts(dept, globalAsins))
    );
    for (const list of results) {
      allProducts.push(...list);
    }
  }

  console.log(`Total collected before image check: ${allProducts.length}`);

  const verifiedProducts = await verifyPrimaryImages(allProducts);
  console.log(`Total verified multi-angle products: ${verifiedProducts.length}`);

  if (verifiedProducts.length < 1500) {
    console.error("Too few verified products — aborting DB replacement.");
    process.exit(1);
  }

  // Build updated categories metadata (real subcategories + real category showcase photo)
  const categoriesData: CategoryInfo[] = DEPARTMENTS.map((dept) => {
    const deptProducts = verifiedProducts.filter(
      (p) => p.category_slug === dept.slug
    );
    const subCounts = new Map<string, number>();
    for (const p of deptProducts) {
      subCounts.set(p.subcategory, (subCounts.get(p.subcategory) ?? 0) + 1);
    }
    const topSubs = Array.from(subCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name]) => name);

    const bestPick =
      deptProducts.sort((a, b) => b.review_count - a.review_count)[0];

    return {
      name: dept.name,
      slug: dept.slug,
      tagline: dept.tagline,
      image: bestPick?.image_url || "",
      subcategories: topSubs,
    };
  });

  const catFile = path.resolve(process.cwd(), "src/data/categories.json");
  fs.mkdirSync(path.dirname(catFile), { recursive: true });
  fs.writeFileSync(catFile, JSON.stringify(categoriesData, null, 2));
  console.log(`Saved real categories & subcategories to src/data/categories.json`);

  // Replace products in Supabase cleanly (leaving orders & order_items completely untouched)
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  console.log("Clearing old synthetic products from Supabase...");
  const { error: delError } = await supabase
    .from("products")
    .delete()
    .neq("id", "__keep_none__");

  if (delError) {
    console.error("Failed clearing old products:", delError.message);
    process.exit(1);
  }

  console.log(`Inserting ${verifiedProducts.length} real multi-angle products into Supabase...`);
  const BATCH_SIZE = 500;
  let inserted = 0;

  for (let i = 0; i < verifiedProducts.length; i += BATCH_SIZE) {
    const batch = verifiedProducts.slice(i, i + BATCH_SIZE);
    const { error } = await supabase
      .from("products")
      .upsert(batch, { onConflict: "id" });

    if (error) {
      console.error(`Batch ${i / BATCH_SIZE + 1} failed:`, error.message);
      process.exit(1);
    }
    inserted += batch.length;
    console.log(`Inserted ${inserted}/${verifiedProducts.length} real products...`);
  }

  console.log(
    `ALL DONE! ${inserted} real Amazon multi-angle products are now live in Supabase!`
  );
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
