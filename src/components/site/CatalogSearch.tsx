"use client";

import { catalogHref } from "@/lib/products/catalog-url";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function CatalogSearch({ defaultQuery }: { defaultQuery: string }) {
  const router = useRouter();
  const [value, setValue] = useState(defaultQuery);

  return (
    <form
      className="flex w-full flex-col gap-2 sm:max-w-md sm:flex-row sm:items-center"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(catalogHref(1, value));
      }}
    >
      <label htmlFor="catalog-search" className="sr-only">
        Search products
      </label>
      <input
        id="catalog-search"
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search by title or description…"
        className="w-full rounded-full border border-stone-200 bg-[var(--card)] px-4 py-2.5 text-sm text-stone-900 shadow-inner outline-none ring-[var(--ring)] placeholder:text-stone-400 focus:border-orange-300 focus:ring-2 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:placeholder:text-stone-600 dark:focus:border-orange-700"
      />
      <button
        type="submit"
        className="shrink-0 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--accent-hover)]"
      >
        Search
      </button>
    </form>
  );
}
