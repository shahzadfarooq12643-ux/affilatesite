import { LoginForm } from "@/components/admin/LoginForm";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Admin sign in",
};

type Props = {
  searchParams: Promise<{ error?: string }>;
};

export default async function AdminLoginPage({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const allowed = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (!allowed || user.email?.trim().toLowerCase() === allowed) {
      redirect("/admin/products");
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-16">
      <div className="absolute left-4 top-4 sm:left-6 sm:top-6">
        <Link href="/" className="text-sm font-medium text-stone-400 hover:text-white">
          ← Back to site
        </Link>
      </div>
      <div className="w-full max-w-md rounded-3xl border border-stone-800 bg-stone-900/60 p-8 shadow-2xl shadow-black/40 backdrop-blur">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-400">Admin</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">Sign in</h1>
          <p className="mt-2 text-sm text-stone-400">
            Logins are checked by <strong className="font-medium text-stone-300">Supabase Auth</strong>, not by{" "}
            <code className="rounded bg-stone-800 px-1 py-0.5 text-[0.8rem]">.env</code>. Create the user under{" "}
            <span className="whitespace-nowrap">Authentication → Users</span> and use{" "}
            <strong className="font-medium text-stone-300">that</strong> email and password here.{" "}
            <code className="rounded bg-stone-800 px-1 py-0.5 text-[0.8rem]">ADMIN_EMAIL</code> in{" "}
            <code className="rounded bg-stone-800 px-1 py-0.5 text-[0.8rem]">.env.local</code> only restricts which
            email may access admin after sign-in — it does not set or store your password.
          </p>
          {sp.error === "not-admin" ? (
            <p className="mt-3 rounded-lg border border-amber-500/40 bg-amber-950/40 px-3 py-2 text-xs text-amber-100">
              This account cannot access admin. Use the email allowed by{" "}
              <code className="rounded bg-black/30 px-1">ADMIN_EMAIL</code> in{" "}
              <code className="rounded bg-black/30 px-1">.env.local</code>, or remove that variable to allow any
              signed-in user.
            </p>
          ) : null}
        </div>
        <LoginForm defaultEmail={process.env.ADMIN_EMAIL?.trim() ?? ""} />
      </div>
    </div>
  );
}
