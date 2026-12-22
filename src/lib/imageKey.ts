const DISTINCT_ITEM_RE =
  /(kettle|grinder|strips|flosser|pillow|comforter|mirror|rug|candle|shelves|organizer|bins|rack|tower|cream|sunscreen|cleanser|oil|mask|wand|iron|blush|spray|brush|mascara|scrub|salts|spinner|duffel|sling|hoodie|mat|bands|kettlebell|bar|bag|headlamp|stove|poles|lock|headlight|pump|mount|tumbler|growler|mug|lamp|panels|rope|peptides|probiotic|filter|massager|roller|sander|saw|level|controller|deadbolt|finder|measure|faucet|attachment|umbrella|bench|griddle|thermometer|hose|shears|planter|garden|tiles|model|puzzle|robot|explorer|bot|figure|carrier|jogger|machine|warmer|plate|sterilizer|swaddles|sack|pail|harness|leash|toy|lounge|perch|fountain|bowl|clippers|shampoo|chair|converter|riser|tray|planner|pens|notebook|webcam|dock|skillet|oven|multivitamin|magnesium|sunglasses|wayfarer|aviator)/i;

export function getImageLookupKey(p: {
  brand: string;
  subcategory: string;
  specs: Record<string, string>;
}): string {
  const cleanBrand = p.brand.replace(/\s+Style$/i, "").trim();
  const variant = (p.specs["Style / Edition"] || "").trim();
  const item = DISTINCT_ITEM_RE.test(variant) ? variant : p.subcategory.trim();
  return `${cleanBrand} | ${item}`;
}
