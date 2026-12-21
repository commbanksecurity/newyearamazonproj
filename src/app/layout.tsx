import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HolidayWelcomePopup } from "@/components/HolidayWelcomePopup";

export const metadata: Metadata = {
  title: "Ozzy Buys — Australia's Modern Online Marketplace",
  description:
    "Discover 3,200+ quality products across 14 departments on Ozzy Buys. Fast Australia-wide delivery, instant guest checkout, and secure Stripe payments in AUD.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-AU">
      <body className="min-h-screen flex flex-col bg-ozzy-canvas text-ozzy-ink antialiased selection:bg-emerald-100 selection:text-ozzy-primary">
        <CartProvider>
          <HolidayWelcomePopup />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
