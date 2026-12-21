"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ProductImage } from "@/components/ProductImage";

const FREE_SHIPPING_THRESHOLD = 35;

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
      <div className="mx-auto max-w-[1300px] px-4 py-12">
        <div className="h-64 animate-pulse rounded-lg bg-white" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-10">
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
          <ShoppingCart className="mx-auto h-14 w-14 text-slate-300" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Your MyAmazon Cart is empty
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Explore Today&apos;s Deals or browse 3,200+ items across 14
            departments.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/products?deals=true"
              className="rounded-full bg-amazon-yellow px-6 py-2.5 text-sm font-bold text-slate-900 hover:bg-amazon-yellow-hover"
            >
              Shop Today&apos;s Deals
            </Link>
            <Link
              href="/products"
              className="rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Browse All Products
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

  return (
    <div className="mx-auto max-w-[1360px] px-3 sm:px-5 py-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Cart Items */}
        <div className="lg:col-span-9 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-baseline justify-between border-b border-slate-200 pb-3">
            <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-medium text-amazon-teal hover:text-amazon-teal-hover hover:underline"
            >
              Clear cart
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex flex-col gap-4 py-5 sm:flex-row"
              >
                <Link
                  href={`/products/${product.id}`}
                  className="shrink-0 self-center sm:self-start"
                >
                  <ProductImage
                    src={product.image_url}
                    alt={product.name}
                    className="h-36 w-36 rounded-md border border-slate-100"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
                    <div className="max-w-xl">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {product.brand}
                      </p>
                      <Link
                        href={`/products/${product.id}`}
                        className="mt-0.5 block text-base font-semibold text-slate-900 hover:text-amazon-teal-hover line-clamp-2"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1 text-xs font-semibold text-emerald-700">
                        In Stock
                      </p>
                      {product.is_prime && (
                        <p className="mt-0.5 text-xs text-slate-600">
                          <span className="font-extrabold italic text-[#00A8E1]">
                            prime
                          </span>{" "}
                          FREE delivery
                        </p>
                      )}
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-lg font-bold text-slate-900">
                        ${(product.price * quantity).toFixed(2)}
                      </p>
                      {quantity > 1 && (
                        <p className="text-xs text-slate-500">
                          ${product.price.toFixed(2)} each
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <div className="inline-flex items-center rounded-full border-2 border-amazon-yellow bg-slate-50">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        className="px-2.5 py-1 text-slate-800 hover:bg-slate-200 rounded-l-full"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[32px] text-center text-sm font-bold text-slate-900">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={quantity >= 20}
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        className="px-2.5 py-1 text-slate-800 hover:bg-slate-200 rounded-r-full disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-amazon-teal hover:text-amazon-deal"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-4 text-right text-lg">
            Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"}):{" "}
            <span className="font-bold text-slate-900">
              ${subtotal.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Right: Checkout Summary */}
        <div className="lg:col-span-3">
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sticky top-[108px]">
            {remainingForFreeShipping === 0 ? (
              <div className="mb-4 flex items-start gap-2 rounded-md bg-emerald-50 p-3 text-xs text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Your order qualifies for <strong>FREE Shipping!</strong>
                </span>
              </div>
            ) : (
              <div className="mb-4 rounded-md bg-slate-50 p-3 text-xs text-slate-700 border border-slate-200">
                <div className="flex items-center gap-1.5 font-medium">
                  <Truck className="h-4 w-4 text-amazon-teal shrink-0" />
                  <span>
                    Add <strong>${remainingForFreeShipping.toFixed(2)}</strong>{" "}
                    for FREE shipping
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full bg-amazon-teal transition-all"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            <p className="text-base text-slate-900">
              Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"}):{" "}
              <strong className="text-xl">${subtotal.toFixed(2)}</strong>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Taxes and shipping finalized at guest checkout.
            </p>

            <Link
              href="/checkout"
              className="mt-4 block w-full rounded-full bg-amazon-yellow py-2.5 text-center text-sm font-bold text-slate-900 shadow-sm hover:bg-amazon-yellow-hover border border-[#FCD200] transition-colors"
            >
              Proceed to Guest Checkout
            </Link>

            <Link
              href="/products"
              className="mt-2.5 block w-full rounded-full border border-slate-300 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
