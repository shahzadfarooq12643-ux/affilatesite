export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-stone-200/80 bg-[color-mix(in_oklab,var(--card)_88%,var(--background))] py-10 dark:border-stone-800/80">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>Picks may include affiliate links. Purchases help support this site.</p>
        <p className="text-xs text-stone-400 dark:text-stone-500">
          Partner checkout opens in a new tab.
        </p>
      </div>
    </footer>
  );
}
