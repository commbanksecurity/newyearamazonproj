import type { Product } from "@/types";

export type ProductSizingInput = Pick<
  Product,
  "name" | "category_slug" | "subcategory"
> & {
  category?: string;
};

export interface ProductSizing {
  /** Heading label shown above the size buttons */
  label: string;
  /** Compact range pill shown on product cards */
  badge: string;
  /** Allowed selectable Australian size values */
  sizes: string[];
  /** Helpful Australian fit/conversion guide */
  guide: string;
  kind:
    | "garment-women"
    | "garment-men"
    | "garment-unisex"
    | "garment-kids"
    | "garment-baby"
    | "shoes-men"
    | "shoes-women"
    | "shoes-unisex"
    | "shoes-kids"
    | "socks"
    | "ring"
    | "belt"
    | "gloves"
    | "boxing-gloves"
    | "helmet"
    | "support"
    | "pet";
}

// ============================================================
// Standard Australian Size Sets
// ============================================================

const AU_WOMEN_GARMENT: ProductSizing = {
  label: "Size (AU Women's)",
  badge: "Sizes XS–XXL",
  sizes: ["XS", "S", "M", "L", "XL", "XXL"],
  guide:
    "AU Women's sizing: XS (AU 6) · S (AU 8–10) · M (AU 12) · L (AU 14) · XL (AU 16) · XXL (AU 18)",
  kind: "garment-women",
};

const AU_WOMEN_GARMENT_EXTENDED: ProductSizing = {
  label: "Size (AU Women's)",
  badge: "Sizes S–3XL",
  sizes: ["S", "M", "L", "XL", "XXL", "3XL"],
  guide:
    "AU Women's sizing: S (AU 8–10) · M (AU 12) · L (AU 14) · XL (AU 16) · XXL (AU 18) · 3XL (AU 20)",
  kind: "garment-women",
};

const AU_MEN_GARMENT: ProductSizing = {
  label: "Size (AU Men's)",
  badge: "Sizes S–XXL",
  sizes: ["S", "M", "L", "XL", "XXL"],
  guide:
    "AU Men's standard sizing: S (Chest 92–97 cm) · M (97–102 cm) · L (102–107 cm) · XL (107–112 cm) · XXL (112–118 cm)",
  kind: "garment-men",
};

const AU_MEN_GARMENT_EXTENDED: ProductSizing = {
  label: "Size (AU Men's)",
  badge: "Sizes S–3XL",
  sizes: ["S", "M", "L", "XL", "XXL", "3XL"],
  guide:
    "AU Men's standard sizing: S (Chest 92–97 cm) · M (97–102 cm) · L (102–107 cm) · XL (107–112 cm) · XXL (112–118 cm) · 3XL (118–124 cm)",
  kind: "garment-men",
};

const AU_UNISEX_GARMENT: ProductSizing = {
  label: "Size (AU Unisex)",
  badge: "Sizes XS–XXL",
  sizes: ["XS", "S", "M", "L", "XL", "XXL"],
  guide:
    "Australian standard unisex sizing (XS–XXL). Size down for a closer fit or up for a relaxed fit.",
  kind: "garment-unisex",
};

const AU_KIDS_GARMENT: ProductSizing = {
  label: "Size (AU Kids)",
  badge: "AU Kids 4–14",
  sizes: ["Size 4", "Size 6", "Size 8", "Size 10", "Size 12", "Size 14"],
  guide:
    "Australian kids age-based sizing: Size 4 (3–4 yrs) · Size 6 (5–6 yrs) · Size 8 (7–8 yrs) · Size 10 (9–10 yrs) · Size 12 (11–12 yrs) · Size 14 (13–14 yrs)",
  kind: "garment-kids",
};

const AU_TODDLER_GARMENT: ProductSizing = {
  label: "Size (AU Toddler / Kids)",
  badge: "AU Kids 2–6",
  sizes: ["Size 2", "Size 3", "Size 4", "Size 5", "Size 6"],
  guide:
    "Australian toddler & young kids sizing: Size 2 (18–24m) · Size 3 (2–3 yrs) · Size 4 (3–4 yrs) · Size 5 (4–5 yrs) · Size 6 (5–6 yrs)",
  kind: "garment-kids",
};

const AU_BABY_GARMENT: ProductSizing = {
  label: "Size (AU Baby)",
  badge: "AU Baby 000–2",
  sizes: [
    "000 (0–3m)",
    "00 (3–6m)",
    "0 (6–12m)",
    "1 (12–18m)",
    "2 (18–24m)",
  ],
  guide:
    "Standard Australian baby sizing from 000 (newborn–3 months) to 2 (18–24 months).",
  kind: "garment-baby",
};

const AU_MEN_SHOES: ProductSizing = {
  label: "Size (AU Men's Shoes)",
  badge: "AU Men's 7–13",
  sizes: [
    "AU 7",
    "AU 8",
    "AU 8.5",
    "AU 9",
    "AU 9.5",
    "AU 10",
    "AU 10.5",
    "AU 11",
    "AU 12",
    "AU 13",
  ],
  guide:
    "Australian Men's shoe sizing (same as UK): AU 8 = EU 42 · AU 9 = EU 43 · AU 10 = EU 44 · AU 11 = EU 45 · AU 12 = EU 46",
  kind: "shoes-men",
};

const AU_WOMEN_SHOES: ProductSizing = {
  label: "Size (AU Women's Shoes)",
  badge: "AU Women's 5–11",
  sizes: [
    "AU 5",
    "AU 6",
    "AU 6.5",
    "AU 7",
    "AU 7.5",
    "AU 8",
    "AU 8.5",
    "AU 9",
    "AU 9.5",
    "AU 10",
    "AU 11",
  ],
  guide:
    "Australian Women's shoe sizing: AU 6 = EU 37 · AU 7 = EU 38 · AU 8 = EU 39 · AU 9 = EU 40 · AU 10 = EU 41",
  kind: "shoes-women",
};

const AU_UNISEX_SHOES: ProductSizing = {
  label: "Size (AU Men's / Women's Shoes)",
  badge: "AU W6–M12",
  sizes: [
    "AU W6 / M4",
    "AU W7 / M5",
    "AU W8 / M6",
    "AU W9 / M7",
    "AU W10 / M8",
    "AU W11 / M9",
    "AU M10",
    "AU M11",
    "AU M12",
  ],
  guide:
    "Australian dual Men's & Women's sizing (W = AU Women's, M = AU Men's).",
  kind: "shoes-unisex",
};

const AU_KIDS_SHOES: ProductSizing = {
  label: "Size (AU Kids & Youth Shoes)",
  badge: "AU Kids 10–Y5",
  sizes: [
    "AU Kids 10",
    "AU Kids 11",
    "AU Kids 12",
    "AU Kids 13",
    "AU Youth 1",
    "AU Youth 2",
    "AU Youth 3",
    "AU Youth 4",
    "AU Youth 5",
  ],
  guide: "Australian Kids (10–13) and Youth (1–5) shoe sizing.",
  kind: "shoes-kids",
};

const AU_TODDLER_SHOES: ProductSizing = {
  label: "Size (AU Toddler / Kids Shoes)",
  badge: "AU Kids 5–12",
  sizes: [
    "AU Kids 5",
    "AU Kids 6",
    "AU Kids 7",
    "AU Kids 8",
    "AU Kids 9",
    "AU Kids 10",
    "AU Kids 11",
    "AU Kids 12",
  ],
  guide: "Australian Toddler & Little Kids shoe sizing (AU 5–12).",
  kind: "shoes-kids",
};

const AU_ADULT_SOCKS: ProductSizing = {
  label: "Size (AU Socks)",
  badge: "S/M · L/XL",
  sizes: ["S/M (AU Shoe 5–8)", "L/XL (AU Shoe 9–12)"],
  guide: "Matched to Australian adult shoe sizes.",
  kind: "socks",
};

const AU_COMPRESSION_SOCKS: ProductSizing = {
  label: "Size (AU Compression)",
  badge: "Sizes S–XXL",
  sizes: ["S", "M", "L", "XL", "XXL"],
  guide:
    "Choose based on calf circumference and AU shoe size for graduated compression fit.",
  kind: "socks",
};

const AU_KIDS_SOCKS: ProductSizing = {
  label: "Size (AU Kids Socks)",
  badge: "Kids S–L",
  sizes: ["Kids S (AU 9–12)", "Kids M (AU 13–3)", "Kids L (AU 4–7)"],
  guide: "Matched to Australian Kids & Youth shoe sizes.",
  kind: "socks",
};

const AU_WOMEN_RING: ProductSizing = {
  label: "Ring Size (AU)",
  badge: "AU J–T",
  sizes: [
    "AU J (5)",
    "AU L (6)",
    "AU N (7)",
    "AU P (8)",
    "AU R (9)",
    "AU T (10)",
  ],
  guide: "Australian/UK alphabetical ring sizing with numeric equivalent.",
  kind: "ring",
};

const AU_MEN_RING: ProductSizing = {
  label: "Ring Size (AU)",
  badge: "AU P–Z",
  sizes: [
    "AU P (8)",
    "AU R (9)",
    "AU T (10)",
    "AU V (11)",
    "AU X (12)",
    "AU Z (13)",
  ],
  guide: "Australian/UK alphabetical ring sizing with numeric equivalent.",
  kind: "ring",
};

const AU_MEN_BELT: ProductSizing = {
  label: "Belt Size (AU Waist)",
  badge: "S–XXL",
  sizes: [
    'S (76–81 cm / 30–32")',
    'M (86–91 cm / 34–36")',
    'L (96–102 cm / 38–40")',
    'XL (107–112 cm / 42–44")',
    'XXL (117–122 cm / 46–48")',
  ],
  guide: "Select by trouser waist measurement (cm / inches).",
  kind: "belt",
};

const AU_WOMEN_BELT: ProductSizing = {
  label: "Belt Size (AU Women's)",
  badge: "XS/S–XL/XXL",
  sizes: ["XS/S (AU 6–10)", "M/L (AU 12–14)", "XL/XXL (AU 16–18)"],
  guide: "Matched to Australian Women's dress/waist sizing.",
  kind: "belt",
};

const AU_GLOVES: ProductSizing = {
  label: "Glove Size",
  badge: "Sizes S–XL",
  sizes: ["S", "M", "L", "XL"],
  guide: "Standard Australian palm fit: S · M · L · XL.",
  kind: "gloves",
};

const AU_BOXING_GLOVES: ProductSizing = {
  label: "Glove Weight (AU Standard)",
  badge: "10–16 oz",
  sizes: ["10 oz", "12 oz", "14 oz", "16 oz"],
  guide:
    "10–12 oz for bag/pad work & lighter athletes · 14–16 oz for sparring & heavier training.",
  kind: "boxing-gloves",
};

const AU_HELMET: ProductSizing = {
  label: "Helmet Size (Head Circumference)",
  badge: "Sizes S–XL",
  sizes: [
    "S (54–56 cm)",
    "M (56–58 cm)",
    "L (58–60 cm)",
    "XL (60–62 cm)",
  ],
  guide: "Measure head circumference 2 cm above eyebrows.",
  kind: "helmet",
};

const AU_SUPPORT: ProductSizing = {
  label: "Size",
  badge: "Sizes S–XL",
  sizes: ["S", "M", "L", "XL"],
  guide: "Standard Australian S–XL compression/support fit.",
  kind: "support",
};

const AU_PET_SIZE: ProductSizing = {
  label: "Pet Size",
  badge: "Pet XS–XL",
  sizes: ["XS", "S", "M", "L", "XL"],
  guide:
    "Pet sizing by chest girth & back length: XS (Toy) · S (Small) · M (Medium) · L (Large) · XL (Extra Large).",
  kind: "pet",
};

// ============================================================
// Detection Helpers
// ============================================================

/**
 * Checks whether a non-garment/non-shoe product title already locks in a single
 * fixed size (e.g. "(Medium)", ", Extra Large", "| Small -", "- XL", "(12\")").
 * We avoid adding a conflicting size picker to single-SKU accessories/pet items.
 */
function hasSingleFixedSizeInTitle(name: string): boolean {
  // Explicit single-SKU indicators that override any generic "Small Medium Large" SEO text
  const explicitChosenVariant =
    /\([^)]*\b(xxs|xs|x-?small|extra\s+small|small|medium|large|xl|x-?large|extra\s+large|xxl|xx-?large|xxxl|xxx-?large|2xl|3xl|4xl|s-m|m-l|s|m|l|\d{1,2}")\b[^)]*\)/i.test(
      name
    ) &&
    !/\([^)]*\b(xs\s*[-–]|s\s*[-–]|small\s+to|small\s+medium|small,\s*medium)\b/i.test(
      name
    );

  if (explicitChosenVariant) return true;

  const trailingFixedSize =
    /(?:[-,|/]\s*|\s+)(xxs|xs|x-?small|extra\s+small|extra\s+large|x-?large|xx-?large|xxx-?large|xxl|xxxl|2xl|3xl|4xl|s-m|m-l)\s*$/i.test(
      name
    ) ||
    /(?:,\s*|-\s*|\|\s*)(small|medium|large|s|m|l)\s*(?:[-,|]|$)/i.test(name) ||
    /\b(protection|work|gloves|white|black|blue|red|green|pink|brown|grey|gray|orange|purple|navy|sky|gold|camo)\s+(small|medium|large|s|m|l|xl|xxl|xxxl|4xl|x-?large|xx-?large|xxx-?large)\s*$/i.test(
      name
    ) ||
    /\b(extra\s+small|extra\s+large|x-?large|xx-?large|xxx-?large)\s+(rose\s+gold|black|blue|red|green|pink|brown|grey|gray|orange|purple|navy|white|studded)\b/i.test(
      name
    ) ||
    /\|\s*(small|medium|large|x-?small|x-?large)\s+[-a-z]/i.test(name) ||
    /\bback\s+length\s+\d+"/i.test(name) ||
    /\bsize\s*[:#-]?\s*(newborn|xxs|xs|x-?small|s-m|m-l|small\/medium|medium\/large|small|medium|large|xl|x-?large|xxl|xx-?large|xxxl|2xl|3xl|4xl|one\s+size|\d+[t]?)\b/i.test(
      name
    ) ||
    /\b(2t-3t|2t|3t|4t|18-24\s*months?|6-12\s*months?|0-3\s*months?|newborn|one\s+size(?:\s+fits\s+all)?)\b/i.test(
      name
    ) ||
    /\b(large\s+\d+-\d+\s*inch|men\s+\d+(?:\.\d+)?-\d+|fit\s+women\s+\d+-\d+)\b/i.test(
      name
    ) ||
    /\b(size\s+#?\d+|18xs|2\/3|dark-blue-m|vest-khaki-s|red\s+white-xl|210-drone-yellow\s+m|m-up\s+to\s+\d+lbs|m\s+neck\s+\d+|l,\s*neck\s+fit|s:\s*length|light\s*-\s*ml)\b/i.test(
      name
    ) ||
    /\b(medium|large|small|xl|xxl)\s+pack\s+of\b/i.test(name) ||
    /\bwidth\s+\w+\s+[sml]\s*$/i.test(name);

  return trailingFixedSize;
}

function isNonSizedAccessory(name: string, sub: string): boolean {
  if (
    sub === "Luggage & Travel Gear" ||
    sub === "Shoe, Jewelry & Watch Accessories" ||
    sub === "Stationery & Gift Wrapping Supplies"
  ) {
    return true;
  }

  return /\b(earring|earrings|necklace|necklaces|pendant|bracelet|anklet|charm|charms|wrist\s*watch|wristwatch|bracelet\s+watch|digital\s+watch|watch\s+winder|sunglasses|replacement\s+lenses|polarized\s+lenses|performance\s+lenses|tote\s+bag|crossbody\s+bag|sling\s+bag|shoulder\s+bag|handbag|purse|beach\s+bag|straw\s+bag|wallet|card\s+holder|passport\s+holder|document\s+organizer|backpack|mainframe\s+pack|bandana|bandanas|headband|headbands|headwear|sun\s+visor|visors?\b|beanie|earflap\s+hat|sun\s+hat|straw\s+hat|bucket\s+hat|baseball\s+cap|trucker\s+hat|cowboy\s+hat|dad\s+hat|flap\s+hat|wigs?\b|hair\s+extensions?|ponytail|scarf\b|shawl\b|fur\s+collar|cravat\s+tie|necktie|ascot|pocket\s+square|cufflinks|odor\s+eliminator|spray\b|shoe\s+covers?\s+box|bootie\s+holder|hanger|hangers|hockey\s+tape|bottle\s+boot\s+sleeve|body\s+adhesive|mask\s+glue|card\s+binder|doll\b|dolls\b|piggy\s+bank|balloon|balloons|party\s+decorations|glass\s+slipper|cake\s+top|tree\s+topper|tree\s+skirt|table\s+skirt|christmas\s+stockings|stocking\s+stuffers?|gift\s+bags?|o-rings?|bike\s+cable|cast\s+cover|wiring\s+harness|battery\s+pack|molle\s+edc\s+pouch|chalk\s+bag|waterproof\s+pouch|waist\s+pack|fanny\s+pack|running\s+belt|pocket\s+knife|skimboard|boat\s+flooring|decking\s+sheet|curtain|valance|shelf\s+liner|drawer\s+liner|stair\s+treads|ring\s+remover|toilet\s+paper|multivitamin|leg\s+massager|reading\s+glasses|nearsighted|short-sighted|diaper\s+bag|changing\s+pad|wipes\b|nipple\s+butter|balm\b|coconut\s+oil|storage\s+basket|laundry\s+basket|hamper|caddy|crib\s+tent|crib\s+screws|car\s+seat|swing\s+seat|baby\s+monitor|feeding\s+bib|nursing\s+cover|wet\s+bag|wet\/dry\s+bag|dog\s+food|bone\s+broth|dog\s+supplement|vitamins?\b|cat\s+treats|waste\s+disposal|poop\s+bags|filter\s+socks|aquarium\s+lid|dog\s+bed|cat\s+bed|crate\s+mat|crate\s+pad|kennel\s+pad|dog\s+blanket|booster\s+seat|training\s+bag|custom\s+patch|replacement\s+strap|training\s+collar\s+with\s+remote|feather\b|feathers\b|oven\s+mitts?|apron\s+tote|beekeeping\s+veil|fuel\s+cap|mower\s+deck|v-belt|deck\s+belt|belt\s+holster|pvc\s+fittings|garden\s+hose|shelf\s+bracket|corner\s+brace|towel\s+hooks|sanding\s+sheets|abrasive\s+sheet|crimping\s+tool|drawer\s+slides|watch\s+band|watch\s+strap|cable\s+sleeve|braided\s+sleeving|kindle|airpods|lens\s+hood|photo\s+background|light\s+stand|desk\s+mount|ring\s+light|speedlite|coaxial\s+cable|bluetooth\s+hat|laptop\s+sleeve|laptop\s+bag|laptop\s+case|tablet\s+sleeve|macbook|chromebook|binder\b|photo\s+paper|transfer\s+film|sheet\s+protectors|planner\b|journal\b|shredder|pencil\s+sharpener|file\s+jacket|mailing\s+.*labels|printable\s+labels|refill\s+paper|score\s+pads|nail\s+polish|nail\s+tips|laser\s+hair|lip\s+gloss|sunless\s+tanner|face\s+sheet\s+masks|body\s+scrub|bouffant\s+cap|sleep\s+slouchy\s+cap|edp\s+spray|pendant\s+light|light\s+bulb|led\s+beanie|turban\s+costume\s+accessory|viking\s+helmet|scary\s+mask|jewelry\s+set|stem\s+toys|old\s+man\s+costume\s+set|march\s+hare\s+kit|aladdin\s+live\s+action)\b/i.test(
    name
  );
}

function isFootwear(name: string, sub: string): boolean {
  if (sub === "Boot Shop") return true;
  if (
    /\b(insole|insoles|arch\s+supports?|orthotics?\s+inserts?|shoe\s+inserts?|sock\s+liner|boot\s+gaiters?)\b/i.test(
      name
    )
  ) {
    return false;
  }
  return /\b(sneaker|sneakers|running\s+shoe|running\s+shoes|walking\s+shoe|walking\s+shoes|service\s+shoe|wrestling\s+shoes?|water\s+shoes?|barefoot\s+shoes?|swim\s+shoes?|wade\s+shoe|boat\s+shoes?|dress\s+shoes?|roller\s+shoes?|casual\s+shoes?|air\s+shoes?|house\s+shoes?|shoes?\s+for\s+(men|women|boys|girls|kids)|work\s+boots?|hiking\s+boots?|winter\s+boots?|snow\s+boots?|industrial\s+boot|chukka\s+boots?|duck\s+boots?|orthopedic\s+boots?|rubber\s+.*boot|bootfoot\s+waders?|chest\s+waders?\s+with\s+boots?|wader\s+.*with\s+boots?|sandal|sandals|flip\s+flops?|slipper|slippers|ballet\s+(?:faux\s+suede\s+)?flat|mary\s+jane\s+pumps?|low\s+heel\s+pumps?|chunky\s+heels?|kitten\s+heels?|slingback\s+.*pumps?|mules?\s+for\s+women|moccasin|moccasins|loafers?|cloud\s+slides|bubble\s+slides|slide\s+flip\s+flop|slip-on|omni\s+walker)\b/i.test(
    name
  );
}

function isKidsOrToddler(
  name: string,
  sub: string
): "baby" | "toddler" | "kids" | null {
  if (sub === "Baby") {
    if (/\b(3-16\s*yrs|older\s+children)\b/i.test(name)) return "kids";
    if (/\b(dad\s+and\s+son|daddy\s+and\s+me)\b/i.test(name)) return null;
    if (/\b(water\s+shoes?|kids\s+water)\b/i.test(name)) return "toddler";
    return "baby";
  }
  if (/\b(infant|baby\s+girl|baby\s+boy|6-24\s*months|newborn)\b/i.test(name)) {
    return "baby";
  }
  if (
    sub === "Girls" ||
    sub === "Boys" ||
    /\b(toddler|little\s+kid|big\s+kid|unisex-child|grade\s+school|youth|boys?['’]?s?|girls?['’]?s?|kids?['’]?s?|children['’]?s|child\s+(?:cape\s+)?costume|for\s+child\b|ages?\s+\d+-\d+|for\s+\d+-\d+\s+years)\b/i.test(
      name
    )
  ) {
    if (
      /\b(women|womens|women's|women’s|ladies|adult)\b/i.test(name) &&
      !/\b(kids\s+and\s+adults|youth\s+and\s+adult|toddler\/little\s+kid)\b/i.test(
        name
      )
    ) {
      return null;
    }
    if (
      /\b(toddler|2-6\s*years|preschool|30-60\s*lbs|2,3,4,5,6)\b/i.test(name)
    ) {
      return "toddler";
    }
    return "kids";
  }
  return null;
}

function detectGender(name: string, sub: string): "women" | "men" | "unisex" {
  const explicitWomen = /\b(women|womens|women's|women’s|ladies|female)\b/i.test(
    name
  );
  const explicitMen = /\b(men|mens|men's|men’s|males)\b/i.test(name);

  // Explicit dual-gender or unisex markings
  if (
    /\b(unisex|women\s*(?:and|&|\/)\s*men|men\s*(?:and|&|\/)\s*women|womens?\s*(?:and|&)\s*mens?|mens?\s*(?:and|&)\s*womens?|mens\s+women|men\s+women)\b/i.test(
      name
    )
  ) {
    if (/\bunisex-adult\s+women/i.test(name)) return "women";
    return "unisex";
  }

  if (explicitWomen && explicitMen) return "unisex";
  if (explicitMen) return "men";
  if (explicitWomen) return "women";

  // Infer from category/subcategory or garment type when gender word is omitted
  if (sub === "Women") return "women";
  if (sub === "Men") return "men";

  const womenOnlyItem =
    /\b(bra\b|bikini|sundress|skirt|skirts|tunic|tunics|camisole|cami\b|shapewear|panties|mules|heels|pumps|ballet\s+flat|wedges|jeggings|kaftan|clubwear|prom|gatsby|period\s+panties|spa\s+wrap|goddess)\b/i.test(
      name
    ) ||
    (/\bdress(?:es)?\b/i.test(name) && !/\bdress\s+shirt\b/i.test(name));

  if (womenOnlyItem) return "women";
  if (/\b(boxer\s+brief|stringer)\b/i.test(name)) return "men";

  return "unisex";
}

function isGarment(name: string, sub: string, catSlug: string): boolean {
  if (catSlug === "clothing" && sub === "Sport Specific Clothing") {
    return !/\b(socks?|sock)\b/i.test(name);
  }
  if (catSlug === "sports" && sub === "Clothing") {
    return true;
  }
  return /\b(t-?shirt|t-?shirts|tshirt|tshirts|tee\b|tees\b|shirt|shirts|blouse|blouses|tunic|tunics|tank\s+top|tank\s+tops|muscle\s+tank|camisole|cami\s+tank|sweater|sweaters|cardigan|jumper|hoodie|hoodies|hoody|sweatshirt|sweatshirts|pullover|jacket|jackets|shacket|coat|coats|trench\s+coat|raincoat|parka|windbreaker|vest\b|dress\b|dresses\b|sundress|skirt|skirts|pants\b|pant\b|jeans|jean\b|joggers?|shorts\b|leggings?|jeggings?|tights\b|slacks|trousers|swimsuit|swimsuits|swimwear|swimming\s+short|swim\s+jammer|swim\s+vest|bikini|bathing\s+suit|rash\s+guard|wetsuit|cover\s*up|coverups?|kaftan|pajamas?|pyjamas?|pj\s+sets?|onesies?|sleepwear|loungewear|romper|bodysuit|scrubs?\s+top|scrub\s+set|under\s+scrub|underwear|boxer\s+briefs?|brief\s+panties|string\s+bikini|period\s+panties|shapewear|body\s+shaper|bra\b|bras\b|leotard|dancewear|cycling\s+bib|jersey|referee\s+shirt|wrestling\s+singlets?|padded\s+shirt|chest\s+protector.*shirt|outfits?\s+set|baptism\s+outfit|matching\s+shirts|surf\s+poncho|changing\s+robe|spa\s+wrap\s+robe|bathrobe|lab\s+coat|costume\b|costumes\b|jumpsuit|toga\b|tops?\s+for\s+women|active\s+wear|activewear|crop\s+top|crop\s+tops|henley|bonny\s+billy\s+girls)\b/i.test(
    name
  );
}

/**
 * Determines the Australian size selector configuration for a product, or `null`
 * if the product does not require a customer-selected size.
 */
export function getProductSizing(
  product: ProductSizingInput
): ProductSizing | null {
  const name = product.name || "";
  const sub = product.subcategory || "";
  const catSlug = product.category_slug || "";

  // 1. Exclude non-sized departments (electronics, computers, office, lighting, home-kitchen)
  if (
    catSlug === "electronics" ||
    catSlug === "computers" ||
    catSlug === "office" ||
    catSlug === "lighting" ||
    catSlug === "home-kitchen"
  ) {
    return null;
  }

  if (isNonSizedAccessory(name, sub)) {
    return null;
  }

  // 2. Pet Supplies — handle human carrier hoodie vs multi-size pet apparel/harnesses/collars/boots
  if (catSlug === "pet-supplies") {
    if (/\b(pouch\s+hoodie|carrier\s+hoodie)\b/i.test(name)) {
      return hasSingleFixedSizeInTitle(name) ? null : AU_UNISEX_GARMENT;
    }
    const isPetWearable =
      /\b(dog\s+dress|dog\s+dresses|dog\s+hoodie|dog\s+coat|dog\s+jacket|dog\s+sweater|dog\s+shirt|dog\s+clothes|dog\s+raincoat|dog\s+bathrobe|dog\s+pajamas|dog\s+recovery\s+suit|cat\s+.*recovery\s+suit|dog\s+shoes|dog\s+boots|dog\s+harness|puppy\s+harness|pet\s+harness|cat\s+harness|dog\s+collar|puppy\s+collar|pet\s+collar|dog\s+anxiety\s+jacket|dog\s+halloween\s+costume|dog\s+diapers)\b/i.test(
        name
      );
    if (isPetWearable && !hasSingleFixedSizeInTitle(name)) {
      return AU_PET_SIZE;
    }
    return null;
  }

  // 3. Baby category — only wearable sleep sacks / potty training pants that don't lock a single size
  if (catSlug === "baby") {
    if (/\b(surf\s+poncho|changing\s+robe)\b/i.test(name)) {
      return AU_UNISEX_GARMENT;
    }
    const isBabyWearable =
      /\b(training\s+underwear|training\s+pants|sleep\s*sack|sleepbag|wearable\s+blanket)\b/i.test(
        name
      );
    if (isBabyWearable && !hasSingleFixedSizeInTitle(name)) {
      if (/\b(training\s+underwear|training\s+pants)\b/i.test(name)) {
        return AU_TODDLER_GARMENT;
      }
      return AU_BABY_GARMENT;
    }
    return null;
  }

  // 4. Footwear — ALWAYS sized (AU Men's, AU Women's, AU Unisex, or AU Kids)
  if (isFootwear(name, sub)) {
    const age = isKidsOrToddler(name, sub);
    if (age === "toddler" || age === "baby") return AU_TODDLER_SHOES;
    if (age === "kids") return AU_KIDS_SHOES;
    const gender = detectGender(name, sub);
    if (gender === "men") return AU_MEN_SHOES;
    if (gender === "women") return AU_WOMEN_SHOES;
    return AU_UNISEX_SHOES;
  }

  // 5. Shoe Insoles / Orthotic Inserts (when not already locked to one size)
  if (
    /\b(insoles?|shoe\s+inserts?|arch\s+supports?)\b/i.test(name) &&
    !hasSingleFixedSizeInTitle(name)
  ) {
    const gender = detectGender(name, sub);
    if (gender === "men") return AU_MEN_SHOES;
    if (gender === "women") return AU_WOMEN_SHOES;
    return AU_UNISEX_SHOES;
  }

  // 6. Rings (Jewelry & Silicone Wedding Bands)
  if (
    /\b(ring|rings|wedding\s+band)\b/i.test(name) &&
    (catSlug === "clothing" || catSlug === "sports")
  ) {
    const gender = detectGender(name, sub);
    return gender === "men" ? AU_MEN_RING : AU_WOMEN_RING;
  }

  // 7. Belts (Fashion & Work Belts — excluding tool belts with fixed waist)
  if (
    /\b(leather\s+belt|casual\s+belt|work\s+belt|cinch\s+belts?|waist\s+belt)\b/i.test(
      name
    ) &&
    !hasSingleFixedSizeInTitle(name)
  ) {
    const gender = detectGender(name, sub);
    return gender === "women" ? AU_WOMEN_BELT : AU_MEN_BELT;
  }

  // 8. Boxing / MMA Gloves (AU oz weights)
  if (
    /\b(boxing\s+gloves?|sparring\s+.*gloves?|muay\s+thai.*gloves?)\b/i.test(
      name
    )
  ) {
    return AU_BOXING_GLOVES;
  }

  // 9. Socks & Compression Stockings
  if (/\b(socks?|stockings?)\b/i.test(name)) {
    if (catSlug !== "clothing" && hasSingleFixedSizeInTitle(name)) {
      return null;
    }
    const age = isKidsOrToddler(name, sub);
    if (age === "kids" || age === "toddler") return AU_KIDS_SOCKS;
    if (/\bcompression\b/i.test(name)) return AU_COMPRESSION_SOCKS;
    return AU_ADULT_SOCKS;
  }

  // 10. Helmets (Sports: skate, bike, snow — skip fixed toddler small size)
  if (
    /\b(skate\s+helmet|mips\s+helmet|cycling\s+helmet|bike\s+helmet|ski\s+helmet|snowboard\s+helmet)\b/i.test(
      name
    )
  ) {
    if (
      hasSingleFixedSizeInTitle(name) ||
      /\bsmall\s+size\s+for\s+2-6\b/i.test(name)
    ) {
      return null;
    }
    return AU_HELMET;
  }

  // 11. Gloves (Gardening, Golf, Sports, Winter, Disposable — skip if single fixed size in title)
  if (/\b(gloves?|glove)\b/i.test(name) && !/\bscarf\s*&\s*glove\b/i.test(name)) {
    if (hasSingleFixedSizeInTitle(name)) return null;
    return AU_GLOVES;
  }

  // 12. Sports & Medical Braces / Compression Sleeves / Gaiters
  if (
    /\b(knee\s+(?:compression\s+)?sleeves?|knee\s+brace|arm\s+compression\s+sleeves?|compression\s+arm\s+sleeves?|leg\s+thigh\s+compression\s+sleeves?|ankle\s+support\s+brace|leg\s+gaiters?|boot\s+gaiters?|tattoo\s+cover\s+up\s+sleeve)\b/i.test(
      name
    )
  ) {
    if (hasSingleFixedSizeInTitle(name)) return null;
    return AU_SUPPORT;
  }

  // 13. Garments & Apparel (ALWAYS sized in Clothing, Sports apparel, Costumes, etc.)
  if (isGarment(name, sub, catSlug)) {
    if (/\bdog\s+t-?shirt\b/i.test(name)) {
      return hasSingleFixedSizeInTitle(name) ? null : AU_PET_SIZE;
    }
    if (catSlug === "home-improvement" && hasSingleFixedSizeInTitle(name)) {
      return null;
    }
    if (catSlug === "toys" && hasSingleFixedSizeInTitle(name)) {
      return null;
    }

    const age = isKidsOrToddler(name, sub);
    if (age === "baby") return AU_BABY_GARMENT;
    if (age === "toddler") return AU_TODDLER_GARMENT;
    if (age === "kids") return AU_KIDS_GARMENT;

    const gender = detectGender(name, sub);
    const hasExtendedRange =
      /\b(plus\s+size|big\s+and\s+tall|3xl|xxxl|4xl|xl-6x|s-3xl|xs-3xl)\b/i.test(
        name
      );

    if (gender === "women") {
      return hasExtendedRange ? AU_WOMEN_GARMENT_EXTENDED : AU_WOMEN_GARMENT;
    }
    if (gender === "men") {
      return hasExtendedRange ? AU_MEN_GARMENT_EXTENDED : AU_MEN_GARMENT;
    }
    return AU_UNISEX_GARMENT;
  }

  return null;
}

export function isValidProductSize(
  product: ProductSizingInput,
  size: unknown
): size is string {
  const sizing = getProductSizing(product);
  if (!sizing) return false;
  return typeof size === "string" && sizing.sizes.includes(size.trim());
}
