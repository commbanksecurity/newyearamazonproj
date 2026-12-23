"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react";
import { Product } from "@/types";
import { ProductImage } from "@/components/ProductImage";
import { useCart } from "@/context/CartContext";
import { getProductSizing } from "@/lib/sizing";

export function ProductGallery({ product }: { product: Product }) {
  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : [product.image_url];
  const [selectedIdx, setSelectedIdx] = useState(0);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50">
        <ProductImage
          src={gallery[selectedIdx] || product.image_url}
          alt={product.name}
          priority
          className="aspect-square w-full"
        />
      </div>

      {gallery.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
          {gallery.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`overflow-hidden rounded-xl border-2 bg-white transition-all ${
                selectedIdx === idx
                  ? "border-ozzy-primary ring-2 ring-emerald-500/20"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <ProductImage
                src={img}
                alt={`${product.name} angle ${idx + 1}`}
                className="aspect-square w-full"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductBuyBox({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();
  const sizing = getProductSizing(product);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const maxQty = Math.min(10, product.stock);

  const requireSize = (): boolean => {
    if (sizing && !selectedSize) {
      setSizeError(true);
      return false;
    }
    setSizeError(false);
    return true;
  };

  const handleAddToCart = () => {
    if (!requireSize()) return;
    addItem(product, quantity, selectedSize ?? undefined);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const handleBuyNow = () => {
    if (!requireSize()) return;
    const sizeParam = selectedSize
      ? `&size=${encodeURIComponent(selectedSize)}`
      : "";
    router.push(
      `/checkout?buyNow=${encodeURIComponent(product.id)}&qty=${quantity}${sizeParam}`
    );
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
      {/* Stock & Delivery */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/80 px-2.5 py-1 font-semibold text-ozzy-primary">
          <span className="h-2 w-2 rounded-full bg-emerald-600" />
          In Stock ({product.stock} ready to dispatch)
        </span>
        <span className="text-slate-500 font-medium">
          Dispatches from Ozzy Buys
        </span>
      </div>

      {/* Australian Size Selector (Garments, Shoes, and Sized Gear) */}
      {sizing && (
        <fieldset
          className={`rounded-xl border bg-white p-3.5 transition-colors ${
            sizeError
              ? "border-rose-400 ring-2 ring-rose-100"
              : "border-slate-200"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <legend className="flex items-center gap-1.5 text-xs font-bold text-ozzy-ink">
              <Ruler className="h-3.5 w-3.5 text-ozzy-primary" aria-hidden="true" />
              <span>{sizing.label}</span>
              {selectedSize ? (
                <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-ozzy-primary">
                  {selectedSize}
                </span>
              ) : (
                <span className="text-[11px] font-medium text-rose-600">
                  * Required
                </span>
              )}
            </legend>
          </div>

          <div
            role="radiogroup"
            aria-label={sizing.label}
            className="flex flex-wrap gap-2"
          >
            {sizing.sizes.map((size) => {
              const isSelected = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setSelectedSize(size);
                    setSizeError(false);
                  }}
                  className={`min-w-[44px] rounded-lg border px-3 py-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ozzy-primary focus-visible:ring-offset-1 ${
                    isSelected
                      ? "border-ozzy-primary bg-ozzy-primary text-white shadow-xs"
                      : "border-slate-200 bg-slate-50/70 text-ozzy-ink hover:border-ozzy-primary hover:bg-emerald-50/50"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
            {sizing.guide}
          </p>

          {sizeError && (
            <p
              role="alert"
              className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-rose-700"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Please select a size before continuing.
            </p>
          )}
        </fieldset>
      )}

      {/* Quantity Stepper */}
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
        <span className="text-xs font-semibold text-slate-600">Quantity</span>
        <div className="inline-flex items-center gap-3">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[24px] text-center text-sm font-bold text-ozzy-ink">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={quantity >= maxQty}
            onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Primary Action Buttons */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleAddToCart}
          className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 px-4 text-sm font-semibold shadow-xs transition-all ${
            added
              ? "bg-emerald-600 text-white"
              : "bg-ozzy-primary text-white hover:bg-ozzy-primary-hover"
          }`}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" /> Added to Bag
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" /> Add to Bag
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 px-4 text-sm font-semibold text-white shadow-xs hover:bg-slate-800 transition-colors"
        >
          <Zap className="h-4 w-4 text-amber-300" /> Express Buy Now
        </button>
      </div>

      {/* Delivery & Assurance List */}
      <div className="grid grid-cols-1 gap-2 border-t border-slate-200 pt-3.5 text-xs text-slate-600 sm:grid-cols-3">
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 text-ozzy-primary shrink-0" />
          <span>Free AU delivery $100+</span>
        </div>
        <div className="flex items-center gap-2">
          <RotateCcw className="h-4 w-4 text-ozzy-primary shrink-0" />
          <span>30-day easy returns</span>
        </div>
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-ozzy-primary shrink-0" />
          <span>Stripe secured</span>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-ozzy-primary shrink-0" />
        <span>
          Backed by the Ozzy Buys Buyer Guarantee · International delivery
          available
        </span>
      </div>
    </div>
  );
}
