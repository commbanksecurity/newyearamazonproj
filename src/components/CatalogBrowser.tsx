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
    <div className="mx-auto max-w-[1500px] px-3 sm:px-5 py-4">
      {/* Results Top Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">
            {title}
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            {data.total > 0 ? (
              <>
                Showing{" "}
                <span className="font-semibold text-slate-900">
                  {startItem}–{endItem}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-900">
                  {data.total.toLocaleString()}
                </span>{" "}
                results
                {rawParams.q && (
                  <>
                    {" "}
                    for{" "}
                    <span className="font-bold text-amazon-teal-hover">
                      &ldquo;{rawParams.q}&rdquo;
                    </span>
                  </>
                )}
              </>
            ) : (
              "No matching products found"
            )}
            {subtitle && !rawParams.q && (
              <span className="hidden sm:inline text-slate-400">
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

      {/* Main Content: Sidebar + Grid */}
      <div className="flex flex-col lg:flex-row gap-4">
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
            <div className="rounded-md border border-slate-200 bg-white p-12 text-center shadow-sm">
              <p className="text-lg font-bold text-slate-900">
                No products matched your filters
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try broadening your price range, clearing brand filters, or
                searching another keyword.
              </p>
              <Link
                href="/products"
                className="mt-5 inline-block rounded-full bg-amazon-yellow px-6 py-2 text-sm font-semibold text-slate-900 hover:bg-amazon-yellow-hover"
              >
                Browse All 3,200+ Products
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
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
