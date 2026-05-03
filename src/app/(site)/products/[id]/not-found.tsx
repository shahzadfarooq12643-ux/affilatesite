import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Missing</p>
      <h1 className="mt-3 text-3xl font-semibold text-stone-900 dark:text-stone-50">Product not found</h1>
      <p className="mt-3 text-[var(--muted)]">This pick may have been removed.</p>
      <Link
        href="/"
        className="mt-8 inline-flex rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
      >
        Browse catalog
      </Link>
    </div>
  );
}
