import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";
import { PageTransitionProvider } from "@/components/layout/PageTransitionProvider";

export const metadata: Metadata = {
  title: "The Aurelia Crown | Luxury Real Estate, 3D Residences & Pre-Booking Platform",
  description:
    "Configurable ultra-luxury real estate digital experience featuring architectural twilight showcase, interactive 3D apartment dollhouse exploration, and customer/admin pre-booking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans-ui antialiased bg-[#07090d] text-[#f4efe6] selection:bg-[#d9b97c]/30 selection:text-[#f4efe6]">
        <PageTransitionProvider>{children}</PageTransitionProvider>
      </body>
    </html>
  );
}
