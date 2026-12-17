export type BackendAdminRole = "SUPER_ADMIN" | "ADMIN" | "STAFF";

export interface BackendPermission {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
}

export interface BackendAdmin {
  id: string;
  name: string;
  email: string;
  role: BackendAdminRole;
  permissions: string[];
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BackendTempleAssignment {
  id: string;
  createdAt: string;
  admin: BackendAdmin;
}

export interface BackendTemple {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  phone: string | null;
  email: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  admins?: BackendTempleAssignment[];
}

export interface ApiSuccessResponse<T> {
  status: "success";
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  status: "fail" | "error";
  statusCode?: number;
  message: string;
}

export interface AuthTokenBundle {
  admin: BackendAdmin;
  accessToken: string;
  refreshToken: string;
}
