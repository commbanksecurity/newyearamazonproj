import { createClient, SupabaseClient } from "@supabase/supabase-js";

function isValidEnvValue(val: string | undefined, placeholder: string): val is string {
  return Boolean(val && val.trim().length > 0 && !val.includes(placeholder));
}

export function isSupabaseConfigured(): boolean {
  return (
    isValidEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL, "your-project-ref") &&
    isValidEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, "your-supabase")
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return (
    isSupabaseConfigured() &&
    isValidEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY, "your-supabase")
  );
}

let anonClient: SupabaseClient | null = null;
let adminClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!anonClient) {
    anonClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false } }
    );
  }
  return anonClient;
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseAdminConfigured()) return null;
  if (!adminClient) {
    adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } }
    );
  }
  return adminClient;
}
