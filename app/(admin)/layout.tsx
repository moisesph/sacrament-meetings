// sacrament-meetings/app/(admin)/layout.tsx
import type { ReactNode } from "react";
import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <div className="mx-auto mb-6 flex max-w-2xl flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <p className="text-sm font-semibold text-slate-600">Bishopric area</p>

        <Link
          href="/meetings"
          className="rounded-sm bg-[var(--color-primary)] px-3 py-1.5 text-sm font-semibold text-white hover:opacity-90"
        >
          Home
        </Link>
      </div>

      {children}
    </>
  );
}