export interface PromoOffer {
  code: string;
  percentOff: number;
}

const PROMO_CODES: Record<string, PromoOffer> = {
  CXMAS30: {
    code: "CXMAS30",
    percentOff: 30,
  },
  GIFT30: {
    code: "GIFT30",
    percentOff: 30,
  },
};

export function normalizePromoCode(input: unknown): string {
  if (typeof input !== "string") return "";
  return input.trim().toUpperCase();
}

export function resolvePromoCode(input: unknown): PromoOffer | null {
  const normalized = normalizePromoCode(input);
  if (!normalized || normalized.length > 64) return null;
  return PROMO_CODES[normalized] ?? null;
}

export function applyPromoToMinor(unitMinor: number, promo: PromoOffer | null): number {
  if (!promo) return unitMinor;
  return Math.max(1, Math.round((unitMinor * (100 - promo.percentOff)) / 100));
}
