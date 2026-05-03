import { ProductEditor } from "@/components/admin/ProductEditor";
import { getProductAdmin } from "@/lib/products/admin-queries";
import { publicProductImageUrl } from "@/lib/storage/product-images";
import type { ProductRow } from "@/types/product";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  const { product, error } = await getProductAdmin(id);

  if (error || !product) {
    notFound();
  }

  const row = product as ProductRow;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Edit product</h1>
          <p className="mt-2 max-w-xl text-sm text-stone-400">{row.title}</p>
        </div>
        <Link href="/admin/products" className="text-sm font-medium text-stone-400 hover:text-white">
          Back to list
        </Link>
      </div>
      <ProductEditor product={row} imagePreviewUrl={publicProductImageUrl(row.image_path)} />
    </div>
  );
}
