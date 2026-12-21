import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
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

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product, 8);
  const whole = Math.floor(product.price);
  const cents = Math.round((product.price - whole) * 100)
    .toString()
    .padStart(2, "0");

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-5 py-4">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-1 text-xs text-slate-600"
      >
        <Link href="/" className="hover:underline hover:text-amazon-teal-hover">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <Link
          href={`/categories/${product.category_slug}`}
          className="hover:underline hover:text-amazon-teal-hover"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <Link
          href={`/categories/${product.category_slug}?subcategory=${encodeURIComponent(
            product.subcategory
          )}`}
          className="hover:underline hover:text-amazon-teal-hover"
        >
          {product.subcategory}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="text-slate-900 font-medium">{product.brand}</span>
      </nav>

      {/* Main 3-Column Amazon Product Layout */}
      <div className="rounded-lg bg-white p-4 sm:p-6 shadow-sm border border-slate-200">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Column 1: Gallery */}
          <div className="lg:col-span-5">
            <ProductGallery product={product} />
          </div>

          {/* Column 2: Core Product Details */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <Link
                href={`/categories/${product.category_slug}?brand=${encodeURIComponent(
                  product.brand
                )}`}
                className="text-xs font-semibold text-amazon-teal hover:text-amazon-teal-hover hover:underline"
              >
                Visit the {product.brand} Store
              </Link>
              <h1 className="mt-1 text-xl sm:text-2xl font-bold leading-snug text-slate-900">
                {product.name}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <StarRating
                  rating={product.rating}
                  reviewCount={product.review_count}
                  size="md"
                  showNumber
                />
                <span className="text-xs text-slate-500">
                  {product.bought_past_month}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {product.is_best_seller && (
                  <span className="rounded-sm bg-[#D14900] px-2 py-0.5 text-xs font-bold text-white">
                    #1 Best Seller in {product.subcategory}
                  </span>
                )}
                {product.is_deal && (
                  <span className="rounded-sm bg-amazon-deal px-2 py-0.5 text-xs font-bold text-white">
                    Limited time deal
                  </span>
                )}
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* Pricing Block */}
            <div>
              <div className="flex items-baseline gap-2">
                {product.discount_percent > 0 && (
                  <span className="text-2xl font-light text-amazon-deal">
                    -{product.discount_percent}%
                  </span>
                )}
                <span className="inline-flex items-start font-bold text-slate-900">
                  <span className="text-sm mt-1">$</span>
                  <span className="text-3xl leading-none">
                    {whole.toLocaleString()}
                  </span>
                  <span className="text-sm mt-1">{cents}</span>
                </span>
              </div>
              {product.original_price && (
                <p className="mt-1 text-xs text-slate-500">
                  List Price:{" "}
                  <span className="line-through">
                    ${product.original_price.toFixed(2)}
                  </span>
                </p>
              )}
              <p className="mt-1 text-xs text-slate-600">
                FREE Returns · Ships via Stripe Verified Guest Checkout
              </p>
            </div>

            <hr className="border-slate-200" />

            {/* About this item */}
            <div>
              <h2 className="text-sm font-bold text-slate-900 mb-2">
                About this item
              </h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700 leading-relaxed">
                {product.features.map((feat, idx) => (
                  <li key={idx}>{feat}</li>
                ))}
              </ul>
            </div>

            <hr className="border-slate-200" />

            {/* Description */}
            <div>
              <h2 className="text-sm font-bold text-slate-900 mb-1.5">
                Product Description
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {product.description}
              </p>
            </div>
          </div>

          {/* Column 3: Buy Box */}
          <div className="lg:col-span-3">
            <ProductBuyBox product={product} />
          </div>
        </div>

        {/* Technical Specifications Table */}
        <div className="mt-8 border-t border-slate-200 pt-6">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Product Information &amp; Technical Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 text-sm">
            {Object.entries(product.specs).map(([key, value]) => (
              <div
                key={key}
                className="flex border-b border-slate-200 py-2.5 gap-4"
              >
                <span className="w-40 shrink-0 font-semibold text-slate-600">
                  {key}
                </span>
                <span className="text-slate-900">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related Products */}
      <div className="mt-6">
        <ProductCarousel
          title={`Customers who viewed this also viewed in ${product.subcategory}`}
          viewAllHref={`/categories/${product.category_slug}?subcategory=${encodeURIComponent(
            product.subcategory
          )}`}
          viewAllLabel={`Shop all ${product.subcategory}`}
          products={related}
        />
      </div>
    </div>
  );
}
