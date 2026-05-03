import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

/** Ensures Supabase Auth session exists and optional ADMIN_EMAIL allowlist passes. */
export async function requireAdminSupabase() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/admin/login");
  }

  const allowed = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (allowed && user.email?.toLowerCase() !== allowed) {
    redirect("/admin/login?error=not-admin");
  }

  return supabase;
}
