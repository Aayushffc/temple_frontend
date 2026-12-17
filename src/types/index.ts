import type { BackendTempleAssignment } from "./api";

export type TenantStatus = "active" | "trial" | "suspended";
export type SubscriptionPlanId = "seva" | "devasthanam" | "enterprise";

export type TempleTradition =
  | "Hindu Temple"
  | "Jain Derasar"
  | "Devasthanam Trust"
  | "Gurdwara";

export type HomepageSectionId =
  | "hero"
  | "quick_info"
  | "services"
  | "live_darshan"
  | "donations"
  | "events"
  | "about"
  | "gallery";

export interface TenantEvent {
  id: string;
  dateBadge: string;
  title: string;
  timing: string;
  summary: string;
}

export interface TenantCampaign {
  id: string;
  title: "Danpatra / e-Hundi" | "Jivdaya Fund" | "Aahar Dan / Annadanam" | "Nirman Karya";
  purpose: string;
  presets: number[];
}

export interface TenantBranding {
  primaryColor: string;
  accentColor: string;
  tagline: string;
  location: string;
  timings: string;
  upcomingAarti: string;
  darshanStatusText: string;
  contactPhone: string;
  contactEmail: string;
  establishedYear: string;
  moolnayak: string;
  trustRegNo: string;
  heritageSummary: string;
  heroImage: string;
  websitePublished: boolean;
  showPoweredBy: boolean;
}

export interface TenantEntitlements {
  maxCounters: number;
  maxStaff: number;
  modules: {
    bookings: boolean;
    donations: boolean;
    accommodation: boolean;
    pos: boolean;
    inventory: boolean;
    events: boolean;
    liveDarshan: boolean;
    mobileApp: boolean;
  };
}

export interface TempleTenant {
  id: string;
  isBackendBacked?: boolean;
  slug: string;
  name: string;
  shortName: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  backendAdmins?: BackendTempleAssignment[];
  tradition: TempleTradition;
  subdomain: string;
  customDomain?: string;
  plan: SubscriptionPlanId;
  status: TenantStatus;
  countersActive: number;
  monthlyBookings: number;
  monthlyDonations: number;
  homepageSections: HomepageSectionId[];
  events: TenantEvent[];
  campaigns: TenantCampaign[];
  branding: TenantBranding;
  entitlements: TenantEntitlements;
}

export type ServiceCategory =
  | "Darshan"
  | "Pooja & Seva"
  | "Shantidhara & Vidhan"
  | "Accommodation"
  | "Venue & Events"
  | "Consultation";

export interface TempleService {
  id: string;
  tenantId: string;
  name: string;
  category: ServiceCategory;
  description: string;
  imageUrl?: string;
  price: number;
  durationMinutes: number;
  dailyCapacity: number;
  bookedToday: number;
  requiresQrTicket: boolean;
  enabled: boolean;
  publishedOnSite: boolean;
  slots: string[];
}

export type BookingStatus =
  | "confirmed"
  | "checked_in"
  | "pending_payment"
  | "cancelled";

export interface BookingRecord {
  id: string;
  tenantId: string;
  referenceCode: string;
  serviceId: string;
  serviceName: string;
  category: ServiceCategory;
  devoteeName: string;
  phone: string;
  gotra?: string;
  date: string;
  slot: string;
  participants: number;
  amount: number;
  paymentMode: "UPI" | "Card" | "Counter Cash" | "NetBanking";
  status: BookingStatus;
  qrIssued: boolean;
}

export interface DonationRecord {
  id: string;
  tenantId: string;
  receiptNo: string;
  donorName: string;
  phone: string;
  pan?: string;
  campaign:
    | "Danpatra / e-Hundi"
    | "Jivdaya Fund"
    | "Aahar Dan / Annadanam"
    | "Nirman Karya"
    | "Shreefal Samarpan";
  amount: number;
  paymentMode: "UPI" | "Card" | "NetBanking" | "Cash" | "Cheque";
  date: string;
  is80GEligible: boolean;
  status: "verified" | "pending";
}

export interface RoomRecord {
  id: string;
  tenantId: string;
  roomNumber: string;
  blockName: string;
  category: "AC Deluxe" | "Non-AC Family" | "Dormitory Bed" | "VIP Suite";
  ratePerNight: number;
  capacity: number;
  status: "available" | "occupied" | "maintenance" | "reserved";
  currentGuest?: string;
  checkOutDate?: string;
}

export interface DevoteeRecord {
  id: string;
  tenantId: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  gotra: string;
  totalBookings: number;
  totalDonated: number;
  lastVisit: string;
  tier: "Patron" | "Regular" | "New";
}

export interface InventoryItem {
  id: string;
  tenantId: string;
  sku: string;
  name: string;
  category: "Pooja Samagri" | "Prasadam" | "Books & Media" | "Kitchen / Annadanam";
  stock: number;
  reorderLevel: number;
  unit: string;
  unitPrice: number;
}

export interface StaffMember {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role:
    | "Temple Administrator"
    | "Manager"
    | "Accountant"
    | "Booking Staff"
    | "Counter Staff"
    | "Inventory Staff";
  assignedCounter?: string;
  status: "active" | "invited" | "inactive";
  lastActive: string;
}
