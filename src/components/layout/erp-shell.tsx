"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BedDouble,
  CalendarCheck,
  ExternalLink,
  Flame,
  Globe,
  HeartHandshake,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Shield,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { ERP_NAV_GROUPS } from "@/lib/constants";
import { useAuth } from "@/features/auth/auth-context";
import { useTenant } from "@/features/tenants/tenant-context";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const ICON_MAP = {
  LayoutDashboard,
  CalendarCheck,
  Sparkles,
  HeartHandshake,
  BedDouble,
  Store,
  Users,
  Globe,
  ShieldCheck,
} as const;

const ROLE_DISPLAY = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Temple Admin",
  STAFF: "Staff",
} as const;

export function ErpShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { admin, isAuthenticated, isSuperAdmin, logout } = useAuth();
  const { activeTenant, tenants, setActiveTenantId, isBackendSynced } =
    useTenant();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const hasNoAssignedTemple =
    isAuthenticated && isBackendSynced && tenants.length === 0;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#1b1512] text-stone-200">
      <div className="flex h-16 items-center justify-between border-b border-stone-800 px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-amber-600 text-white">
            <Flame className="h-4 w-4" />
          </div>
          <div>
            <span className="text-sm font-extrabold text-white">
              Moksha<span className="text-amber-400">ERP</span>
            </span>
            <p className="text-[10px] text-stone-400">Temple Workspace</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-stone-400 hover:bg-stone-800 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Temple Selector */}
      <div className="border-b border-stone-800 p-4">
        <label
          htmlFor="erp-tenant-select"
          className="block text-[10px] font-semibold uppercase tracking-wider text-stone-400"
        >
          Active Temple
        </label>
        {tenants.length > 0 ? (
          <>
            <select
              id="erp-tenant-select"
              value={activeTenant.id}
              onChange={(e) => setActiveTenantId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-xs font-semibold text-white outline-none focus:border-amber-500"
            >
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.shortName}
                </option>
              ))}
            </select>
            <div className="mt-2 flex items-center justify-between text-[11px] text-stone-400">
              <span className="truncate">{activeTenant.branding.location}</span>
            </div>
          </>
        ) : (
          <p className="mt-1.5 text-xs text-stone-400">
            No temple assigned yet
          </p>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {ERP_NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-stone-500">
              {group.label}
            </p>
            <div className="mt-2 space-y-1">
              {group.items.map((item) => {
                const Icon = ICON_MAP[item.icon];
                const isActive =
                  item.href === "/erp"
                    ? pathname === "/erp"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-gradient-to-r from-orange-600/90 to-amber-600/90 text-white shadow-xs"
                        : "text-stone-300 hover:bg-stone-800/80 hover:text-white",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Links */}
      <div className="border-t border-stone-800 p-3 space-y-1.5">
        {tenants.length > 0 ? (
          <Link
            href={`/temple/${activeTenant.slug}`}
            className="flex items-center justify-between rounded-xl border border-stone-800 bg-stone-900/60 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-stone-800"
          >
            <span>View Public Temple Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        ) : null}

        {!isAuthenticated || isSuperAdmin ? (
          <Link
            href="/admin"
            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-stone-400 hover:bg-stone-800 hover:text-white"
          >
            <span className="flex items-center gap-2">
              <Shield className="h-3.5 w-3.5" />
              Super Admin
            </span>
            <span>→</span>
          </Link>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f7f4ef]">
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64">{sidebarContent}</aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#e7e0d6] bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-stone-200 p-2 text-stone-700 hover:bg-stone-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-bold text-stone-900 sm:text-base">
                  {hasNoAssignedTemple ? "Temple Workspace" : activeTenant.name}
                </h1>
                <Badge
                  variant={isBackendSynced ? "success" : "saffron"}
                  className="hidden sm:inline-flex"
                >
                  {isBackendSynced ? "Connected" : "Demo"}
                </Badge>
              </div>
              {!hasNoAssignedTemple ? (
                <p className="hidden text-xs text-stone-500 sm:block">
                  {activeTenant.branding.location} •{" "}
                  {activeTenant.branding.timings}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/erp/bookings"
              className="hidden rounded-xl border border-stone-200 bg-[#fcfaf7] px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 sm:inline-flex"
            >
              + New Booking
            </Link>
            <Link
              href="/erp/donations"
              className="rounded-xl bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
            >
              + Record Donation
            </Link>

            {isAuthenticated && admin ? (
              <div className="flex items-center gap-2.5 border-l border-stone-200 pl-3">
                <div className="hidden h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-800 sm:flex">
                  {admin.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden text-xs md:block">
                  <p className="font-semibold text-stone-900">{admin.name}</p>
                  <p className="text-[11px] text-stone-500">
                    {ROLE_DISPLAY[admin.role]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void logout()}
                  title="Sign Out"
                  className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 border-l border-stone-200 pl-3 text-xs font-semibold text-stone-700 hover:text-[#B45309]"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {hasNoAssignedTemple ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-[#E6DFD5] bg-white p-8 text-center">
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                No Temple Assigned Yet
              </h2>
              <p className="mt-2 text-sm text-[#57534E]">
                Your account ({admin?.email}) is active, but no temple has been
                assigned to it yet. Please ask your Super Admin to assign your
                temple.
              </p>
              <button
                type="button"
                onClick={() => void logout()}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1C1917] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
