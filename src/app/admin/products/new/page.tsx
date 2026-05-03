import { ProductEditor } from "@/components/admin/ProductEditor";
import Link from "next/link";

export default function NewProductPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">New product</h1>
          <p className="mt-2 text-sm text-stone-400">
            Paste the full affiliate URL shoppers should open on the retailer&apos;s site.
          </p>
        </div>
        <Link href="/admin/products" className="text-sm font-medium text-stone-400 hover:text-white">
          Cancel
        </Link>
      </div>
      <ProductEditor />
    </div>
  );
}
