"use client";

import Link from "next/link";
import { Flame, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const NAV_LINKS = [
  { label: "Modules", href: "/#modules" },
  { label: "Solutions", href: "/#solutions" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Sample Temple", href: "/temple/shri-parshwanath-jain" },
  { label: "Super Admin", href: "/admin" },
];

export function MarketingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? "border-b border-[#E6DFD5] bg-[#FAF8F5]/95 backdrop-blur-md text-[#1C1917]"
          : "bg-gradient-to-b from-black/45 to-transparent text-white"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B45309] text-white">
            <Flame className="h-4 w-4" />
          </div>
          <span
            className={`text-base font-bold tracking-tight ${
              scrolled ? "text-[#1C1917]" : "text-white"
            }`}
          >
            Moksha
            <span className={scrolled ? "text-[#B45309]" : "text-[#FBBF24]"}>
              Cloud
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors ${
                scrolled
                  ? "text-[#57534E] hover:text-[#1C1917]"
                  : "text-white/90 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className={`text-xs font-semibold transition-colors ${
              scrolled
                ? "text-[#57534E] hover:text-[#1C1917]"
                : "text-white/90 hover:text-white"
            }`}
          >
            Sign In
          </Link>
          <Link
            href="/erp"
            className={`inline-flex h-9 items-center rounded-xl px-4 text-xs font-semibold transition-colors ${
              scrolled
                ? "bg-[#1C1917] text-white hover:bg-stone-800"
                : "border border-white/35 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25"
            }`}
          >
            Open Temple ERP
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation"
          className={`rounded-lg p-2 md:hidden ${
            scrolled
              ? "text-[#1C1917] hover:bg-[#F3EFE8]"
              : "text-white hover:bg-white/15"
          }`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[#E6DFD5] bg-[#FAF8F5] px-4 py-4 text-[#1C1917] md:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F3EFE8]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F3EFE8]"
            >
              Sign In
            </Link>
            <Link
              href="/erp"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-10 items-center justify-center rounded-xl bg-[#1C1917] text-sm font-semibold text-white"
            >
              Open Temple ERP
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
