"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/types/trivia";

export function createClient(): SupabaseClient<Database> | null {
  const config = getSupabaseConfig();
  return config
    ? createBrowserClient<Database>(config.url, config.publishableKey)
    : null;
}
