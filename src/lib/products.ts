import { generateCatalog } from "@/lib/catalog";
import { getSupabaseClient } from "@/lib/supabase";
import { PaginatedProducts, Product, ProductQueryParams } from "@/types";

// Published stores must use the database catalogue, never generated products.
function databaseCatalogueOnly() {
  return process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production" ||
    process.env.OZZY_VERIFIED_CATALOGUE_ONLY === "true";
}

function normalizeRow(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    brand: String(row.brand),
    category: String(row.category),
    category_slug: String(row.category_slug),
    subcategory: String(row.subcategory),
    price: Number(row.price),
    original_price: row.original_price != null ? Number(row.original_price) : null,
    discount_percent: Number(row.discount_percent ?? 0),
    rating: Number(row.rating ?? 0),
    review_count: Number(row.review_count ?? 0),
    bought_past_month: String(row.bought_past_month ?? ""),
    is_deal: Boolean(row.is_deal),
    is_best_seller: Boolean(row.is_best_seller),
    is_prime: Boolean(row.is_prime ?? false),
    image_url: String(row.image_url),
    images: Array.isArray(row.images) ? (row.images as string[]) : [String(row.image_url)],
    description: String(row.description ?? ""),
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
    specs:
      row.specs && typeof row.specs === "object" && !Array.isArray(row.specs)
        ? (row.specs as Record<string, string>)
        : {},
    stock: Number(row.stock ?? 0),
  };
}

function queryLocalCatalog(params: ProductQueryParams): PaginatedProducts {
  const all = generateCatalog();
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(48, Math.max(1, params.limit ?? 24));

  let filtered = all;

  if (params.category && params.category !== "all") {
    filtered = filtered.filter((p) => p.category_slug === params.category);
  }

  if (params.subcategory) {
    const subLower = params.subcategory.toLowerCase();
    filtered = filtered.filter((p) => p.subcategory.toLowerCase() === subLower);
  }

  if (params.dealsOnly) {
    filtered = filtered.filter((p) => p.is_deal);
  }

  if (params.bestSellersOnly) {
    filtered = filtered.filter((p) => p.is_best_seller);
  }

  if (params.search && params.search.trim()) {
    const tokens = params.search
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    filtered = filtered.filter((p) => {
      const haystack = `${p.name} ${p.brand} ${p.category} ${p.subcategory} ${p.description}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }

  // Collect available brands before brand filter so user can switch brands easily
  const brandSet = new Set<string>();
  for (const p of filtered) {
    brandSet.add(p.brand);
  }
  const brands = Array.from(brandSet).sort().slice(0, 18);

  if (params.brand) {
    const brandLower = params.brand.toLowerCase();
    filtered = filtered.filter((p) => p.brand.toLowerCase() === brandLower);
  }

  if (typeof params.minPrice === "number" && !Number.isNaN(params.minPrice)) {
    filtered = filtered.filter((p) => p.price >= params.minPrice!);
  }

  if (typeof params.maxPrice === "number" && !Number.isNaN(params.maxPrice)) {
    filtered = filtered.filter((p) => p.price <= params.maxPrice!);
  }

  if (typeof params.minRating === "number" && !Number.isNaN(params.minRating)) {
    filtered = filtered.filter((p) => p.rating >= params.minRating!);
  }

  const sorted = [...filtered];
  switch (params.sort) {
    case "price_asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      sorted.sort((a, b) => b.rating - a.rating || b.review_count - a.review_count);
      break;
    case "reviews":
      sorted.sort((a, b) => b.review_count - a.review_count);
      break;
    case "discount":
      sorted.sort((a, b) => b.discount_percent - a.discount_percent);
      break;
    default:
      sorted.sort(
        (a, b) =>
          Number(b.is_best_seller) - Number(a.is_best_seller) ||
          b.review_count * b.rating - a.review_count * a.rating
      );
      break;
  }

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const products = sorted.slice(start, start + limit);

  return {
    products,
    total,
    page: safePage,
    limit,
    totalPages,
    brands,
  };
}

export async function queryProducts(
  params: ProductQueryParams = {}
): Promise<PaginatedProducts> {
  const supabase = getSupabaseClient();
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(48, Math.max(1, params.limit ?? 24));

  if (supabase) {
    try {
      let q = supabase.from("products").select("*", { count: "exact" });
      if (databaseCatalogueOnly()) {
        q = q.gt("stock", 0).gt("price", 0);
      }

      if (params.category && params.category !== "all") {
        q = q.eq("category_slug", params.category);
      }
      if (params.subcategory) {
        q = q.eq("subcategory", params.subcategory);
      }
      if (params.dealsOnly) {
        q = q.eq("is_deal", true);
      }
      if (params.bestSellersOnly) {
        q = q.eq("is_best_seller", true);
      }
      if (params.brand) {
        q = q.eq("brand", params.brand);
      }
      if (typeof params.minPrice === "number" && !Number.isNaN(params.minPrice)) {
        q = q.gte("price", params.minPrice);
      }
      if (typeof params.maxPrice === "number" && !Number.isNaN(params.maxPrice)) {
        q = q.lte("price", params.maxPrice);
      }
      if (typeof params.minRating === "number" && !Number.isNaN(params.minRating)) {
        q = q.gte("rating", params.minRating);
      }
      if (params.search && params.search.trim()) {
        const cleanSearch = params.search.trim();
        q = q.textSearch("search_vector", cleanSearch, {
          type: "websearch",
          config: "english",
        });
      }

      switch (params.sort) {
        case "price_asc":
          q = q.order("price", { ascending: true });
          break;
        case "price_desc":
          q = q.order("price", { ascending: false });
          break;
        case "rating":
          q = q.order("rating", { ascending: false }).order("review_count", { ascending: false });
          break;
        case "reviews":
          q = q.order("review_count", { ascending: false });
          break;
        case "discount":
          q = q.order("discount_percent", { ascending: false });
          break;
        default:
          q = q
            .order("is_best_seller", { ascending: false })
            .order("review_count", { ascending: false });
          break;
      }

      const from = (page - 1) * limit;
      const to = from + limit - 1;
      const { data, count, error } = await q.range(from, to);

      if (!error && data && ((count ?? 0) > 0 || databaseCatalogueOnly())) {
        const products = data.map((r) => normalizeRow(r as Record<string, unknown>));
        const total = count ?? products.length;
        const brandSet = new Set(products.map((p) => p.brand));
        return {
          products,
          total,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(total / limit)),
          brands: Array.from(brandSet).sort(),
        };
      }
    } catch {
      // Fallback smoothly to deterministic local 3,200+ catalog if DB not seeded yet
    }
  }

  if (databaseCatalogueOnly()) {
    return { products: [], total: 0, page, limit, totalPages: 1, brands: [] };
  }
  return queryLocalCatalog(params);
}

export async function getProductById(id: string): Promise<Product | null> {
  const supabase = getSupabaseClient();
  if (databaseCatalogueOnly()) {
    if (!supabase || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) return null;
    for (const field of ["id", "slug"]) {
      const { data, error } = await supabase.from("products").select("*")
        .eq(field, id).gt("price", 0).gt("stock", 0).limit(1).maybeSingle();
      if (!error && data) return normalizeRow(data as Record<string, unknown>);
    }
    return null;
  }
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .or(`id.eq.${id},slug.eq.${id}`)
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        return normalizeRow(data as Record<string, unknown>);
      }
    } catch {
      // Fall through to local catalog
    }
  }

  const all = generateCatalog();
  return all.find((p) => p.id === id || p.slug === id) ?? null;
}

export async function getRelatedProducts(
  product: Product,
  limit = 8
): Promise<Product[]> {
  const result = await queryProducts({
    category: product.category_slug,
    subcategory: product.subcategory,
    sort: "rating",
    limit: limit + 1,
  });

  const filtered = result.products.filter((p) => p.id !== product.id).slice(0, limit);
  if (filtered.length >= 4) return filtered;

  const broader = await queryProducts({
    category: product.category_slug,
    sort: "reviews",
    limit: limit + 1,
  });
  return broader.products.filter((p) => p.id !== product.id).slice(0, limit);
}

export async function getHomeShowcase() {
  const [dealsRes, bestRes, electronicsRes, homeRes, totalRes] = await Promise.all([
    queryProducts({ dealsOnly: true, sort: "discount", limit: 12 }),
    queryProducts({ bestSellersOnly: true, sort: "reviews", limit: 12 }),
    queryProducts({ category: "electronics", sort: "rating", limit: 8 }),
    queryProducts({ category: "home-kitchen", sort: "reviews", limit: 8 }),
    queryProducts({ limit: 1 }),
  ]);

  return {
    deals: dealsRes.products,
    bestSellers: bestRes.products,
    electronicsPicks: electronicsRes.products,
    homePicks: homeRes.products,
    totalProducts: totalRes.total,
  };
}
