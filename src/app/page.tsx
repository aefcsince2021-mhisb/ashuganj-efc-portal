"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Eye,
  EyeOff,
  Loader2,
  KeyRound,
  ArrowLeft,
  UserPlus,
  LogIn,
} from "lucide-react";
import { StadiumBackdrop } from "@/components/ui/StadiumBackdrop";
import { ShinyText } from "@/components/ui/ShinyText";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  signInAction,
  signUpAction,
  forgotPasswordAction,
} from "@/app/actions/auth-actions";

type Mode = "signin" | "signup" | "forgot";

export default function StartupAuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [playerName, setPlayerName] = useState("");
  const [efootballId, setEfootballId] = useState("");
  const [deviceName, setDeviceName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setSuccess(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      if (mode === "signin") {
        const res = await signInAction({ email, password });
        if (!res.ok) return setError(res.error ?? "Sign in failed");
        router.push("/app");
        router.refresh();
      } else if (mode === "signup") {
        const res = await signUpAction({
          player_name: playerName,
          efootball_user_id: efootballId,
          device_name: deviceName,
          email,
          password,
          confirm_password: confirmPassword,
        });
        if (!res.ok) return setError(res.error ?? "Sign up failed");
        setSuccess(res.message ?? "Account created!");
        setPassword("");
        setConfirmPassword("");
      } else {
        const res = await forgotPasswordAction({ email });
        if (!res.ok) return setError(res.error ?? "Failed");
        setSuccess(res.message ?? "Reset link sent to Gmail.");
      }
    });
  }

  const inputClass =
    "w-full rounded-2xl border border-slate-200/90 bg-white/85 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-inner outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-black/50 dark:text-white dark:placeholder-zinc-500 dark:focus:border-red-500";

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-8">
      <StadiumBackdrop />

      <div className="fixed right-4 top-4 z-30">
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="glass-panel glossy-sheen w-full max-w-md rounded-[2rem] border border-white/90 p-6 sm:p-8 dark:border-white/15"
      >
        <div className="flex flex-col items-center text-center">
          <motion.div
            whileHover={{ rotateY: 12, rotateX: -6, scale: 1.05 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="relative h-24 w-24 overflow-hidden rounded-3xl border-2 border-white bg-black p-1 shadow-[0_14px_30px_rgba(185,28,28,0.28)] dark:border-amber-400/35"
          >
            <Image
              src="/club-logo.jpg"
              alt="Ashuganj eFootball Community"
              fill
              className="object-contain"
              priority
            />
          </motion.div>

          <h1 className="mt-4 text-2xl font-black tracking-tight">
            <ShinyText text="Ashuganj eFootball Community" />
          </h1>
          <p className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.22em] text-red-700 dark:text-amber-400">
            Passion • Power • Pride • EST-2023
          </p>
        </div>

        {mode !== "forgot" ? (
          <div className="mt-6 grid grid-cols-2 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1 shadow-inner dark:border-white/10 dark:bg-black/50">
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition ${
                mode === "signin"
                  ? "bg-gradient-to-r from-red-700 to-red-600 text-white shadow-md shadow-red-600/30"
                  : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold transition ${
                mode === "signup"
                  ? "bg-gradient-to-r from-red-700 to-red-600 text-white shadow-md shadow-red-600/30"
                  : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              <UserPlus className="h-4 w-4" />
              Sign Up
            </button>
          </div>
        ) : (
          <div className="mt-6 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <KeyRound className="h-4 w-4 text-red-600 dark:text-amber-400" />
              Forgot Password
            </div>
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === "signup" && (
            <>
              <Field label="Player Name">
                <input
                  type="text"
                  required
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="e.g. Mahin Hasan"
                  className={inputClass}
                />
              </Field>
              <Field label="eFootball User ID">
                <input
                  type="text"
                  required
                  value={efootballId}
                  onChange={(e) => setEfootballId(e.target.value)}
                  placeholder="e.g. ASAA-123-456-789"
                  className={inputClass}
                />
              </Field>
              <Field label="Device Name">
                <input
                  type="text"
                  required
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  placeholder="e.g. Poco X6 Pro / iPhone 15"
                  className={inputClass}
                />
              </Field>
            </>
          )}

          <Field label="Gmail">
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="player@gmail.com"
              className={inputClass}
            />
          </Field>

          {mode !== "forgot" && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Password
                </label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="text-xs font-bold text-red-700 hover:text-red-600 dark:text-amber-400"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {mode === "signup" && (
                <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-500">
                  8+ chars: Uppercase, lowercase, number & symbol.
                </p>
              )}
            </div>
          )}

          {mode === "signup" && (
            <Field label="Confirm Password">
              <div className="relative">
                <input
                  type={showConfirmPass ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  {showConfirmPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>
          )}

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isPending}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-red-700/25 transition hover:brightness-105 disabled:opacity-60"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "signin" && "Enter Stadium"}
            {mode === "signup" && "Create Player Account"}
            {mode === "forgot" && "Send Reset Link"}
          </motion.button>
        </form>
      </motion.div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-zinc-300">
        {label}
      </label>
      {children}
    </div>
  );
}
