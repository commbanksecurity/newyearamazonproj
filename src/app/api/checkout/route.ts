import { NextRequest, NextResponse } from "next/server";
import { getProductById } from "@/lib/products";
import { getStripe } from "@/lib/stripe";
import {
  attachStripeSessionToOrder,
  createOrderRecord,
} from "@/lib/orders";
import { GuestShippingDetails, OrderItem } from "@/types";

interface CheckoutRequestBody {
  items: { productId: string; quantity: number }[];
  shipping: GuestShippingDetails;
}

const FREE_SHIPPING_THRESHOLD = 100;
const STANDARD_SHIPPING_FEE = 5.99;
const ESTIMATED_TAX_RATE = 0.08;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CheckoutRequestBody;

    if (!body?.items || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const shipping = body.shipping;
    if (
      !shipping?.fullName?.trim() ||
      !shipping?.email?.trim() ||
      !shipping?.addressLine1?.trim() ||
      !shipping?.city?.trim() ||
      !shipping?.state?.trim() ||
      !shipping?.postalCode?.trim()
    ) {
      return NextResponse.json(
        { error: "Please complete all required shipping details." },
        { status: 400 }
      );
    }

    // Resolve authoritative product prices on the server
    const resolvedItems: OrderItem[] = [];
    for (const raw of body.items) {
      const qty = Math.min(20, Math.max(1, Math.floor(Number(raw.quantity) || 1)));
      const product = await getProductById(raw.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Product ${raw.productId} is no longer available.` },
          { status: 400 }
        );
      }
      resolvedItems.push({
        product_id: product.id,
        product_name: product.name,
        product_image: product.image_url,
        unit_price: product.price,
        quantity: qty,
      });
    }

    const subtotal = Number(
      resolvedItems
        .reduce((sum, item) => sum + item.unit_price * item.quantity, 0)
        .toFixed(2)
    );
    const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const tax = Number((subtotal * ESTIMATED_TAX_RATE).toFixed(2));
    const total = Number((subtotal + shippingCost + tax).toFixed(2));

    const stripe = getStripe();
    const origin =
      process.env.NEXT_PUBLIC_APP_URL ||
      request.headers.get("origin") ||
      "http://localhost:3000";

    // Create order record first
    const order = await createOrderRecord({
      shipping,
      items: resolvedItems,
      subtotal,
      shippingCost,
      tax,
      total,
      status: stripe ? "PENDING" : "PAID",
    });

    if (stripe) {
      const lineItems = resolvedItems.map((item) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: item.product_name.slice(0, 120),
            images: item.product_image ? [item.product_image] : undefined,
          },
          unit_amount: Math.round(item.unit_price * 100),
        },
        quantity: item.quantity,
      }));

      if (shippingCost > 0) {
        lineItems.push({
          price_data: {
            currency: "usd",
            product_data: {
              name: "Standard Shipping",
              images: undefined,
            },
            unit_amount: Math.round(shippingCost * 100),
          },
          quantity: 1,
        });
      }

      if (tax > 0) {
        lineItems.push({
          price_data: {
            currency: "usd",
            product_data: {
              name: "Estimated GST & Tax",
              images: undefined,
            },
            unit_amount: Math.round(tax * 100),
          },
          quantity: 1,
        });
      }

      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        customer_email: shipping.email,
        line_items: lineItems,
        metadata: {
          order_id: order.id,
          order_number: order.order_number,
        },
        success_url: `${origin}/order-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/checkout?cancelled=true`,
      });

      await attachStripeSessionToOrder(order.id, session.id);

      return NextResponse.json({
        mode: "stripe",
        checkoutUrl: session.url,
        orderNumber: order.order_number,
      });
    }

    // Demo fallback when STRIPE_SECRET_KEY is not configured yet
    return NextResponse.json({
      mode: "demo",
      checkoutUrl: `${origin}/order-success?order=${encodeURIComponent(
        order.order_number
      )}&demo=true`,
      orderNumber: order.order_number,
    });
  } catch (err) {
    console.error("POST /api/checkout error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to initiate checkout. Please try again.",
      },
      { status: 500 }
    );
  }
}
