import { adminLogoutAction } from "@/app/admin/actions";
import Link from "next/link";

export default function AdminProductsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-stone-800/90 bg-stone-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <Link href="/admin/products" className="font-semibold text-white">
              Dashboard
            </Link>
            <Link href="/admin/products/new" className="text-stone-400 hover:text-white">
              New product
            </Link>
            <Link href="/" className="text-stone-400 hover:text-white">
              View storefront
            </Link>
          </div>
          <form action={adminLogoutAction}>
            <button
              type="submit"
              className="rounded-full border border-stone-700 px-4 py-1.5 text-sm font-medium text-stone-200 hover:border-stone-500 hover:text-white"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">{children}</div>
    </>
  );
}
