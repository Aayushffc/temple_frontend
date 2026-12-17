"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Flame,
  HeartHandshake,
  MapPin,
  Menu,
  Phone,
  Play,
  Radio,
  X,
} from "lucide-react";
import { useTenant } from "@/features/tenants/tenant-context";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import type {
  DonationRecord,
  HomepageSectionId,
  TempleService,
} from "@/types";

type ServiceFilter =
  | "All"
  | "Pooja & Seva"
  | "Facilities & Rooms"
  | "Donations"
  | "Consultations";

const GALLERY_ITEMS = [
  {
    src: "/images/temple-hero.jpg",
    caption: "Morning Sunlight on the Main Shikhara",
  },
  {
    src: "/images/temple-seva.jpg",
    caption: "Evening Aarti Lamps & Sanctum Offerings",
  },
  {
    src: "/images/temple-heritage.jpg",
    caption: "Carved Sandstone Courtyard Colonnade",
  },
  {
    src: "/images/temple-hero.jpg",
    caption: "Peaceful Pilgrim Parikrama Path",
  },
];

export function WhiteLabelTempleView({ slug }: { slug: string }) {
  const {
    tenants,
    activeTenant,
    setActiveTenantId,
    services,
    addBooking,
    addDonation,
  } = useTenant();

  const tenant = tenants.find((t) => t.slug === slug) ?? activeTenant;

  useEffect(() => {
    if (tenant.id !== activeTenant.id) {
      setActiveTenantId(tenant.id);
    }
  }, [tenant.id, activeTenant.id, setActiveTenantId]);

  const [mobileMenu, setMobileMenu] = useState(false);
  const [lang, setLang] = useState<"EN" | "HI">("EN");
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>("All");
  const [seq, setSeq] = useState(3010);

  // Booking modal state
  const [bookingService, setBookingService] = useState<TempleService | null>(
    null,
  );
  const [devoteeName, setDevoteeName] = useState("");
  const [phone, setPhone] = useState("");
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  // Donation modal state
  const [activeCampaign, setActiveCampaign] = useState<
    DonationRecord["campaign"] | null
  >(null);
  const [donationAmt, setDonationAmt] = useState(1100);
  const [donorName, setDonorName] = useState("");
  const [donationReceipt, setDonationReceipt] = useState<string | null>(null);

  // Live Darshan preview modal
  const [darshanOpen, setDarshanOpen] = useState(false);

  const publishedServices = useMemo(
    () => services.filter((s) => s.enabled && s.publishedOnSite),
    [services],
  );

  const filteredServices = useMemo(() => {
    if (serviceFilter === "All") return publishedServices;
    if (serviceFilter === "Pooja & Seva") {
      return publishedServices.filter(
        (s) =>
          s.category === "Pooja & Seva" ||
          s.category === "Shantidhara & Vidhan" ||
          s.category === "Darshan",
      );
    }
    if (serviceFilter === "Facilities & Rooms") {
      return publishedServices.filter(
        (s) =>
          s.category === "Accommodation" || s.category === "Venue & Events",
      );
    }
    if (serviceFilter === "Consultations") {
      return publishedServices.filter((s) => s.category === "Consultation");
    }
    return publishedServices;
  }, [publishedServices, serviceFilter]);

  // Tenant semantic CSS variables (config-driven)
  const tenantThemeVars = {
    "--tenant-primary": tenant.branding.primaryColor,
    "--tenant-accent": tenant.branding.accentColor,
    "--tenant-surface": "#FAF8F5",
    "--tenant-card": "#FFFFFF",
    "--tenant-text": "#1C1917",
    "--tenant-text-muted": "#57534E",
  } as CSSProperties;

  function submitBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingService || !devoteeName.trim()) return;
    const nextSeq = seq + 1;
    setSeq(nextSeq);
    const ref = `WEB-2026-${nextSeq}`;
    addBooking({
      id: `bkg_${nextSeq}`,
      tenantId: tenant.id,
      referenceCode: ref,
      serviceId: bookingService.id,
      serviceName: bookingService.name,
      category: bookingService.category,
      devoteeName: devoteeName.trim(),
      phone: phone.trim() || "+91 98000 00000",
      date: "2026-12-19",
      slot: bookingService.slots[0] ?? "08:00 AM",
      participants: 2,
      amount: bookingService.price,
      paymentMode: "UPI",
      status: "confirmed",
      qrIssued: bookingService.requiresQrTicket,
    });
    setBookingRef(ref);
    setDevoteeName("");
    setPhone("");
  }

  function submitDonation(e: React.FormEvent) {
    e.preventDefault();
    if (!donorName.trim() || !activeCampaign) return;
    const nextSeq = seq + 1;
    setSeq(nextSeq);
    const receipt = `80G-${nextSeq}`;
    addDonation({
      id: `don_${nextSeq}`,
      tenantId: tenant.id,
      receiptNo: receipt,
      donorName: donorName.trim(),
      phone: "+91 98000 00000",
      campaign: activeCampaign,
      amount: donationAmt,
      paymentMode: "UPI",
      date: "2026-12-17",
      is80GEligible: true,
      status: "verified",
    });
    setDonationReceipt(receipt);
    setDonorName("");
  }

  // Composable homepage section renderer driven by tenant.homepageSections
  function renderSection(sectionId: HomepageSectionId) {
    switch (sectionId) {
      case "hero":
        return (
          <section key="hero" id="home" className="relative bg-[#1C1917]">
            <div className="relative min-h-[72vh] w-full flex items-center">
              <Image
                src={tenant.branding.heroImage || "/images/temple-hero.jpg"}
                alt={tenant.name}
                fill
                priority
                sizes="100vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1C1917]/85 via-[#1C1917]/55 to-[#1C1917]/25" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/70 via-transparent to-transparent" />

              <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#1C1917]/60 px-3.5 py-1 text-xs font-medium text-stone-100 backdrop-blur-sm">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    {tenant.branding.darshanStatusText}
                  </span>

                  <h1 className="mt-5 font-serif text-3xl font-semibold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
                    {tenant.name}
                  </h1>

                  <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-200">
                    {tenant.branding.tagline}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <a
                      href="#services"
                      style={{ backgroundColor: "var(--tenant-primary)" }}
                      className="inline-flex h-11 items-center rounded-xl px-6 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                    >
                      Book Pooja / Seva
                    </a>
                    <a
                      href="#donations"
                      className="inline-flex h-11 items-center rounded-xl border border-white/40 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                    >
                      Make a Donation
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case "quick_info":
        return (
          <section
            key="quick_info"
            className="relative z-20 mx-auto -mt-10 max-w-6xl px-4 sm:px-6"
          >
            <div className="grid gap-px overflow-hidden rounded-2xl border border-[#E6DFD5] bg-[#E6DFD5] sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Clock,
                  label: "Today's Timings",
                  value: tenant.branding.timings,
                },
                {
                  icon: Flame,
                  label: "Upcoming Aarti",
                  value: tenant.branding.upcomingAarti,
                },
                {
                  icon: MapPin,
                  label: "Location",
                  value: tenant.branding.location,
                },
                {
                  icon: Phone,
                  label: "Helpline",
                  value: tenant.branding.contactPhone,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 bg-white px-5 py-4"
                  >
                    <Icon
                      style={{ color: "var(--tenant-primary)" }}
                      className="mt-0.5 h-4 w-4 shrink-0"
                    />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#1C1917]">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );

      case "services":
        if (publishedServices.length === 0) return null;
        return (
          <section
            key="services"
            id="services"
            className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
          >
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p
                  style={{ color: "var(--tenant-primary)" }}
                  className="text-xs font-semibold uppercase tracking-widest"
                >
                  Offerings &amp; Reservations
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
                  Featured Services &amp; Sevas
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    "All",
                    "Pooja & Seva",
                    "Facilities & Rooms",
                    "Consultations",
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setServiceFilter(tab)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                      serviceFilter === tab
                        ? "border-[#1C1917] bg-[#1C1917] text-white"
                        : "border-[#E6DFD5] bg-white text-[#57534E] hover:border-[#1C1917]"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((srv) => (
                <div
                  key={srv.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#E6DFD5] bg-white"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3EFE8]">
                    <Image
                      src={srv.imageUrl || "/images/temple-seva.jpg"}
                      alt={srv.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 hover:scale-103"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span
                        style={{ borderColor: "var(--tenant-accent)" }}
                        className="inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium text-[#57534E]"
                      >
                        {srv.category}
                      </span>
                      <h3 className="mt-2.5 text-lg font-semibold text-[#1C1917]">
                        {srv.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#57534E]">
                        {srv.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#F3EFE8] pt-4">
                      <div>
                        <p className="text-[11px] text-[#57534E]">
                          Starting from
                        </p>
                        <p className="text-base font-bold text-[#1C1917]">
                          {srv.price === 0
                            ? "Free Darshan"
                            : formatCurrency(srv.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setBookingRef(null);
                          setBookingService(srv);
                        }}
                        style={{ backgroundColor: "var(--tenant-primary)" }}
                        className="rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer hover:opacity-95"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case "live_darshan":
        if (!tenant.entitlements.modules.liveDarshan) return null;
        return (
          <section
            key="live_darshan"
            id="live-darshan"
            className="border-y border-[#E6DFD5] bg-[#1C1917] py-16 text-white"
          >
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/15">
                  <Image
                    src="/images/temple-seva.jpg"
                    alt="Sanctum Live Darshan"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover opacity-80"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35">
                    <button
                      type="button"
                      onClick={() => setDarshanOpen(true)}
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-[#1C1917] cursor-pointer transition-transform hover:scale-105"
                      aria-label="Play Live Darshan"
                    >
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    </button>
                    <span className="mt-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-stone-200">
                      Next broadcast at 6:30 PM · Sandhya Aarti
                    </span>
                  </div>
                  <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-rose-700/90 px-2.5 py-1 text-[11px] font-semibold">
                    <Radio className="h-3 w-3" />
                    SANCTUM STREAM
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
                  Live Darshan &amp; Daily Broadcasts
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold">
                  Join Morning &amp; Evening Aarti From Anywhere
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-stone-300">
                  Watch daily sanctum prayers and special festival broadcasts
                  peacefully from your home.
                </p>
                <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-sm">
                  <div className="flex justify-between text-stone-300">
                    <span>Morning Abhishek &amp; Shantidhara</span>
                    <span className="font-mono text-white">06:30 AM</span>
                  </div>
                  <div className="flex justify-between text-stone-300">
                    <span>Sandhya Mahaaarti</span>
                    <span className="font-mono text-white">06:30 PM</span>
                  </div>
                  <div className="flex justify-between text-stone-300">
                    <span>Bhaktamar Path (Fridays)</span>
                    <span className="font-mono text-white">07:15 PM</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case "donations":
        if (tenant.campaigns.length === 0) return null;
        return (
          <section
            key="donations"
            id="donations"
            className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
          >
            <div className="max-w-2xl">
              <p
                style={{ color: "var(--tenant-primary)" }}
                className="text-xs font-semibold uppercase tracking-widest"
              >
                Sacred Contributions
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
                Active Donation Campaigns
              </h2>
              <p className="mt-2 text-sm text-[#57534E]">
                Every offering goes directly to the temple trust with instant
                80G acknowledgement.
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {tenant.campaigns.map((camp) => (
                <div
                  key={camp.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E6DFD5] bg-white p-6"
                >
                  <div>
                    <div className="flex items-center gap-2 text-[#B45309]">
                      <HeartHandshake className="h-4 w-4" />
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        80G Eligible
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-[#1C1917]">
                      {camp.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                      {camp.purpose}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {camp.presets.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => {
                            setDonationAmt(amt);
                            setDonationReceipt(null);
                            setActiveCampaign(camp.title);
                          }}
                          className="rounded-lg border border-[#E6DFD5] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1C1917] cursor-pointer hover:border-[#B45309]"
                        >
                          {formatCurrency(amt)}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setDonationAmt(5100);
                          setDonationReceipt(null);
                          setActiveCampaign(camp.title);
                        }}
                        className="rounded-lg border border-[#E6DFD5] bg-white px-3 py-1.5 text-xs font-medium text-[#57534E] cursor-pointer hover:border-[#1C1917]"
                      >
                        Custom
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setDonationAmt(camp.presets[1] ?? 1100);
                      setDonationReceipt(null);
                      setActiveCampaign(camp.title);
                    }}
                    style={{ backgroundColor: "var(--tenant-primary)" }}
                    className="mt-6 w-full rounded-xl py-2.5 text-xs font-semibold text-white cursor-pointer hover:opacity-95"
                  >
                    Donate Now
                  </button>
                </div>
              ))}
            </div>
          </section>
        );

      case "events":
        if (tenant.events.length === 0) return null;
        return (
          <section
            key="events"
            id="events"
            className="border-t border-[#E6DFD5] bg-white py-16"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p
                    style={{ color: "var(--tenant-primary)" }}
                    className="text-xs font-semibold uppercase tracking-widest"
                  >
                    Temple Calendar
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
                    Upcoming Events &amp; Festivals
                  </h2>
                </div>
                <Calendar className="hidden h-6 w-6 text-[#D4AF37] sm:block" />
              </div>

              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {tenant.events.map((evt) => (
                  <div
                    key={evt.id}
                    className="rounded-2xl border border-[#E6DFD5] bg-[#FAF8F5] p-6"
                  >
                    <span
                      style={{ borderColor: "var(--tenant-accent)" }}
                      className="inline-block rounded-lg border bg-white px-3 py-1 font-mono text-xs font-bold text-[#1C1917]"
                    >
                      {evt.dateBadge}
                    </span>
                    <h3 className="mt-4 text-lg font-semibold text-[#1C1917]">
                      {evt.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#B45309]">
                      {evt.timing}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
                      {evt.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "about":
        return (
          <section
            key="about"
            id="about"
            className="border-t border-[#E6DFD5] bg-[#FAF8F5] py-16"
          >
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E6DFD5]">
                  <Image
                    src="/images/temple-heritage.jpg"
                    alt={`${tenant.shortName} Heritage`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-6">
                <p
                  style={{ color: "var(--tenant-primary)" }}
                  className="text-xs font-semibold uppercase tracking-widest"
                >
                  Heritage &amp; Trust
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
                  About {tenant.shortName}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#57534E] sm:text-base">
                  {tenant.branding.heritageSummary}
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-[#E6DFD5] pt-5 text-sm">
                  <div>
                    <dt className="text-xs text-[#57534E]">Moolnayak / Deity</dt>
                    <dd className="mt-0.5 font-semibold text-[#1C1917]">
                      {tenant.branding.moolnayak}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#57534E]">Established</dt>
                    <dd className="mt-0.5 font-semibold text-[#1C1917]">
                      {tenant.branding.establishedYear}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs text-[#57534E]">
                      Public Trust Registration
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs font-semibold text-[#1C1917]">
                      {tenant.branding.trustRegNo}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </section>
        );

      case "gallery":
        return (
          <section
            key="gallery"
            id="gallery"
            className="border-t border-[#E6DFD5] bg-white py-16"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="flex items-end justify-between">
                <div>
                  <p
                    style={{ color: "var(--tenant-primary)" }}
                    className="text-xs font-semibold uppercase tracking-widest"
                  >
                    Sanctuary Glimpses
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
                    Temple Gallery
                  </h2>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {GALLERY_ITEMS.map((photo, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#E6DFD5] bg-[#FAF8F5]"
                  >
                    <Image
                      src={photo.src}
                      alt={photo.caption}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  }

  return (
    <div
      style={tenantThemeVars}
      className="min-h-screen bg-[#FAF8F5] text-[#1C1917]"
    >
      {/* Platform Admin Ribbon */}
      <div className="bg-[#1C1917] px-4 py-1.5 text-center text-[11px] text-stone-300">
        <span>
          White-Label Tenant Preview:{" "}
          <strong className="text-white">{tenant.subdomain}</strong>
        </span>
        <span className="mx-2 text-stone-600">|</span>
        <Link href="/erp" className="text-[#D4AF37] hover:underline">
          Manage in ERP →
        </Link>
      </div>

      {/* A. Sticky Compact Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6DFD5] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="#home" className="flex items-center gap-2.5">
            <div
              style={{ backgroundColor: "var(--tenant-primary)" }}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
            >
              <Flame className="h-4 w-4" />
            </div>
            <span className="font-serif text-lg font-semibold text-[#1C1917]">
              {tenant.shortName}
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#57534E] md:flex">
            <a href="#home" className="hover:text-[#1C1917]">
              Home
            </a>
            <a href="#services" className="hover:text-[#1C1917]">
              Services
            </a>
            {tenant.events.length > 0 ? (
              <a href="#events" className="hover:text-[#1C1917]">
                Events
              </a>
            ) : null}
            {tenant.entitlements.modules.liveDarshan ? (
              <a href="#live-darshan" className="hover:text-[#1C1917]">
                Live Darshan
              </a>
            ) : null}
            <a href="#about" className="hover:text-[#1C1917]">
              About
            </a>
            <a href="#contact" className="hover:text-[#1C1917]">
              Contact
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              onClick={() => setLang((l) => (l === "EN" ? "HI" : "EN"))}
              className="rounded-lg border border-[#E6DFD5] px-2.5 py-1 text-xs font-semibold text-[#57534E] cursor-pointer"
            >
              {lang}
            </button>
            <a
              href="#donations"
              style={{ backgroundColor: "var(--tenant-primary)" }}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              Donate / Seva
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenu((m) => !m)}
            aria-label="Toggle temple menu"
            className="rounded-lg p-2 text-[#1C1917] md:hidden"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenu ? (
          <div className="border-t border-[#E6DFD5] bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2.5 text-sm font-medium">
              <a href="#services" onClick={() => setMobileMenu(false)}>
                Services &amp; Sevas
              </a>
              <a href="#donations" onClick={() => setMobileMenu(false)}>
                Donate / e-Hundi
              </a>
              <a href="#about" onClick={() => setMobileMenu(false)}>
                About Temple
              </a>
              <a href="#contact" onClick={() => setMobileMenu(false)}>
                Contact &amp; Timings
              </a>
            </div>
          </div>
        ) : null}
      </header>

      {/* Composable CMS Homepage Sections */}
      <main>{tenant.homepageSections.map((id) => renderSection(id))}</main>

      {/* I. Structured 4-Column Footer */}
      <footer
        id="contact"
        className="border-t border-[#E6DFD5] bg-[#1C1917] text-stone-300"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <h3 className="font-serif text-lg font-semibold text-white">
                {tenant.shortName}
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-stone-400">
                {tenant.name}
                <br />
                Reg. No: {tenant.branding.trustRegNo}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Quick Links
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <a href="#services" className="hover:text-white">
                    Book Seva &amp; Darshan
                  </a>
                </li>
                <li>
                  <a href="#donations" className="hover:text-white">
                    e-Hundi &amp; 80G Donations
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-white">
                    Heritage &amp; Trust
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Timings &amp; Address
              </h4>
              <p className="mt-3 text-xs leading-relaxed text-stone-400">
                {tenant.branding.timings}
                <br />
                {tenant.branding.location}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Contact Office
              </h4>
              <p className="mt-3 text-xs leading-relaxed text-stone-400">
                {tenant.branding.contactPhone}
                <br />
                {tenant.branding.contactEmail}
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-stone-800 pt-6 text-xs text-stone-500 sm:flex-row">
            <div className="flex gap-4">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
            </div>
            {tenant.branding.showPoweredBy ? (
              <Link href="/" className="hover:text-stone-300">
                Powered by MokshaCloud
              </Link>
            ) : null}
          </div>
        </div>
      </footer>

      {/* Booking Modal */}
      <Modal
        open={Boolean(bookingService)}
        onClose={() => setBookingService(null)}
        title={bookingService?.name ?? "Book Seva"}
        subtitle={tenant.shortName}
      >
        {bookingRef ? (
          <div className="space-y-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Booking Confirmed
            </p>
            <p className="text-sm text-[#57534E]">
              Reference{" "}
              <strong className="font-mono text-[#1C1917]">{bookingRef}</strong>{" "}
              has been synced with the Temple ERP Bookings Queue.
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setBookingService(null)}
              >
                Close
              </Button>
              <Link href="/erp/bookings" className="flex-1">
                <Button className="w-full">Open in ERP →</Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submitBooking} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917]">
                Devotee Full Name *
              </label>
              <input
                required
                value={devoteeName}
                onChange={(e) => setDevoteeName(e.target.value)}
                placeholder="Enter devotee name"
                className="mt-1 h-10 w-full rounded-xl border border-[#E6DFD5] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917]">
                WhatsApp / Mobile Number
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98290 00000"
                className="mt-1 h-10 w-full rounded-xl border border-[#E6DFD5] px-3 text-sm"
              />
            </div>
            <Button type="submit" className="w-full">
              Confirm Seva Booking
            </Button>
          </form>
        )}
      </Modal>

      {/* Donation Modal */}
      <Modal
        open={Boolean(activeCampaign)}
        onClose={() => setActiveCampaign(null)}
        title={activeCampaign ?? "Make a Donation"}
        subtitle={tenant.shortName}
      >
        {donationReceipt ? (
          <div className="space-y-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Offering Received
            </p>
            <p className="text-sm text-[#57534E]">
              Receipt{" "}
              <strong className="font-mono text-[#1C1917]">
                {donationReceipt}
              </strong>{" "}
              is now recorded in the Temple ERP Donations Ledger.
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setActiveCampaign(null)}
              >
                Close
              </Button>
              <Link href="/erp/donations" className="flex-1">
                <Button className="w-full">View in ERP →</Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submitDonation} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917]">
                Offering Amount (₹)
              </label>
              <input
                type="number"
                min={101}
                required
                value={donationAmt}
                onChange={(e) => setDonationAmt(Number(e.target.value))}
                className="mt-1 h-10 w-full rounded-xl border border-[#E6DFD5] px-3 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917]">
                Donor Full Name *
              </label>
              <input
                required
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="Enter full name"
                className="mt-1 h-10 w-full rounded-xl border border-[#E6DFD5] px-3 text-sm"
              />
            </div>
            <Button type="submit" className="w-full">
              Offer {formatCurrency(donationAmt)}
            </Button>
          </form>
        )}
      </Modal>

      {/* Live Darshan Fallback Modal */}
      <Modal
        open={darshanOpen}
        onClose={() => setDarshanOpen(false)}
        title="Live Darshan Broadcast"
        subtitle={tenant.shortName}
      >
        <div className="space-y-3 text-center">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl">
            <Image
              src="/images/temple-seva.jpg"
              alt="Sanctum Aarti"
              fill
              sizes="(max-width: 640px) 100vw, 480px"
              className="object-cover"
            />
          </div>
          <p className="text-sm font-semibold text-[#1C1917]">
            Evening Broadcast Begins at 6:30 PM
          </p>
          <p className="text-xs text-[#57534E]">
            Live sanctum streaming embeds directly here from your configured
            streaming provider when an Aarti broadcast is active.
          </p>
        </div>
      </Modal>
    </div>
  );
}
