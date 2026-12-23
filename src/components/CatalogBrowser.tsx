import React from "react";
import Link from "next/link";
import { PaginatedProducts } from "@/types";
import { FilterSidebar } from "@/components/FilterSidebar";
import { ProductCard } from "@/components/ProductCard";
import { Pagination } from "@/components/Pagination";
import { SortSelect } from "@/components/SortSelect";

interface CatalogBrowserProps {
  basePath: string;
  title: string;
  subtitle?: string;
  categorySlug?: string;
  data: PaginatedProducts;
  rawParams: Record<string, string | undefined>;
}

export function CatalogBrowser({
  basePath,
  title,
  subtitle,
  categorySlug,
  data,
  rawParams,
}: CatalogBrowserProps) {
  const startItem = data.total === 0 ? 0 : (data.page - 1) * data.limit + 1;
  const endItem = Math.min(data.page * data.limit, data.total);

  return (
    <div className="mx-auto max-w-[1760px] px-4 sm:px-6 py-6">
      {/* Clean Editorial Results Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ozzy-ink">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {data.total > 0 ? (
              <>
                Showing{" "}
                <span className="font-semibold text-ozzy-ink">
                  {startItem}–{endItem}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-ozzy-ink">
                  {data.total.toLocaleString()}
                </span>{" "}
                items
                {rawParams.q && (
                  <>
                    {" "}
                    matching{" "}
                    <span className="font-bold text-ozzy-primary">
                      &ldquo;{rawParams.q}&rdquo;
                    </span>
                  </>
                )}
              </>
            ) : (
              "No matching items found"
            )}
            {subtitle && !rawParams.q && (
              <span className="hidden md:inline text-slate-400">
                {" "}
                · {subtitle}
              </span>
            )}
          </p>
        </div>

        <SortSelect
          basePath={basePath}
          currentSort={rawParams.sort || "featured"}
          searchParams={rawParams}
        />
      </div>

      {/* Sidebar + Product Grid */}
      <div className="flex flex-col lg:flex-row gap-6">
        <FilterSidebar
          basePath={basePath}
          currentCategory={categorySlug}
          currentSubcategory={rawParams.subcategory}
          currentSearch={rawParams.q}
          currentBrand={rawParams.brand}
          currentMinPrice={rawParams.minPrice}
          currentMaxPrice={rawParams.maxPrice}
          currentMinRating={rawParams.minRating}
          currentDeals={rawParams.deals === "true"}
          currentBestSellers={rawParams.bestsellers === "true"}
          currentSort={rawParams.sort}
          availableBrands={data.brands}
        />

        <div className="flex-1 min-w-0">
          {data.products.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center shadow-xs">
              <p className="text-lg font-bold text-ozzy-ink">
                No products matched your selected filters
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                Try adjusting your price range, clearing brand filters, or
                searching another term.
              </p>
              <Link
                href="/products"
                className="mt-6 inline-block rounded-full bg-ozzy-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-ozzy-primary-hover transition-colors"
              >
                Explore Full Catalogue
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {data.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <Pagination
                basePath={basePath}
                currentPage={data.page}
                totalPages={data.totalPages}
                searchParams={rawParams}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
