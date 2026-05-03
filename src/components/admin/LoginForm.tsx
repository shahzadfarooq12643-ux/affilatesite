"use client";

import { adminLoginAction, type AdminActionState } from "@/app/admin/actions";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";

function EyeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function EyeOffIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M10.7 10.7a3 3 0 1 0 4.2 4.2M9.88 9.88A10 10 0 0 1 12 5c6 0 10 7 10 7a18 18 0 0 1-2.17 3M6.11 6.11A18 18 0 0 0 2 12s4 7 10 7a10 10 0 0 0 4.51-1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="m2 2 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}

export function LoginForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const [state, action] = useActionState(adminLoginAction, null as AdminActionState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="space-y-5">
      {state?.error ? (
        <p className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-100">
          {state.error}
        </p>
      ) : null}
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium text-stone-300">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={defaultEmail}
          className="w-full rounded-xl border border-stone-700 bg-stone-900 px-4 py-3 text-sm text-stone-50 outline-none ring-orange-500/30 placeholder:text-stone-500 focus:border-orange-500 focus:ring-2"
          placeholder="you@example.com"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium text-stone-300">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            className="w-full rounded-xl border border-stone-700 bg-stone-900 py-3 pl-4 pr-12 text-sm text-stone-50 outline-none ring-orange-500/30 placeholder:text-stone-500 focus:border-orange-500 focus:ring-2"
            placeholder="••••••••"
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-stone-400 transition-colors hover:bg-stone-800 hover:text-stone-200"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            tabIndex={0}
          >
            {showPassword ? (
              <EyeOffIcon className="shrink-0" />
            ) : (
              <EyeIcon className="shrink-0" />
            )}
          </button>
        </div>
      </div>
      <SubmitButton />
    </form>
  );
}
