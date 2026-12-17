export interface PlanDefinition {
  id: "seva" | "devasthanam" | "enterprise";
  name: string;
  tagline: string;
  monthlyPrice: number;
  yearlyPrice: number;
  countersIncluded: number;
  staffLogins: number | "Unlimited";
  highlight?: boolean;
  badge?: string;
  features: string[];
}

export const SAAS_PLANS: PlanDefinition[] = [
  {
    id: "seva",
    name: "Seva Plan",
    tagline: "For community temples & single-counter sanctuaries getting started online.",
    monthlyPrice: 1499,
    yearlyPrice: 1249,
    countersIncluded: 1,
    staffLogins: 3,
    features: [
      "White-label temple website & subdomain",
      "Online Darshan & Seva slot booking",
      "0% platform fee on e-Hundi donations",
      "80G-ready automated digital receipts",
      "1 POS counter & 3 staff logins",
      "WhatsApp & email booking alerts",
    ],
  },
  {
    id: "devasthanam",
    name: "Devasthanam Plan",
    tagline: "Built for multi-counter temples, large daily sevas, and festival crowds.",
    monthlyPrice: 3999,
    yearlyPrice: 3299,
    countersIncluded: 5,
    staffLogins: 15,
    highlight: true,
    badge: "Most Popular",
    features: [
      "Everything in Seva Plan + custom domain SSL",
      "QR ticket generation & gate check-in scanner",
      "Dharamshala & room reservation engine",
      "Prasadam inventory & 5 POS counters",
      "Donor privilege tiers & VIP protocol pass",
      "Live Darshan embed & CMS page builder",
    ],
  },
  {
    id: "enterprise",
    name: "Trust & Endowment",
    tagline: "For major shrines, multi-location trusts & branded mobile apps.",
    monthlyPrice: 9999,
    yearlyPrice: 8299,
    countersIncluded: 20,
    staffLogins: "Unlimited",
    features: [
      "White-label Android & iOS mobile apps",
      "Multi-campus & multi-trust consolidated ERP",
      "Role-based access matrix & full audit trail",
      "Custom payment gateway & direct bank settlement",
      "Dedicated onboarding & data migration",
      "Priority SLA & custom report exports",
    ],
  },
];

export const ERP_NAV_GROUPS = [
  {
    label: "Command Center",
    items: [
      { label: "Dashboard", href: "/erp", icon: "LayoutDashboard" },
      { label: "Bookings & Queue", href: "/erp/bookings", icon: "CalendarCheck" },
      { label: "Services & Sevas", href: "/erp/services", icon: "Sparkles" },
    ],
  },
  {
    label: "Finance & Hospitality",
    items: [
      { label: "Donations & e-Hundi", href: "/erp/donations", icon: "HeartHandshake" },
      { label: "Accommodation", href: "/erp/accommodation", icon: "BedDouble" },
      { label: "POS & Inventory", href: "/erp/pos", icon: "Store" },
    ],
  },
  {
    label: "Community & Digital",
    items: [
      { label: "Devotees & Donors", href: "/erp/devotees", icon: "Users" },
      { label: "Website & CMS", href: "/erp/website", icon: "Globe" },
      { label: "Staff & Permissions", href: "/erp/staff", icon: "ShieldCheck" },
    ],
  },
] as const;
