"use client";

import React, { useEffect, useRef, useState } from "react";
import { Package } from "lucide-react";

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function ProductImage({
  src,
  alt,
  className = "",
  priority = false,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setFailed(true);
    }
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 ${className}`}
      >
        <Package className="h-10 w-10 mb-1 opacity-60" />
        <span className="text-[11px] font-medium px-2 text-center line-clamp-1">
          {alt}
        </span>
      </div>
    );
  }

  // Studio e-commerce product images look sharpest uncropped on pure white
  const isStudioProductShot =
    src.includes("m.media-amazon.com") ||
    src.includes("ssl-images-amazon.com") ||
    src.includes("gstatic.com") ||
    src.includes("googleusercontent.com");

  return (
    <div
      className={`relative overflow-hidden ${
        isStudioProductShot ? "bg-white p-2" : "bg-slate-100"
      } ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        onError={() => setFailed(true)}
        className={`h-full w-full ${
          isStudioProductShot ? "object-contain" : "object-cover"
        }`}
      />
    </div>
  );
}
