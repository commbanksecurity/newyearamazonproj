import React from "react";

interface OzzyLogoProps {
  compact?: boolean;
}

export function OzzyLogo({ compact = false }: OzzyLogoProps) {
  return (
    <div className="flex items-center gap-2.5 shrink-0 group">
      {/* Custom Shopping Bag + Christmas Hat SVG Icon */}
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-ozzy-primary shadow-sm group-hover:bg-ozzy-primary-hover transition-colors">
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-9 w-9 overflow-visible"
          aria-hidden="true"
        >
          {/* Shopping Bag Handle */}
          <path
            d="M15 17V14.5C15 11.74 17.24 9.5 20 9.5C22.76 9.5 25 11.74 25 14.5V17"
            stroke="#FDE68A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Shopping Bag Body */}
          <path
            d="M10.5 16.5H29.5L31 32.5C31.1 33.6 30.23 34.5 29.12 34.5H10.88C9.77 34.5 8.9 33.6 9 32.5L10.5 16.5Z"
            fill="#FFFFFF"
          />
          {/* Subtle bag fold smile */}
          <path
            d="M15.5 22C16.7 23.8 18.2 24.7 20 24.7C21.8 24.7 23.3 23.8 24.5 22"
            stroke="#0F5132"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Cute Tilted Santa / Christmas Hat perched on top-right corner */}
          <g transform="translate(15, 0) rotate(14 10 10)">
            {/* Red hat cone */}
            <path
              d="M3 13.5C4.5 6.8 9.2 3.2 15.8 4.4C17.8 4.8 19.6 6.2 20.4 7.8C17.6 7.5 15.8 8.7 15.2 13.5H3Z"
              fill="#DC2626"
            />
            {/* White fluffy brim */}
            <rect x="1.8" y="12.2" width="14.6" height="3.2" rx="1.6" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.6" />
            {/* White pom-pom */}
            <circle cx="20.6" cy="8.2" r="2.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.6" />
          </g>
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
