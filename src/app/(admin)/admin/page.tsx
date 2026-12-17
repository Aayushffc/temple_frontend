"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Building2,
  ExternalLink,
  Flame,
  Plus,
  ShieldCheck,
  Store,
} from "lucide-react";
import { useTenant } from "@/features/tenants/tenant-context";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/ui/stat-card";
import { formatCurrency } from "@/lib/utils";
import type { SubscriptionPlanId, TempleTenant, TempleTradition } from "@/types";

export default function SuperAdminPage() {
  const {
    tenants,
    addTenant,
    setActiveTenantId,
    updateTenantStatus,
  } = useTenant();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [shortName, setShortName] = useState("");
  const [tradition, setTradition] = useState<TempleTradition>("Hindu Temple");
  const [location, setLocation] = useState("Ahmedabad, Gujarat");
  const [plan, setPlan] = useState<SubscriptionPlanId>("devasthanam");

  const totalCounters = tenants.reduce((s, t) => s + t.countersActive, 0);
  const totalDonations = tenants.reduce((s, t) => s + t.monthlyDonations, 0);

  function handleOnboard(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const slugBase = (shortName || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const newTenant: TempleTenant = {
      id: `tnt_${Date.now()}`,
      slug: slugBase,
      name: name.trim(),
      shortName: shortName.trim() || name.trim(),
      tradition,
      subdomain: `${slugBase}.mokshacloud.in`,
      plan,
      status: "active",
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
          id: `cmp_${slugBase}`,
          title: "Danpatra / e-Hundi",
          purpose: "General temple upkeep and daily nitya sevas.",
          presets: [501, 1100, 2501],
        },
      ],
      branding: {
        primaryColor: "#B45309",
        accentColor: "#D4AF37",
        tagline: `A serene digital portal for devotees · ${location}`,
        location,
        timings: "6:00 AM – 9:00 PM Daily",
        upcomingAarti: "Sandhya Aarti · 6:30 PM",
        darshanStatusText: "Darshan Open · Closes 9:00 PM",
        contactPhone: "+91 98000 00000",
        contactEmail: `seva@${slugBase}.org`,
        establishedYear: "2026",
        moolnayak: shortName.trim() || name.trim(),
        trustRegNo: "REG-PENDING",
        heritageSummary: `Serving the community with peaceful daily darshan, traditional sevas, and transparent trust stewardship in ${location}.`,
        heroImage: "/images/temple-hero.jpg",
        websitePublished: true,
        showPoweredBy: plan !== "enterprise",
      },
      entitlements: {
        maxCounters: plan === "seva" ? 1 : plan === "devasthanam" ? 5 : 20,
        maxStaff: plan === "seva" ? 3 : plan === "devasthanam" ? 15 : 100,
        modules: {
          bookings: true,
          donations: true,
          accommodation: plan !== "seva",
          pos: true,
          inventory: plan !== "seva",
          events: true,
          liveDarshan: plan !== "seva",
          mobileApp: plan === "enterprise",
        },
      },
    };
    addTenant(newTenant);
    setActiveTenantId(newTenant.id);
    setOpen(false);
    setName("");
    setShortName("");
  }

  return (
    <div className="min-h-screen bg-[#f5f2ed]">
      {/* Super Admin Topbar */}
      <header className="border-b border-stone-800 bg-[#181311] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-600">
              <Flame className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-base font-extrabold">
                MokshaCloud{" "}
                <span className="text-amber-400">Super Admin</span>
              </span>
              <p className="text-[11px] text-stone-400">
                Centralized Multi-Tenant SaaS Control Plane
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-300 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Marketing Site
            </Link>
            <Link href="/erp">
              <Button size="sm">Open Temple ERP</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-stone-950">
              Registered Temple Tenants
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Provision tenants, enforce subscription entitlements, and manage
              subdomains &amp; custom domains.
            </p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Onboard New Temple
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Total Tenants"
            value={String(tenants.length)}
            trend={`${tenants.filter((t) => t.status === "active").length} active institutions`}
            icon={Building2}
          />
          <StatCard
            label="Active POS Counters"
            value={String(totalCounters)}
            trend="Across all subscribed trusts"
            icon={Store}
            accentClass="bg-amber-50 text-amber-700"
          />
          <StatCard
            label="Monthly Temple GMV"
            value={formatCurrency(totalDonations)}
            trend="Separate from SaaS subscription billing"
            icon={ShieldCheck}
            accentClass="bg-emerald-50 text-emerald-700"
          />
        </div>

        <Card className="overflow-hidden">
          <CardHeader
            title="Tenant Directory & Entitlements"
            description="Click Open ERP or Live Site to inspect any tenant's isolated workspace"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#efe9e0] bg-[#fcfaf7] text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3.5">Temple Institution</th>
                  <th className="px-5 py-3.5">Plan &amp; Counters</th>
                  <th className="px-5 py-3.5">Domains</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Workspaces</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {tenants.map((t) => (
                  <tr key={t.id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-4">
                      <p className="font-bold text-stone-900">{t.name}</p>
                      <p className="text-xs text-stone-500">
                        {t.tradition} • {t.branding.location}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant="saffron" className="uppercase">
                        {t.plan}
                      </Badge>
                      <p className="mt-1 text-xs text-stone-500">
                        {t.countersActive} / {t.entitlements.maxCounters} counters
                      </p>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-stone-700">
                      <p>{t.subdomain}</p>
                      {t.customDomain ? (
                        <p className="text-emerald-700">{t.customDomain}</p>
                      ) : null}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          updateTenantStatus(
                            t.id,
                            t.status === "active" ? "suspended" : "active",
                          )
                        }
                        className="cursor-pointer"
                      >
                        <Badge
                          variant={
                            t.status === "active"
                              ? "success"
                              : t.status === "trial"
                                ? "warning"
                                : "danger"
                          }
                        >
                          {t.status}
                        </Badge>
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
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
                            Site
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Onboard New Temple Tenant"
        subtitle="Provisions tenant identity, subdomain & plan entitlements"
      >
        <form onSubmit={handleOnboard} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Full Institution Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shri Hutheesing Jain Derasar"
              className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Short Name
              </label>
              <input
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                placeholder="Hutheesing Derasar"
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                City / State
              </label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Tradition
              </label>
              <select
                value={tradition}
                onChange={(e) =>
                  setTradition(e.target.value as TempleTradition)
                }
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              >
                <option value="Hindu Temple">Hindu Temple</option>
                <option value="Jain Derasar">Jain Derasar</option>
                <option value="Devasthanam Trust">Devasthanam Trust</option>
                <option value="Gurdwara">Gurdwara</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Subscription Plan
              </label>
              <select
                value={plan}
                onChange={(e) =>
                  setPlan(e.target.value as SubscriptionPlanId)
                }
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              >
                <option value="seva">Seva Plan (1 Counter)</option>
                <option value="devasthanam">
                  Devasthanam Plan (5 Counters)
                </option>
                <option value="enterprise">
                  Trust &amp; Endowment (20 Counters)
                </option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Tenant &amp; Provision</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
