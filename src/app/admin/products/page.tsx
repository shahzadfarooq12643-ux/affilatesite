import { DeleteProductButton } from "@/components/admin/ProductEditor";
import { listProductsAdmin } from "@/lib/products/admin-queries";
import type { ProductRow } from "@/types/product";
import Image from "next/image";
import Link from "next/link";
import { publicProductImageUrl } from "@/lib/storage/product-images";

export default async function AdminProductsPage() {
  const { products, error } = await listProductsAdmin();
  const rows = products as ProductRow[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Products</h1>
        <p className="mt-2 text-sm text-stone-400">
          Manage affiliate links and images. Purchases always happen on the partner site.
        </p>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-500/35 bg-red-950/35 px-5 py-4 text-sm text-red-100">
          <p className="font-semibold">Could not load products</p>
          <p className="mt-2 text-red-100/85">{error}</p>
          <p className="mt-3 text-xs text-red-200/70">
            Run <code className="rounded bg-red-950/60 px-1">supabase/schema.sql</code> in the SQL editor (creates
            table + row-level policies). Confirm <code className="rounded bg-red-950/60 px-1">.env.local</code> has
            your Supabase URL and publishable key. Admin must be signed in via Supabase Auth with permission to
            insert/update/delete per that script.
          </p>
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-700 px-8 py-14 text-center">
          <p className="text-lg font-medium text-white">No products yet</p>
          <p className="mt-2 text-sm text-stone-400">Create one to populate the public catalog.</p>
          <Link
            href="/admin/products/new"
            className="mt-6 inline-flex rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-400"
          >
            New product
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-800 bg-stone-900/40">
          <table className="min-w-full divide-y divide-stone-800 text-left text-sm">
            <thead className="bg-stone-900/80 text-xs font-semibold uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-4 py-3 sm:px-6">Product</th>
                <th className="hidden px-4 py-3 sm:table-cell sm:px-6">Price label</th>
                <th className="px-4 py-3 sm:px-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800">
              {rows.map((p) => {
                const src = publicProductImageUrl(p.image_path);
                return (
                  <tr key={p.id} className="align-top hover:bg-stone-900/70">
                    <td className="px-4 py-4 sm:px-6">
                      <div className="flex gap-4">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-stone-800 bg-stone-950">
                          {src ? (
                            <Image src={src} alt={p.title} fill className="object-cover" sizes="56px" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-stone-600">
                              —
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-white">{p.title}</p>
                          <p className="truncate text-xs text-stone-500">{p.affiliate_link}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-4 text-stone-300 sm:table-cell sm:px-6">
                      {p.price_label ?? "—"}
                    </td>
                    <td className="px-4 py-4 sm:px-6">
                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          href={`/admin/products/${p.id}/edit`}
                          className="rounded-lg bg-stone-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-700"
                        >
                          Edit
                        </Link>
                        <DeleteProductButton productId={p.id} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
