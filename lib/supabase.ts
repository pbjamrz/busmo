// import { createClient } from "@supabase/supabase-js";

// export function getSupabaseClient() {
//   const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
//   const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
//   if (!url || !anonKey) return null;

//   return createClient(url, anonKey, { auth: { persistSession: false } });
// }

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export class SupabaseConfigError extends Error {
  constructor() {
    super("Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.");
  }
}

let client: SupabaseClient | null = null;

export function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  client ??= createClient(url, anonKey, { auth: { persistSession: false } });
  return client;
}

export function requireSupabaseClient() {
  const supabase = getSupabaseClient();
  if (!supabase) throw new SupabaseConfigError();
  return supabase;
}

export function describeError(error: unknown) {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
    return error.message;
  }
  return "Something went wrong while loading data.";
}
