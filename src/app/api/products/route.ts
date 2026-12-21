import { NextRequest, NextResponse } from "next/server";
import { queryProducts } from "@/lib/products";
import { ProductQueryParams } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;

    const params: ProductQueryParams = {
      category: sp.get("category") || undefined,
      subcategory: sp.get("subcategory") || undefined,
      search: sp.get("search") || sp.get("q") || undefined,
      dealsOnly: sp.get("deals") === "true",
      bestSellersOnly: sp.get("bestsellers") === "true",
      brand: sp.get("brand") || undefined,
      minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      minRating: sp.get("minRating") ? Number(sp.get("minRating")) : undefined,
      sort: (sp.get("sort") as ProductQueryParams["sort"]) || "featured",
      page: sp.get("page") ? Number(sp.get("page")) : 1,
      limit: sp.get("limit") ? Number(sp.get("limit")) : 24,
    };

    const result = await queryProducts(params);
    return NextResponse.json(result);
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}
