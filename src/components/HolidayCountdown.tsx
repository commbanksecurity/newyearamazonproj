"use client";

import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

interface CountdownState {
  label: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeCountdown(): CountdownState {
  const now = new Date();
  const year = now.getFullYear();

  const christmas = new Date(year, 11, 25, 0, 0, 0); // Dec 25
  const newYear = new Date(year + 1, 0, 1, 0, 0, 0); // Jan 1 next year

  let target = newYear;
  let label = `New Year ${year + 1} Countdown`;

  if (now < christmas) {
    target = christmas;
    label = "Christmas Day Countdown";
  }

  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { label, days, hours, minutes, seconds };
}

export function HolidayCountdown() {
  const [time, setTime] = useState<CountdownState | null>(null);

  useEffect(() => {
    setTime(computeCountdown());
    const id = setInterval(() => {
      setTime(computeCountdown());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  if (!time) {
    return (
      <div className="h-[58px] w-64 animate-pulse rounded-2xl bg-white/70 border border-amber-200/70" />
    );
  }

  const units = [
    { val: time.days, unit: "Days" },
    { val: time.hours, unit: "Hrs" },
    { val: time.minutes, unit: "Min" },
    { val: time.seconds, unit: "Sec" },
  ];

  return (
    <div className="inline-flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200/90 bg-white/90 px-4 py-2.5 shadow-2xs backdrop-blur-xs">
      <div className="flex items-center gap-1.5 text-xs font-bold text-ozzy-primary">
        <Sparkles className="h-4 w-4 text-amber-500" />
        <span>{time.label}</span>
      </div>
      <div className="flex items-center gap-1.5">
        {units.map(({ val, unit }) => (
          <div
            key={unit}
            className="flex flex-col items-center rounded-lg bg-emerald-50/90 border border-emerald-100 px-2 py-1 min-w-[42px]"
          >
            <span className="text-sm font-extrabold leading-none text-ozzy-ink tabular-nums">
              {String(val).padStart(2, "0")}
            </span>
            <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-slate-500">
              {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
