import { createClient } from "@supabase/supabase-js";

// Route handlers use the service role key when it is set (it bypasses RLS and must never
// be exposed to the browser), and otherwise fall back to the anon key.
export function getServerSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  return createClient(url, key, { auth: { persistSession: false } });
}
