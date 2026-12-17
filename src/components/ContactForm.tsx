import { TURNSTILE_SITE_KEY } from "astro:env/client";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { submitAction } from "@/actions/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FormState } from "@/types/contact";
import {
  getResolvedTurnstileTheme,
  loadTurnstileScript,
  removeTurnstileWidget,
} from "@/utils/turnstileClient";

// Cloudflare's always-passes test sitekey for local development when TURNSTILE_SITE_KEY is unset.
const DEFAULT_TEST_SITE_KEY = "1x00000000000000000000AA";

export interface ContactFormProps {
  privacyHref?: string;
}

export default function ContactForm({
  privacyHref = "/legal/privacy",
}: ContactFormProps) {
  const widgetRef = useRef<HTMLDivElement>(null);
  const [formState, setFormState] = useState<FormState>({});
  const [isPending, setIsPending] = useState(false);
  const [token, setToken] = useState<string>();
  const [widgetFailed, setWidgetFailed] = useState(false);
  const [generation, setGeneration] = useState(0);

  const siteKey = TURNSTILE_SITE_KEY || DEFAULT_TEST_SITE_KEY;

  // biome-ignore lint/correctness/useExhaustiveDependencies: Start a fresh challenge after submission or retry.
  useEffect(() => {
    let cancelled = false;
    let widgetId: string | undefined;
    let lastRenderedTheme: SiteResolvedTheme | undefined;

    function onError() {
      if (cancelled) return;
      setToken(undefined);
      setWidgetFailed(true);
    }

    const renderWidget = () => {
      if (cancelled || !window.turnstile || !widgetRef.current) return;
      const nextTheme = getResolvedTurnstileTheme();
      if (widgetId && lastRenderedTheme === nextTheme) return;
      lastRenderedTheme = nextTheme;
      setToken(undefined);
      removeTurnstileWidget(widgetId);
      widgetId = window.turnstile.render(widgetRef.current, {
        sitekey: siteKey,
        size: "flexible",
        theme: nextTheme,
        action: "contact",
        "response-field": false,
        callback: (value) => {
          if (cancelled) return;
          setWidgetFailed(false);
          setToken(value);
        },
        "expired-callback": () => {
          if (!cancelled) setToken(undefined);
        },
        "error-callback": onError,
      });
    };

    function loadWidget() {
      void loadTurnstileScript().then(renderWidget).catch(onError);
    }

    loadWidget();
    window.addEventListener("site:theme-change", loadWidget);

    return () => {
      cancelled = true;
      window.removeEventListener("site:theme-change", loadWidget);
      removeTurnstileWidget(widgetId);
    };
  }, [generation, siteKey]);

  function refreshChallenge() {
    setToken(undefined);
    setWidgetFailed(false);
    setGeneration((previous) => previous + 1);
  }

  const onSubmit: NonNullable<ComponentProps<"form">["onSubmit"]> = async (
    event
  ) => {
    event.preventDefault();
    if (isPending || !token) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set("cf-turnstile-response", token);
    setIsPending(true);
    setFormState({});
    try {
      const result = await submitAction({}, data);
      setFormState(result);
      if (result.success) form.reset();
    } finally {
      refreshChallenge();
      setIsPending(false);
    }
  };

  return (
    <form
      method="post"
      action="/api/contact"
      onSubmit={onSubmit}
      className="flex flex-col gap-5"
    >
      <div className="space-y-2">
        <Label htmlFor="contact-name">Name</Label>
        <Input
          name="name"
          id="contact-name"
          autoComplete="name"
          maxLength={200}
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
          maxLength={254}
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
          maxLength={10000}
          placeholder="Tell us about your team and what you're building..."
          required
          disabled={isPending}
        />
      </div>

      {/* Cloudflare Turnstile (explicit render, synced with light/dark theme) */}
      <div ref={widgetRef} className="w-full" />
      {widgetFailed && (
        <div role="status" className="text-sm text-muted-foreground">
          <p>The security check is unavailable.</p>
          <button
            type="button"
            className="mt-1 cursor-pointer underline underline-offset-4 hover:text-foreground"
            onClick={refreshChallenge}
          >
            Retry security check
          </button>
        </div>
      )}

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
        disabled={isPending || !token}
        loading={isPending}
        loadingText="Sending message…"
        className="w-full sm:w-auto sm:self-start"
      >
        Send Message
      </Button>

      <p className="text-xs leading-relaxed text-muted-foreground">
        We use your name, email, and message only to respond to your inquiry.
        See our{" "}
        <a
          href={privacyHref}
          className="underline underline-offset-2 transition-colors hover:text-foreground"
        >
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}
