"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Plus,
  QrCode,
  Search,
} from "lucide-react";
import { useTenant } from "@/features/tenants/tenant-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { exportToCsv, formatCurrency, formatDate } from "@/lib/utils";
import type { BookingRecord, BookingStatus } from "@/types";

export default function BookingsPage() {
  const {
    activeTenant,
    bookings,
    services,
    addBooking,
    updateBookingStatus,
  } = useTenant();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">(
    "all",
  );
  const [qrTicket, setQrTicket] = useState<BookingRecord | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [formServiceId, setFormServiceId] = useState(services[0]?.id ?? "");
  const [devoteeName, setDevoteeName] = useState("");
  const [phone, setPhone] = useState("");
  const [gotra, setGotra] = useState("");
  const [participants, setParticipants] = useState(2);
  const [date, setDate] = useState("2026-12-19");

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const matchesStatus =
        statusFilter === "all" || b.status === statusFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        b.devoteeName.toLowerCase().includes(q) ||
        b.referenceCode.toLowerCase().includes(q) ||
        b.serviceName.toLowerCase().includes(q) ||
        b.phone.includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, query, statusFilter]);

  function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault();
    const srv =
      services.find((s) => s.id === formServiceId) ?? services[0];
    if (!srv || !devoteeName.trim()) return;

    const newBooking: BookingRecord = {
      id: `bkg_${Date.now()}`,
      tenantId: activeTenant.id,
      referenceCode: `MKS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      serviceId: srv.id,
      serviceName: srv.name,
      category: srv.category,
      devoteeName: devoteeName.trim(),
      phone: phone.trim() || "+91 98000 00000",
      gotra: gotra.trim() || undefined,
      date,
      slot: srv.slots[0] ?? "08:00 AM",
      participants,
      amount: srv.price,
      paymentMode: "Counter Cash",
      status: "confirmed",
      qrIssued: srv.requiresQrTicket,
    };
    addBooking(newBooking);
    setCreateOpen(false);
    setDevoteeName("");
    setPhone("");
    setGotra("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-950">
            Bookings &amp; Seva Queue
          </h2>
          <p className="text-sm text-stone-600">
            Manage Darshan passes, Shantidhara slots, QR gate entry, and manual
            desk bookings.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              exportToCsv(
                `${activeTenant.slug}-bookings.csv`,
                filtered.map((b) => ({
                  Reference: b.referenceCode,
                  Devotee: b.devoteeName,
                  Phone: b.phone,
                  Service: b.serviceName,
                  Date: b.date,
                  Slot: b.slot,
                  Amount: b.amount,
                  Status: b.status,
                })),
              )
            }
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Manual Booking
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search booking ID, devotee, phone, seva..."
              className="h-9 w-full rounded-xl border border-stone-200 bg-[#fcfaf7] pl-9 pr-3 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["all", "confirmed", "checked_in", "pending_payment"] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer transition-colors ${
                    statusFilter === st
                      ? "bg-stone-900 text-white"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  {st.replace("_", " ")}
                </button>
              ),
            )}
          </div>
        </div>
      </Card>

      {/* Bookings Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#efe9e0] bg-[#fcfaf7] text-xs uppercase tracking-wider text-stone-500">
              <tr>
                <th className="px-5 py-3.5">Ref / Slot</th>
                <th className="px-5 py-3.5">Devotee</th>
                <th className="px-5 py-3.5">Service</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-stone-50/70">
                  <td className="px-5 py-4">
                    <p className="font-mono text-xs font-bold text-orange-700">
                      {b.referenceCode}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {formatDate(b.date)} • {b.slot}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-stone-900">
                      {b.devoteeName}
                    </p>
                    <p className="text-xs text-stone-500">
                      {b.phone}
                      {b.gotra ? ` • Gotra: ${b.gotra}` : ""}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-stone-800">
                      {b.serviceName}
                    </p>
                    <p className="text-xs text-stone-500">
                      {b.participants} devotees • {b.paymentMode}
                    </p>
                  </td>
                  <td className="px-5 py-4 font-bold text-stone-900">
                    {b.amount === 0 ? "Free" : formatCurrency(b.amount)}
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      variant={
                        b.status === "checked_in"
                          ? "success"
                          : b.status === "confirmed"
                            ? "saffron"
                            : b.status === "pending_payment"
                              ? "warning"
                              : "danger"
                      }
                    >
                      {b.status.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {b.qrIssued ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setQrTicket(b)}
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          QR Pass
                        </Button>
                      ) : null}
                      {b.status === "confirmed" ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            updateBookingStatus(b.id, "checked_in")
                          }
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Check In
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-stone-500"
                  >
                    No bookings matched your filter.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>

      {/* QR Ticket Modal */}
      <Modal
        open={Boolean(qrTicket)}
        onClose={() => setQrTicket(null)}
        title="Devotee QR Entry Ticket"
        subtitle={activeTenant.name}
      >
        {qrTicket ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-40 w-40 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-orange-300 bg-orange-50/60">
              <QrCode className="h-24 w-24 text-stone-900" />
              <span className="mt-1 font-mono text-[11px] font-bold text-orange-700">
                {qrTicket.referenceCode}
              </span>
            </div>
            <div className="rounded-xl bg-[#fcfaf7] p-4 text-left text-xs space-y-1.5 border border-[#efe9e0]">
              <p>
                <span className="text-stone-500">Devotee:</span>{" "}
                <strong className="text-stone-900">
                  {qrTicket.devoteeName}
                </strong>
              </p>
              <p>
                <span className="text-stone-500">Service:</span>{" "}
                <strong className="text-stone-900">
                  {qrTicket.serviceName}
                </strong>
              </p>
              <p>
                <span className="text-stone-500">Date &amp; Slot:</span>{" "}
                <strong className="text-stone-900">
                  {formatDate(qrTicket.date)} • {qrTicket.slot}
                </strong>
              </p>
              <p>
                <span className="text-stone-500">Entry Status:</span>{" "}
                <strong className="uppercase text-emerald-700">
                  {qrTicket.status.replace("_", " ")}
                </strong>
              </p>
            </div>
            <Button className="w-full" onClick={() => setQrTicket(null)}>
              Done
            </Button>
          </div>
        ) : null}
      </Modal>

      {/* Manual Booking Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Manual Desk Booking"
        subtitle={`Issued under ${activeTenant.shortName}`}
      >
        <form onSubmit={handleCreateBooking} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Select Service / Seva
            </label>
            <select
              value={formServiceId}
              onChange={(e) => setFormServiceId(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.price === 0 ? "Free" : formatCurrency(s.price)})
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Devotee Name *
              </label>
              <input
                required
                value={devoteeName}
                onChange={(e) => setDevoteeName(e.target.value)}
                placeholder="e.g. Arvind Patni"
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Mobile Number
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98290 00000"
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Participants
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={participants}
                onChange={(e) => setParticipants(Number(e.target.value))}
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Gotra (Optional)
              </label>
              <input
                value={gotra}
                onChange={(e) => setGotra(e.target.value)}
                placeholder="Kashyap"
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Confirm &amp; Issue Pass</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
