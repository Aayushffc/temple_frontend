"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  CalendarCheck,
  Check,
  Globe,
  HeartHandshake,
  QrCode,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MODULES = [
  {
    id: "seva",
    label: "Darshan & Seva",
    icon: CalendarCheck,
    title: "Slot-Controlled Rituals & Darshan",
    description:
      "Configure daily poojas, Shantidhara, and timed Darshan slots with strict capacity caps.",
    highlights: [
      "Concurrent slot locking",
      "VIP & devotee quotas",
      "Cancellation rules",
      "Instant WhatsApp alerts",
    ],
    ctaHref: "/erp/bookings",
    ctaLabel: "Open Bookings",
  },
  {
    id: "ehundi",
    label: "e-Hundi & 80G",
    icon: HeartHandshake,
    title: "0%-Fee Digital Offerings",
    description:
      "Accept UPI and card donations across campaigns with numbered 80G tax receipts.",
    highlights: [
      "0% platform fee",
      "Instant 80G receipts",
      "Campaign tracking",
      "Daily trust reconciliation",
    ],
    ctaHref: "/erp/donations",
    ctaLabel: "Open Donations",
  },
  {
    id: "qr",
    label: "QR Queue Entry",
    icon: QrCode,
    title: "Duplicate-Proof QR Gate Passes",
    description:
      "Issue QR passes on booking so gate staff validate entry quickly and prevent reuse.",
    highlights: [
      "Instant QR tickets",
      "Duplicate scan guard",
      "Live slot check-ins",
      "Tablet-ready validation",
    ],
    ctaHref: "/erp/bookings",
    ctaLabel: "View QR Passes",
  },
  {
    id: "pos",
    label: "POS & Inventory",
    icon: Store,
    title: "Counter Sales & Samagri Stock",
    description:
      "Fast counter billing for prasadam and samagri with automatic inventory updates.",
    highlights: [
      "Multi-counter shifts",
      "Prasadam coupons",
      "Low-stock alerts",
      "Central ERP sync",
    ],
    ctaHref: "/erp/pos",
    ctaLabel: "Open POS",
  },
  {
    id: "rooms",
    label: "Dharamshala",
    icon: BedDouble,
    title: "Rooms & Samagam Venues",
    description:
      "Manage pilgrim blocks, guest houses, and marriage halls with overlap checks.",
    highlights: [
      "Live room grid",
      "Overlap protection",
      "Block-wise tariffs",
      "Check-in / out desk",
    ],
    ctaHref: "/erp/accommodation",
    ctaLabel: "Open Rooms",
  },
  {
    id: "site",
    label: "White-Label Site",
    icon: Globe,
    title: "Branded Website & CMS",
    description:
      "Publish your temple's website, timings, and live darshan directly from the ERP.",
    highlights: [
      "Custom domain & SSL",
      "Draft & publish CMS",
      "Live Darshan embed",
      "Optional mobile apps",
    ],
    ctaHref: "/erp/website",
    ctaLabel: "Website CMS",
  },
];

export function ModulesShowcase() {
  const [activeId, setActiveId] = useState(MODULES[0].id);
  const current = MODULES.find((m) => m.id === activeId) ?? MODULES[0];
  const Icon = current.icon;

  return (
    <section
      id="modules"
      className="py-18 bg-[#FAF8F5] border-b border-[#E6DFD5]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">
            Connected Modules
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
            Built as One Unified System
          </h2>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-2 lg:col-span-4">
            {MODULES.map((mod) => {
              const TabIcon = mod.icon;
              const isSelected = mod.id === current.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveId(mod.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer",
                    isSelected
                      ? "border-[#B45309] bg-white"
                      : "border-[#E6DFD5] bg-white/60 hover:bg-white",
                  )}
                >
                  <TabIcon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      isSelected ? "text-[#B45309]" : "text-[#57534E]",
                    )}
                  />
                  <span className="text-sm font-semibold text-[#1C1917]">
                    {mod.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E6DFD5] bg-white p-7 sm:p-8">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#B45309] border border-[#E6DFD5]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-2xl font-semibold text-[#1C1917]">
                  {current.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                  {current.description}
                </p>

                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {current.highlights.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-center gap-2 text-sm text-[#1C1917]"
                    >
                      <Check className="h-4 w-4 shrink-0 text-emerald-700" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 border-t border-[#F3EFE8] pt-5 flex justify-end">
                <Link href={current.ctaHref}>
                  <Button size="sm">{current.ctaLabel} →</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
