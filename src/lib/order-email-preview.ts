import { createHash, timingSafeEqual } from "node:crypto";
import { buildOrderConfirmationPreview } from "./order-email";

export const PREVIEW_BRANCH = "order-email-update";
const FROM = "Ozzy Buys <orders@ozzybuys.com>";
const TEMPLATE_VERSION = "approved-760-v1";
const hash = (value: string) => createHash("sha256").update(value).digest();

type Environment = Record<string, string | undefined>;

export function isOrderEmailPreviewEnvironment(env: Environment = process.env) {
  return env.VERCEL_ENV === "preview" && env.VERCEL_GIT_COMMIT_REF === PREVIEW_BRANCH &&
    typeof env.VERCEL_URL === "string" && env.VERCEL_URL.length > 0;
}

export function authorizedPreviewRequest(auth: string | null, env: Environment = process.env) {
  if (!isOrderEmailPreviewEnvironment(env)) return false;
  const expected = env.ORDER_EMAIL_PREVIEW_TOKEN;
  if (!expected || expected.length < 32 || expected.length > 512 || !auth?.startsWith("Bearer ")) {
    return false;
  }
  const actual = auth.slice(7);
  if (actual.length > 512) return false;
  return timingSafeEqual(hash(actual), hash(expected));
}

export function readPreviewConfig(env: Environment = process.env) {
  if (!isOrderEmailPreviewEnvironment(env)) throw new Error("Preview environment required.");
  const key = env.RESEND_API_KEY;
  const to = env.ORDER_EMAIL_PREVIEW_TO?.trim();
  if (!key || !key.startsWith("re_") || key.length < 10 ||
      !to || to.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(to)) {
    throw new Error("Missing preview email configuration.");
  }
  return { key, to, deployment: env.VERCEL_URL! };
}

export async function sendOrderEmailPreview(
  env: Environment = process.env,
  send: typeof fetch = fetch,
): Promise<{ id: string }> {
  const { key, to, deployment } = readPreviewConfig(env);
  const content = buildOrderConfirmationPreview();
  // Stable per deployment, approved sample, and fixed recipient. Resend deduplicates
  // matching requests within its idempotency retention window (currently 24 hours).
  const idempotency = "ozzy-preview/" + hash(JSON.stringify([deployment, TEMPLATE_VERSION, to, content])).toString("hex");
  const response = await send("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${key}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotency,
    },
    body: JSON.stringify({ from: FROM, to: [to], ...content }),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  // Do not expose provider response bodies, recipient details, or credentials.
  if (!response.ok) throw new Error("Email provider did not accept the sample.");
  const result: unknown = await response.json();
  if (!result || typeof result !== "object" || !("id" in result) ||
      typeof result.id !== "string" || !result.id || result.id.length > 128) {
    throw new Error("Email response could not be verified.");
  }
  return { id: result.id };
}
