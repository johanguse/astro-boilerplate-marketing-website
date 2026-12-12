const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let scriptPromise: Promise<void> | undefined;

export function getResolvedTurnstileTheme(): SiteResolvedTheme {
  const theme =
    window.SiteTheme?.getTheme() ??
    document.documentElement.getAttribute("data-theme");

  return theme === "dark" ? "dark" : "light";
}

export function loadTurnstileScript() {
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    if (window.turnstile) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    const timeout = window.setTimeout(fail, 15000);

    function fail() {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error("Failed to load verification"));
    }

    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.onerror = fail;
    // With `render=explicit`, `turnstile.render()` is usable as soon as the
    // script has loaded. `turnstile.ready()` must not be used here: Turnstile
    // throws ("Remove async/defer…") when api.js is injected asynchronously.
    script.onload = () => {
      window.clearTimeout(timeout);
      if (!window.turnstile) return fail();
      resolve();
    };
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    scriptPromise = undefined;
    throw error;
  });

  return scriptPromise;
}

export function removeTurnstileWidget(widgetId: string | undefined) {
  if (!widgetId) return;
  window.turnstile?.remove?.(widgetId);
}
