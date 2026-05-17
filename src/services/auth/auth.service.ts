import { createClient } from "@/services/supabase/server";
import type { User } from "@/types";

export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) return null;

  const { data } = await supabase.from("users").select("*").eq("id", authUser.id).maybeSingle();
  if (!data) return null;

  return {
    id: data.id,
    email: data.email,
    full_name: data.full_name,
    phone: data.phone,
    avatar_url: data.avatar_url,
    role: data.role,
    created_at: data.created_at,
    updated_at: data.updated_at,
  };
}
