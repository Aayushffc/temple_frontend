"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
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

interface TenantContextValue {
  tenants: TempleTenant[];
  activeTenant: TempleTenant;
  setActiveTenantId: (id: string) => void;
  addTenant: (tenant: TempleTenant) => void;
  updateTenantStatus: (id: string, status: TempleTenant["status"]) => void;
  updateActiveTenantBranding: (
    patch: Partial<TempleTenant["branding"]>,
  ) => void;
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
  const [tenants, setTenants] = useState<TempleTenant[]>(SEED_TENANTS);
  const [activeTenantId, setActiveTenantId] = useState<string>(
    SEED_TENANTS[0].id,
  );
  const [services, setServices] = useState<TempleService[]>(SEED_SERVICES);
  const [bookings, setBookings] = useState<BookingRecord[]>(SEED_BOOKINGS);
  const [donations, setDonations] = useState<DonationRecord[]>(SEED_DONATIONS);
  const [rooms, setRooms] = useState<RoomRecord[]>(SEED_ROOMS);
  const [devotees] = useState<DevoteeRecord[]>(SEED_DEVOTEES);
  const [inventory, setInventory] = useState<InventoryItem[]>(SEED_INVENTORY);
  const [staff] = useState<StaffMember[]>(SEED_STAFF);

  const activeTenant = useMemo(
    () => tenants.find((t) => t.id === activeTenantId) ?? tenants[0],
    [tenants, activeTenantId],
  );

  const value = useMemo<TenantContextValue>(
    () => ({
      tenants,
      activeTenant,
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
                  currentGuest: status === "available" ? undefined : guest ?? r.currentGuest,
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
