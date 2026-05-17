import type { NextRequest } from "next/server";
import type { User as AuthUser } from "@supabase/supabase-js";
import { UnauthorizedError } from "./errors";
import { getServerSupabase, isSupabaseConfigured } from "./supabase";
import type { User } from "@/types";

export interface AuthContext {
  authUser: AuthUser | { id: string; email?: string };
  user: User | null;
}

const DEMO_USER: User = {
  id: "00000000-0000-0000-0000-000000000001",
  email: "demo@autohub.local",
  full_name: "Demo User",
  phone: null,
  avatar_url: null,
  role: "store_owner",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export async function getAuthContext(
  request?: NextRequest | Request
): Promise<AuthContext | null> {
  const supabase = await getServerSupabase();

  if (!supabase) {
    const demoHeader =
      request && "headers" in request ? request.headers.get("x-demo-user") : null;
    if (process.env.NODE_ENV === "development" && demoHeader === "1") {
      return {
        authUser: { id: DEMO_USER.id, email: DEMO_USER.email },
        user: DEMO_USER,
      };
    }
    return null;
  }

  const {
    data: { user: authUser },
    error,
  } = await supabase.auth.getUser();

  if (error || !authUser) {
    const demoHeader =
      request && "headers" in request ? request.headers.get("x-demo-user") : null;
    if (process.env.NODE_ENV === "development" && demoHeader === "1") {
      return {
        authUser: { id: DEMO_USER.id, email: DEMO_USER.email },
        user: DEMO_USER,
      };
    }
    return null;
  }

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  return {
    authUser,
    user: profile
      ? {
          id: profile.id,
          email: profile.email,
          full_name: profile.full_name,
          phone: profile.phone,
          avatar_url: profile.avatar_url,
          role: profile.role,
          created_at: profile.created_at,
          updated_at: profile.updated_at,
        }
      : null,
  };
}

export async function requireAuth(request?: NextRequest | Request): Promise<AuthContext> {
  const ctx = await getAuthContext(request);
  if (!ctx) throw new UnauthorizedError();
  return ctx;
}

export function isAuthConfigured(): boolean {
  return isSupabaseConfigured();
}
