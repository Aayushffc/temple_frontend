import type { TempleTenant } from "@/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

export interface ApiRequestOptions extends RequestInit {
  tenantSlug?: string;
}

/**
 * Shared typed HTTP client prepared for NestJS / Express multi-tenant backend integration.
 * Automatically injects tenant context headers so frontend modules stay backend-ready.
 */
export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { tenantSlug, headers, ...rest } = options;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(tenantSlug ? { "X-Tenant-Slug": tenantSlug } : {}),
      ...headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(`API Error (${response.status}): ${errorText}`);
  }

  return response.json() as Promise<T>;
}

/**
 * Resolves the canonical public URL for a tenant's white-label temple portal.
 */
export function getTenantPublicPath(tenant: Pick<TempleTenant, "slug">): string {
  return `/temple/${tenant.slug}`;
}
