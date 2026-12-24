import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "DigiSlash Conversion CRM | High-Velocity Growth Engine",
  description: "Next-generation conversion CRM inspired by HubSpot, Zoho & ClickUp",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#08090d]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
