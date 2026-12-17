import Link from "next/link";
import { Flame } from "lucide-react";

export function MarketingFooter() {
  return (
    <footer className="border-t border-stone-800 bg-[#1c1411] text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 text-white">
                <Flame className="h-5 w-5" />
              </div>
              <span className="text-lg font-extrabold text-white">
                Moksha<span className="text-amber-400">Cloud</span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-stone-400">
              One multi-tenant SaaS platform powering white-label temple
              websites, Seva bookings, 0%-fee e-Hundi donations, QR queues, and
              complete Temple ERP.
            </p>
            <div className="mt-4 inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
              0% Platform Fee on Hundi Donations
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Platform Workspaces
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/erp" className="hover:text-amber-400">
                  Temple ERP Dashboard
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-amber-400">
                  SaaS Super Admin
                </Link>
              </li>
              <li>
                <Link
                  href="/temple/shri-parshwanath-jain"
                  className="hover:text-amber-400"
                >
                  White-Label Temple Site
                </Link>
              </li>
              <li>
                <Link href="/erp/website" className="hover:text-amber-400">
                  Website CMS &amp; Branding
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Core ERP Modules
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/erp/bookings" className="hover:text-amber-400">
                  Darshan &amp; Seva Queue
                </Link>
              </li>
              <li>
                <Link href="/erp/donations" className="hover:text-amber-400">
                  e-Hundi &amp; 80G Receipts
                </Link>
              </li>
              <li>
                <Link href="/erp/accommodation" className="hover:text-amber-400">
                  Dharamshala &amp; Rooms
                </Link>
              </li>
              <li>
                <Link href="/erp/pos" className="hover:text-amber-400">
                  POS Counters &amp; Inventory
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Architecture &amp; Trust
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-stone-400">
              <li>Strict Tenant Data Isolation</li>
              <li>Backend-Enforced Entitlements</li>
              <li>Separate SaaS &amp; Temple Flows</li>
              <li>Custom Domains &amp; Auto SSL</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-stone-800 pt-8 text-xs text-stone-500 sm:flex-row">
          <p>
            © 2026 MokshaCloud Temple SaaS Platform. All rights reserved.
          </p>
          <p>One Platform • Multiple Temples • Independent Branding &amp; Data</p>
        </div>
      </div>
    </footer>
  );
}
