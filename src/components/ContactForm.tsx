import { TURNSTILE_SITE_KEY } from "astro:env/client";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";
import { submitAction } from "@/actions/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FormState } from "@/types/contact";

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);

  const [formState, formAction, isPending] = useActionState<
    FormState,
    FormData
  >(
    submitAction as (state: FormState, payload: FormData) => Promise<FormState>,
    {
      message: "",
    }
  );

  useEffect(() => {
    const existing = document.querySelector(
      'script[src="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
    );
    if (existing) return;

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (formState?.success) {
      formRef.current?.reset();
    }
  }, [formState?.success]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-5">
      <div className="space-y-2">
        <Label htmlFor="contact-name">Name</Label>
        <Input
          name="name"
          id="contact-name"
          autoComplete="name"
          placeholder="Jane Doe"
          required
          disabled={isPending}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-email">Work Email</Label>
        <Input
          type="email"
          name="email"
          id="contact-email"
          autoComplete="email"
          placeholder="jane@company.com"
          required
          disabled={isPending}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          name="message"
          id="contact-message"
          rows={5}
          placeholder="Tell us about your team and what you're building..."
          required
          disabled={isPending}
        />
      </div>

      {/* Cloudflare Turnstile */}
      <div
        className="cf-turnstile w-full"
        data-sitekey={TURNSTILE_SITE_KEY || "1x00000000000000000000AA"}
        data-size="flexible"
      />

      {formState?.error && (
        <div
          role="alert"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{formState.error}</span>
        </div>
      )}

      {formState?.success && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-lg border border-success/30 bg-success/10 p-3.5 text-sm text-success"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{formState.message}</span>
        </div>
      )}

      <Button
        type="submit"
        size="lg"
        loading={isPending}
        loadingText="Sending message…"
        className="w-full sm:w-auto sm:self-start"
      >
        Send Message
      </Button>
    </form>
  );
}
