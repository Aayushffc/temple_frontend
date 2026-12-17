import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Globe,
  HeartHandshake,
  LayoutDashboard,
} from "lucide-react";
import { HeroSection } from "@/features/marketing/hero-section";
import { ModulesShowcase } from "@/features/marketing/modules-showcase";
import { SolutionsSection } from "@/features/marketing/solutions-section";
import { PricingSection } from "@/features/marketing/pricing-section";
import { FaqSection } from "@/features/marketing/faq-section";

const CORE_PILLARS = [
  {
    icon: Globe,
    title: "White-Label Website",
    detail: "Your temple domain & branding",
  },
  {
    icon: CalendarCheck,
    title: "Darshan & Seva Slots",
    detail: "Calm queue & QR gate passes",
  },
  {
    icon: HeartHandshake,
    title: "0%-Fee e-Hundi",
    detail: "Direct settlement & 80G receipts",
  },
  {
    icon: LayoutDashboard,
    title: "Unified Temple ERP",
    detail: "Rooms, POS, devotees & accounts",
  },
];

export default function HomePage() {
  return (
    <>
      <HeroSection />

      {/* Clean Architecture & Heritage Intro */}
      <section className="border-b border-[#E6DFD5] bg-[#FAF8F5] py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E6DFD5] bg-white">
              <Image
                src="/images/temple-heritage.jpg"
                alt="Carved stone colonnade and tranquil temple courtyard"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">
              One Platform · Multiple Temples
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
              Serene for Devotees. Clear for Trustees.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#57534E]">
              Every temple receives an independently branded website managed
              directly from one unified ERP workspace.
            </p>
            <div className="mt-7 flex flex-wrap gap-3.5">
              <Link
                href="/temple/shri-parshwanath-jain"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1C1917] px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
              >
                Sample Temple Site
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/60 bg-white px-5 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-[#F3EFE8]"
              >
                Super Admin
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* What We Provide — Clean Below-the-Fold Grid */}
      <section className="border-b border-[#E6DFD5] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">
              What We Provide
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917] sm:text-3xl">
              Essential Infrastructure for Sacred Institutions
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#E6DFD5] bg-[#FAF8F5] p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#B45309] border border-[#E6DFD5]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#1C1917]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#57534E]">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ModulesShowcase />
      <SolutionsSection />
      <PricingSection />
      <FaqSection />

      {/* Calm Closing CTA */}
      <section className="border-t border-[#E6DFD5] bg-[#1C1917] py-14 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 lg:flex-row lg:text-left">
          <div>
            <h2 className="font-serif text-3xl font-semibold">
              Calm, Unified Temple Operations
            </h2>
            <p className="mt-1.5 text-sm text-stone-300">
              Preview the Temple ERP or explore a live temple portal.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/erp"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#B45309] px-6 text-sm font-semibold text-white hover:bg-[#9A4407]"
            >
              Open Temple ERP
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/temple/shri-parshwanath-jain"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-stone-600 px-6 text-sm font-semibold text-white hover:bg-white/10"
            >
              Live Temple Site
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
