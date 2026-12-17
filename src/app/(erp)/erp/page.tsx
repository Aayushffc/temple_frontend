"use client";

import Link from "next/link";
import {
  AlertTriangle,
  BedDouble,
  CalendarCheck,
  HeartHandshake,
  QrCode,
  Sparkles,
} from "lucide-react";
import { useTenant } from "@/features/tenants/tenant-context";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RevenueTrendChart } from "@/components/charts/revenue-trend-chart";
import { formatCurrency } from "@/lib/utils";

export default function ErpDashboardPage() {
  const { activeTenant, bookings, donations, rooms, services, inventory } =
    useTenant();

  const totalDonations = donations.reduce((acc, d) => acc + d.amount, 0);
  const occupiedRooms = rooms.filter((r) => r.status === "occupied").length;
  const lowStockCount = inventory.filter(
    (i) => i.stock <= i.reorderLevel,
  ).length;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-950 sm:text-3xl">
            Temple Operations Command Center
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Live multi-module overview for{" "}
            <span className="font-semibold text-stone-900">
              {activeTenant.shortName}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-stone-600">
          <Badge variant="saffron">
            Counters: {activeTenant.countersActive} /{" "}
            {activeTenant.entitlements.maxCounters}
          </Badge>
          <Badge variant="neutral">
            Domain: {activeTenant.customDomain ?? activeTenant.subdomain}
          </Badge>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Bookings"
          value={String(bookings.length)}
          trend={`${bookings.filter((b) => b.status === "checked_in").length} checked in via QR`}
          icon={CalendarCheck}
          accentClass="bg-orange-50 text-orange-600"
        />
        <StatCard
          label="Recent Donations"
          value={formatCurrency(totalDonations)}
          trend="0% platform fee deducted"
          icon={HeartHandshake}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          label="Room Occupancy"
          value={`${occupiedRooms} / ${rooms.length || 1}`}
          trend={`${rooms.filter((r) => r.status === "available").length} rooms ready for pilgrims`}
          icon={BedDouble}
          accentClass="bg-amber-50 text-amber-700"
        />
        <StatCard
          label="Inventory Alerts"
          value={String(lowStockCount)}
          trend={
            lowStockCount > 0
              ? "Samagri items below reorder level"
              : "All samagri stock healthy"
          }
          trendPositive={lowStockCount === 0}
          icon={AlertTriangle}
          accentClass={
            lowStockCount > 0
              ? "bg-rose-50 text-rose-600"
              : "bg-stone-100 text-stone-700"
          }
        />
      </div>

      {/* Charts & Capacity Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Collections & Seva Revenue Trend"
            description="6-month separation between e-Hundi donations and booking services"
          />
          <RevenueTrendChart />
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Today's Service Capacity"
            description="Live slot utilization across enabled temple offerings"
            action={
              <Link
                href="/erp/services"
                className="text-xs font-semibold text-orange-600 hover:underline"
              >
                Manage Services →
              </Link>
            }
          />
          <div className="space-y-4 p-5">
            {services.slice(0, 5).map((srv) => {
              const pct = Math.min(
                100,
                Math.round((srv.bookedToday / srv.dailyCapacity) * 100),
              );
              return (
                <div key={srv.id}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-stone-800 truncate pr-2">
                      {srv.name}
                    </span>
                    <span className="shrink-0 font-mono text-stone-500">
                      {srv.bookedToday}/{srv.dailyCapacity}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500"
                    />
                  </div>
                </div>
              );
            })}
            {services.length === 0 ? (
              <p className="text-xs text-stone-500">
                No services configured for this tenant yet.
              </p>
            ) : null}
          </div>
        </Card>
      </div>

      {/* Recent Bookings & Recent Donations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Recent Seva & Darshan Bookings"
            description="Latest queue entries and QR tickets"
            action={
              <Link
                href="/erp/bookings"
                className="text-xs font-semibold text-orange-600 hover:underline"
              >
                View All →
              </Link>
            }
          />
          <div className="divide-y divide-stone-100">
            {bookings.slice(0, 4).map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 px-5 py-3.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-orange-700">
                      {b.referenceCode}
                    </span>
                    {b.qrIssued ? (
                      <QrCode className="h-3.5 w-3.5 text-stone-400" />
                    ) : null}
                  </div>
                  <p className="truncate text-sm font-semibold text-stone-900">
                    {b.devoteeName}
                  </p>
                  <p className="truncate text-xs text-stone-500">
                    {b.serviceName} • {b.slot}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-stone-900">
                    {b.amount === 0 ? "Free Pass" : formatCurrency(b.amount)}
                  </p>
                  <Badge
                    variant={
                      b.status === "checked_in"
                        ? "success"
                        : b.status === "confirmed"
                          ? "saffron"
                          : "warning"
                    }
                    className="mt-1"
                  >
                    {b.status.replace("_", " ")}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent e-Hundi & 80G Donations"
            description="Verified temple offerings & campaign inflows"
            action={
              <Link
                href="/erp/donations"
                className="text-xs font-semibold text-orange-600 hover:underline"
              >
                View Ledger →
              </Link>
            }
          />
          <div className="divide-y divide-stone-100">
            {donations.slice(0, 4).map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-3 px-5 py-3.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-stone-500">
                      {d.receiptNo}
                    </span>
                    {d.is80GEligible ? (
                      <Badge variant="maroon">80G</Badge>
                    ) : null}
                  </div>
                  <p className="truncate text-sm font-semibold text-stone-900">
                    {d.donorName}
                  </p>
                  <p className="truncate text-xs text-stone-500">
                    {d.campaign} • {d.paymentMode}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-emerald-700">
                    {formatCurrency(d.amount)}
                  </p>
                  <p className="text-[11px] text-stone-400">{d.date}</p>
                </div>
              </div>
            ))}
            {donations.length === 0 ? (
              <div className="flex items-center gap-2 p-5 text-xs text-stone-500">
                <Sparkles className="h-4 w-4 text-orange-500" />
                Switch to Parshwanath Kshetra or record a new donation to view
                ledger entries.
              </div>
            ) : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
