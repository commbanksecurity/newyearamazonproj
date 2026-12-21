import React from "react";
import { queryProducts } from "@/lib/products";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { ProductQueryParams } from "@/types";

export const dynamic = "force-dynamic";

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getStr(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const sp = await searchParams;

  const rawParams: Record<string, string | undefined> = {
    q: getStr(sp.q) || getStr(sp.search),
    subcategory: getStr(sp.subcategory),
    brand: getStr(sp.brand),
    minPrice: getStr(sp.minPrice),
    maxPrice: getStr(sp.maxPrice),
    minRating: getStr(sp.minRating),
    deals: getStr(sp.deals),
    bestsellers: getStr(sp.bestsellers),
    sort: getStr(sp.sort),
    page: getStr(sp.page),
  };

  const data = await queryProducts({
    search: rawParams.q,
    subcategory: rawParams.subcategory,
    brand: rawParams.brand,
    minPrice: rawParams.minPrice ? Number(rawParams.minPrice) : undefined,
    maxPrice: rawParams.maxPrice ? Number(rawParams.maxPrice) : undefined,
    minRating: rawParams.minRating ? Number(rawParams.minRating) : undefined,
    dealsOnly: rawParams.deals === "true",
    bestSellersOnly: rawParams.bestsellers === "true",
    sort: (rawParams.sort as ProductQueryParams["sort"]) || "featured",
    page: rawParams.page ? Number(rawParams.page) : 1,
    limit: 24,
  });

  const title =
    rawParams.deals === "true"
      ? "Today's Deals"
      : rawParams.bestsellers === "true"
      ? "Popular Picks"
      : rawParams.q
      ? "Search Results"
      : "Full Catalogue";

  return (
    <CatalogBrowser
      basePath="/products"
      title={title}
      subtitle="Explore 3,200+ items across 14 Ozzy Buys departments"
      data={data}
      rawParams={rawParams}
    />
  );
}
