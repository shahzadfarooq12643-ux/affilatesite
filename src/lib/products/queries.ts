import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sanitizeIlikeQuery } from "@/lib/products/search";

export const PRODUCTS_PAGE_SIZE = 10;

export async function getProductsPage(page: number, query?: string | null) {
  const supabase = await createServerSupabaseClient();
  const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
  const from = (safePage - 1) * PRODUCTS_PAGE_SIZE;
  const to = from + PRODUCTS_PAGE_SIZE - 1;

  let dbQuery = supabase
    .from("products")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  const q = query?.trim();
  if (q) {
    const s = sanitizeIlikeQuery(q);
    dbQuery = dbQuery.or(`title.ilike.%${s}%,description.ilike.%${s}%`);
  }

  const { data, error, count } = await dbQuery;

  return {
    products: data ?? [],
    total: count ?? 0,
    page: safePage,
    pageSize: PRODUCTS_PAGE_SIZE,
    error: error?.message ?? null,
    query: q ?? "",
  };
}

export async function getProductById(id: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.from("products").select("*").eq("id", id).single();

  return { product: data, error: error?.message ?? null };
}
