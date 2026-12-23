"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ProductImage } from "@/components/ProductImage";
import { getProductSizing } from "@/lib/sizing";

const FREE_SHIPPING_THRESHOLD = 100;

export default function CartPage() {
  const {
    items,
    isHydrated,
    itemCount,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-[1760px] px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[820px] px-4 py-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-ozzy-primary">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-ozzy-ink">
            Your Ozzy Buys bag is empty
          </h1>
          <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
            Explore Today&apos;s Deals or browse over 3,200 quality products
            across 14 departments.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/products?deals=true"
              className="rounded-full bg-ozzy-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-ozzy-primary-hover transition-colors"
            >
              Shop Today&apos;s Deals
            </Link>
            <Link
              href="/products"
              className="rounded-full border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-ozzy-ink hover:bg-slate-50 transition-colors"
            >
              Explore Full Catalogue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const hasMissingSize = items.some((item) => {
    const sizing = getProductSizing({
      name: item.product.name,
      category_slug: item.product.category_slug,
      subcategory: item.product.subcategory ?? "",
    });
    return Boolean(sizing && !item.selectedSize);
  });

  return (
    <div className="mx-auto max-w-[1760px] px-4 sm:px-6 py-8">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ozzy-ink">
            Shopping Bag
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {itemCount} {itemCount === 1 ? "item" : "items"} ready for dispatch
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-slate-500 hover:text-ozzy-deal transition-colors"
        >
          Empty bag
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Bag Items */}
        <div className="lg:col-span-8 space-y-3.5">
          {items.map(({ product, quantity, selectedSize }) => {
            const sizing = getProductSizing({
              name: product.name,
              category_slug: product.category_slug,
              subcategory: product.subcategory ?? "",
            });
            const missingSize = Boolean(sizing && !selectedSize);
            return (
            <div
              key={`${product.id}::${selectedSize ?? ""}`}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 sm:flex-row shadow-2xs"
            >
              <Link
                href={`/products/${product.id}`}
                className="shrink-0 self-center sm:self-start"
              >
                <ProductImage
                  src={product.image_url}
                  alt={product.name}
                  className="h-32 w-32 rounded-xl border border-slate-100"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-between">
                <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
                  <div className="max-w-xl">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {product.brand}
                    </p>
                    <Link
                      href={`/products/${product.id}`}
                      className="mt-0.5 block text-sm sm:text-base font-bold text-ozzy-ink hover:text-ozzy-primary line-clamp-2"
                    >
                      {product.name}
                    </Link>
                    {selectedSize && (
                      <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-ozzy-primary">
                        <Ruler className="h-3 w-3" aria-hidden="true" />
                        <span>Size: {selectedSize}</span>
                      </div>
                    )}
                    {missingSize && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-rose-700">
                        <span className="inline-flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Please select a size for this item
                        </span>
                        <Link
                          href={`/products/${product.id}`}
                          className="underline text-ozzy-primary hover:text-ozzy-primary-hover"
                        >
                          Choose size
                        </Link>
                      </div>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-semibold text-ozzy-primary">
                        In Stock
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500">
                        {product.is_prime
                          ? "Fast Express AU Dispatch"
                          : "Standard AU Delivery"}
                      </span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-lg font-extrabold text-ozzy-ink">
                      ${(product.price * quantity).toFixed(2)}
                    </p>
                    {quantity > 1 && (
                      <p className="text-xs text-slate-400">
                        ${product.price.toFixed(2)} each
                      </p>
                    )}
                  </div>
                </div>

                {/* Quantity & Remove */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3">
                  <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-0.5">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() =>
                        updateQuantity(product.id, quantity - 1, selectedSize)
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-700 hover:bg-white transition-colors"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[32px] text-center text-xs font-bold text-ozzy-ink">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={quantity >= 20}
                      onClick={() =>
                        updateQuantity(product.id, quantity + 1, selectedSize)
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-700 hover:bg-white transition-colors disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(product.id, selectedSize)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-ozzy-deal transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            </div>
            );
          })}
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sticky top-[132px] space-y-5">
            <h2 className="text-base font-bold text-ozzy-ink">Order Summary</h2>

            {remainingForFreeShipping === 0 ? (
              <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 p-3.5 text-xs text-ozzy-primary border border-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Your order qualifies for{" "}
                  <strong>Free Delivery all over Australia!</strong>
                </span>
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600 border border-slate-200">
                <div className="flex items-center gap-2 font-medium">
                  <Truck className="h-4 w-4 text-ozzy-primary shrink-0" />
                  <span>
                    Add <strong>${remainingForFreeShipping.toFixed(2)}</strong>{" "}
                    more for Free Delivery all over Australia ($100+)
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-ozzy-primary transition-all"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>
                  Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
                </span>
                <span className="font-semibold text-ozzy-ink">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery</span>
                <span className="font-semibold text-ozzy-primary">
                  {remainingForFreeShipping === 0 ? "FREE" : "Calculated next"}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              {hasMissingSize ? (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
                >
                  Select a size for all garments, shoes, or sized items before
                  checking out.
                </div>
              ) : (
                <Link
                  href="/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-ozzy-primary py-3 text-sm font-semibold text-white shadow-xs hover:bg-ozzy-primary-hover transition-colors"
                >
                  Proceed to Guest Checkout <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              <Link
                href="/products"
                className="block w-full rounded-xl border border-slate-200 py-2.5 text-center text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
