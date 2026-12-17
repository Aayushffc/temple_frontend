"use client";

import { useState } from "react";
import { Globe, Plus, QrCode, Sparkles } from "lucide-react";
import { useTenant } from "@/features/tenants/tenant-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { formatCurrency } from "@/lib/utils";
import type { ServiceCategory, TempleService } from "@/types";

export default function ServicesPage() {
  const { activeTenant, services, toggleServiceFlag, addService } =
    useTenant();
  const [open, setOpen] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<ServiceCategory>("Pooja & Seva");
  const [price, setPrice] = useState(1100);
  const [capacity, setCapacity] = useState(20);
  const [description, setDescription] = useState("");

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const item: TempleService = {
      id: `srv_${Date.now()}`,
      tenantId: activeTenant.id,
      name: name.trim(),
      category,
      description:
        description.trim() || "Configured temple ritual & devotional offering.",
      price,
      durationMinutes: 45,
      dailyCapacity: capacity,
      bookedToday: 0,
      requiresQrTicket: true,
      enabled: true,
      publishedOnSite: true,
      slots: ["07:00 AM", "10:00 AM", "06:00 PM"],
    };
    addService(item);
    setOpen(false);
    setName("");
    setDescription("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-950">
            Service Catalogue &amp; Seva Rules
          </h2>
          <p className="text-sm text-stone-600">
            Only services marked Published appear on{" "}
            <span className="font-mono text-stone-900">
              {activeTenant.subdomain}
            </span>
            .
          </p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Service
        </Button>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {services.map((srv) => (
          <Card key={srv.id} className="flex flex-col justify-between p-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <Badge variant="saffron">{srv.category}</Badge>
                <div className="flex items-center gap-1.5">
                  {srv.requiresQrTicket ? (
                    <span
                      title="Issues QR Ticket"
                      className="rounded-md bg-stone-100 p-1 text-stone-600"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                    </span>
                  ) : null}
                  {srv.publishedOnSite ? (
                    <span
                      title="Published on Public Site"
                      className="rounded-md bg-emerald-50 p-1 text-emerald-700"
                    >
                      <Globe className="h-3.5 w-3.5" />
                    </span>
                  ) : null}
                </div>
              </div>

              <h3 className="mt-3 text-base font-bold text-stone-900">
                {srv.name}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                {srv.description}
              </p>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-[#fcfaf7] px-3.5 py-2.5 border border-[#efe9e0]">
                <div>
                  <p className="text-[11px] text-stone-500">Fee</p>
                  <p className="text-sm font-extrabold text-stone-900">
                    {srv.price === 0 ? "Free" : formatCurrency(srv.price)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-stone-500">Daily Capacity</p>
                  <p className="text-sm font-bold text-stone-800">
                    {srv.bookedToday} / {srv.dailyCapacity}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-stone-100 pt-4">
              <button
                type="button"
                onClick={() => toggleServiceFlag(srv.id, "enabled")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  srv.enabled
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-stone-100 text-stone-500"
                }`}
              >
                {srv.enabled ? "Enabled" : "Disabled"}
              </button>
              <button
                type="button"
                onClick={() => toggleServiceFlag(srv.id, "publishedOnSite")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  srv.publishedOnSite
                    ? "bg-orange-50 text-orange-700 border border-orange-200"
                    : "bg-stone-100 text-stone-500"
                }`}
              >
                {srv.publishedOnSite ? "Live on Website" : "Hidden on Website"}
              </button>
            </div>
          </Card>
        ))}

        {services.length === 0 ? (
          <Card className="col-span-full p-8 text-center text-sm text-stone-500">
            <Sparkles className="mx-auto mb-2 h-6 w-6 text-orange-500" />
            No services configured yet for this tenant. Click &ldquo;Add
            Service&rdquo; to create one.
          </Card>
        ) : null}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add Temple Service / Seva"
        subtitle={`Configured for ${activeTenant.shortName}`}
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Service Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sandhya Aarti & Panchamrit Abhishek"
              className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ServiceCategory)
                }
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              >
                <option value="Darshan">Darshan</option>
                <option value="Pooja & Seva">Pooja &amp; Seva</option>
                <option value="Shantidhara & Vidhan">
                  Shantidhara &amp; Vidhan
                </option>
                <option value="Venue & Events">Venue &amp; Events</option>
                <option value="Consultation">Consultation</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Price (₹)
              </label>
              <input
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Daily Capacity
              </label>
              <input
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain ritual inclusions, dress code, or prasad details..."
              className="mt-1 w-full rounded-xl border border-stone-200 p-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save &amp; Publish</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
