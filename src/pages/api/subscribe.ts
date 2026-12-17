import { getSecret } from "astro:env/server";
import type { APIRoute } from "astro";
import { verifyTurnstileToken } from "@/utils/turnstile";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SubscriptionPayload {
  email: string;
  source: string;
  locale: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export const POST: APIRoute = async ({ request }) => {
  const turnstileSecret = getSecret("TURNSTILE_SECRET_KEY");

  try {
    const formData = await request.formData();
    const email = String(formData.get("email") ?? "")
      .trim()
      .toLowerCase();
    const token = String(formData.get("cf-turnstile-response") ?? "").trim();

    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Please enter a valid email address.",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!token) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Security verification is required.",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const turnstile = await verifyTurnstileToken(
      token,
      turnstileSecret as string
    );
    if (!turnstile.success) {
      return new Response(
        JSON.stringify({
          success: false,
          error: turnstile.error ?? "Security verification failed.",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    await handleNewsletterSubscription({
      email,
      source: String(formData.get("source") ?? "newsletter").slice(0, 64),
      locale: String(formData.get("locale") ?? "en").slice(0, 10),
      utmSource: formData.get("utm_source")
        ? String(formData.get("utm_source")).slice(0, 64)
        : undefined,
      utmMedium: formData.get("utm_medium")
        ? String(formData.get("utm_medium")).slice(0, 64)
        : undefined,
      utmCampaign: formData.get("utm_campaign")
        ? String(formData.get("utm_campaign")).slice(0, 64)
        : undefined,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Subscribe error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: "An error occurred. Please try again later.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};

/**
 * Connect this hook to your email provider (Loops, Resend, Cloudflare Email, or D1).
 */
async function handleNewsletterSubscription(
  _payload: SubscriptionPayload
): Promise<void> {}
