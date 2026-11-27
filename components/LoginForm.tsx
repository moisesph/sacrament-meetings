"use client";
// sacrament-meetings/components/LoginForm.tsx

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { authenticate } from "@/lib/auth-actions";

export default function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/meetings/new";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, formAction, isPending] = useActionState(
    authenticate,
    undefined,
  );

  return (
    <form action={formAction} className="mt-6 grid gap-4">
      <div className="grid gap-1">
        <label htmlFor="email" className="text-sm font-semibold text-slate-900">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="rounded-sm border border-slate-300 px-3 py-2 text-slate-900"
        />
      </div>

      <div className="grid gap-1">
        <label htmlFor="password" className="text-sm font-semibold text-slate-900">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="rounded-sm border border-slate-300 px-3 py-2 text-slate-900"
        />
      </div>

      <input type="hidden" name="redirectTo" value={callbackUrl} />

      <button
        type="submit"
        disabled={isPending}
        className="mt-2 w-fit rounded-sm bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
      >
        {isPending ? "Signing in…" : "Sign in"}
      </button>

      <p aria-live="polite" className="min-h-5 text-sm text-red-700">
        {errorMessage}
      </p>
    </form>
  );
}