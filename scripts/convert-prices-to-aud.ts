import dotenv from "dotenv";
import path from "path";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

async function fetchLiveUsdToAud(): Promise<{ rate: number; date: string }> {
  try {
    const res = await fetch(
      "https://api.frankfurter.dev/v2/rates?base=USD&quotes=AUD",
      { signal: AbortSignal.timeout(8000) }
    );
    if (res.ok) {
      const rows = (await res.json()) as {
        base?: string;
        quote?: string;
        rate?: number;
        date?: string;
      }[];
      const row = Array.isArray(rows)
        ? rows.find((r) => r.base === "USD" && r.quote === "AUD")
        : undefined;
      if (row && typeof row.rate === "number" && row.rate > 0.5 && row.rate < 5) {
        return { rate: row.rate, date: row.date || "live" };
      }
    }
  } catch {
    // Fallback below
  }
  return { rate: 1.54, date: "fallback" };
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.error("Missing Supabase credentials in .env.local");
    process.exit(1);
  }

  const { rate, date } = await fetchLiveUsdToAud();
  console.log(`Using USD -> AUD exchange rate: ${rate} (${date})`);

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  // Fetch all rows in 1,000-row pages
  const allRows: Record<string, unknown>[] = [];
  const PAGE = 1000;
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .range(from, from + PAGE - 1);

    if (error) {
      console.error("Failed reading products:", error.message);
      process.exit(1);
    }
    if (!data || data.length === 0) break;
    allRows.push(...(data as Record<string, unknown>[]));
    if (data.length < PAGE) break;
  }

  console.log(`Loaded ${allRows.length} products from Supabase.`);

  const toUpdate: Record<string, unknown>[] = [];
  let alreadyAud = 0;

  for (const row of allRows) {
    const specs =
      row.specs && typeof row.specs === "object" && !Array.isArray(row.specs)
        ? { ...(row.specs as Record<string, string>) }
        : {};

    if (specs.Currency === "AUD") {
      alreadyAud++;
      continue;
    }

    const oldPrice = Number(row.price);
    const oldOriginal =
      row.original_price != null ? Number(row.original_price) : null;

    const newPrice = Number((oldPrice * rate).toFixed(2));
    const newOriginal =
      oldOriginal != null ? Number((oldOriginal * rate).toFixed(2)) : null;

    specs.Currency = "AUD";

    const updatedRow = { ...row };
    delete updatedRow.search_vector; // generated column cannot be upserted directly
    updatedRow.price = newPrice;
    updatedRow.original_price = newOriginal;
    updatedRow.specs = specs;

    toUpdate.push(updatedRow);
  }

  console.log(
    `Already AUD: ${alreadyAud} | Converting to AUD: ${toUpdate.length}`
  );

  if (toUpdate.length === 0) {
    console.log("All products are already in AUD!");
    return;
  }

  // Show 3 samples
  for (const sample of toUpdate.slice(0, 3)) {
    const orig = allRows.find((r) => r.id === sample.id)!;
    console.log(
      `Sample: ${String(sample.name).slice(0, 55)} | USD $${orig.price} -> AUD $${sample.price}`
    );
  }

  const BATCH = 500;
  let updated = 0;
  for (let i = 0; i < toUpdate.length; i += BATCH) {
    const batch = toUpdate.slice(i, i + BATCH);
    const { error } = await supabase
      .from("products")
      .upsert(batch, { onConflict: "id" });

    if (error) {
      console.error(`Batch ${i / BATCH + 1} failed:`, error.message);
      process.exit(1);
    }
    updated += batch.length;
    console.log(`Updated ${updated}/${toUpdate.length} product prices to AUD...`);
  }

  console.log(`DONE! Converted ${updated} products to AUD in Supabase.`);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
