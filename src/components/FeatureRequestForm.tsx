import { TURNSTILE_SITE_KEY } from "astro:env/client";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { FormState } from "@/types/contact";
import {
  FEATURE_REQUEST_AREAS,
  FEATURE_REQUEST_PRIORITIES,
  type FeatureRequestPriority,
} from "@/utils/featureRequest";
import {
  getResolvedTurnstileTheme,
  loadTurnstileScript,
  removeTurnstileWidget,
} from "@/utils/turnstileClient";

const DEFAULT_TEST_SITE_KEY = "1x00000000000000000000AA";

export default function FeatureRequestForm() {
  const widgetRef = useRef<HTMLDivElement>(null);
  const [formState, setFormState] = useState<FormState>({});
  const [priority, setPriority] = useState<FeatureRequestPriority>("important");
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
        action: "feature-request",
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

    const loadWidget = () =>
      void loadTurnstileScript().then(renderWidget).catch(onError);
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
    data.set("priority", priority);
    data.set("cf-turnstile-response", token);
    setIsPending(true);
    setFormState({});
    try {
      const res = await fetch("/api/feature-request", {
        method: "POST",
        body: data,
      });
      const result = (await res.json()) as FormState;
      setFormState(result);
      if (result.success) {
        form.reset();
        setPriority("important");
      }
    } catch {
      setFormState({
        success: false,
        error: "An error occurred. Please try again later.",
      });
    } finally {
      refreshChallenge();
      setIsPending(false);
    }
  };

  return (
    <form
      method="post"
      action="/api/feature-request"
      onSubmit={onSubmit}
      className="flex flex-col gap-5"
    >
      <div className="space-y-2">
        <Label htmlFor="fr-title">Feature title</Label>
        <Input
          id="fr-title"
          name="title"
          minLength={4}
          maxLength={150}
          placeholder="e.g. Webhook alerts when a workflow fails"
          required
          disabled={isPending}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="fr-area">Product area</Label>
        <select
          id="fr-area"
          name="area"
          required
          defaultValue=""
          disabled={isPending}
          className="flex h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 focus-visible:outline-none disabled:opacity-50"
        >
          <option value="" disabled>
            Select a product area…
          </option>
          {FEATURE_REQUEST_AREAS.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>
      </div>

      <fieldset disabled={isPending} className="space-y-2">
        <legend className="text-sm font-medium text-foreground">
          How important is this to your workflow?
        </legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {FEATURE_REQUEST_PRIORITIES.map((option) => {
            const active = priority === option.value;
            return (
              <label
                key={option.value}
                className={`flex cursor-pointer flex-col gap-1 rounded-lg border p-3 text-sm transition-colors ${
                  active
                    ? "border-accent bg-accent/10 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-accent/50"
                }`}
              >
                <input
                  type="radio"
                  name="priority"
                  value={option.value}
                  checked={active}
                  onChange={() => setPriority(option.value)}
                  className="sr-only"
                />
                <span className="font-semibold text-foreground">
                  {option.label}
                </span>
                <span className="text-xs leading-snug text-muted-foreground">
                  {option.hint}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="fr-details">Problem &amp; use case</Label>
        <Textarea
          id="fr-details"
          name="details"
          rows={5}
          minLength={10}
          maxLength={4000}
          placeholder="Describe what you're trying to accomplish today and what slows your team down..."
          required
          disabled={isPending}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="fr-email">Email (optional, for release updates)</Label>
        <Input
          id="fr-email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          placeholder="jane@company.com"
          disabled={isPending}
        />
      </div>

      <div ref={widgetRef} className="w-full" />
      {widgetFailed && (
        <div role="status" className="text-sm text-muted-foreground">
          <p>The security check is unavailable.</p>
          <button
            type="button"
            onClick={refreshChallenge}
            className="mt-1 cursor-pointer underline underline-offset-4 hover:text-foreground"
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
        loadingText="Submitting…"
        className="w-full sm:w-auto sm:self-start"
      >
        Submit Feature Request
      </Button>
    </form>
  );
}
