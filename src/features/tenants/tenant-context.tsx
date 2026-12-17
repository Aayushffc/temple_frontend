"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  SEED_BOOKINGS,
  SEED_DEVOTEES,
  SEED_DONATIONS,
  SEED_INVENTORY,
  SEED_ROOMS,
  SEED_SERVICES,
  SEED_STAFF,
  SEED_TENANTS,
} from "./seed-data";
import { useAuth } from "@/features/auth/auth-context";
import { listTemples, updateTemple, type UpdateTempleInput } from "@/lib/api/temples";
import type { BackendTemple } from "@/types/api";
import type {
  BookingRecord,
  DevoteeRecord,
  DonationRecord,
  InventoryItem,
  RoomRecord,
  StaffMember,
  TempleService,
  TempleTenant,
} from "@/types";

function mapBackendTempleToTenant(t: BackendTemple): TempleTenant {
  const slug = t.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || t.id.slice(0, 8);

  const locationParts = [t.address, t.city, t.state].filter(Boolean);
  const location =
    locationParts.length > 0 ? locationParts.join(", ") : "India";

  return {
    id: t.id,
    isBackendBacked: true,
    slug,
    name: t.name,
    shortName: t.name.length > 26 ? `${t.name.slice(0, 24)}…` : t.name,
    description: t.description ?? undefined,
    address: t.address ?? undefined,
    city: t.city ?? undefined,
    state: t.state ?? undefined,
    pincode: t.pincode ?? undefined,
    backendAdmins: t.admins ?? [],
    tradition: "Devasthanam Trust",
    subdomain: `${slug}.mokshacloud.in`,
    plan: "devasthanam",
    status: t.isActive ? "active" : "suspended",
    countersActive: 1,
    monthlyBookings: 0,
    monthlyDonations: 0,
    homepageSections: [
      "hero",
      "quick_info",
      "services",
      "donations",
      "about",
    ],
    events: [],
    campaigns: [
      {
        id: `cmp_${t.id}`,
        title: "Danpatra / e-Hundi",
        purpose: "General temple upkeep and daily nitya sevas.",
        presets: [501, 1100, 2501],
      },
    ],
    branding: {
      primaryColor: "#B45309",
      accentColor: "#D4AF37",
      tagline:
        t.description ||
        `Official digital portal for ${t.name}`,
      location,
      timings: "6:00 AM – 9:00 PM Daily",
      upcomingAarti: "Sandhya Aarti · 6:30 PM",
      darshanStatusText: t.isActive
        ? "Darshan Open · Closes 9:00 PM"
        : "Temporarily Inactive",
      contactPhone: t.phone ?? "+91 98000 00000",
      contactEmail: t.email ?? `office@${slug}.org`,
      establishedYear: "Traditional",
      moolnayak: t.name,
      trustRegNo: `ID-${t.id.slice(0, 8).toUpperCase()}`,
      heritageSummary:
        t.description ||
        `${t.name} serves devotees with daily darshan, sacred rituals, and transparent trust administration.`,
      heroImage: "/images/temple-hero.jpg",
      websitePublished: t.isActive,
      showPoweredBy: true,
    },
    entitlements: {
      maxCounters: 5,
      maxStaff: 15,
      modules: {
        bookings: true,
        donations: true,
        accommodation: true,
        pos: true,
        inventory: true,
        events: true,
        liveDarshan: true,
        mobileApp: false,
      },
    },
  };
}

interface TenantContextValue {
  tenants: TempleTenant[];
  activeTenant: TempleTenant;
  isBackendSynced: boolean;
  isLoadingTenants: boolean;
  reloadBackendTenples: () => Promise<void>;
  setActiveTenantId: (id: string) => void;
  addTenant: (tenant: TempleTenant) => void;
  updateTenantStatus: (id: string, status: TempleTenant["status"]) => void;
  updateActiveTenantBranding: (
    patch: Partial<TempleTenant["branding"]>,
  ) => void;
  saveActiveBackendTemple: (input: UpdateTempleInput) => Promise<void>;
  services: TempleService[];
  toggleServiceFlag: (
    serviceId: string,
    field: "enabled" | "publishedOnSite",
  ) => void;
  addService: (service: TempleService) => void;
  bookings: BookingRecord[];
  addBooking: (booking: BookingRecord) => void;
  updateBookingStatus: (
    bookingId: string,
    status: BookingRecord["status"],
  ) => void;
  donations: DonationRecord[];
  addDonation: (donation: DonationRecord) => void;
  rooms: RoomRecord[];
  updateRoomStatus: (
    roomId: string,
    status: RoomRecord["status"],
    guest?: string,
  ) => void;
  devotees: DevoteeRecord[];
  inventory: InventoryItem[];
  adjustInventoryStock: (itemId: string, delta: number) => void;
  staff: StaffMember[];
}

const TenantContext = createContext<TenantContextValue | null>(null);

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isHydrated, admin } = useAuth();
  const currentAdminId = admin?.id ?? null;

  const [tenants, setTenants] = useState<TempleTenant[]>(SEED_TENANTS);
  const [activeTenantId, setActiveTenantId] = useState<string>(
    SEED_TENANTS[0].id,
  );
  const [isBackendSynced, setIsBackendSynced] = useState(false);
  const [isLoadingTenants, setIsLoadingTenants] = useState(false);

  const [services, setServices] = useState<TempleService[]>(SEED_SERVICES);
  const [bookings, setBookings] = useState<BookingRecord[]>(SEED_BOOKINGS);
  const [donations, setDonations] = useState<DonationRecord[]>(SEED_DONATIONS);
  const [rooms, setRooms] = useState<RoomRecord[]>(SEED_ROOMS);
  const [devotees] = useState<DevoteeRecord[]>(SEED_DEVOTEES);
  const [inventory, setInventory] = useState<InventoryItem[]>(SEED_INVENTORY);
  const [staff] = useState<StaffMember[]>(SEED_STAFF);

  const reloadBackendTenples = useCallback(async () => {
    if (!isAuthenticated) {
      setIsBackendSynced(false);
      setTenants(SEED_TENANTS);
      setActiveTenantId(SEED_TENANTS[0].id);
      return;
    }

    setIsLoadingTenants(true);
    try {
      const backendTemples = await listTemples();
      const mapped = backendTemples.map(mapBackendTempleToTenant);
      setTenants(mapped);
      if (mapped.length > 0) {
        setActiveTenantId((prev) =>
          mapped.some((m) => m.id === prev) ? prev : mapped[0].id,
        );
      }
      setIsBackendSynced(true);
    } catch {
      setIsBackendSynced(false);
    } finally {
      setIsLoadingTenants(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isHydrated) return;
    let cancelled = false;

    if (!isAuthenticated || !currentAdminId) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setIsBackendSynced(false);
          setTenants(SEED_TENANTS);
          setActiveTenantId(SEED_TENANTS[0].id);
        }
      });
      return () => {
        cancelled = true;
      };
    }

    listTemples()
      .then((backendTemples) => {
        if (cancelled) return;
        const mapped = backendTemples.map(mapBackendTempleToTenant);
        setTenants(mapped);
        if (mapped.length > 0) {
          setActiveTenantId((prev) =>
            mapped.some((m) => m.id === prev) ? prev : mapped[0].id,
          );
        }
        setIsBackendSynced(true);
      })
      .catch(() => {
        if (!cancelled) setIsBackendSynced(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isHydrated, isAuthenticated, currentAdminId]);

  const activeTenant = useMemo(
    () =>
      tenants.find((t) => t.id === activeTenantId) ??
      tenants[0] ??
      SEED_TENANTS[0],
    [tenants, activeTenantId],
  );

  const saveActiveBackendTemple = useCallback(
    async (input: UpdateTempleInput) => {
      if (!activeTenant.isBackendBacked) return;
      const updated = await updateTemple(activeTenant.id, input);
      const mapped = mapBackendTempleToTenant(updated);
      setTenants((prev) =>
        prev.map((t) => (t.id === mapped.id ? mapped : t)),
      );
    },
    [activeTenant],
  );

  const value = useMemo<TenantContextValue>(
    () => ({
      tenants,
      activeTenant,
      isBackendSynced,
      isLoadingTenants,
      reloadBackendTenples,
      setActiveTenantId,
      addTenant: (tenant) => setTenants((prev) => [tenant, ...prev]),
      updateTenantStatus: (id, status) =>
        setTenants((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status } : t)),
        ),
      updateActiveTenantBranding: (patch) =>
        setTenants((prev) =>
          prev.map((t) =>
            t.id === activeTenant.id
              ? { ...t, branding: { ...t.branding, ...patch } }
              : t,
          ),
        ),
      saveActiveBackendTemple,
      services: services.filter((s) => s.tenantId === activeTenant.id),
      toggleServiceFlag: (serviceId, field) =>
        setServices((prev) =>
          prev.map((s) =>
            s.id === serviceId ? { ...s, [field]: !s[field] } : s,
          ),
        ),
      addService: (service) => setServices((prev) => [service, ...prev]),
      bookings: bookings.filter((b) => b.tenantId === activeTenant.id),
      addBooking: (booking) => setBookings((prev) => [booking, ...prev]),
      updateBookingStatus: (bookingId, status) =>
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status } : b)),
        ),
      donations: donations.filter((d) => d.tenantId === activeTenant.id),
      addDonation: (donation) => setDonations((prev) => [donation, ...prev]),
      rooms: rooms.filter((r) => r.tenantId === activeTenant.id),
      updateRoomStatus: (roomId, status, guest) =>
        setRooms((prev) =>
          prev.map((r) =>
            r.id === roomId
              ? {
                  ...r,
                  status,
                  currentGuest:
                    status === "available" ? undefined : guest ?? r.currentGuest,
                }
              : r,
          ),
        ),
      devotees: devotees.filter((d) => d.tenantId === activeTenant.id),
      inventory: inventory.filter((i) => i.tenantId === activeTenant.id),
      adjustInventoryStock: (itemId, delta) =>
        setInventory((prev) =>
          prev.map((i) =>
            i.id === itemId ? { ...i, stock: Math.max(0, i.stock + delta) } : i,
          ),
        ),
      staff: staff.filter((s) => s.tenantId === activeTenant.id),
    }),
    [
      tenants,
      activeTenant,
      isBackendSynced,
      isLoadingTenants,
      reloadBackendTenples,
      saveActiveBackendTemple,
      services,
      bookings,
      donations,
      rooms,
      devotees,
      inventory,
      staff,
    ],
  );

  return (
    <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
  );
}

export function useTenant() {
  const ctx = useContext(TenantContext);
  if (!ctx) {
    throw new Error("useTenant must be used inside TenantProvider");
  }
  return ctx;
}
