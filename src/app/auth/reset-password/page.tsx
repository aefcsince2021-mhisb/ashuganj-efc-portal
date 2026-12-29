"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2 } from "lucide-react";
import { resetPasswordAction } from "@/app/actions/auth-actions";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await resetPasswordAction({ password, confirm_password: confirmPassword });
      if (!res.ok) {
        setError(res.error ?? "Failed");
        return;
      }
      router.push("/app");
      router.refresh();
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#05070C] px-4">
      <div className="glass-panel w-full max-w-md rounded-3xl border border-white/10 p-7 shadow-2xl">
        <div className="flex items-center gap-2 text-lg font-bold text-white">
          <KeyRound className="h-5 w-5 text-amber-400" />
          Set New Password
        </div>
        <p className="mt-1 text-xs text-zinc-400">
          Enter a strong new password for your Ashuganj eFC account.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New Password (8+ chars, A-z, 0-9, !@#)"
            className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-red-500"
          />
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm New Password"
            className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-red-500"
          />
          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-700 to-red-600 py-3 text-sm font-semibold text-white hover:from-red-600 hover:to-red-500 disabled:opacity-60"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Update Password
          </button>
        </form>
      </div>
    </main>
  );
}
