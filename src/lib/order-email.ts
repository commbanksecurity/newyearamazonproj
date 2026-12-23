export interface OrderEmailItem {
  name: string;
  image?: string;
  quantity: number;
  /** Verified Stripe line-item unit price in AUD minor units (cents). */
  audUnitMinor: number;
  size?: string;
}

export interface OrderEmailData {
  orderNumber: string;
  /** Already formatted in en-AU, e.g. "22 December 2026". */
  orderDate: string;
  customerName: string;
  /** For the sender's "to" field. The design does not print it. */
  customerEmail: string;
  /** Must be derived server-side from a verified, successfully paid Stripe session. */
  currency: "aud";
  paymentStatus: "paid";
  items: OrderEmailItem[];
  audSubtotalMinor: number;
  audShippingMinor: number;
  audTotalMinor: number;
  shippingAddress: {
    name: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
}

const COUNTRY_NAMES: Record<string, string> = { AU: "Australia", NZ: "New Zealand" };

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Removes line breaks so user input cannot add lines to the subject or text body. */
const oneLine = (value: string) => value.replace(/[\r\n\u2028\u2029]+/g, " ").trim();

const money = (minor: number) =>
  `$${(minor / 100).toLocaleString("en-AU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function safeImageUrl(value?: string): string | null {
  if (!value || !value.startsWith("https://")) return null;
  try {
    return new URL(value).href;
  } catch {
    return null;
  }
}

/**
 * Presentation-layer consistency check, not Stripe verification.
 * The sender must retrieve and verify the Stripe session and its AUD line items
 * on the server, then call this builder only for a genuinely paid order.
 * The current checkout uses fixed unit prices and delivery, without discounts
 * or additional taxes; a future pricing change must preserve reconciliation.
 */
type OrderEmailLayoutData = Omit<OrderEmailData, "paymentStatus">;

function validateAudAmounts(data: OrderEmailLayoutData): void {
  if (data.currency !== "aud") {
    throw new Error("Order confirmation requires AUD amounts.");
  }
  if (
    !Array.isArray(data.items) ||
    data.items.length === 0 ||
    !Number.isSafeInteger(data.audSubtotalMinor) ||
    data.audSubtotalMinor <= 0 ||
    !Number.isSafeInteger(data.audShippingMinor) ||
    data.audShippingMinor < 0 ||
    !Number.isSafeInteger(data.audTotalMinor) ||
    data.audTotalMinor <= 0
  ) {
    throw new Error("Invalid AUD order amounts.");
  }
  let subtotal = 0;
  for (const item of data.items) {
    if (
      !Number.isSafeInteger(item.quantity) ||
      item.quantity <= 0 ||
      !Number.isSafeInteger(item.audUnitMinor) ||
      item.audUnitMinor <= 0
    ) {
      throw new Error("Invalid AUD line item.");
    }
    const lineAmount = item.audUnitMinor * item.quantity;
    if (!Number.isSafeInteger(lineAmount)) {
      throw new Error("Invalid AUD line-item total.");
    }
    subtotal += lineAmount;
    if (!Number.isSafeInteger(subtotal)) {
      throw new Error("Invalid AUD subtotal.");
    }
  }
  const total = subtotal + data.audShippingMinor;
  if (
    subtotal !== data.audSubtotalMinor ||
    !Number.isSafeInteger(total) ||
    total !== data.audTotalMinor
  ) {
    throw new Error("AUD order amounts do not reconcile to the verified payment.");
  }
}

function itemRow(item: OrderEmailItem): string {
  const image = safeImageUrl(item.image);
  const thumbnail = image
    ? `<td width="64" valign="top" style="width:64px;padding:0 12px 0 0;"><img class="product-image" src="${escapeHtml(image)}" width="52" height="52" alt="" style="display:block;width:52px;height:52px;border:0;border-radius:8px;object-fit:cover;"></td>`
    : "";
  const sizePart = item.size?.trim()
    ? `Size: ${escapeHtml(oneLine(item.size))} &nbsp;&middot;&nbsp; `
    : "";

  return `      <tr>
        <td valign="top" style="padding:17px 0;border-bottom:1px solid #E2E8F0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            ${thumbnail}
            <td valign="top" style="font-size:14px;line-height:21px;color:#0F172A;word-break:break-word;"><strong>${escapeHtml(item.name)}</strong><br><span style="font-size:13px;color:#64748B;">${sizePart}Qty ${item.quantity} &nbsp;&middot;&nbsp; ${money(item.audUnitMinor)} AUD each</span></td>
          </tr></table>
        </td>
        <td class="mobile-price" align="right" valign="top" style="padding:17px 0 17px 9px;border-bottom:1px solid #E2E8F0;font-size:14px;line-height:21px;font-weight:bold;color:#0F172A;white-space:nowrap;">${money(item.audUnitMinor * item.quantity)} AUD</td>
      </tr>`;
}

function renderOrderEmail(data: OrderEmailLayoutData, preview: boolean): {
  subject: string;
  html: string;
  text: string;
} {
  validateAudAmounts(data);
  const a = data.shippingAddress;
  const orderNumber = oneLine(data.orderNumber);
  const orderDate = oneLine(data.orderDate);
  const customerName = oneLine(data.customerName);
  const cityState = [a.city, a.state].map(oneLine).filter(Boolean).join(", ");
  const addressLines = [
    a.name,
    a.line1,
    a.line2 ?? "",
    `${cityState} ${a.postalCode}`,
    COUNTRY_NAMES[a.country] ?? a.country,
  ]
    .map(oneLine)
    .filter(Boolean);

  const subject = preview ? "[TEST] Ozzy Buys – Order Confirmation" : `Your Ozzy Buys order ${orderNumber} is confirmed`;
  const intro = preview
    ? "This is how your order confirmation will appear after a successful payment. This example does not represent an actual order or payment."
    : "We've received your payment and confirmed your order. Your items are being prepared for dispatch.";
  const paymentLabel = preview ? "Payment confirmation preview" : "Payment confirmed";
  const totalLabel = preview ? "Example total" : "Total paid";
  const preheader = preview ? "Sample Ozzy Buys order confirmation layout. No actual order or payment." : `Your Ozzy Buys order ${orderNumber} is confirmed. View the items, payment details and order status.`;

  const html = `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="format-detection" content="telephone=no,address=no,email=no,date=no">
<meta name="color-scheme" content="light">
<title>Ozzy Buys | Order confirmation</title>
<style>
  body,table,td,p,a { -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
  table,td { mso-table-lspace:0pt; mso-table-rspace:0pt; }
  table { border-collapse:collapse; }
  img { border:0; outline:none; text-decoration:none; display:block; max-width:100%; height:auto; }
  @media screen and (max-width: 620px) {
    .outer { padding:12px 8px !important; }
    .ozzy-email-logo { width:38px !important; height:38px !important; }
    .ozzy-wordmark { font-size:22px !important; line-height:28px !important; }
    .inset { padding-left:20px !important; padding-right:20px !important; }
    .mobile-headline { font-size:27px !important; line-height:34px !important; }
    .product-image { width:52px !important; }
    .mobile-price { font-size:14px !important; white-space:nowrap; }
    .order-meta { font-size:13px !important; }
    .button-table { width:100% !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;width:100%;background:#F7F8FA;font-family:Arial,Helvetica,sans-serif;color:#0F172A;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;color:#F7F8FA;font-size:1px;line-height:1px;">${escapeHtml(preheader)}</div>
<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F7F8FA" style="width:100%;margin:0 auto;background:#F7F8FA;">
<tr><td class="outer" align="center" style="padding:32px 12px;text-align:center;">
<!--[if mso]><table role="presentation" align="center" width="760" cellpadding="0" cellspacing="0" border="0"><tr><td align="center"><![endif]-->
<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:760px;margin:0 auto;text-align:left;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;">
  <tr>
    <td class="inset" bgcolor="#0F5132" style="padding:24px 32px;background:#0F5132;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="56" valign="middle" style="width:56px;padding:0 10px 0 0;"><img class="ozzy-email-logo" alt="" width="46" height="46" src="https://resend-attachments.s3.amazonaws.com/147ON91VMr1EVUOeXAiSmK/4d8abcc9-b4de-486e-ac9f-23ad07962583" style="width:46px;height:46px;display:block;border:0;border-radius:12px;"></td>
        <td class="ozzy-wordmark" valign="middle" style="font-size:26px;line-height:32px;font-weight:800;letter-spacing:-0.7px;color:#FFFFFF;">Ozzy <span style="color:#D5F4E3;">Buys</span><div style="font-size:10px;line-height:15px;letter-spacing:1.7px;font-weight:600;color:#DBEDE2;">AUSTRALIAN MARKETPLACE</div></td>
        <td align="right" style="font-size:11px;font-weight:600;color:#D5F4E3;line-height:17px;">ORDER<br>CONFIRMATION</td>
      </tr></table>
    </td>
  </tr>
  <tr><td class="inset" style="padding:32px 32px 23px;">
    <p style="margin:0 0 9px;font-size:13px;line-height:20px;font-weight:bold;color:#0F5132;">&#10003; ${escapeHtml(paymentLabel)}</p>
    <h1 class="mobile-headline" style="margin:0 0 14px;font-size:32px;line-height:40px;letter-spacing:-0.9px;color:#0F172A;">Thank you for your order!</h1>
    <p style="margin:0 0 9px;font-size:15px;line-height:24px;color:#334155;">Hi ${escapeHtml(customerName)},</p>
    <p style="margin:0;font-size:15px;line-height:25px;color:#334155;">${escapeHtml(intro)}</p>
    <p style="margin:12px 0 0;font-size:15px;line-height:25px;color:#334155;">Once your order is dispatched, we'll send you a shipping confirmation with your tracking number.</p>
  </td></tr>
  <tr><td class="inset" style="padding:0 32px 27px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ECFDF5;border:1px solid #C6E7D4;border-radius:10px;">
      <tr>
        <td class="order-meta" style="padding:17px 16px 9px;font-size:13px;line-height:20px;color:#34664D;">ORDER NUMBER</td>
        <td align="right" class="order-meta" style="padding:17px 16px 9px;font-size:13px;line-height:20px;color:#34664D;">ORDER DATE</td>
      </tr>
      <tr>
        <td valign="top" class="order-meta" style="padding:0 16px 17px;font-size:15px;line-height:22px;font-weight:bold;color:#0F5132;overflow-wrap:anywhere;word-break:break-all;">${escapeHtml(orderNumber)}</td>
        <td align="right" valign="top" class="order-meta" style="padding:0 16px 17px;font-size:15px;line-height:22px;font-weight:bold;color:#0F5132;white-space:nowrap;">${escapeHtml(orderDate)}</td>
      </tr>
    </table>
  </td></tr>
  <tr><td class="inset" style="padding:0 32px;">
    <h2 style="margin:0 0 13px;font-size:19px;line-height:26px;font-weight:bold;color:#0F172A;">Your order</h2>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #E2E8F0;font-size:14px;line-height:21px;">
${data.items.map(itemRow).join("\n")}
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:12px 0 0;font-size:14px;line-height:22px;">
      <tr><td style="padding:6px 0;color:#475569;">Items subtotal (AUD)</td><td align="right" style="padding:6px 0;color:#0F172A;">${money(data.audSubtotalMinor)} AUD</td></tr>
      <tr><td style="padding:6px 0;color:#475569;">Delivery (AUD)</td><td align="right" style="padding:6px 0;color:#0F172A;">${money(data.audShippingMinor)} AUD</td></tr>
      <tr><td colspan="2" style="border-top:2px solid #DDE7E1;font-size:1px;line-height:1px;padding:0;">&nbsp;</td></tr>
      <tr>
        <td style="padding:16px 0 0;font-weight:bold;font-size:16px;color:#0F172A;">${escapeHtml(totalLabel)} <span style="font-size:11px;font-weight:normal;color:#64748B;">AUD</span></td>
        <td align="right" style="padding:16px 0 0;font-weight:bold;font-size:24px;line-height:30px;color:#0F5132;">${money(data.audTotalMinor)}</td>
      </tr>
    </table>
    <p style="margin:12px 0 0;font-size:12px;line-height:18px;color:#64748B;">All amounts are shown in Australian dollars (AUD).</p>
  </td></tr>
  <tr><td class="inset" style="padding:26px 32px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F7F8FA;border:1px solid #E2E8F0;border-radius:10px;">
      <tr><td style="padding:17px 18px;">
        <h2 style="margin:0 0 8px;font-size:15px;line-height:21px;color:#0F172A;">Delivering to</h2>
        <p style="margin:0;font-size:14px;line-height:22px;color:#475569;word-break:break-word;">${addressLines.map(escapeHtml).join("<br>")}</p>
      </td></tr>
    </table>
  </td></tr>
  <tr><td class="inset" style="padding:27px 32px 30px;">
    <table class="button-table" role="presentation" cellpadding="0" cellspacing="0" border="0">
      <tr><td bgcolor="#0F5132" align="center" style="border-radius:8px;"><a href="https://www.ozzybuys.com/orders" target="_blank" style="display:block;padding:14px 27px;border:1px solid #0F5132;border-radius:8px;background:#0F5132;color:#FFFFFF;font-size:15px;line-height:22px;font-weight:bold;text-decoration:none;">Track your order &rarr;</a></td></tr>
    </table>
    <p style="margin:12px 0 0;color:#64748B;font-size:13px;line-height:21px;">Use your order number and checkout email address to view your order status.</p>
    <p style="margin:24px 0 0;color:#334155;font-size:14px;line-height:22px;">Thank you for choosing Ozzy Buys.<br><strong>The Ozzy Buys team</strong></p>
  </td></tr>
  <tr><td class="inset" style="padding:22px 32px;background:#F7F8FA;border-top:1px solid #E2E8F0;">
    <p style="margin:0 0 6px;font-size:13px;line-height:20px;font-weight:bold;color:#0F5132;">Need help with your order?</p>
    <p style="margin:0;font-size:13px;line-height:21px;color:#475569;">Visit <a href="https://www.ozzybuys.com" target="_blank" style="color:#0F5132;text-decoration:underline;">www.ozzybuys.com</a> for order information.</p>
  </td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>`;

  const text = [
    preview ? "[TEST] Ozzy Buys – Order confirmation preview" : "Ozzy Buys - Order confirmation",
    "",
    `Hi ${customerName},`,
    intro,
    "Once your order is dispatched, we'll send you a shipping confirmation with your tracking number.",
    "",
    `Order number: ${orderNumber}`,
    `Order date: ${orderDate}`,
    "",
    "Your order",
    ...data.items.map(
      (i) =>
        `- ${oneLine(i.name)}${i.size?.trim() ? ` (Size: ${oneLine(i.size)})` : ""}: Qty ${i.quantity} x ${money(i.audUnitMinor)} AUD each = ${money(i.audUnitMinor * i.quantity)} AUD`
    ),
    "",
    `Items subtotal (AUD): ${money(data.audSubtotalMinor)} AUD`,
    `Delivery (AUD): ${money(data.audShippingMinor)} AUD`,
    `${totalLabel} (AUD): ${money(data.audTotalMinor)} AUD`,
    "",
    "Delivering to",
    ...addressLines,
    "",
    "Track your order: https://www.ozzybuys.com/orders",
    "Use your order number and checkout email address to view your order status.",
    "",
    "Thank you for choosing Ozzy Buys.",
    "The Ozzy Buys team",
  ].join("\n");

  return { subject, html, text };
}

/** Only call this for server-verified, genuine paid orders. The template itself does
 * not authenticate Stripe or send mail. */
export function buildOrderConfirmationEmail(data: OrderEmailData) {
  if (data.paymentStatus !== "paid") throw new Error("Unpaid order.");
  return renderOrderEmail(data, false);
}

/** Separately rendered sample: no payment status is manufactured, no order is saved,
 * and the subject/body explicitly identify the example. */
export function buildOrderConfirmationPreview() {
  return renderOrderEmail({
    orderNumber: "OZY-PREVIEW-001",
    orderDate: "22 December 2026",
    customerName: "Alex (sample)",
    customerEmail: "preview@example.invalid",
    currency: "aud",
    items: [
      { name: "Travel organiser — sample product", quantity: 2, audUnitMinor: 3675 },
      { name: "Stainless steel bottle — sample product", quantity: 1, audUnitMinor: 4500 },
    ],
    audSubtotalMinor: 11850,
    audShippingMinor: 899,
    audTotalMinor: 12749,
    shippingAddress: {
      name: "Sample Recipient",
      line1: "[Street address]",
      city: "[City]",
      state: "[State]",
      postalCode: "[Postcode]",
      country: "AU",
    },
  }, true);
}
