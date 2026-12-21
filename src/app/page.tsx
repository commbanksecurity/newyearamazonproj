import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Truck, Zap } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { getHomeShowcase } from "@/lib/products";
import { ProductCarousel } from "@/components/ProductCarousel";
import { ProductImage } from "@/components/ProductImage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { deals, bestSellers, electronicsPicks, homePicks, totalProducts } =
    await getHomeShowcase();

  const featuredCards = [
    {
      title: "Upgrade Your Tech",
      items: CATEGORIES.slice(0, 2),
      cta: "Shop Electronics & Computers",
      href: "/categories/electronics",
    },
    {
      title: "Refresh Your Home",
      items: [CATEGORIES[2], CATEGORIES[6]],
      cta: "Explore Home & Lighting",
      href: "/categories/home-kitchen",
    },
    {
      title: "Style & Everyday Care",
      items: [CATEGORIES[3], CATEGORIES[4]],
      cta: "Shop Beauty & Apparel",
      href: "/categories/beauty",
    },
    {
      title: "Active & Outdoors",
      items: [CATEGORIES[5], CATEGORIES[9]],
      cta: "Shop Sports & Garden",
      href: "/categories/sports",
    },
  ];

  return (
    <div className="mx-auto max-w-[1500px] pb-6">
      {/* Amazon-Style Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#131921] via-[#232F3E] to-[#1a3a4a] text-white">
        <div className="mx-auto grid max-w-[1460px] grid-cols-1 items-center gap-6 px-4 sm:px-8 pt-8 pb-20 sm:pb-24 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amazon-orange/20 border border-amazon-orange/40 px-3 py-1 text-xs font-semibold text-amazon-orange mb-3">
              <Zap className="h-3.5 w-3.5" />
              Today&apos;s Deals · Up to 50% Off
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Shop{" "}
              <span className="text-amazon-orange">
                {totalProducts.toLocaleString()}+
              </span>{" "}
              Everyday Essentials &amp; Top Deals
            </h1>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-slate-300">
              Fast, lightweight shopping across 14 departments with instant
              guest checkout, real Stripe payments, and free shipping on orders
              over $35.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/products?deals=true"
                className="inline-flex items-center gap-2 rounded-full bg-amazon-yellow px-6 py-2.5 text-sm font-bold text-slate-900 shadow hover:bg-amazon-yellow-hover transition-colors"
              >
                Shop Today&apos;s Deals <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                Browse All Products
              </Link>
            </div>
          </div>

          <div className="hidden lg:grid lg:col-span-5 grid-cols-2 gap-3">
            {deals.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.id}`}
                className="group rounded-lg bg-white/10 p-2.5 backdrop-blur-sm border border-white/15 hover:bg-white/15 transition-colors"
              >
                <div className="relative">
                  <ProductImage
                    src={item.image_url}
                    alt={item.name}
                    priority
                    className="h-24 w-full rounded"
                  />
                  <span className="absolute left-1.5 top-1.5 rounded bg-amazon-deal px-1.5 py-0.5 text-[10px] font-bold text-white">
                    -{item.discount_percent}%
                  </span>
                </div>
                <p className="mt-2 line-clamp-1 text-xs font-semibold text-white">
                  {item.brand}
                </p>
                <p className="text-xs font-bold text-amazon-orange">
                  ${item.price.toFixed(2)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Overlapping Amazon 4-Card Department Grid */}
      <div className="relative z-10 -mt-12 sm:-mt-16 px-3 sm:px-5 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredCards.map((card) => (
            <div
              key={card.title}
              className="flex flex-col justify-between rounded-md bg-white p-4 shadow-md border border-slate-200/80"
            >
              <div>
                <h2 className="mb-3 text-base font-bold text-slate-900">
                  {card.title}
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {card.items.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/categories/${cat.slug}`}
                      className="group block"
                    >
                      <ProductImage
                        src={cat.image}
                        alt={cat.name}
                        className="h-28 w-full rounded group-hover:opacity-90"
                      />
                      <p className="mt-1.5 text-xs font-medium text-slate-800 group-hover:text-amazon-teal-hover line-clamp-1">
                        {cat.name}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
              <Link
                href={card.href}
                className="mt-4 inline-block text-xs font-semibold text-amazon-teal hover:text-amazon-teal-hover hover:underline"
              >
                {card.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* Value Props Strip */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-md bg-white p-4 border border-slate-200/80 shadow-sm text-xs">
          <div className="flex items-center gap-3">
            <Truck className="h-6 w-6 text-amazon-teal shrink-0" />
            <div>
              <p className="font-bold text-slate-900">
                FREE Shipping Over $35
              </p>
              <p className="text-slate-500">
                Fast delivery on thousands of Prime-eligible items
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-amazon-teal shrink-0" />
            <div>
              <p className="font-bold text-slate-900">
                Secure Stripe Guest Checkout
              </p>
              <p className="text-slate-500">
                No account needed — fill shipping details &amp; pay securely
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Sparkles className="h-6 w-6 text-amazon-teal shrink-0" />
            <div>
              <p className="font-bold text-slate-900">
                {totalProducts.toLocaleString()}+ Curated Products
              </p>
              <p className="text-slate-500">
                Lazy-loaded images &amp; instant search across 14 departments
              </p>
            </div>
          </div>
        </div>

        {/* Today's Deals Carousel */}
        <ProductCarousel
          title="Today's Deals"
          subtitle="Limited-time price drops across every department"
          viewAllHref="/products?deals=true"
          viewAllLabel="See all deals"
          products={deals}
        />

        {/* Best Sellers Carousel */}
        <ProductCarousel
          title="Best Sellers"
          subtitle="Most-reviewed customer favorites right now"
          viewAllHref="/products?bestsellers=true"
          viewAllLabel="Shop all best sellers"
          products={bestSellers}
        />

        {/* Shop All 14 Categories */}
        <section className="rounded-md bg-white p-4 sm:p-5 shadow-sm border border-slate-200/80">
          <div className="mb-4 flex items-baseline justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                Shop by Category
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Explore all 14 major Amazon-style departments
              </p>
            </div>
            <Link
              href="/products"
              className="text-sm font-medium text-amazon-teal hover:text-amazon-teal-hover hover:underline"
            >
              View full catalog
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="group flex flex-col items-center rounded-md border border-slate-200/80 p-2.5 text-center hover:border-amazon-orange hover:shadow-sm transition-all"
              >
                <ProductImage
                  src={cat.image}
                  alt={cat.name}
                  className="h-24 w-full rounded"
                />
                <span className="mt-2 text-xs font-semibold text-slate-800 group-hover:text-amazon-teal-hover line-clamp-2">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Recommendations: Electronics */}
        <ProductCarousel
          title="Top Rated in Electronics"
          subtitle="Headphones, speakers, cameras & smart watches"
          viewAllHref="/categories/electronics"
          viewAllLabel="Shop Electronics"
          products={electronicsPicks}
        />

        {/* Recommendations: Home & Kitchen */}
        <ProductCarousel
          title="Popular in Home & Kitchen"
          subtitle="Air fryers, espresso machines, cookware & cozy linens"
          viewAllHref="/categories/home-kitchen"
          viewAllLabel="Shop Home & Kitchen"
          products={homePicks}
        />
      </div>
    </div>
  );
}
