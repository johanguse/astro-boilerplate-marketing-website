import { TURNSTILE_SITE_KEY } from "astro:env/client";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { type ComponentProps, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getResolvedTurnstileTheme,
  loadTurnstileScript,
  removeTurnstileWidget,
} from "@/utils/turnstileClient";

const DEFAULT_TEST_SITE_KEY = "1x00000000000000000000AA";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;

export interface SubscribeFormProps {
  source?: string;
  locale?: string;
  privacyHref?: string;
  layout?: "stacked" | "inline";
}

export default function SubscribeForm({
  source = "newsletter-footer",
  locale = "en",
  privacyHref = "/legal/privacy",
  layout = "inline",
}: SubscribeFormProps) {
  const id = useId();
  const widgetRef = useRef<HTMLDivElement>(null);
  const [token, setToken] = useState<string>();
  const [widgetFailed, setWidgetFailed] = useState(false);
  const [generation, setGeneration] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);

  const siteKey = TURNSTILE_SITE_KEY || DEFAULT_TEST_SITE_KEY;

  // biome-ignore lint/correctness/useExhaustiveDependencies: A new generation starts a fresh challenge.
  useEffect(() => {
    if (done) return;
    let cancelled = false;
    let widgetId: string | undefined;
    let lastRenderedTheme: SiteResolvedTheme | undefined;

    const onError = () => {
      if (cancelled) return;
      setToken(undefined);
      setWidgetFailed(true);
    };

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
        action: "subscribe",
        appearance: "interaction-only",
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

    const load = () =>
      void loadTurnstileScript().then(renderWidget).catch(onError);
    load();
    window.addEventListener("site:theme-change", load);

    return () => {
      cancelled = true;
      window.removeEventListener("site:theme-change", load);
      removeTurnstileWidget(widgetId);
    };
  }, [generation, done, siteKey]);

  const retry = () => {
    setToken(undefined);
    setWidgetFailed(false);
    setGeneration((g) => g + 1);
  };

  const onSubmit: NonNullable<ComponentProps<"form">["onSubmit"]> = async (
    event
  ) => {
    event.preventDefault();
    if (pending || !token) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set("source", source);
    data.set("locale", locale);
    data.set("cf-turnstile-response", token);

    const params = new URLSearchParams(window.location.search);
    for (const key of UTM_KEYS) {
      const value = params.get(key);
      if (value) data.set(key, value);
    }

    setPending(true);
    setError(undefined);
    try {
      const res = await fetch("/api/subscribe", { method: "POST", body: data });
      const result = (await res.json()) as {
        success?: boolean;
        error?: string;
      };
      if (result.success) {
        setDone(true);
        form.reset();
      } else {
        setError(result.error ?? "Unable to subscribe. Please try again.");
        retry();
      }
    } catch {
      setError("Network error. Please try again in a moment.");
      retry();
    } finally {
      setPending(false);
    }
  };

  if (done) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-start gap-2.5 rounded-lg border border-success/30 bg-success/10 p-4 text-sm text-success"
      >
        <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>
          You're subscribed! Watch your inbox for product updates and releases.
        </span>
      </div>
    );
  }

  return (
    <form
      method="post"
      action="/api/subscribe"
      onSubmit={onSubmit}
      className="flex flex-col gap-3"
    >
      <div
        className={
          layout === "inline"
            ? "flex flex-col gap-2.5 sm:flex-row sm:items-end"
            : "flex flex-col gap-3"
        }
      >
        <div className="flex-1 space-y-1.5">
          <Label htmlFor={`${id}-email`} className="sr-only">
            Work email
          </Label>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
            disabled={pending}
          />
        </div>
        <Button
          type="submit"
          disabled={pending || !token}
          loading={pending}
          loadingText="Subscribing…"
          className="shrink-0"
        >
          <span>Subscribe</span>
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </div>

      <div ref={widgetRef} className="w-full" />

      {widgetFailed && (
        <p role="status" className="text-xs text-muted-foreground">
          Verification unavailable.{" "}
          <button
            type="button"
            onClick={retry}
            className="cursor-pointer underline underline-offset-2 hover:text-foreground"
          >
            Retry
          </button>
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 text-xs text-destructive"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          <span>{error}</span>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        No spam—unsubscribe anytime. Read our{" "}
        <a
          href={privacyHref}
          className="underline underline-offset-2 hover:text-foreground"
        >
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}
