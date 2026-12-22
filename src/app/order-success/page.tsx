import Link from "next/link";
import { PackageCheck } from "lucide-react";

// Live embedded Checkout displays confirmation only after the token-protected
// status API verifies the paid order. Old receipt links cannot mark orders paid.
export default function OrderSuccessPage() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <PackageCheck className="mx-auto h-10 w-10 text-ozzy-primary" aria-hidden="true" />
        <h1 className="mt-4 text-xl font-bold text-ozzy-ink">Check your order status</h1>
        <p className="mt-2 text-sm text-slate-600">
          To view your order, use your complete order reference and checkout email.
        </p>
        <Link href="/orders" className="mt-6 inline-block rounded-full bg-ozzy-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-ozzy-primary-hover">
          Track Your Orders
        </Link>
      </div>
    </div>
  );
}
