"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Lock, RotateCcw, ShieldCheck, ShoppingCart, Truck, Zap } from "lucide-react";
import { Product } from "@/types";
import { ProductImage } from "@/components/ProductImage";
import { useCart } from "@/context/CartContext";

export function ProductGallery({ product }: { product: Product }) {
  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : [product.image_url];
  const [selectedIdx, setSelectedIdx] = useState(0);

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-visible">
        {gallery.map((img, idx) => (
          <button
            key={`${img}-${idx}`}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={`h-16 w-16 shrink-0 overflow-hidden rounded border-2 transition-all ${
              selectedIdx === idx
                ? "border-amazon-orange ring-2 ring-amazon-orange/30"
                : "border-slate-200 hover:border-slate-400"
            }`}
          >
            <ProductImage
              src={img}
              alt={`${product.name} view ${idx + 1}`}
              className="h-full w-full"
            />
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden rounded-lg border border-slate-200 bg-white">
        <ProductImage
          src={gallery[selectedIdx] || product.image_url}
          alt={product.name}
          priority
          className="aspect-square w-full"
        />
      </div>
    </div>
  );
}

export function ProductBuyBox({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const whole = Math.floor(product.price);
  const cents = Math.round((product.price - whole) * 100)
    .toString()
    .padStart(2, "0");

  const handleAddToCart = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const handleBuyNow = () => {
    router.push(`/checkout?buyNow=${encodeURIComponent(product.id)}&qty=${quantity}`);
  };

  return (
    <div className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm sticky top-[108px]">
      <div className="flex items-start font-bold text-slate-900">
        <span className="text-sm mt-1">$</span>
        <span className="text-3xl leading-none">{whole.toLocaleString()}</span>
        <span className="text-sm mt-1">{cents}</span>
      </div>

      {product.original_price && (
        <p className="mt-1 text-xs text-slate-500">
          List Price:{" "}
          <span className="line-through">
            ${product.original_price.toFixed(2)}
          </span>{" "}
          <span className="font-semibold text-amazon-deal">
            (Save ${(product.original_price - product.price).toFixed(2)})
          </span>
        </p>
      )}

      <div className="mt-3 space-y-1.5 text-xs text-slate-700">
        <div className="flex items-start gap-2">
          <Truck className="h-4 w-4 text-amazon-teal shrink-0 mt-0.5" />
          <p>
            <span className="font-semibold text-amazon-teal">FREE delivery</span>{" "}
            {product.is_prime ? (
              <>
                <span className="font-bold text-slate-900">Tomorrow</span> with{" "}
                <span className="font-extrabold italic text-[#00A8E1]">
                  prime
                </span>
              </>
            ) : (
              "on orders over $35"
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm pt-1">
          <span>In Stock</span>
          <span className="text-xs font-normal text-slate-500">
            ({product.stock} available)
          </span>
        </div>
      </div>

      {/* Quantity Selector */}
      <div className="mt-4">
        <label
          htmlFor="qty-select"
          className="block text-xs font-semibold text-slate-700 mb-1"
        >
          Quantity
        </label>
        <select
          id="qty-select"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 shadow-sm focus:border-amazon-orange focus:outline-none"
        >
          {Array.from({ length: Math.min(10, product.stock) }, (_, i) => i + 1).map(
            (n) => (
              <option key={n} value={n}>
                Qty: {n}
              </option>
            )
          )}
        </select>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 space-y-2.5">
        <button
          type="button"
          onClick={handleAddToCart}
          className={`flex w-full items-center justify-center gap-2 rounded-full py-2.5 px-4 text-sm font-semibold shadow-sm transition-colors ${
            added
              ? "bg-emerald-600 text-white"
              : "bg-amazon-yellow text-slate-900 hover:bg-amazon-yellow-hover border border-[#FCD200]"
          }`}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" /> Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" /> Add to Cart
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-amazon-amber py-2.5 px-4 text-sm font-semibold text-slate-900 shadow-sm hover:bg-amazon-amber-hover border border-[#FF8F00] transition-colors"
        >
          <Zap className="h-4 w-4" /> Buy Now (Guest Checkout)
        </button>
      </div>

      {/* Trust metadata */}
      <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <Lock className="h-3.5 w-3.5 text-slate-500" />
          <span>Secure transaction powered by Stripe</span>
        </div>
        <div className="flex items-center gap-2">
          <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
          <span>30-day hassle-free returns</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 text-slate-500" />
          <span>
            Ships from &amp; sold by <strong className="text-slate-800">MyAmazon</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
