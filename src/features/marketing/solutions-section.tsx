import { Building2, Compass, Globe2, Landmark } from "lucide-react";

const SOLUTIONS = [
  {
    icon: Landmark,
    title: "Jain Derasars & Kshetras",
    description:
      "Shantidhara, Bhaktamar Vidhan, Jivdaya, Aahar Dan, and Dharamshala stays.",
  },
  {
    icon: Building2,
    title: "Devasthanam Trusts",
    description:
      "Multi-counter operations, VIP protocol quotas, and trustee audit ledgers.",
  },
  {
    icon: Compass,
    title: "Community Mandirs",
    description:
      "Ready-to-launch websites, daily Archana bookings, and UPI e-Hundi.",
  },
  {
    icon: Globe2,
    title: "Diaspora Temples",
    description:
      "Custom domains, live darshan broadcasts, and festival registrations.",
  },
];

export function SolutionsSection() {
  return (
    <section
      id="solutions"
      className="py-18 bg-white border-b border-[#E6DFD5]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B45309]">
            Who It Serves
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
            Adapted to Every Tradition
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SOLUTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E6DFD5] bg-[#FAF8F5] p-6"
              >
                <Icon className="h-5 w-5 text-[#B45309]" />
                <h3 className="mt-4 text-base font-semibold text-[#1C1917]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
