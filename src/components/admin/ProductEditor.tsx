"use client";

import {
  createProductAction,
  deleteProductFormAction,
  updateProductAction,
  type AdminActionState,
} from "@/app/admin/actions";
import type { ProductRow } from "@/types/product";
import Image from "next/image";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

function SaveButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending ? "Saving…" : label}
    </button>
  );
}

export function ProductEditor({
  product,
  imagePreviewUrl,
}: {
  product?: ProductRow;
  /** Resolved on the server so `BUCKET_URL` (non-public) still works for previews. */
  imagePreviewUrl?: string | null;
}) {
  const isEdit = Boolean(product);
  const [state, action] = useActionState(
    isEdit && product
      ? updateProductAction.bind(null, product.id)
      : createProductAction,
    null as AdminActionState,
  );

  const previewSrc = imagePreviewUrl ?? null;

  return (
    <form action={action} className="max-w-2xl space-y-6">
      {state?.error ? (
        <p className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-100">
          {state.error}
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="title" className="text-sm font-medium text-stone-300">
            Title
          </label>
          <input
            id="title"
            name="title"
            required
            defaultValue={product?.title ?? ""}
            className="w-full rounded-xl border border-stone-700 bg-stone-900 px-4 py-3 text-sm text-stone-50 outline-none ring-orange-500/30 focus:border-orange-500 focus:ring-2"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="description" className="text-sm font-medium text-stone-300">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={5}
            defaultValue={product?.description ?? ""}
            className="w-full resize-y rounded-xl border border-stone-700 bg-stone-900 px-4 py-3 text-sm text-stone-50 outline-none ring-orange-500/30 focus:border-orange-500 focus:ring-2"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="affiliate_link" className="text-sm font-medium text-stone-300">
            Affiliate link (full URL)
          </label>
          <input
            id="affiliate_link"
            name="affiliate_link"
            type="url"
            required
            placeholder="https://"
            defaultValue={product?.affiliate_link ?? ""}
            className="w-full rounded-xl border border-stone-700 bg-stone-900 px-4 py-3 text-sm text-stone-50 outline-none ring-orange-500/30 focus:border-orange-500 focus:ring-2"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="price_label" className="text-sm font-medium text-stone-300">
            Price label (optional)
          </label>
          <input
            id="price_label"
            name="price_label"
            placeholder="$49 · From €39"
            defaultValue={product?.price_label ?? ""}
            className="w-full rounded-xl border border-stone-700 bg-stone-900 px-4 py-3 text-sm text-stone-50 outline-none ring-orange-500/30 focus:border-orange-500 focus:ring-2"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="image" className="text-sm font-medium text-stone-300">
            Image (optional, max 5MB)
          </label>
          <input
            id="image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="block w-full text-sm text-stone-300 file:mr-4 file:rounded-lg file:border-0 file:bg-stone-800 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-stone-100 hover:file:bg-stone-700"
          />
        </div>
      </div>

      {isEdit && previewSrc ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-4 sm:flex-row sm:items-center">
          <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-lg border border-stone-800">
            <Image src={previewSrc} alt={product?.title ?? "Preview"} fill className="object-cover" sizes="128px" />
          </div>
          <label className="flex items-start gap-3 text-sm text-stone-300">
            <input type="checkbox" name="remove_image" value="1" className="mt-1 rounded border-stone-600" />
            Remove current image (upload a new file above to replace instead)
          </label>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <SaveButton label={isEdit ? "Save changes" : "Create product"} />
      </div>
    </form>
  );
}

export function DeleteProductButton({ productId }: { productId: string }) {
  const [state, action] = useActionState(deleteProductFormAction, null as AdminActionState);

  return (
    <form action={action} className="inline">
      <input type="hidden" name="product_id" value={productId} />
      {state?.error ? (
        <p className="mb-2 text-xs text-red-300">{state.error}</p>
      ) : null}
      <button
        type="submit"
        className="rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-200 transition-colors hover:bg-red-950/50"
        formNoValidate
        onClick={(e) => {
          if (!confirm("Delete this product and its stored image?")) {
            e.preventDefault();
          }
        }}
      >
        Delete
      </button>
    </form>
  );
}
