import { notFound } from "next/navigation";
import { isOrderEmailPreviewEnvironment } from "@/lib/order-email-preview";
import EmailPreviewForm from "./preview-form";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const metadata = { title: "Order email preview", robots: { index: false, follow: false } };

export default function EmailPreviewPage() {
  if (!isOrderEmailPreviewEnvironment()) notFound();
  return (
    <main className="min-h-[60vh] bg-slate-50 px-4 py-12">
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
        <h1 className="text-2xl font-bold text-slate-900">Order confirmation email test</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Send the approved AUD order confirmation example to your configured test inbox.
          No Stripe charge, order creation or stock modification takes place.
        </p>
        <EmailPreviewForm />
      </section>
    </main>
  );
}
