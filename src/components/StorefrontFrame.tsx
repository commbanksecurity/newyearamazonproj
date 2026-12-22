"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HolidayWelcomePopup } from "@/components/HolidayWelcomePopup";
import { OzzyLogo } from "@/components/OzzyLogo";

/** Only change site chrome on the checkout routes. All payment components stay intact. */
export function StorefrontFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isCheckout = pathname === "/checkout" || pathname === "/order-success";

  if (!isCheckout) {
    return (
      <>
        <HolidayWelcomePopup />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <header className="ozzy-checkout-header">
        <div className="ozzy-checkout-header-inner">
          <Link href="/" aria-label="Ozzy Buys home" className="inline-flex">
            <OzzyLogo compact />
          </Link>
          <span className="ozzy-checkout-security">
            <LockKeyhole className="h-4 w-4 shrink-0" aria-hidden="true" />
            Secure checkout
          </span>
        </div>
      </header>
      <main className="ozzy-checkout-main flex-1">{children}</main>
      <footer className="ozzy-checkout-footer">
        <div>
          <span>Ozzy Buys · Australian marketplace</span>
          <Link href="/orders">Track your order</Link>
        </div>
      </footer>
    </>
  );
}
