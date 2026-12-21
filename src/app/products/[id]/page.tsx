import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronRight } from "lucide-react";
import { getProductById, getRelatedProducts } from "@/lib/products";
import { StarRating } from "@/components/StarRating";
import {
  ProductBuyBox,
  ProductGallery,
} from "@/components/ProductDetailClient";
import { ProductCarousel } from "@/components/ProductCarousel";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

function formatSpecLabel(key: string): string {
  if (key === "Color / Finish") return "Colour / Finish";
  if (key === "ASIN") return "Product Code";
  return key;
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product, 8);

  return (
    <div className="mx-auto max-w-[1380px] px-4 sm:px-6 py-6 space-y-8">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
      >
        <Link href="/" className="hover:text-ozzy-primary transition-colors">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
        <Link
          href={`/categories/${product.category_slug}`}
          className="hover:text-ozzy-primary transition-colors"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
        <Link
          href={`/categories/${product.category_slug}?subcategory=${encodeURIComponent(
            product.subcategory
          )}`}
          className="hover:text-ozzy-primary transition-colors"
        >
          {product.subcategory}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
        <span className="font-semibold text-ozzy-ink">{product.brand}</span>
      </nav>

      {/* Main 2-Column Modern Retail Product Showcase */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-8 shadow-xs">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Product Gallery */}
          <div className="lg:col-span-5">
            <ProductGallery product={product} />
          </div>

          {/* Right: Info + Purchase Panel */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Brand & Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/categories/${product.category_slug}?brand=${encodeURIComponent(
                    product.brand
                  )}`}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-ozzy-primary transition-colors"
                >
                  {product.brand}
                </Link>
                {product.is_best_seller && (
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-ozzy-primary">
                    Popular in {product.subcategory}
                  </span>
                )}
                {product.is_deal && product.discount_percent > 0 && (
                  <span className="rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-bold text-ozzy-deal">
                    Save {product.discount_percent}% Today
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug text-ozzy-ink">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3">
                <StarRating
                  rating={product.rating}
                  reviewCount={product.review_count}
                  size="md"
                  showNumber
                />
                <span className="text-xs font-medium text-slate-400">·</span>
                <span className="text-xs font-medium text-slate-500">
                  {product.bought_past_month}
                </span>
              </div>

              {/* Price Display */}
              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ozzy-ink">
                  ${product.price.toFixed(2)}
                </span>
                {product.original_price && (
                  <>
                    <span className="text-base font-medium text-slate-400 line-through">
                      ${product.original_price.toFixed(2)}
                    </span>
                    <span className="rounded-lg bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-ozzy-deal">
                      You save $
                      {(product.original_price - product.price).toFixed(2)}
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm leading-relaxed text-slate-600">
                {product.description}
              </p>
            </div>

            <ProductBuyBox product={product} />
          </div>
        </div>
      </div>

      {/* Highlights & Specifications Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
          <h2 className="text-base font-bold text-ozzy-ink mb-4">
            Key Highlights
          </h2>
          <ul className="space-y-3 text-sm text-slate-600 leading-relaxed">
            {product.features.map((feat, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-ozzy-primary">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
          <h2 className="text-base font-bold text-ozzy-ink mb-4">
            Product Specifications
          </h2>
          <dl className="divide-y divide-slate-100 text-sm">
            {Object.entries(product.specs).map(([key, value]) => (
              <div key={key} className="flex justify-between gap-4 py-2.5">
                <dt className="font-medium text-slate-500">
                  {formatSpecLabel(key)}
                </dt>
                <dd className="text-right font-semibold text-ozzy-ink">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Related Products */}
      <ProductCarousel
        title={`More in ${product.subcategory}`}
        subtitle="Similar top-rated picks you might like"
        viewAllHref={`/categories/${product.category_slug}?subcategory=${encodeURIComponent(
          product.subcategory
        )}`}
        viewAllLabel={`View all ${product.subcategory}`}
        products={related}
      />
    </div>
  );
}
