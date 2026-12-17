"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ExternalLink, Globe } from "lucide-react";
import { useTenant } from "@/features/tenants/tenant-context";
import { ApiError } from "@/lib/api-client";
import type { TempleTenant } from "@/types";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function WebsiteCmsForm({ activeTenant }: { activeTenant: TempleTenant }) {
  const { updateActiveTenantBranding, saveActiveBackendTemple } = useTenant();

  const [name, setName] = useState(activeTenant.name);
  const [tagline, setTagline] = useState(activeTenant.branding.tagline);
  const [address, setAddress] = useState(activeTenant.address ?? "");
  const [city, setCity] = useState(activeTenant.city ?? "");
  const [stateName, setStateName] = useState(activeTenant.state ?? "");
  const [phone, setPhone] = useState(activeTenant.branding.contactPhone);
  const [email, setEmail] = useState(activeTenant.branding.contactEmail);
  const [timings, setTimings] = useState(activeTenant.branding.timings);
  const [primaryColor, setPrimaryColor] = useState(
    activeTenant.branding.primaryColor,
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (activeTenant.isBackendBacked) {
        await saveActiveBackendTemple({
          name: name.trim(),
          description: tagline.trim(),
          ...(address.trim() ? { address: address.trim() } : {}),
          ...(city.trim() ? { city: city.trim() } : {}),
          ...(stateName.trim() ? { state: stateName.trim() } : {}),
          ...(phone.trim() ? { phone: phone.trim() } : {}),
          ...(email.trim() ? { email: email.trim() } : {}),
        });
      }
      updateActiveTenantBranding({
        tagline,
        timings,
        primaryColor,
        contactPhone: phone,
        contactEmail: email,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to save temple settings",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-950">
            Temple Profile, Website &amp; CMS
          </h2>
          <p className="text-sm text-stone-600">
            {activeTenant.isBackendBacked
              ? "Synced directly with PUT /api/temples/:id"
              : "Configure branding and timings pushed to your white-label portal"}
          </p>
        </div>
        <Link href={`/temple/${activeTenant.slug}`}>
          <Button size="sm">
            Preview Live Site
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Temple Identity & Contact Details"
            description="Updates backend temple metadata and portal branding"
          />
          <form onSubmit={handleSave} className="space-y-4 p-5">
            {error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            ) : null}

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Temple Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Description / Tagline
              </label>
              <input
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <input
                placeholder="Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="h-10 rounded-xl border border-stone-200 px-3 text-sm"
              />
              <input
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-10 rounded-xl border border-stone-200 px-3 text-sm"
              />
              <input
                placeholder="State"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="h-10 rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Contact Phone
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Darshan Timings
                </label>
                <input
                  value={timings}
                  onChange={(e) => setTimings(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Primary Brand Color
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-stone-200 p-1"
                  />
                  <input
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="h-10 flex-1 rounded-xl border border-stone-200 px-3 font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2 text-xs text-emerald-700">
                {saved ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Changes saved!</span>
                  </>
                ) : null}
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save & Publish Changes"}
              </Button>
            </div>
          </form>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Domain & Backend Status"
            description="Multi-tenant hostname resolution"
            action={<Globe className="h-4 w-4 text-orange-600" />}
          />
          <div className="space-y-4 p-5 text-sm">
            <div className="rounded-xl bg-[#fcfaf7] p-4 border border-[#efe9e0]">
              <p className="text-xs text-stone-500">Data Source</p>
              <p className="mt-1 font-semibold text-stone-900">
                {activeTenant.isBackendBacked
                  ? "PostgreSQL via Temple Backend API"
                  : "Local Demo Seed"}
              </p>
              <Badge
                variant={activeTenant.isBackendBacked ? "success" : "saffron"}
                className="mt-2"
              >
                {activeTenant.isBackendBacked ? "Live Synced" : "Preview"}
              </Badge>
            </div>

            <div className="rounded-xl bg-[#fcfaf7] p-4 border border-[#efe9e0]">
              <p className="text-xs text-stone-500">Platform Subdomain</p>
              <p className="mt-1 font-mono text-xs font-bold text-stone-900">
                {activeTenant.subdomain}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function WebsiteCmsPage() {
  const { activeTenant } = useTenant();
  return <WebsiteCmsForm key={activeTenant.id} activeTenant={activeTenant} />;
}
