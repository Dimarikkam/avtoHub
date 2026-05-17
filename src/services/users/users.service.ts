import type { SupabaseClient } from "@supabase/supabase-js";
import type { User } from "@/types";
import type { DbUser } from "@/types/database";

function mapDbUser(row: DbUser): User {
  return {
    id: row.id,
    email: row.email,
    full_name: row.full_name,
    phone: row.phone,
    avatar_url: row.avatar_url,
    role: row.role,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export const usersService = {
  async getById(supabase: SupabaseClient, id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error || !data) return null;
    return mapDbUser(data as DbUser);
  },

  async getCurrent(supabase: SupabaseClient): Promise<User | null> {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    if (!authUser) return null;
    return usersService.getById(supabase, authUser.id);
  },

  async update(
    supabase: SupabaseClient,
    id: string,
    patch: Partial<Pick<User, "full_name" | "email" | "phone" | "avatar_url">>
  ): Promise<User | null> {
    const { data, error } = await supabase
      .from("users")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) return null;
    return mapDbUser(data as DbUser);
  },
};
