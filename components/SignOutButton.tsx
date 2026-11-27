// sacrament-meetings/components/SignOutButton.tsx
import { signOutAction } from "@/lib/auth-actions";

export default function SignOutButton() {
  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className="rounded-sm border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-900 hover:bg-slate-100"
      >
        Sign out
      </button>
    </form>
  );
}