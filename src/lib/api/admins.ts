import { apiRequest } from "@/lib/api-client";
import type {
  BackendAdmin,
  BackendAdminRole,
  BackendPermission,
} from "@/types/api";

export async function listAvailablePermissions(): Promise<BackendPermission[]> {
  return apiRequest<BackendPermission[]>("/admin/permissions", {
    method: "GET",
  });
}

export interface CreateAdminInput {
  name: string;
  email: string;
  password: string;
  role?: BackendAdminRole;
  permissions?: string[];
}

export interface UpdateAdminInput {
  name?: string;
  email?: string;
}

export async function listAdmins(): Promise<BackendAdmin[]> {
  return apiRequest<BackendAdmin[]>("/admins", { method: "GET" });
}

export async function getAdminById(id: string): Promise<BackendAdmin> {
  return apiRequest<BackendAdmin>(`/admins/${id}`, { method: "GET" });
}

export async function createAdmin(
  input: CreateAdminInput,
): Promise<BackendAdmin> {
  return apiRequest<BackendAdmin>("/admins", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateAdmin(
  id: string,
  input: UpdateAdminInput,
): Promise<BackendAdmin> {
  return apiRequest<BackendAdmin>(`/admins/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function deleteAdmin(id: string): Promise<{ id: string }> {
  return apiRequest<{ id: string }>(`/admins/${id}`, {
    method: "DELETE",
  });
}

export async function assignAdminRole(
  id: string,
  role: BackendAdminRole,
): Promise<BackendAdmin> {
  return apiRequest<BackendAdmin>(`/admins/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

export async function setAdminStatus(
  id: string,
  isActive: boolean,
): Promise<BackendAdmin> {
  return apiRequest<BackendAdmin>(`/admins/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

export async function setAdminPermissions(
  id: string,
  permissions: string[],
): Promise<BackendAdmin> {
  return apiRequest<BackendAdmin>(`/admins/${id}/permissions`, {
    method: "PATCH",
    body: JSON.stringify({ permissions }),
  });
}
