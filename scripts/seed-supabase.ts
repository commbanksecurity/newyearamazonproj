import dotenv from "dotenv";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { generateCatalog } from "../src/lib/catalog";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

async function seed() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local / .env"
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const products = generateCatalog();
  console.log(`Generated ${products.length} Amazon-style products. Seeding Supabase...`);

  const batchSize = 500;
  let inserted = 0;

  for (let i = 0; i < products.length; i += batchSize) {
    const batch = products.slice(i, i + batchSize);
    const { error } = await supabase
      .from("products")
      .upsert(batch, { onConflict: "id" });

    if (error) {
      console.error(`Failed on batch ${i / batchSize + 1}:`, error.message);
      process.exit(1);
    }

    inserted += batch.length;
    console.log(`Seeded ${inserted} / ${products.length} products...`);
  }

  console.log(`Done! Successfully seeded ${inserted} products into Supabase.`);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
