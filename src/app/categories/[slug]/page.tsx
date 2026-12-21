import React from "react";
import { notFound } from "next/navigation";
import { CATEGORY_MAP } from "@/lib/categories";
import { queryProducts } from "@/lib/products";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { ProductQueryParams } from "@/types";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getStr(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const category = CATEGORY_MAP.get(slug);
  if (!category) notFound();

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
    category: category.slug,
    subcategory: rawParams.subcategory,
    search: rawParams.q,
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

  return (
    <CatalogBrowser
      basePath={`/categories/${category.slug}`}
      title={
        rawParams.subcategory
          ? `${category.name} › ${rawParams.subcategory}`
          : category.name
      }
      subtitle={category.tagline}
      categorySlug={category.slug}
      data={data}
      rawParams={rawParams}
    />
  );
}
