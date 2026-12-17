"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, LayoutDashboard } from "lucide-react";
import { useState } from "react";

export function HeroSection() {
  const [videoFailed, setVideoFailed] = useState(false);

  return (
    <section className="relative overflow-hidden bg-[#1C1917]">
      <div className="relative flex h-screen min-h-[640px] w-full items-end">
        {/* Fallback / Poster Image */}
        <Image
          src="/images/temple-hero.jpg"
          alt="Traditional sandstone temple courtyard in peaceful morning sunlight"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Looping Background Video */}
        {!videoFailed ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster="/images/temple-hero.jpg"
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center motion-reduce:hidden"
          >
            <source src="/videos/temple-hero.webm" type="video/webm" />
            <source src="/videos/temple-hero.mp4" type="video/mp4" />
          </video>
        ) : null}

        {/* Subtle bottom-left vignette for crisp readability without darkening the full temple */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#14110F]/80 via-[#14110F]/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#14110F]/55 via-transparent to-transparent" />

        {/* Bottom-Left Minimal Editorial Block */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-12 sm:px-8 sm:pb-16 lg:pb-20">
          <div className="max-w-lg">
            <h1 className="font-serif text-3xl font-medium tracking-tight text-white sm:text-5xl sm:leading-[1.15]">
              Sacred Presence, Calm Operations.
            </h1>

            <p className="mt-3 text-sm text-stone-200/90 sm:text-base">
              Websites, Seva bookings &amp; unified ERP for temples.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/temple/shri-parshwanath-jain"
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-[#FAF8F5] px-5 text-sm font-semibold text-[#1C1917] shadow-sm transition-all hover:bg-white"
              >
                <span>Explore Temple</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B45309] text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>

              <Link
                href="/erp"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/35 bg-black/25 px-5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:border-white/60 hover:bg-white/15"
              >
                <LayoutDashboard className="h-4 w-4 text-[#FBBF24]" />
                <span>Open ERP</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
