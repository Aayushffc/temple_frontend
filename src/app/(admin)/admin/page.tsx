"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Building2,
  Edit3,
  ExternalLink,
  Flame,
  KeyRound,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { useTenant } from "@/features/tenants/tenant-context";
import {
  assignAdminRole,
  createAdmin,
  deleteAdmin,
  listAdmins,
  setAdminPermissions,
  setAdminStatus,
  updateAdmin,
} from "@/lib/api/admins";
import {
  assignTempleAdmin,
  createTemple,
  deleteTemple,
  listTemples,
  removeTempleAdmin,
  setTempleStatus,
  updateTemple,
} from "@/lib/api/temples";
import { ApiError } from "@/lib/api-client";
import type {
  BackendAdmin,
  BackendAdminRole,
  BackendTemple,
} from "@/types/api";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/ui/stat-card";

type AdminTab = "temples" | "admins";

export default function SuperAdminPage() {
  const {
    admin: currentAdmin,
    isAuthenticated,
    isSuperAdmin,
    logout,
  } = useAuth();
  const { tenants: demoTenants, setActiveTenantId, reloadBackendTenples } =
    useTenant();

  const [tab, setTab] = useState<AdminTab>("temples");
  const [backendTemples, setBackendTemples] = useState<BackendTemple[]>([]);
  const [backendAdmins, setBackendAdmins] = useState<BackendAdmin[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  // Create / Edit Temple modal
  const [templeModalOpen, setTempleModalOpen] = useState(false);
  const [editingTemple, setEditingTemple] = useState<BackendTemple | null>(null);
  const [tName, setTName] = useState("");
  const [tDesc, setTDesc] = useState("");
  const [tAddress, setTAddress] = useState("");
  const [tCity, setTCity] = useState("");
  const [tState, setTState] = useState("");
  const [tPincode, setTPincode] = useState("");
  const [tPhone, setTPhone] = useState("");
  const [tEmail, setTEmail] = useState("");

  // Assign Temple Admins modal
  const [assignModalTemple, setAssignModalTemple] =
    useState<BackendTemple | null>(null);
  const [selectedAdminToAssign, setSelectedAdminToAssign] = useState("");

  // Create / Edit Admin modal
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<BackendAdmin | null>(null);
  const [aName, setAName] = useState("");
  const [aEmail, setAEmail] = useState("");
  const [aPassword, setAPassword] = useState("");
  const [aRole, setARole] = useState<BackendAdminRole>("ADMIN");
  const [aPermissionsText, setAPermissionsText] = useState("poojas:manage");

  // Permissions Modal
  const [permAdmin, setPermAdmin] = useState<BackendAdmin | null>(null);
  const [permInput, setPermInput] = useState("");

  const notify = (type: "error" | "success", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const loadLiveData = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const templesPromise = listTemples();
      const adminsPromise = isSuperAdmin ? listAdmins() : Promise.resolve([]);
      const [templesData, adminsData] = await Promise.all([
        templesPromise,
        adminsPromise,
      ]);
      setBackendTemples(templesData);
      setBackendAdmins(adminsData);
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Failed to load backend data",
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isSuperAdmin]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    Promise.all([
      listTemples(),
      isSuperAdmin ? listAdmins() : Promise.resolve([] as BackendAdmin[]),
    ])
      .then(([templesData, adminsData]) => {
        if (!cancelled) {
          setBackendTemples(templesData);
          setBackendAdmins(adminsData);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          notify(
            "error",
            err instanceof ApiError ? err.message : "Failed to load backend data",
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, isSuperAdmin]);

  function openCreateTemple() {
    setEditingTemple(null);
    setTName("");
    setTDesc("");
    setTAddress("");
    setTCity("");
    setTState("");
    setTPincode("");
    setTPhone("");
    setTEmail("");
    setTempleModalOpen(true);
  }

  function openEditTemple(t: BackendTemple) {
    setEditingTemple(t);
    setTName(t.name);
    setTDesc(t.description ?? "");
    setTAddress(t.address ?? "");
    setTCity(t.city ?? "");
    setTState(t.state ?? "");
    setTPincode(t.pincode ?? "");
    setTPhone(t.phone ?? "");
    setTEmail(t.email ?? "");
    setTempleModalOpen(true);
  }

  async function handleSaveTemple(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        name: tName.trim(),
        ...(tDesc.trim() ? { description: tDesc.trim() } : {}),
        ...(tAddress.trim() ? { address: tAddress.trim() } : {}),
        ...(tCity.trim() ? { city: tCity.trim() } : {}),
        ...(tState.trim() ? { state: tState.trim() } : {}),
        ...(tPincode.trim() ? { pincode: tPincode.trim() } : {}),
        ...(tPhone.trim() ? { phone: tPhone.trim() } : {}),
        ...(tEmail.trim() ? { email: tEmail.trim() } : {}),
      };

      if (editingTemple) {
        await updateTemple(editingTemple.id, payload);
        notify("success", "Temple updated");
      } else {
        await createTemple({ ...payload, isActive: true });
        notify("success", "Temple created");
      }
      setTempleModalOpen(false);
      await Promise.all([loadLiveData(), reloadBackendTenples()]);
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Failed to save temple",
      );
    }
  }

  async function handleToggleTempleStatus(t: BackendTemple) {
    try {
      await setTempleStatus(t.id, !t.isActive);
      notify("success", `Temple ${!t.isActive ? "activated" : "deactivated"}`);
      await Promise.all([loadLiveData(), reloadBackendTenples()]);
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Status update failed",
      );
    }
  }

  async function handleDeleteTemple(t: BackendTemple) {
    try {
      await deleteTemple(t.id);
      notify("success", `Deleted ${t.name}`);
      await Promise.all([loadLiveData(), reloadBackendTenples()]);
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Delete failed",
      );
    }
  }

  async function handleAssignAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!assignModalTemple || !selectedAdminToAssign) return;
    try {
      const updated = await assignTempleAdmin(
        assignModalTemple.id,
        selectedAdminToAssign,
      );
      setAssignModalTemple(updated);
      setSelectedAdminToAssign("");
      notify("success", "Admin assigned to temple");
      await loadLiveData();
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Assignment failed",
      );
    }
  }

  async function handleRemoveAssignedAdmin(templeId: string, adminId: string) {
    try {
      const updated = await removeTempleAdmin(templeId, adminId);
      setAssignModalTemple(updated);
      notify("success", "Admin removed from temple");
      await loadLiveData();
    } catch (err) {
      notify("error", err instanceof ApiError ? err.message : "Remove failed");
    }
  }

  function openCreateAdmin() {
    setEditingAdmin(null);
    setAName("");
    setAEmail("");
    setAPassword("");
    setARole("ADMIN");
    setAPermissionsText("poojas:manage, bookings:manage");
    setAdminModalOpen(true);
  }

  function openEditAdmin(a: BackendAdmin) {
    setEditingAdmin(a);
    setAName(a.name);
    setAEmail(a.email);
    setAPassword("");
    setAdminModalOpen(true);
  }

  async function handleSaveAdmin(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editingAdmin) {
        await updateAdmin(editingAdmin.id, {
          name: aName.trim(),
          email: aEmail.trim(),
        });
        notify("success", "Admin updated");
      } else {
        const permissions = aPermissionsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        await createAdmin({
          name: aName.trim(),
          email: aEmail.trim(),
          password: aPassword,
          role: aRole,
          permissions,
        });
        notify("success", "Admin created");
      }
      setAdminModalOpen(false);
      await loadLiveData();
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Failed to save admin",
      );
    }
  }

  async function handleRoleChange(id: string, role: BackendAdminRole) {
    try {
      await assignAdminRole(id, role);
      notify("success", `Role updated to ${role}`);
      await loadLiveData();
    } catch (err) {
      notify("error", err instanceof ApiError ? err.message : "Role change failed");
    }
  }

  async function handleAdminStatusToggle(a: BackendAdmin) {
    try {
      await setAdminStatus(a.id, !a.isActive);
      notify("success", `Admin ${!a.isActive ? "activated" : "deactivated"}`);
      await loadLiveData();
    } catch (err) {
      notify("error", err instanceof ApiError ? err.message : "Status update failed");
    }
  }

  async function handleDeleteAdmin(a: BackendAdmin) {
    try {
      await deleteAdmin(a.id);
      notify("success", `Deleted ${a.name}`);
      await loadLiveData();
    } catch (err) {
      notify("error", err instanceof ApiError ? err.message : "Delete failed");
    }
  }

  async function handleSavePermissions(e: React.FormEvent) {
    e.preventDefault();
    if (!permAdmin) return;
    const permissions = permInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    try {
      await setAdminPermissions(permAdmin.id, permissions);
      setPermAdmin(null);
      notify("success", "Permissions updated");
      await loadLiveData();
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Failed to update permissions",
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      {/* Super Admin Topbar */}
      <header className="border-b border-stone-800 bg-[#1C1917] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B45309]">
              <Flame className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-base font-bold">
                MokshaCloud{" "}
                <span className="text-[#D4AF37]">Super Admin</span>
              </span>
              <p className="text-[11px] text-stone-400">
                {isAuthenticated && currentAdmin
                  ? `${currentAdmin.name} · ${currentAdmin.role}`
                  : "Preview Mode (Sign in for live API)"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden items-center gap-1.5 text-xs font-medium text-stone-300 hover:text-white sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
            <Link href="/erp">
              <Button size="sm" variant="secondary">
                Open ERP
              </Button>
            </Link>
            {isAuthenticated ? (
              <Button
                size="sm"
                variant="outline"
                className="border-stone-600 bg-transparent text-white hover:bg-white/10"
                onClick={() => void logout()}
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            ) : (
              <Link href="/login">
                <Button size="sm">
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Feedback Toast */}
        {feedback ? (
          <div
            className={`rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {feedback.text}
          </div>
        ) : null}

        {/* Auth Notice when browsing unauthenticated */}
        {!isAuthenticated ? (
          <Card className="border-[#D4AF37]/60 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-[#1C1917]">
                  Connect to Temple Backend (`localhost:8000`)
                </h2>
                <p className="mt-0.5 text-xs text-[#57534E]">
                  Sign in with your backend `SUPER_ADMIN` or `ADMIN` credentials
                  to manage live PostgreSQL temples, admins, roles, and
                  permissions.
                </p>
              </div>
              <Link href="/login">
                <Button size="sm">
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In Now
                </Button>
              </Link>
            </div>
          </Card>
        ) : null}

        {/* Page Title + Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#1C1917]">
              Platform Control Plane
            </h1>
            <p className="mt-1 text-sm text-[#57534E]">
              {isAuthenticated
                ? "Connected live to /api/temples and /api/admins"
                : "Showing demo preview tenants until signed in"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAuthenticated ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void loadLiveData()}
                disabled={loading}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            ) : null}
            {isSuperAdmin && tab === "temples" ? (
              <Button size="sm" onClick={openCreateTemple}>
                <Plus className="h-4 w-4" />
                Create Temple
              </Button>
            ) : null}
            {isSuperAdmin && tab === "admins" ? (
              <Button size="sm" onClick={openCreateAdmin}>
                <UserPlus className="h-4 w-4" />
                Create Admin
              </Button>
            ) : null}
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label={isAuthenticated ? "Live Temples" : "Demo Temples"}
            value={String(
              isAuthenticated ? backendTemples.length : demoTenants.length,
            )}
            trend={
              isAuthenticated
                ? `${backendTemples.filter((t) => t.isActive).length} active in database`
                : "Local preview data"
            }
            icon={Building2}
          />
          <StatCard
            label="Admin Accounts"
            value={isAuthenticated ? String(backendAdmins.length) : "—"}
            trend={
              isSuperAdmin
                ? "SUPER_ADMIN, ADMIN & STAFF"
                : "Requires SUPER_ADMIN login"
            }
            icon={Users}
            accentClass="bg-amber-50 text-amber-700"
          />
          <StatCard
            label="API Session"
            value={isAuthenticated ? currentAdmin?.role ?? "ACTIVE" : "DEMO"}
            trend={
              isAuthenticated
                ? "JWT Bearer + Refresh Rotation"
                : "Sign in at /login"
            }
            icon={ShieldCheck}
            accentClass="bg-emerald-50 text-emerald-700"
          />
        </div>

        {/* Navigation Tabs */}
        {isAuthenticated ? (
          <div className="flex gap-2 border-b border-[#E6DFD5] pb-3">
            <button
              type="button"
              onClick={() => setTab("temples")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                tab === "temples"
                  ? "bg-[#1C1917] text-white"
                  : "bg-white text-[#57534E] border border-[#E6DFD5]"
              }`}
            >
              Temples ({backendTemples.length})
            </button>
            {isSuperAdmin ? (
              <button
                type="button"
                onClick={() => setTab("admins")}
                className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                  tab === "admins"
                    ? "bg-[#1C1917] text-white"
                    : "bg-white text-[#57534E] border border-[#E6DFD5]"
                }`}
              >
                Admin Management ({backendAdmins.length})
              </button>
            ) : null}
          </div>
        ) : null}

        {/* TEMPLES TABLE (Live or Demo Fallback) */}
        {tab === "temples" ? (
          <Card className="overflow-hidden">
            <CardHeader
              title={
                isAuthenticated ? "Temples Directory (Live DB)" : "Sample Temples"
              }
              description={
                isAuthenticated
                  ? "Manage temples, active status, and assigned admins"
                  : "Sign in to manage real records in Temple_backend"
              }
            />
            <div className="overflow-x-auto">
              {isAuthenticated ? (
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E6DFD5] bg-[#FAF8F5] text-xs uppercase text-[#57534E]">
                    <tr>
                      <th className="px-5 py-3.5">Temple</th>
                      <th className="px-5 py-3.5">Location &amp; Contact</th>
                      <th className="px-5 py-3.5">Assigned Admins</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {backendTemples.map((t) => (
                      <tr key={t.id} className="hover:bg-stone-50/70">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#1C1917]">
                            {t.name}
                          </p>
                          {t.description ? (
                            <p className="mt-0.5 line-clamp-1 text-xs text-[#57534E]">
                              {t.description}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#57534E]">
                          <p>
                            {[t.city, t.state].filter(Boolean).join(", ") || "—"}
                          </p>
                          <p>{t.phone || t.email || "—"}</p>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {(t.admins ?? []).map((a) => (
                              <Badge key={a.id} variant="neutral">
                                {a.admin.name}
                              </Badge>
                            ))}
                            {isSuperAdmin ? (
                              <button
                                type="button"
                                onClick={() => setAssignModalTemple(t)}
                                className="text-xs font-semibold text-[#B45309] hover:underline cursor-pointer"
                              >
                                + Assign
                              </button>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            disabled={!isSuperAdmin}
                            onClick={() => void handleToggleTempleStatus(t)}
                            className={isSuperAdmin ? "cursor-pointer" : ""}
                          >
                            <Badge variant={t.isActive ? "success" : "danger"}>
                              {t.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </button>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href="/erp"
                              onClick={() => setActiveTenantId(t.id)}
                            >
                              <Button size="sm" variant="outline">
                                ERP
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditTemple(t)}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>
                            {isSuperAdmin ? (
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => void handleDeleteTemple(t)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {backendTemples.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-10 text-center text-sm text-[#57534E]"
                        >
                          No temples created yet. Click &ldquo;Create
                          Temple&rdquo; to add the first temple.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E6DFD5] bg-[#FAF8F5] text-xs uppercase text-[#57534E]">
                    <tr>
                      <th className="px-5 py-3.5">Sample Temple</th>
                      <th className="px-5 py-3.5">Domain</th>
                      <th className="px-5 py-3.5 text-right">Preview</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {demoTenants.map((t) => (
                      <tr key={t.id}>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#1C1917]">
                            {t.name}
                          </p>
                          <p className="text-xs text-[#57534E]">
                            {t.branding.location}
                          </p>
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-[#57534E]">
                          {t.subdomain}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex gap-2">
                            <Link
                              href="/erp"
                              onClick={() => setActiveTenantId(t.id)}
                            >
                              <Button size="sm" variant="outline">
                                ERP
                              </Button>
                            </Link>
                            <Link href={`/temple/${t.slug}`}>
                              <Button size="sm" variant="secondary">
                                Site <ExternalLink className="h-3 w-3" />
                              </Button>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </Card>
        ) : null}

        {/* ADMINS MANAGEMENT TABLE (SUPER_ADMIN only) */}
        {tab === "admins" && isSuperAdmin ? (
          <Card className="overflow-hidden">
            <CardHeader
              title="Admin Accounts & Permissions"
              description="Create accounts, assign roles, toggle active state, and manage granular permissions"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E6DFD5] bg-[#FAF8F5] text-xs uppercase text-[#57534E]">
                  <tr>
                    <th className="px-5 py-3.5">Admin</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Permissions</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {backendAdmins.map((a) => {
                    const isSelf = a.id === currentAdmin?.id;
                    return (
                      <tr key={a.id} className="hover:bg-stone-50/70">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#1C1917]">
                            {a.name}{" "}
                            {isSelf ? (
                              <span className="text-xs font-normal text-[#B45309]">
                                (You)
                              </span>
                            ) : null}
                          </p>
                          <p className="text-xs text-[#57534E]">{a.email}</p>
                        </td>
                        <td className="px-5 py-4">
                          <select
                            disabled={isSelf}
                            value={a.role}
                            onChange={(e) =>
                              void handleRoleChange(
                                a.id,
                                e.target.value as BackendAdminRole,
                              )
                            }
                            className="rounded-lg border border-[#E6DFD5] bg-white px-2.5 py-1 text-xs font-semibold disabled:opacity-60"
                          >
                            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                            <option value="ADMIN">ADMIN</option>
                            <option value="STAFF">STAFF</option>
                          </select>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap items-center gap-1">
                            {a.permissions.map((p) => (
                              <Badge key={p} variant="saffron">
                                {p}
                              </Badge>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                setPermAdmin(a);
                                setPermInput(a.permissions.join(", "));
                              }}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309] hover:underline cursor-pointer"
                            >
                              <KeyRound className="h-3 w-3" />
                              Edit
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => void handleAdminStatusToggle(a)}
                            className={!isSelf ? "cursor-pointer" : "opacity-60"}
                          >
                            <Badge variant={a.isActive ? "success" : "danger"}>
                              {a.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </button>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditAdmin(a)}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              disabled={isSelf}
                              onClick={() => void handleDeleteAdmin(a)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        ) : null}
      </main>

      {/* Create / Edit Temple Modal */}
      <Modal
        open={templeModalOpen}
        onClose={() => setTempleModalOpen(false)}
        title={editingTemple ? "Update Temple" : "Create New Temple"}
        subtitle="POST / PUT /api/temples"
      >
        <form onSubmit={handleSaveTemple} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#1C1917]">
              Temple Name *
            </label>
            <input
              required
              value={tName}
              onChange={(e) => setTName(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[#E6DFD5] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1C1917]">
              Description
            </label>
            <textarea
              rows={2}
              value={tDesc}
              onChange={(e) => setTDesc(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E6DFD5] p-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1C1917]">
              Address
            </label>
            <input
              value={tAddress}
              onChange={(e) => setTAddress(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[#E6DFD5] px-3 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              placeholder="City"
              value={tCity}
              onChange={(e) => setTCity(e.target.value)}
              className="h-10 rounded-xl border border-[#E6DFD5] px-3 text-sm"
            />
            <input
              placeholder="State"
              value={tState}
              onChange={(e) => setTState(e.target.value)}
              className="h-10 rounded-xl border border-[#E6DFD5] px-3 text-sm"
            />
            <input
              placeholder="Pincode"
              value={tPincode}
              onChange={(e) => setTPincode(e.target.value)}
              className="h-10 rounded-xl border border-[#E6DFD5] px-3 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              placeholder="Phone"
              value={tPhone}
              onChange={(e) => setTPhone(e.target.value)}
              className="h-10 rounded-xl border border-[#E6DFD5] px-3 text-sm"
            />
            <input
              type="email"
              placeholder="Email"
              value={tEmail}
              onChange={(e) => setTEmail(e.target.value)}
              className="h-10 rounded-xl border border-[#E6DFD5] px-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setTempleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingTemple ? "Save Changes" : "Create Temple"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Assign Temple Admins Modal */}
      <Modal
        open={Boolean(assignModalTemple)}
        onClose={() => setAssignModalTemple(null)}
        title="Assigned Temple Admins"
        subtitle={assignModalTemple?.name}
      >
        {assignModalTemple ? (
          <div className="space-y-4">
            <div className="space-y-2">
              {(assignModalTemple.admins ?? []).length === 0 ? (
                <p className="text-xs text-[#57534E]">
                  No admins assigned to this temple yet.
                </p>
              ) : (
                (assignModalTemple.admins ?? []).map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1C1917]">
                        {entry.admin.name}
                      </p>
                      <p className="text-[#57534E]">
                        {entry.admin.email} · {entry.admin.role}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() =>
                        void handleRemoveAssignedAdmin(
                          assignModalTemple.id,
                          entry.admin.id,
                        )
                      }
                    >
                      Remove
                    </Button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAssignAdmin}
              className="flex gap-2 border-t border-[#E6DFD5] pt-4"
            >
              <select
                required
                value={selectedAdminToAssign}
                onChange={(e) => setSelectedAdminToAssign(e.target.value)}
                className="h-10 flex-1 rounded-xl border border-[#E6DFD5] px-3 text-sm"
              >
                <option value="">Select admin to assign...</option>
                {backendAdmins.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.role})
                  </option>
                ))}
              </select>
              <Button type="submit">Assign</Button>
            </form>
          </div>
        ) : null}
      </Modal>

      {/* Create / Edit Admin Modal */}
      <Modal
        open={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        title={editingAdmin ? "Edit Admin Details" : "Create Admin Account"}
        subtitle="POST / PUT /api/admins"
      >
        <form onSubmit={handleSaveAdmin} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#1C1917]">
              Full Name *
            </label>
            <input
              required
              value={aName}
              onChange={(e) => setAName(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[#E6DFD5] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1C1917]">
              Email Address *
            </label>
            <input
              required
              type="email"
              value={aEmail}
              onChange={(e) => setAEmail(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[#E6DFD5] px-3 text-sm"
            />
          </div>

          {!editingAdmin ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#1C1917]">
                  Password (min 8 chars) *
                </label>
                <input
                  required
                  minLength={8}
                  type="password"
                  value={aPassword}
                  onChange={(e) => setAPassword(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#E6DFD5] px-3 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917]">
                    Role
                  </label>
                  <select
                    value={aRole}
                    onChange={(e) =>
                      setARole(e.target.value as BackendAdminRole)
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-[#E6DFD5] px-3 text-sm"
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="STAFF">STAFF</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917]">
                    Permissions (comma-separated)
                  </label>
                  <input
                    value={aPermissionsText}
                    onChange={(e) => setAPermissionsText(e.target.value)}
                    placeholder="poojas:manage, bookings:manage"
                    className="mt-1 h-10 w-full rounded-xl border border-[#E6DFD5] px-3 text-sm"
                  />
                </div>
              </div>
            </>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAdminModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingAdmin ? "Update Admin" : "Create Admin"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Permissions Modal */}
      <Modal
        open={Boolean(permAdmin)}
        onClose={() => setPermAdmin(null)}
        title="Manage Admin Permissions"
        subtitle={permAdmin?.email}
      >
        <form onSubmit={handleSavePermissions} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1C1917]">
              Permissions (comma-separated)
            </label>
            <input
              value={permInput}
              onChange={(e) => setPermInput(e.target.value)}
              placeholder="poojas:manage, bookings:manage"
              className="mt-1 h-10 w-full rounded-xl border border-[#E6DFD5] px-3 text-sm font-mono"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPermAdmin(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Permissions</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
