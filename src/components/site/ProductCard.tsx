import Image from "next/image";
import Link from "next/link";
import type { ProductRow } from "@/types/product";
import { publicProductImageUrl } from "@/lib/storage/product-images";

export function ProductCard({ product }: { product: ProductRow }) {
  const src = publicProductImageUrl(product.image_path);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-[var(--card)] shadow-sm ring-1 ring-black/[0.03] transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-stone-800/90 dark:ring-white/[0.05]">
      <Link href={`/products/${product.id}`} className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100 dark:bg-stone-900">
        {src ? (
          <Image
            src={src}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-stone-100 via-stone-50 to-orange-50 text-stone-400 dark:from-stone-900 dark:via-stone-950 dark:to-stone-900 dark:text-stone-600">
            <span className="text-3xl opacity-60">◇</span>
            <span className="text-xs font-medium uppercase tracking-wider">No image</span>
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="space-y-1">
          {product.price_label ? (
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
              {product.price_label}
            </p>
          ) : null}
          <h2 className="text-lg font-semibold leading-snug text-stone-900 dark:text-stone-50">
            <Link href={`/products/${product.id}`} className="hover:underline hover:underline-offset-4">
              {product.title}
            </Link>
          </h2>
          {product.description ? (
            <p className="line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">
              {product.description}
            </p>
          ) : null}
        </div>
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          <Link
            href={`/products/${product.id}`}
            className="inline-flex items-center justify-center rounded-full border border-stone-200 px-4 py-2 text-sm font-medium text-stone-800 transition-colors hover:border-stone-300 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-100 dark:hover:bg-stone-900"
          >
            Details
          </Link>
          <a
            href={product.affiliate_link}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex flex-1 items-center justify-center rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--accent-hover)] min-[380px]:flex-none"
          >
            Buy
          </a>
        </div>
      </div>
    </article>
  );
}
