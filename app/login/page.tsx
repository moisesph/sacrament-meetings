// sacrament-meetings/app/login/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Bishopric Sign In",
  description: "Sign in to create and edit sacrament meeting programs.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-md">
      <Link
        href="/meetings"
        className="inline-flex items-center gap-1 text-sm font-semibold text-[#006184] hover:underline"
      >
        ← Back to meetings
      </Link>

      <div className="mt-4 border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Bishopric Sign In</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to create and edit sacrament meetings.
        </p>

        <Suspense fallback={<p className="mt-6 text-sm text-slate-600">Loading…</p>}>
          <LoginForm />
        </Suspense>
      </div>
    </section>
  );
}