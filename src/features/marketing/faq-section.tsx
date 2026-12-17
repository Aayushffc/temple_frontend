"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "Is each temple's data and website isolated?",
    a: "Yes. Every temple operates as an isolated tenant with its own domain, branding, staff roles, devotee records, and ledgers.",
  },
  {
    q: "Is there any fee on temple donations?",
    a: "No. MokshaCloud takes 0% of e-Hundi donations. Platform subscriptions remain completely separate from temple offerings.",
  },
  {
    q: "Can devotees book Sevas and receive QR passes online?",
    a: "Yes. Every temple gets a responsive white-label website where devotees book slots, donate, and receive instant QR passes.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-18 bg-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center font-serif text-3xl font-semibold text-[#1C1917]">
          Common Questions
        </h2>
        <div className="mt-8 space-y-3">
          {FAQS.map((item, idx) => {
            const open = openIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[#1C1917]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-[#57534E] transition-transform",
                      open && "rotate-180 text-[#B45309]",
                    )}
                  />
                </button>
                {open ? (
                  <div className="border-t border-[#E6DFD5] bg-white px-5 py-3.5 text-sm text-[#57534E]">
                    {item.a}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
