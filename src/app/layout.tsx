import type { Metadata } from "next";
import { JetBrains_Mono, Lora, Plus_Jakarta_Sans } from "next/font/google";
import { AuthProvider } from "@/features/auth/auth-context";
import { TenantProvider } from "@/features/tenants/tenant-context";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  weight: ["500", "600", "700"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "MokshaCloud — Peaceful Temple Digital Presence & ERP Platform",
  description:
    "Multi-tenant Temple Management SaaS platform for white-label temple websites, Seva bookings, 0%-fee e-Hundi donations, and unified Temple ERP.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${lora.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FAF8F5] text-[#1C1917] flex flex-col">
        <AuthProvider>
          <TenantProvider>{children}</TenantProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
