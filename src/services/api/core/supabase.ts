import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient as createBrowserClient } from "@/services/supabase/client";
import { createClient as createServerClient } from "@/services/supabase/server";
import { DatabaseError, mapSupabaseError } from "./errors";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getBrowserSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createBrowserClient();
}

export async function getServerSupabase(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured()) return null;
  return createServerClient();
}

export function assertNoError<T>(
  result: { data: T; error: { message: string; code?: string } | null }
): T {
  if (result.error) {
    throw mapSupabaseError(result.error);
  }
  return result.data;
}

export function assertSingle<T>(
  result: { data: T | null; error: { message: string; code?: string } | null },
  resource = "Resource"
): T {
  if (result.error) {
    throw mapSupabaseError(result.error);
  }
  if (result.data == null) {
    throw new DatabaseError(`${resource} not found`);
  }
  return result.data;
}
