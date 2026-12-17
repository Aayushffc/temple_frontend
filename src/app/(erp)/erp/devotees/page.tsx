"use client";

import { useMemo, useState } from "react";
import { Download, Search, Users } from "lucide-react";
import { useTenant } from "@/features/tenants/tenant-context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { exportToCsv, formatCurrency, formatDate } from "@/lib/utils";

export default function DevoteesPage() {
  const { activeTenant, devotees } = useTenant();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return devotees;
    return devotees.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.gotra.toLowerCase().includes(q) ||
        d.phone.includes(q),
    );
  }, [devotees, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-950">
            Devotee &amp; Donor Directory
          </h2>
          <p className="text-sm text-stone-600">
            Unified devotee profiles, Gotra records, booking history, and
            lifetime contributions.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            exportToCsv(
              `${activeTenant.slug}-devotees.csv`,
              filtered.map((d) => ({
                Name: d.name,
                Phone: d.phone,
                City: d.city,
                Gotra: d.gotra,
                Bookings: d.totalBookings,
                TotalDonated: d.totalDonated,
                Tier: d.tier,
              })),
            )
          }
        >
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by devotee name, city, phone, gotra..."
            className="h-9 w-full rounded-xl border border-stone-200 bg-[#fcfaf7] pl-9 pr-3 text-sm outline-none focus:border-orange-500"
          />
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#efe9e0] bg-[#fcfaf7] text-xs uppercase tracking-wider text-stone-500">
              <tr>
                <th className="px-5 py-3.5">Devotee</th>
                <th className="px-5 py-3.5">City &amp; Gotra</th>
                <th className="px-5 py-3.5">Bookings</th>
                <th className="px-5 py-3.5">Total Donated</th>
                <th className="px-5 py-3.5">Tier</th>
                <th className="px-5 py-3.5">Last Visit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-stone-50/70">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-stone-900">{d.name}</p>
                    <p className="text-xs text-stone-500">
                      {d.phone} • {d.email}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-xs text-stone-700">
                    {d.city} • Gotra: <strong>{d.gotra}</strong>
                  </td>
                  <td className="px-5 py-4 font-semibold text-stone-800">
                    {d.totalBookings}
                  </td>
                  <td className="px-5 py-4 font-bold text-emerald-700">
                    {formatCurrency(d.totalDonated)}
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={d.tier === "Patron" ? "maroon" : "saffron"}>
                      {d.tier}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-xs text-stone-500">
                    {formatDate(d.lastVisit)}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-stone-500"
                  >
                    <Users className="mx-auto mb-2 h-5 w-5 text-stone-400" />
                    No devotee records found for this tenant.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
