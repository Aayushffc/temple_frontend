"use client";

import { Check, ShieldCheck } from "lucide-react";
import { useTenant } from "@/features/tenants/tenant-context";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const ROLE_MATRIX = [
  {
    module: "Dashboard & Reports",
    admin: true,
    accountant: true,
    booking: false,
    counter: false,
  },
  {
    module: "Bookings & QR Validation",
    admin: true,
    accountant: false,
    booking: true,
    counter: true,
  },
  {
    module: "Donations & 80G Receipts",
    admin: true,
    accountant: true,
    booking: false,
    counter: true,
  },
  {
    module: "POS & Inventory",
    admin: true,
    accountant: true,
    booking: false,
    counter: true,
  },
  {
    module: "Website CMS & Staff RBAC",
    admin: true,
    accountant: false,
    booking: false,
    counter: false,
  },
];

export default function StaffPage() {
  const { activeTenant, staff } = useTenant();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-950">
            Staff Accounts &amp; RBAC Permissions
          </h2>
          <p className="text-sm text-stone-600">
            Enforced by backend authorization guards •{" "}
            {staff.length} / {activeTenant.entitlements.maxStaff} seats used.
          </p>
        </div>
        <Badge variant="saffron">
          <ShieldCheck className="h-3.5 w-3.5" />
          Entitlement-Enforced RBAC
        </Badge>
      </div>

      <Card className="overflow-hidden">
        <CardHeader
          title={
            activeTenant.isBackendBacked
              ? "Assigned Temple Admins (Live DB)"
              : "Active Temple Staff"
          }
          description={
            activeTenant.isBackendBacked
              ? "Fetched from GET /api/temples via TempleAdmin assignments"
              : "Assigned counters, roles, and activity state"
          }
        />
        <div className="divide-y divide-stone-100">
          {activeTenant.isBackendBacked ? (
            (activeTenant.backendAdmins ?? []).length > 0 ? (
              (activeTenant.backendAdmins ?? []).map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div>
                    <p className="font-semibold text-stone-900">
                      {entry.admin.name}
                    </p>
                    <p className="text-xs text-stone-500">
                      {entry.admin.email}
                      {entry.admin.permissions.length > 0
                        ? ` · ${entry.admin.permissions.join(", ")}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="maroon">{entry.admin.role}</Badge>
                    <Badge
                      variant={entry.admin.isActive ? "success" : "danger"}
                    >
                      {entry.admin.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-5 py-6 text-xs text-stone-500">
                No admins assigned to this temple yet. Assign admins in Super
                Admin.
              </div>
            )
          ) : (
            staff.map((member) => (
              <div
                key={member.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div>
                  <p className="font-semibold text-stone-900">{member.name}</p>
                  <p className="text-xs text-stone-500">
                    {member.email}
                    {member.assignedCounter
                      ? ` • ${member.assignedCounter}`
                      : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="maroon">{member.role}</Badge>
                  <span className="text-xs text-stone-500">
                    {member.lastActive}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader
          title="Module Permission Matrix"
          description="Role-based module visibility & API access scopes"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#efe9e0] bg-[#fcfaf7] text-xs uppercase text-stone-500">
              <tr>
                <th className="px-5 py-3">ERP Module</th>
                <th className="px-5 py-3 text-center">Temple Admin</th>
                <th className="px-5 py-3 text-center">Accountant</th>
                <th className="px-5 py-3 text-center">Booking Staff</th>
                <th className="px-5 py-3 text-center">Counter Staff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {ROLE_MATRIX.map((row) => (
                <tr key={row.module}>
                  <td className="px-5 py-3 font-medium text-stone-900">
                    {row.module}
                  </td>
                  {[row.admin, row.accountant, row.booking, row.counter].map(
                    (allowed, idx) => (
                      <td key={idx} className="px-5 py-3 text-center">
                        {allowed ? (
                          <Check className="mx-auto h-4 w-4 text-emerald-600" />
                        ) : (
                          <span className="text-stone-300">—</span>
                        )}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
