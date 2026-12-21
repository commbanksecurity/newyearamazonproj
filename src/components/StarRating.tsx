import React from "react";
import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: "sm" | "md";
  showNumber?: boolean;
}

export function StarRating({
  rating,
  reviewCount,
  size = "sm",
  showNumber = false,
}: StarRatingProps) {
  const iconClass = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  const rounded = Math.round(rating * 2) / 2;

  return (
    <div className="flex items-center gap-1">
      {showNumber && (
        <span className="text-sm font-medium text-slate-800 mr-0.5">
          {rating.toFixed(1)}
        </span>
      )}
      <div
        className="flex items-center"
        aria-label={`${rating.toFixed(1)} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rounded >= star;
          const half = !filled && rounded >= star - 0.5;
          return (
            <span key={star} className="relative inline-block">
              <Star
                className={`${iconClass} ${
                  filled
                    ? "fill-[#FFA41C] text-[#FFA41C]"
                    : "fill-slate-200 text-slate-300"
                }`}
              />
              {half && (
                <span className="absolute inset-0 overflow-hidden w-1/2">
                  <Star
                    className={`${iconClass} fill-[#FFA41C] text-[#FFA41C]`}
                  />
                </span>
              )}
            </span>
          );
        })}
      </div>
      {typeof reviewCount === "number" && (
        <span className="text-xs text-amazon-teal hover:text-amazon-teal-hover">
          {reviewCount.toLocaleString()}
        </span>
      )}
    </div>
  );
}
