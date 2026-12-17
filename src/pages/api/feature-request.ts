import { getSecret } from "astro:env/server";
import type { APIRoute } from "astro";
import type { FormState } from "@/types/contact";
import {
  type FeatureRequestData,
  validateFeatureRequest,
} from "@/utils/featureRequest";
import { verifyTurnstileToken } from "@/utils/turnstile";

export const POST: APIRoute = async ({ request }) => {
  const turnstileSecret = getSecret("TURNSTILE_SECRET_KEY");

  try {
    const formData = await request.formData();
    const validation = validateFeatureRequest({
      title: formData.get("title"),
      area: formData.get("area"),
      priority: formData.get("priority"),
      details: formData.get("details"),
      email: formData.get("email"),
      "cf-turnstile-response": formData.get("cf-turnstile-response"),
    });

    if (!validation.success || !validation.data) {
      return new Response(
        JSON.stringify({
          success: false,
          error: validation.error,
        } satisfies FormState),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const turnstile = await verifyTurnstileToken(
      validation.data["cf-turnstile-response"],
      turnstileSecret as string
    );
    if (!turnstile.success) {
      return new Response(
        JSON.stringify({
          success: false,
          error: turnstile.error ?? "Security verification failed.",
        } satisfies FormState),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    await handleFeatureRequestSubmission(validation.data);

    return new Response(
      JSON.stringify({
        success: true,
        message:
          "Thanks for the suggestion! Our product team reviews every request for the roadmap.",
      } satisfies FormState),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Feature request error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: "An error occurred. Please try again later.",
      } satisfies FormState),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};

/**
 * Connect this hook to Linear, GitHub Issues, EmDash draft roadmap items, or email.
 */
async function handleFeatureRequestSubmission(
  _data: FeatureRequestData
): Promise<void> {}
