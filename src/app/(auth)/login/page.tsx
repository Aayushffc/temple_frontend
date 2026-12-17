"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Flame, Lock, Mail, RefreshCw } from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { useTenant } from "@/features/tenants/tenant-context";
import { checkBackendHealth } from "@/lib/api/auth";
import { ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, admin, isHydrated } = useAuth();
  const { reloadBackendTenples } = useTenant();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [waking, setWaking] = useState(false);
  const [serverState, setServerState] = useState<
    "checking" | "awake" | "sleeping"
  >("checking");

  async function pingServer() {
    setWaking(true);
    setServerState("checking");
    const res = await checkBackendHealth();
    setServerState(res.ok ? "awake" : "sleeping");
    setWaking(false);
  }

  useEffect(() => {
    let cancelled = false;
    checkBackendHealth().then((res) => {
      if (!cancelled) {
        setServerState(res.ok ? "awake" : "sleeping");
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (isHydrated && isAuthenticated && admin) {
      router.replace(admin.role === "SUPER_ADMIN" ? "/admin" : "/erp");
    }
  }, [isHydrated, isAuthenticated, admin, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedIn = await login({ email: email.trim(), password });
      await reloadBackendTenples();
      router.push(loggedIn.role === "SUPER_ADMIN" ? "/admin" : "/erp");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          "Could not reach the server. Click 'Wake Up Server' above and try again.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <div className="mx-auto mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#B45309] text-white">
            <Flame className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-semibold text-[#1C1917]">
            Temple Portal Sign In
          </h1>
          <p className="mt-1.5 text-sm text-[#57534E]">
            Sign in to open your temple dashboard
          </p>
        </div>

        {/* Render Wake-Up / Server Health Bar */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E6DFD5] bg-white px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                serverState === "checking"
                  ? "bg-amber-400 animate-pulse"
                  : serverState === "awake"
                    ? "bg-emerald-500"
                    : "bg-stone-400"
              }`}
            />
            <span className="font-medium text-[#1C1917]">
              {serverState === "checking"
                ? "Waking up server..."
                : serverState === "awake"
                  ? "Server is ready"
                  : "Server may be sleeping"}
            </span>
          </div>

          <button
            type="button"
            disabled={waking}
            onClick={() => void pingServer()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6DFD5] bg-[#FAF8F5] px-2.5 py-1 text-xs font-semibold text-[#1C1917] hover:bg-[#F3EFE8] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3 w-3 ${waking ? "animate-spin" : ""}`}
            />
            {serverState === "awake" ? "Check" : "Wake Up Server"}
          </button>
        </div>

        {/* Login Form Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#E6DFD5] bg-white p-6 space-y-4"
        >
          {error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-[#1C1917]"
            >
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@temple.org"
                className="h-10 w-full rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] pl-9 pr-3 text-sm outline-none focus:border-[#B45309]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-[#1C1917]"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-10 w-full rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] pl-9 pr-3 text-sm outline-none focus:border-[#B45309]"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="text-center text-xs text-[#57534E]">
          Want to look around first?{" "}
          <Link href="/erp" className="font-semibold text-[#B45309] hover:underline">
            Explore Demo Workspace →
          </Link>
        </div>
      </div>
    </div>
  );
}
