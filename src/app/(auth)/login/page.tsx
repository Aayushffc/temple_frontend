"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Flame, Lock, Mail, Server } from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { checkBackendHealth } from "@/lib/api/auth";
import { ApiError, BACKEND_ORIGIN } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, admin } = useAuth();

  const [email, setEmail] = useState("admin@temple.local");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<{
    checked: boolean;
    ok: boolean;
    message: string;
  }>({ checked: false, ok: false, message: "Checking..." });

  useEffect(() => {
    void checkBackendHealth().then((res) =>
      setBackendStatus({ checked: true, ...res }),
    );
  }, []);

  useEffect(() => {
    if (isAuthenticated && admin) {
      router.replace(admin.role === "SUPER_ADMIN" ? "/admin" : "/erp");
    }
  }, [isAuthenticated, admin, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedIn = await login({ email: email.trim(), password });
      router.push(loggedIn.role === "SUPER_ADMIN" ? "/admin" : "/erp");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          `Unable to reach backend at ${BACKEND_ORIGIN}. Ensure Temple_backend is running.`,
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
            Admin &amp; Staff Sign In
          </h1>
          <p className="mt-1.5 text-sm text-[#57534E]">
            Sign in with your Temple Backend credentials
          </p>
        </div>

        {/* Backend Health Indicator */}
        <div className="flex items-center justify-between rounded-xl border border-[#E6DFD5] bg-white px-4 py-2.5 text-xs">
          <span className="flex items-center gap-2 font-medium text-[#57534E]">
            <Server className="h-3.5 w-3.5" />
            {BACKEND_ORIGIN}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              !backendStatus.checked
                ? "text-stone-400"
                : backendStatus.ok
                  ? "text-emerald-700"
                  : "text-rose-600"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                !backendStatus.checked
                  ? "bg-stone-300"
                  : backendStatus.ok
                    ? "bg-emerald-500"
                    : "bg-rose-500"
              }`}
            />
            {!backendStatus.checked
              ? "Checking"
              : backendStatus.ok
                ? "Connected"
                : "Offline"}
          </span>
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
                placeholder="admin@temple.local"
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
          Want to preview without signing in?{" "}
          <Link href="/erp" className="font-semibold text-[#B45309] hover:underline">
            Explore Demo ERP →
          </Link>
        </div>
      </div>
    </div>
  );
}
