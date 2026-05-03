import { requireAdminSupabase } from "@/lib/admin/supabase-session";

export async function listProductsAdmin() {
  const supabase = await requireAdminSupabase();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  return { products: data ?? [], error: error?.message ?? null };
}

export async function getProductAdmin(id: string) {
  const supabase = await requireAdminSupabase();
  const { data, error } = await supabase.from("products").select("*").eq("id", id).single();

  return { product: data, error: error?.message ?? null };
}
