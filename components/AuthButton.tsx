// sacrament-meetings/components/AuthButton.tsx
import Link from "next/link";
import { auth } from "@/auth";
import SignOutButton from "./SignOutButton";

export default async function AuthButton() {
  const session = await auth();

  if (!session?.user) {
    return (
      <Link
        href="/login"
        className="rounded-sm bg-[#006184] px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#004f6d]"
      >
        Bishopric sign in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <p className="text-sm text-slate-600">
        Signed in as{" "}
        <span className="font-semibold text-slate-900">
          {session.user.name ?? "bishopric"}
        </span>
      </p>
      <SignOutButton />
    </div>
  );
}