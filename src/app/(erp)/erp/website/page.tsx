"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ExternalLink, Globe } from "lucide-react";
import { useTenant } from "@/features/tenants/tenant-context";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function WebsiteCmsPage() {
  const { activeTenant, updateActiveTenantBranding } = useTenant();
  const [tagline, setTagline] = useState(activeTenant.branding.tagline);
  const [timings, setTimings] = useState(activeTenant.branding.timings);
  const [primaryColor, setPrimaryColor] = useState(
    activeTenant.branding.primaryColor,
  );
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    updateActiveTenantBranding({ tagline, timings, primaryColor });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-950">
            White-Label Website &amp; CMS
          </h2>
          <p className="text-sm text-stone-600">
            Configure branding, timings, and domain settings pushed directly to
            your Next.js temple portal.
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
            title="Brand Identity & Timings"
            description="Changes immediately update the white-label public website preview"
          />
          <form onSubmit={handleSave} className="space-y-4 p-5">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Temple Tagline / Subtitle
              </label>
              <input
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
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
                    <span>Website configuration published!</span>
                  </>
                ) : null}
              </div>
              <Button type="submit">Save &amp; Publish Changes</Button>
            </div>
          </form>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Domain & Routing Status"
            description="Multi-tenant hostname resolution"
            action={<Globe className="h-4 w-4 text-orange-600" />}
          />
          <div className="space-y-4 p-5 text-sm">
            <div className="rounded-xl bg-[#fcfaf7] p-4 border border-[#efe9e0]">
              <p className="text-xs text-stone-500">Platform Subdomain</p>
              <p className="mt-1 font-mono text-xs font-bold text-stone-900">
                {activeTenant.subdomain}
              </p>
              <Badge variant="success" className="mt-2">
                SSL Active
              </Badge>
            </div>

            <div className="rounded-xl bg-[#fcfaf7] p-4 border border-[#efe9e0]">
              <p className="text-xs text-stone-500">Custom Domain</p>
              <p className="mt-1 font-mono text-xs font-bold text-stone-900">
                {activeTenant.customDomain ?? "Not connected yet"}
              </p>
              <Badge
                variant={activeTenant.customDomain ? "saffron" : "neutral"}
                className="mt-2"
              >
                {activeTenant.customDomain ? "DNS Verified" : "Optional"}
              </Badge>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
