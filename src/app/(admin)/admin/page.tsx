"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Building2,
  Check,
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
  X,
} from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { useTenant } from "@/features/tenants/tenant-context";
import {
  assignAdminRole,
  createAdmin,
  deleteAdmin,
  listAdmins,
  listAvailablePermissions,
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
  BackendPermission,
  BackendTemple,
} from "@/types/api";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/ui/stat-card";

type AdminTab = "temples" | "admins";

const ROLE_LABELS: Record<BackendAdminRole, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Temple Admin",
  STAFF: "Staff",
};

const DEFAULT_PERMISSION_OPTIONS: BackendPermission[] = [
  { id: "def_1", name: "poojas:manage", description: "Manage poojas and seva listings", createdAt: "" },
  { id: "def_2", name: "bookings:manage", description: "Manage devotee bookings", createdAt: "" },
  { id: "def_3", name: "donations:manage", description: "Manage donations and donation status", createdAt: "" },
  { id: "def_4", name: "events:manage", description: "Manage temple events", createdAt: "" },
  { id: "def_5", name: "content:manage", description: "Manage temple content and announcements", createdAt: "" },
  { id: "def_6", name: "reports:view", description: "View reports and analytics", createdAt: "" },
  { id: "def_7", name: "temples:manage", description: "Manage temples and temple admin assignments", createdAt: "" },
  { id: "def_8", name: "admins:manage", description: "Create, update and delete admins", createdAt: "" },
];

function PermissionPicker({
  available,
  selected,
  onChange,
}: {
  available: BackendPermission[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const options =
    available.length === 0 ? DEFAULT_PERMISSION_OPTIONS : available;

  const toggle = (name: string) => {
    if (selected.includes(name)) {
      onChange(selected.filter((p) => p !== name));
    } else {
      onChange([...selected, name]);
    }
  };

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((perm) => {
        const checked = selected.includes(perm.name);
        return (
          <button
            key={perm.id}
            type="button"
            onClick={() => toggle(perm.name)}
            className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
              checked
                ? "border-[#B45309] bg-orange-50/70"
                : "border-[#E6DFD5] bg-[#FAF8F5] hover:bg-white"
            }`}
          >
            <div
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                checked
                  ? "border-[#B45309] bg-[#B45309] text-white"
                  : "border-stone-300 bg-white"
              }`}
            >
              {checked ? <Check className="h-3 w-3" /> : null}
            </div>
            <span className="text-xs font-medium text-[#1C1917] leading-snug">
              {perm.description || perm.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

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
  const [availablePermissions, setAvailablePermissions] = useState<
    BackendPermission[]
  >([]);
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

  // Optional inline Temple Admin setup when creating a temple
  const [adminSetupMode, setAdminSetupMode] = useState<
    "create" | "existing" | "none"
  >("create");
  const [inlineExistingAdminId, setInlineExistingAdminId] = useState("");
  const [inlineAdminName, setInlineAdminName] = useState("");
  const [inlineAdminEmail, setInlineAdminEmail] = useState("");
  const [inlineAdminPassword, setInlineAdminPassword] = useState("");
  const [inlineAdminPerms, setInlineAdminPerms] = useState<string[]>([
    "poojas:manage",
    "bookings:manage",
    "donations:manage",
    "events:manage",
    "content:manage",
  ]);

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
  const [aPermissions, setAPermissions] = useState<string[]>([
    "poojas:manage",
    "bookings:manage",
  ]);

  // Permissions Modal
  const [permAdmin, setPermAdmin] = useState<BackendAdmin | null>(null);
  const [permSelection, setPermSelection] = useState<string[]>([]);

  const notify = (type: "error" | "success", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const loadLiveData = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const [templesData, adminsData, permsData] = await Promise.all([
        listTemples(),
        isSuperAdmin ? listAdmins() : Promise.resolve([] as BackendAdmin[]),
        listAvailablePermissions().catch(() => [] as BackendPermission[]),
      ]);
      setBackendTemples(templesData);
      setBackendAdmins(adminsData);
      setAvailablePermissions(permsData);
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Could not load records",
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
      listAvailablePermissions().catch(() => [] as BackendPermission[]),
    ])
      .then(([templesData, adminsData, permsData]) => {
        if (!cancelled) {
          setBackendTemples(templesData);
          setBackendAdmins(adminsData);
          setAvailablePermissions(permsData);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          notify(
            "error",
            err instanceof ApiError ? err.message : "Could not load records",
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
    setAdminSetupMode("create");
    setInlineExistingAdminId("");
    setInlineAdminName("");
    setInlineAdminEmail("");
    setInlineAdminPassword("");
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
    setAdminSetupMode("none");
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
        if (adminSetupMode === "create") {
          const emailLower = inlineAdminEmail.trim().toLowerCase();
          const duplicate = backendAdmins.find(
            (a) => a.email.toLowerCase() === emailLower,
          );
          if (duplicate) {
            notify(
              "error",
              `An admin with email ${duplicate.email} already exists. Switch to "Assign existing" or use another email.`,
            );
            return;
          }
        }

        const createdTemple = await createTemple({ ...payload, isActive: true });

        if (
          adminSetupMode === "create" &&
          inlineAdminName.trim() &&
          inlineAdminEmail.trim() &&
          inlineAdminPassword.length >= 8
        ) {
          try {
            const createdAdmin = await createAdmin({
              name: inlineAdminName.trim(),
              email: inlineAdminEmail.trim(),
              password: inlineAdminPassword,
              role: "ADMIN",
              permissions: inlineAdminPerms,
            });
            await assignTempleAdmin(createdTemple.id, createdAdmin.id);
            notify(
              "success",
              `Created ${createdTemple.name} and assigned ${createdAdmin.name}`,
            );
          } catch (adminErr) {
            setTempleModalOpen(false);
            await Promise.all([loadLiveData(), reloadBackendTenples()]);
            notify(
              "error",
              adminErr instanceof ApiError && adminErr.statusCode === 409
                ? `Temple "${createdTemple.name}" was created, but that admin email already exists. Click "+ Assign" on its row to link an existing admin.`
                : `Temple "${createdTemple.name}" was created, but admin setup failed: ${adminErr instanceof ApiError ? adminErr.message : "Unknown error"}`,
            );
            return;
          }
        } else if (adminSetupMode === "existing" && inlineExistingAdminId) {
          await assignTempleAdmin(createdTemple.id, inlineExistingAdminId);
          notify("success", `Created ${createdTemple.name} and assigned admin`);
        } else {
          notify("success", `Created ${createdTemple.name}`);
        }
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
        err instanceof ApiError ? err.message : "Could not update status",
      );
    }
  }

  async function handleDeleteTemple(t: BackendTemple) {
    try {
      await deleteTemple(t.id);
      notify("success", `Removed ${t.name}`);
      await Promise.all([loadLiveData(), reloadBackendTenples()]);
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Could not remove temple",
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
    setAPermissions(["poojas:manage", "bookings:manage"]);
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
        notify("success", "Admin details updated");
      } else {
        await createAdmin({
          name: aName.trim(),
          email: aEmail.trim(),
          password: aPassword,
          role: aRole,
          permissions: aPermissions,
        });
        notify("success", "Admin account created");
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
      notify("success", `Updated role to ${ROLE_LABELS[role]}`);
      await loadLiveData();
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Could not change role",
      );
    }
  }

  async function handleAdminStatusToggle(a: BackendAdmin) {
    try {
      await setAdminStatus(a.id, !a.isActive);
      notify("success", `Account ${!a.isActive ? "activated" : "deactivated"}`);
      await loadLiveData();
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Could not update status",
      );
    }
  }

  async function handleDeleteAdmin(a: BackendAdmin) {
    try {
      await deleteAdmin(a.id);
      notify("success", `Removed ${a.name}`);
      await loadLiveData();
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Could not remove admin",
      );
    }
  }

  async function handleSavePermissions(e: React.FormEvent) {
    e.preventDefault();
    if (!permAdmin) return;
    try {
      await setAdminPermissions(permAdmin.id, permSelection);
      setPermAdmin(null);
      notify("success", "Permissions updated");
      await loadLiveData();
    } catch (err) {
      notify(
        "error",
        err instanceof ApiError ? err.message : "Could not update permissions",
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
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
                  ? `${currentAdmin.name} · ${ROLE_LABELS[currentAdmin.role]}`
                  : "Preview Mode"}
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

      {feedback ? (
        <div
          role="alert"
          className={`fixed right-4 top-4 z-[60] flex max-w-md items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          <span className="flex-1">{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="rounded p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {!isAuthenticated ? (
          <Card className="border-[#D4AF37]/60 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-[#1C1917]">
                  Sign in to manage temples and team accounts
                </h2>
                <p className="mt-0.5 text-xs text-[#57534E]">
                  Create temples, set up temple admins, and manage access from
                  one place.
                </p>
              </div>
              <Link href="/login">
                <Button size="sm">
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </Button>
              </Link>
            </div>
          </Card>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#1C1917]">
              Platform Overview
            </h1>
            <p className="mt-1 text-sm text-[#57534E]">
              Manage registered temples, admin accounts, and permissions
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
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>
            ) : null}
            {isSuperAdmin && tab === "temples" ? (
              <Button size="sm" onClick={openCreateTemple}>
                <Plus className="h-4 w-4" />
                Add Temple
              </Button>
            ) : null}
            {isSuperAdmin && tab === "admins" ? (
              <Button size="sm" onClick={openCreateAdmin}>
                <UserPlus className="h-4 w-4" />
                Add Admin
              </Button>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Temples"
            value={String(
              isAuthenticated ? backendTemples.length : demoTenants.length,
            )}
            trend={
              isAuthenticated
                ? `${backendTemples.filter((t) => t.isActive).length} active`
                : "Sample temples"
            }
            icon={Building2}
          />
          <StatCard
            label="Team & Admins"
            value={isAuthenticated ? String(backendAdmins.length) : "—"}
            trend={
              isSuperAdmin
                ? "Super Admin, Temple Admins & Staff"
                : "Available for Super Admins"
            }
            icon={Users}
            accentClass="bg-amber-50 text-amber-700"
          />
          <StatCard
            label="Your Account"
            value={
              isAuthenticated && currentAdmin
                ? ROLE_LABELS[currentAdmin.role]
                : "Preview"
            }
            trend={isAuthenticated ? currentAdmin?.email : "Not signed in"}
            icon={ShieldCheck}
            accentClass="bg-emerald-50 text-emerald-700"
          />
        </div>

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
                Team &amp; Admins ({backendAdmins.length})
              </button>
            ) : null}
          </div>
        ) : null}

        {tab === "temples" ? (
          <Card className="overflow-hidden">
            <CardHeader
              title="Temples Directory"
              description="Create temples, assign admins, and open any temple's ERP"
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
                            {[t.city, t.state].filter(Boolean).join(", ") ||
                              "—"}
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
                                Open ERP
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
                          No temples yet. Click &ldquo;Add Temple&rdquo; to
                          get started.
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
                      <th className="px-5 py-3.5">Location</th>
                      <th className="px-5 py-3.5 text-right">Preview</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {demoTenants.map((t) => (
                      <tr key={t.id}>
                        <td className="px-5 py-4 font-semibold text-[#1C1917]">
                          {t.name}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#57534E]">
                          {t.branding.location}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex gap-2">
                            <Link
                              href="/erp"
                              onClick={() => setActiveTenantId(t.id)}
                            >
                              <Button size="sm" variant="outline">
                                Open ERP
                              </Button>
                            </Link>
                            <Link href={`/temple/${t.slug}`}>
                              <Button size="sm" variant="secondary">
                                Website <ExternalLink className="h-3 w-3" />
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

        {tab === "admins" && isSuperAdmin ? (
          <Card className="overflow-hidden">
            <CardHeader
              title="Team & Admin Accounts"
              description="Manage accounts, roles, and what each person can access"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E6DFD5] bg-[#FAF8F5] text-xs uppercase text-[#57534E]">
                  <tr>
                    <th className="px-5 py-3.5">Name &amp; Email</th>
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
                            <option value="SUPER_ADMIN">Super Admin</option>
                            <option value="ADMIN">Temple Admin</option>
                            <option value="STAFF">Staff</option>
                          </select>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap items-center gap-1">
                            {a.role === "SUPER_ADMIN" ? (
                              <Badge variant="maroon">Full Access</Badge>
                            ) : (
                              <>
                                {a.permissions.map((p) => {
                                  const match =
                                    availablePermissions.find(
                                      (ap) => ap.name === p,
                                    ) ??
                                    DEFAULT_PERMISSION_OPTIONS.find(
                                      (dp) => dp.name === p,
                                    );
                                  return (
                                    <Badge key={p} variant="saffron">
                                      {match?.description || p}
                                    </Badge>
                                  );
                                })}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPermAdmin(a);
                                    setPermSelection(a.permissions);
                                  }}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309] hover:underline cursor-pointer"
                                >
                                  <KeyRound className="h-3 w-3" />
                                  Edit
                                </button>
                              </>
                            )}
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

      {/* Create / Edit Temple Modal (with inline Temple Admin creation) */}
      <Modal
        open={templeModalOpen}
        onClose={() => setTempleModalOpen(false)}
        title={editingTemple ? "Edit Temple" : "Add New Temple"}
        subtitle={
          editingTemple
            ? "Update temple details"
            : "Set up temple details and an admin account"
        }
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
              placeholder="e.g. Shri Parshwanath Jain Mandir"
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

          {/* Inline Temple Admin Setup when creating a new temple */}
          {!editingTemple ? (
            <div className="border-t border-[#E6DFD5] pt-4 space-y-3">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "create", label: "Create new admin" },
                    { id: "existing", label: "Assign existing admin" },
                    { id: "none", label: "Assign later" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAdminSetupMode(opt.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      adminSetupMode === opt.id
                        ? "border-[#1C1917] bg-[#1C1917] text-white"
                        : "border-[#E6DFD5] bg-[#FAF8F5] text-[#57534E]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {adminSetupMode === "create" ? (
                <div className="space-y-3 rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] p-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Admin Name *"
                      value={inlineAdminName}
                      onChange={(e) => setInlineAdminName(e.target.value)}
                      className="h-9 rounded-lg border border-[#E6DFD5] bg-white px-3 text-xs"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Admin Email (unique) *"
                      value={inlineAdminEmail}
                      onChange={(e) => setInlineAdminEmail(e.target.value)}
                      className="h-9 rounded-lg border border-[#E6DFD5] bg-white px-3 text-xs"
                    />
                  </div>
                  <input
                    required
                    minLength={8}
                    type="password"
                    placeholder="Admin Password (min 8 characters) *"
                    value={inlineAdminPassword}
                    onChange={(e) => setInlineAdminPassword(e.target.value)}
                    className="h-9 w-full rounded-lg border border-[#E6DFD5] bg-white px-3 text-xs"
                  />
                  <div>
                    <p className="mb-1.5 text-[11px] font-semibold text-[#57534E]">
                      Admin Permissions
                    </p>
                    <PermissionPicker
                      available={availablePermissions}
                      selected={inlineAdminPerms}
                      onChange={setInlineAdminPerms}
                    />
                  </div>
                </div>
              ) : adminSetupMode === "existing" ? (
                <select
                  required
                  value={inlineExistingAdminId}
                  onChange={(e) => setInlineExistingAdminId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] px-3 text-xs font-medium"
                >
                  <option value="">Choose an existing admin...</option>
                  {backendAdmins.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.email})
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
          ) : null}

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
                        {entry.admin.email} · {ROLE_LABELS[entry.admin.role]}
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
                    {a.name} ({ROLE_LABELS[a.role]})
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
        title={editingAdmin ? "Edit Admin Details" : "Add Admin Account"}
        subtitle={
          editingAdmin ? editingAdmin.email : "Create a new admin or staff account"
        }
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
              <div className="grid gap-3 sm:grid-cols-2">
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
                    <option value="ADMIN">Temple Admin</option>
                    <option value="STAFF">Staff</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                  </select>
                </div>
              </div>

              {aRole !== "SUPER_ADMIN" ? (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#1C1917]">
                    Permissions
                  </label>
                  <PermissionPicker
                    available={availablePermissions}
                    selected={aPermissions}
                    onChange={setAPermissions}
                  />
                </div>
              ) : null}
            </>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAdminModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingAdmin ? "Save Changes" : "Create Admin"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Permissions Modal */}
      <Modal
        open={Boolean(permAdmin)}
        onClose={() => setPermAdmin(null)}
        title="Manage Permissions"
        subtitle={permAdmin ? `${permAdmin.name} · ${permAdmin.email}` : ""}
      >
        <form onSubmit={handleSavePermissions} className="space-y-4">
          <PermissionPicker
            available={availablePermissions}
            selected={permSelection}
            onChange={setPermSelection}
          />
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
