import { apiRequest } from "@/lib/api-client";
import type { BackendTemple } from "@/types/api";

export interface CreateTempleInput {
  name: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  phone?: string;
  email?: string;
  isActive?: boolean;
}

export interface UpdateTempleInput {
  name?: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  phone?: string;
  email?: string;
}

export async function listTemples(): Promise<BackendTemple[]> {
  return apiRequest<BackendTemple[]>("/temples", { method: "GET" });
}

export async function getTempleById(id: string): Promise<BackendTemple> {
  return apiRequest<BackendTemple>(`/temples/${id}`, { method: "GET" });
}

export async function createTemple(
  input: CreateTempleInput,
): Promise<BackendTemple> {
  return apiRequest<BackendTemple>("/temples", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateTemple(
  id: string,
  input: UpdateTempleInput,
): Promise<BackendTemple> {
  return apiRequest<BackendTemple>(`/temples/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function deleteTemple(id: string): Promise<{ id: string }> {
  return apiRequest<{ id: string }>(`/temples/${id}`, {
    method: "DELETE",
  });
}

export async function setTempleStatus(
  id: string,
  isActive: boolean,
): Promise<BackendTemple> {
  return apiRequest<BackendTemple>(`/temples/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

export async function assignTempleAdmin(
  templeId: string,
  adminId: string,
): Promise<BackendTemple> {
  return apiRequest<BackendTemple>(`/temples/${templeId}/admins`, {
    method: "POST",
    body: JSON.stringify({ adminId }),
  });
}

export async function removeTempleAdmin(
  templeId: string,
  adminId: string,
): Promise<BackendTemple> {
  return apiRequest<BackendTemple>(`/temples/${templeId}/admins/${adminId}`, {
    method: "DELETE",
  });
}
