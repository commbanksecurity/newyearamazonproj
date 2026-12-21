import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Gift,
  PartyPopper,
  RotateCcw,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Truck,
} from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { getHomeShowcase } from "@/lib/products";
import { ProductCarousel } from "@/components/ProductCarousel";
import { ProductImage } from "@/components/ProductImage";
import { HolidayCountdown } from "@/components/HolidayCountdown";

export const dynamic = "force-dynamic";

const HERO_PARTICLES = [
  { left: "6%", delay: "0s", duration: "10s", kind: "snow" },
  { left: "16%", delay: "2.2s", duration: "12s", kind: "star" },
  { left: "28%", delay: "1.1s", duration: "9.5s", kind: "snow" },
  { left: "42%", delay: "3.4s", duration: "11s", kind: "star" },
  { left: "55%", delay: "0.7s", duration: "10.5s", kind: "snow" },
  { left: "68%", delay: "2.8s", duration: "9s", kind: "star" },
  { left: "81%", delay: "1.6s", duration: "11.5s", kind: "snow" },
  { left: "92%", delay: "3.9s", duration: "10s", kind: "star" },
];

export default async function HomePage() {
  const { deals, bestSellers, electronicsPicks, homePicks, totalProducts } =
    await getHomeShowcase();

  const holidayQuickShops = [
    {
      badge: "Under $50",
      title: "Stocking Fillers & Secret Santa",
      desc: "Top-rated gifts that don't stretch the budget",
      href: "/products?maxPrice=50&sort=rating",
      accent: "bg-rose-50 text-ozzy-deal border-rose-200/80",
      icon: Gift,
    },
    {
      badge: "Tech Favourites",
      title: "Christmas Tech & Audio Gifts",
      desc: "Headphones, smart watches & speakers on sale",
      href: "/categories/electronics?deals=true",
      accent: "bg-emerald-50 text-ozzy-primary border-emerald-200/80",
      icon: Sparkles,
    },
    {
      badge: "Festive Hosting",
      title: "Christmas Kitchen & Entertaining",
      desc: "Air fryers, espresso machines & dining upgrades",
      href: "/categories/home-kitchen?deals=true",
      accent: "bg-amber-50 text-amber-800 border-amber-200/80",
      icon: Snowflake,
    },
    {
      badge: "New Year Ready",
      title: "Fresh Start Fitness & Home Office",
      desc: "Kick off the New Year strong with daily savings",
      href: "/categories/sports?deals=true",
      accent: "bg-sky-50 text-sky-800 border-sky-200/80",
      icon: PartyPopper,
    },
  ];

  const curatedCollections = [
    {
      title: "Tech & Computing",
      caption: "Headphones, laptops & smart essentials",
      items: [CATEGORIES[0], CATEGORIES[1]],
      href: "/categories/electronics",
    },
    {
      title: "Home & Lighting",
      caption: "Kitchen favourites, linens & warm lighting",
      items: [CATEGORIES[2], CATEGORIES[6]],
      href: "/categories/home-kitchen",
    },
    {
      title: "Beauty & Style",
      caption: "Skincare, apparel & everyday accessories",
      items: [CATEGORIES[3], CATEGORIES[4]],
      href: "/categories/beauty",
    },
    {
      title: "Active & Outdoors",
      caption: "Fitness gear, camping & backyard living",
      items: [CATEGORIES[5], CATEGORIES[9]],
      href: "/categories/sports",
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6 space-y-10">
      {/* Light Festive Christmas & New Year Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-200/70 bg-gradient-to-br from-emerald-50/90 via-white to-rose-50/75 p-6 sm:p-10 lg:p-12 shadow-xs">
        {/* Subtle Decorative Snowflakes & Champagne-Gold Stars */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-rose-200/25 blur-3xl" />
          <div className="absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-200/30 blur-3xl" />
          {HERO_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="holiday-particle absolute -top-6 select-none"
              style={
                {
                  left: p.left,
                  "--fall-delay": p.delay,
                  "--fall-duration": p.duration,
                } as React.CSSProperties
              }
            >
              {p.kind === "snow" ? (
                <Snowflake className="h-4 w-4 text-emerald-700/20" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-amber-500/35" />
              )}
            </span>
          ))}
        </div>

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/95 px-3.5 py-1.5 text-xs font-bold text-ozzy-deal shadow-2xs">
              <Gift className="h-3.5 w-3.5" />
              Christmas &amp; New Year Event · Up to 50% Off
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-ozzy-ink leading-[1.12]">
              Christmas gifts &amp;{" "}
              <span className="text-ozzy-primary">New Year savings</span>,{" "}
              <span className="text-ozzy-deal">delivered fast.</span>
            </h1>

            <p className="max-w-lg text-sm sm:text-base leading-relaxed text-slate-600">
              Celebrate the festive season with{" "}
              <strong className="text-ozzy-ink">
                {totalProducts.toLocaleString()}+ curated products
              </strong>{" "}
              on Ozzy Buys. Wrap up last-minute Christmas presents or get ready
              for the New Year with <strong>2-day holiday express delivery</strong>{" "}
              and free delivery over $100 all over Australia.
            </p>

            {/* Live Christmas / New Year Countdown */}
            <HolidayCountdown />

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products?deals=true"
                className="inline-flex items-center gap-2 rounded-full bg-ozzy-deal px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-rose-800 transition-colors"
              >
                <Gift className="h-4 w-4" /> Shop Holiday Deals{" "}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-ozzy-ink hover:border-ozzy-primary/40 hover:bg-emerald-50/40 transition-colors"
              >
                Explore Full Catalogue
              </Link>
            </div>
          </div>

          {/* Right: Festive Featured Deals Mosaic */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-3.5">
            {deals.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.id}`}
                className="group rounded-2xl border border-slate-200/80 bg-white/95 p-3 shadow-xs hover:border-rose-200 hover:shadow-md transition-all"
              >
                <div className="relative overflow-hidden rounded-xl bg-slate-50">
                  <ProductImage
                    src={item.image_url}
                    alt={item.name}
                    priority
                    className="h-32 sm:h-36 w-full transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-ozzy-deal px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                    <Gift className="h-2.5 w-2.5" /> Save {item.discount_percent}%
                  </span>
                </div>
                <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {item.brand}
                </p>
                <p className="line-clamp-1 text-xs sm:text-sm font-semibold text-ozzy-ink group-hover:text-ozzy-primary">
                  {item.name}
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-sm font-extrabold text-ozzy-ink">
                    ${item.price.toFixed(2)}
                  </span>
                  {item.original_price && (
                    <span className="text-[11px] text-slate-400 line-through">
                      ${item.original_price.toFixed(2)}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Festive Gift Guide & New Year Quick-Shop Cards */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ozzy-ink">
              Festive Gift Guide &amp; New Year Picks
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Curated seasonal shortcuts for Christmas gifting and New Year goals
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {holidayQuickShops.map(({ badge, title, desc, href, accent, icon: Icon }) => (
            <Link
              key={title}
              href={href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs hover:border-emerald-200 hover:shadow-md transition-all"
            >
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${accent}`}
                >
                  <Icon className="h-3.5 w-3.5" /> {badge}
                </span>
                <h3 className="mt-3 text-base font-bold text-ozzy-ink group-hover:text-ozzy-primary transition-colors">
                  {title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  {desc}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ozzy-primary">
                Shop now <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Christmas & New Year Deals Carousel */}
      <ProductCarousel
        title="Christmas & New Year Deals"
        subtitle="Festive price drops & Boxing Day savings across Australia"
        viewAllHref="/products?deals=true"
        viewAllLabel="See all holiday deals"
        products={deals}
      />

      {/* Australian Marketplace Value Strip */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Truck,
            title: "2-Day Holiday Delivery",
            desc: "Fast 2-day holiday shipping · Free delivery over $100 all over Australia",
          },
          {
            icon: ShieldCheck,
            title: "Secure Guest Checkout",
            desc: "No sign-up needed — fast Stripe-backed checkout",
          },
          {
            icon: RotateCcw,
            title: "30-Day Holiday Returns",
            desc: "Peace of mind on every Christmas & New Year gift",
          },
          {
            icon: Sparkles,
            title: `${totalProducts.toLocaleString()}+ Curated Items`,
            desc: "Top brands across 14 everyday categories",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-ozzy-primary">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-ozzy-ink">{title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Popular Picks Carousel */}
      <ProductCarousel
        title="Popular Across Australia"
        subtitle="Most-gifted & top-rated customer favourites right now"
        viewAllHref="/products?bestsellers=true"
        viewAllLabel="Shop popular picks"
        products={bestSellers}
      />

      {/* Curated Collections Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ozzy-ink">
              Curated Collections
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Hand-picked departments for home, work, and lifestyle
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {curatedCollections.map((col) => (
            <div
              key={col.title}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs hover:shadow-md transition-shadow"
            >
              <div>
                <h3 className="text-base font-bold text-ozzy-ink">
                  {col.title}
                </h3>
                <p className="text-xs text-slate-500 mb-3.5">{col.caption}</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {col.items.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/categories/${cat.slug}`}
                      className="group block"
                    >
                      <ProductImage
                        src={cat.image}
                        alt={cat.name}
                        className="h-28 w-full rounded-xl group-hover:opacity-90"
                      />
                      <p className="mt-1.5 text-xs font-semibold text-slate-700 group-hover:text-ozzy-primary line-clamp-1">
                        {cat.name}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              <Link
                href={col.href}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ozzy-primary hover:underline"
              >
                Explore collection <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* All 14 Departments Grid */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-2xs">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ozzy-ink">
              Shop by Department
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Explore all 14 Ozzy Buys categories
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-xs font-semibold text-ozzy-primary hover:underline"
          >
            View full catalogue <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="group flex flex-col items-center rounded-2xl border border-slate-100 bg-slate-50/70 p-2.5 text-center hover:border-emerald-200 hover:bg-emerald-50/40 transition-all"
            >
              <ProductImage
                src={cat.image}
                alt={cat.name}
                className="h-24 w-full rounded-xl"
              />
              <span className="mt-2.5 text-xs font-semibold text-slate-700 group-hover:text-ozzy-primary line-clamp-2">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Electronics Shelf */}
      <ProductCarousel
        title="Top Rated in Electronics"
        subtitle="Wireless audio, smart watches, cameras & accessories"
        viewAllHref="/categories/electronics"
        viewAllLabel="Shop Electronics"
        products={electronicsPicks}
      />

      {/* Home & Kitchen Shelf */}
      <ProductCarousel
        title="Home & Kitchen Favourites"
        subtitle="Appliances, cookware, coffee gear & everyday comfort"
        viewAllHref="/categories/home-kitchen"
        viewAllLabel="Shop Home & Kitchen"
        products={homePicks}
      />
    </div>
  );
}
