import { publicProductImageUrl } from "@/lib/storage/product-images";
import { getProductById } from "@/lib/products/queries";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { product } = await getProductById(id);
  if (!product) return { title: "Product" };
  return {
    title: product.title,
    description: product.description ?? `View details and partner link for ${product.title}.`,
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const { product, error } = await getProductById(id);

  if (error || !product) {
    notFound();
  }

  const src = publicProductImageUrl(product.image_path);

  return (
    <article className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <Link
          href="/"
          className="text-sm font-medium text-[var(--accent)] hover:underline hover:underline-offset-4"
        >
          ← Back to catalog
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-stone-200/90 bg-stone-100 shadow-sm dark:border-stone-800/90 dark:bg-stone-900">
          {src ? (
            <Image src={src} alt={product.title} fill priority className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-stone-100 via-stone-50 to-orange-50 text-stone-400 dark:from-stone-900 dark:via-stone-950 dark:to-stone-900 dark:text-stone-600">
              <span className="text-5xl opacity-60">◇</span>
              <span className="text-sm font-medium uppercase tracking-wider">No image uploaded</span>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {product.price_label ? (
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              {product.price_label}
            </p>
          ) : null}
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-50 sm:text-4xl">
            {product.title}
          </h1>
          {product.description ? (
            <div className="max-w-none">
              <p className="whitespace-pre-wrap leading-relaxed text-[var(--muted)]">{product.description}</p>
            </div>
          ) : (
            <p className="text-[var(--muted)]">No description provided.</p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={product.affiliate_link}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-8 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[var(--accent-hover)]"
            >
              Buy via partner site
            </a>
            <p className="text-xs text-[var(--muted)] sm:max-w-[14rem]">
              Opens the retailer in a new browser tab. You complete checkout on their website.
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
