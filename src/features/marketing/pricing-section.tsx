"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { SAAS_PLANS } from "@/lib/constants";
import { formatCurrency, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function PricingSection() {
  const [billing, setBilling] = useState<"yearly" | "monthly">("yearly");

  return (
    <section
      id="pricing"
      className="py-18 bg-[#FAF8F5] border-b border-[#E6DFD5]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">
            Simple Pricing
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
            Counter-Based Plans · 0% Fee on Donations
          </h2>

          <div className="mt-6 inline-flex items-center rounded-xl border border-[#E6DFD5] bg-white p-1">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={cn(
                "rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer",
                billing === "monthly"
                  ? "bg-[#1C1917] text-white"
                  : "text-[#57534E]",
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              className={cn(
                "rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer",
                billing === "yearly"
                  ? "bg-[#1C1917] text-white"
                  : "text-[#57534E]",
              )}
            >
              Yearly (2 Months Free)
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {SAAS_PLANS.map((plan) => {
            const price =
              billing === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
            return (
              <div
                key={plan.id}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border bg-white p-7",
                  plan.highlight ? "border-[#B45309]" : "border-[#E6DFD5]",
                )}
              >
                <div>
                  <h3 className="text-lg font-semibold text-[#1C1917]">
                    {plan.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#57534E]">
                    {plan.tagline}
                  </p>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold text-[#1C1917]">
                      {formatCurrency(price)}
                    </span>
                    <span className="text-xs text-[#57534E]">/ month</span>
                  </div>

                  <p className="mt-2 text-xs font-medium text-[#57534E]">
                    {plan.countersIncluded} Counters · {plan.staffLogins} Staff
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-[#F3EFE8] pt-5">
                    {plan.features.slice(0, 4).map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-sm text-[#1C1917]"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7">
                  <Link href="/erp">
                    <Button
                      variant={plan.highlight ? "primary" : "outline"}
                      className="w-full"
                    >
                      Open {plan.name}
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
