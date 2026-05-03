import Link from "next/link";

const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Curated Picks";

export function SiteNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[color-mix(in_oklab,var(--background)_85%,transparent)] backdrop-blur-md dark:border-stone-800/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2">
          <span className="grid h-9 w-9 place-content-center rounded-xl bg-[color-mix(in_oklab,var(--accent)_22%,transparent)] text-lg font-semibold text-[var(--accent)] ring-1 ring-[var(--ring)]">
            ◆
          </span>
          <span className="text-base font-semibold tracking-tight text-stone-900 dark:text-stone-50">
            {siteName}
          </span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-stone-600 dark:text-stone-300">
          <Link
            href="/"
            className="transition-colors hover:text-[var(--accent)] hover:underline-offset-4 hover:underline"
          >
            Catalog
          </Link>
          <Link
            href="/admin/login"
            className="text-stone-400 transition-colors hover:text-[var(--accent)] dark:text-stone-500"
          >
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
