import { apiRequest, BACKEND_ORIGIN } from "@/lib/api-client";
import type { AuthTokenBundle, BackendAdmin } from "@/types/api";

export interface LoginPayload {
  email: string;
  password: string;
}

export async function loginAdmin(payload: LoginPayload): Promise<AuthTokenBundle> {
  return apiRequest<AuthTokenBundle>("/admin/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true,
  });
}

export async function refreshAdminTokens(
  refreshToken: string,
): Promise<AuthTokenBundle> {
  return apiRequest<AuthTokenBundle>("/admin/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
    skipAuth: true,
  });
}

export async function logoutAdmin(
  refreshToken?: string,
): Promise<{ revokedSessions: number }> {
  return apiRequest<{ revokedSessions: number }>("/admin/auth/logout", {
    method: "POST",
    body: JSON.stringify(refreshToken ? { refreshToken } : {}),
  });
}

export async function getAdminProfile(): Promise<BackendAdmin> {
  return apiRequest<BackendAdmin>("/admin/auth/me", {
    method: "GET",
  });
}

export async function checkBackendHealth(): Promise<{
  ok: boolean;
  message: string;
}> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60_000);
  try {
    const res = await fetch(`${BACKEND_ORIGIN}/health`, {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!res.ok) {
      return { ok: false, message: `Status ${res.status}` };
    }
    const json = (await res.json()) as { message?: string };
    return { ok: true, message: json.message ?? "Temple Backend is healthy" };
  } catch {
    return { ok: false, message: "Server is sleeping or unreachable" };
  } finally {
    clearTimeout(timer);
  }
}
