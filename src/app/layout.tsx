import type { Metadata } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { StorefrontFrame } from "@/components/StorefrontFrame";
import "./checkout-appearance.css";

const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-G3Y46425VK";

export const metadata: Metadata = {
  title: "Ozzy Buys — Australia's Modern Online Marketplace",
  description:
    "Discover 3,200+ quality products across 14 departments on Ozzy Buys. Fast Australia-wide delivery and secure Stripe payments in AUD.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-AU">
      <body className="min-h-screen flex flex-col bg-ozzy-canvas text-ozzy-ink antialiased selection:bg-emerald-100 selection:text-ozzy-primary">
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        <CartProvider>
          <StorefrontFrame>{children}</StorefrontFrame>
        </CartProvider>
        <Analytics />
      </body>
    </html>
  );
}
