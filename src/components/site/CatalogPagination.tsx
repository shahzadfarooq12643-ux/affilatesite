import Link from "next/link";
import { catalogHref } from "@/lib/products/catalog-url";

type Props = {
  page: number;
  total: number;
  pageSize: number;
  query?: string;
};

export function CatalogPagination({ page, total, pageSize, query }: Props) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const prev = Math.max(1, page - 1);
  const next = Math.min(totalPages, page + 1);

  if (totalPages <= 1) return null;

  return (
    <nav
      className="flex flex-col items-center justify-between gap-4 border-t border-stone-200/80 pt-8 text-sm dark:border-stone-800/80 sm:flex-row"
      aria-label="Pagination"
    >
      <p className="text-[var(--muted)]">
        Page <span className="font-medium text-stone-900 dark:text-stone-100">{page}</span> of{" "}
        <span className="font-medium text-stone-900 dark:text-stone-100">{totalPages}</span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          aria-disabled={page <= 1}
          className={`rounded-full border px-4 py-2 font-medium transition-colors ${
            page <= 1
              ? "pointer-events-none border-stone-200 text-stone-300 dark:border-stone-800 dark:text-stone-700"
              : "border-stone-300 text-stone-800 hover:bg-stone-100 dark:border-stone-600 dark:text-stone-100 dark:hover:bg-stone-900"
          }`}
          href={catalogHref(prev, query)}
        >
          Previous
        </Link>
        <Link
          aria-disabled={page >= totalPages}
          className={`rounded-full border px-4 py-2 font-medium transition-colors ${
            page >= totalPages
              ? "pointer-events-none border-stone-200 text-stone-300 dark:border-stone-800 dark:text-stone-700"
              : "border-stone-300 text-stone-800 hover:bg-stone-100 dark:border-stone-600 dark:text-stone-100 dark:hover:bg-stone-900"
          }`}
          href={catalogHref(next, query)}
        >
          Next
        </Link>
      </div>
    </nav>
  );
}
