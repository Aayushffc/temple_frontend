import type { TempleTenant } from "@/types";
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  AuthTokenBundle,
  BackendAdmin,
} from "@/types/api";

const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "https://temple-backend-px4m.onrender.com/api";

export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, "");

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api$/, "");

const STORAGE_KEYS = {
  accessToken: "moksha_access_token",
  refreshToken: "moksha_refresh_token",
  admin: "moksha_admin",
} as const;

export class ApiError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
  }
}

export interface StoredSession {
  accessToken: string | null;
  refreshToken: string | null;
  admin: BackendAdmin | null;
}

export function getStoredSession(): StoredSession {
  if (typeof window === "undefined") {
    return { accessToken: null, refreshToken: null, admin: null };
  }
  try {
    const accessToken = window.localStorage.getItem(STORAGE_KEYS.accessToken);
    const refreshToken = window.localStorage.getItem(STORAGE_KEYS.refreshToken);
    const rawAdmin = window.localStorage.getItem(STORAGE_KEYS.admin);
    const admin = rawAdmin ? (JSON.parse(rawAdmin) as BackendAdmin) : null;
    return { accessToken, refreshToken, admin };
  } catch {
    return { accessToken: null, refreshToken: null, admin: null };
  }
}

export function setStoredSession(bundle: AuthTokenBundle): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEYS.accessToken, bundle.accessToken);
  window.localStorage.setItem(STORAGE_KEYS.refreshToken, bundle.refreshToken);
  window.localStorage.setItem(STORAGE_KEYS.admin, JSON.stringify(bundle.admin));
}

export function updateStoredAdmin(admin: BackendAdmin): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEYS.admin, JSON.stringify(admin));
}

export function clearStoredSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEYS.accessToken);
  window.localStorage.removeItem(STORAGE_KEYS.refreshToken);
  window.localStorage.removeItem(STORAGE_KEYS.admin);
}

let activeRefreshPromise: Promise<string | null> | null = null;

async function attemptTokenRefresh(): Promise<string | null> {
  if (activeRefreshPromise) return activeRefreshPromise;

  activeRefreshPromise = (async () => {
    const { refreshToken } = getStoredSession();
    if (!refreshToken) return null;

    try {
      const res = await fetch(`${API_BASE_URL}/admin/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) {
        clearStoredSession();
        return null;
      }

      const payload = (await res.json()) as ApiSuccessResponse<AuthTokenBundle>;
      setStoredSession(payload.data);
      return payload.data.accessToken;
    } catch {
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

export interface ApiRequestOptions extends RequestInit {
  tenantSlug?: string;
  skipAuth?: boolean;
  retryOnUnauthorized?: boolean;
}

/**
 * Typed HTTP client aligned with Temple_backend (Express + Prisma + JWT Bearer auth).
 * Handles automatic single-flight refresh token rotation on 401 responses.
 */
export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    tenantSlug,
    skipAuth = false,
    retryOnUnauthorized = true,
    headers,
    ...rest
  } = options;

  const { accessToken } = getStoredSession();

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        ...(!skipAuth && accessToken
          ? { Authorization: `Bearer ${accessToken}` }
          : {}),
        ...(tenantSlug ? { "X-Tenant-Slug": tenantSlug } : {}),
        ...headers,
      },
    });
  } catch {
    throw new ApiError(
      "Cannot reach the server right now. Check that the backend is running or wake it up from Sign In.",
      0,
    );
  }

  if (res.status === 401 && !skipAuth && retryOnUnauthorized) {
    const newAccessToken = await attemptTokenRefresh();
    if (newAccessToken) {
      return apiRequest<T>(endpoint, {
        ...options,
        retryOnUnauthorized: false,
      });
    }
  }

  const body = (await res.json().catch(() => null)) as
    | ApiSuccessResponse<T>
    | ApiErrorResponse
    | null;

  if (!res.ok) {
    const message =
      body && "message" in body && typeof body.message === "string"
        ? body.message
        : `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }

  if (body && "data" in body) {
    return body.data;
  }

  return body as T;
}

export function getTenantPublicPath(tenant: Pick<TempleTenant, "slug">): string {
  return `/temple/${tenant.slug}`;
}
