"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#1C1917]">
      <div className="relative min-h-[82vh] w-full flex items-end sm:items-center">
        <Image
          src="/images/temple-hero.jpg"
          alt="Traditional sandstone temple courtyard in peaceful morning sunlight"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Soft gradient scrim so the temple remains prominent */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1C1917]/75 via-[#1C1917]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/60 via-transparent to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <h1 className="font-serif text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
              A Peaceful Digital Home for Every Temple
            </h1>

            <p className="mt-4 text-base text-stone-200 sm:text-lg">
              White-label websites, Darshan &amp; Seva bookings, and unified ERP.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/temple/shri-parshwanath-jain"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#B45309] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#9A4407]"
              >
                Explore Temple Portal
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/erp"
                className="inline-flex h-11 items-center rounded-xl border border-white/35 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                Open Temple ERP
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
