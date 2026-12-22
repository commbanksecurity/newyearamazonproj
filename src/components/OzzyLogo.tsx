import React from "react";

interface OzzyLogoProps {
  compact?: boolean;
}

export function OzzyLogo({ compact = false }: OzzyLogoProps) {
  return (
    <div className="flex items-center gap-2.5 shrink-0 group">
      {/* Custom Smiley Shopping Bag wearing a Christmas Cap (no handle rope) */}
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-ozzy-primary shadow-sm group-hover:bg-ozzy-primary-hover transition-colors">
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-9 w-9 overflow-visible"
          aria-hidden="true"
        >
          {/* Shopping Bag Body */}
          <path
            d="M10.2 16.8H29.8L31.2 32.4C31.3 33.6 30.36 34.6 29.15 34.6H10.85C9.64 34.6 8.7 33.6 8.8 32.4L10.2 16.8Z"
            fill="#FFFFFF"
          />

          {/* Centered Smiley Face: 2 Eye Dots + Happy Smile */}
          <circle cx="15.8" cy="23.4" r="1.55" fill="#0F5132" />
          <circle cx="24.2" cy="23.4" r="1.55" fill="#0F5132" />
          <path
            d="M15.2 27.6C16.5 29.8 18.2 30.7 20 30.7C21.8 30.7 23.5 29.8 24.8 27.6"
            stroke="#0F5132"
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />

          {/* Christmas Cap perched cleanly on top of the bag (no bag rope) */}
          <path
            d="M9.8 16C11.3 7.8 17.8 4.4 25.1 5.9C28.5 6.6 31.1 8.7 32.2 11.4C28.5 10.3 26.6 12 26.4 16H9.8Z"
            fill="#DC2626"
          />
          {/* Fluffy White Brim */}
          <rect
            x="8.6"
            y="14.3"
            width="19.8"
            height="3.6"
            rx="1.8"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="0.7"
          />
          {/* Fluffy White Pom-Pom */}
          <circle
            cx="32.4"
            cy="11.7"
            r="2.7"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="0.7"
          />
        </svg>
      </div>

      {/* Wordmark */}
      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-1.5">
          <span className="text-xl font-extrabold tracking-tight text-ozzy-ink">
            Ozzy <span className="text-ozzy-primary">Buys</span>
          </span>
          {!compact && (
            <span className="rounded-md bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-ozzy-primary">
              AU
            </span>
          )}
        </div>
        {!compact && (
          <span className="mt-0.5 text-[10px] font-medium tracking-wide text-slate-400">
            AUSTRALIAN MARKETPLACE
          </span>
        )}
      </div>
    </div>
  );
}
