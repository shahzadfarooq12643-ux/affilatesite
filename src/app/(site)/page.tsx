import { CatalogPagination } from "@/components/site/CatalogPagination";
import { CatalogSearch } from "@/components/site/CatalogSearch";
import { ProductCard } from "@/components/site/ProductCard";
import { catalogHref } from "@/lib/products/catalog-url";
import { getProductsPage } from "@/lib/products/queries";
import type { ProductRow } from "@/types/product";
import Link from "next/link";
import { redirect } from "next/navigation";

type Props = {
  searchParams: Promise<{ page?: string; q?: string }>;
};

export default async function HomePage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const pageRaw = Number.parseInt(sp.page ?? "1", 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;

  const { products, total, pageSize, error, query } = await getProductsPage(page, q);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  if (page > totalPages && total > 0) {
    redirect(catalogHref(totalPages, query));
  }

  const items = products as ProductRow[];

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-2xl text-center sm:text-left">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          Affiliate picks
        </p>
        <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 sm:text-4xl">
          Products worth opening in a new tab.
        </h1>
        <p className="mt-4 text-pretty text-lg leading-relaxed text-[var(--muted)]">
          Browse curated items, read the details, then continue on the retailer&apos;s site when you&apos;re
          ready.
        </p>
      </div>

      <div className="mt-10 flex flex-col gap-6 border-t border-stone-200/80 pt-10 dark:border-stone-800/80 sm:flex-row sm:items-end sm:justify-between">
        <CatalogSearch key={query} defaultQuery={query} />
        <p className="text-sm text-[var(--muted)]">
          Showing{" "}
          <span className="font-medium text-stone-900 dark:text-stone-100">{items.length}</span> of{" "}
          <span className="font-medium text-stone-900 dark:text-stone-100">{total}</span>
        </p>
      </div>

      {error ? (
        <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 px-6 py-5 text-left text-sm text-red-900 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-100">
          <p className="font-semibold">Could not load products</p>
          <p className="mt-2 text-red-800/90 dark:text-red-100/85">{error}</p>
          <p className="mt-3 text-xs text-red-800/80 dark:text-red-200/70">
            Run <code className="rounded bg-red-100 px-1 py-0.5 dark:bg-red-900/60">supabase/schema.sql</code>{" "}
            in the Supabase SQL editor, confirm your{" "}
            <code className="rounded bg-red-100 px-1 py-0.5 dark:bg-red-900/60">.env.local</code> keys, then
            refresh.
          </p>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-14 rounded-3xl border border-dashed border-stone-300 bg-[color-mix(in_oklab,var(--card)_92%,transparent)] px-8 py-16 text-center dark:border-stone-700">
          <p className="text-lg font-medium text-stone-900 dark:text-stone-100">No products yet</p>
          <p className="mt-2 text-[var(--muted)]">
            {query
              ? `Nothing matched “${query}”. Try another search.`
              : "Add your first item from the admin panel to populate this grid."}
          </p>
          {!query ? (
            <Link
              href="/admin/login"
              className="mt-6 inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Go to admin
            </Link>
          ) : null}
        </div>
      ) : (
        <>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => (
              <li key={p.id} className="h-full">
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
          <div className="mt-12">
            <CatalogPagination page={page} total={total} pageSize={pageSize} query={query} />
          </div>
        </>
      )}
    </div>
  );
}
