export {};

declare global {
  type SiteThemePreference = "light" | "dark" | "system";
  type SiteResolvedTheme = "light" | "dark";

  interface SiteThemeChangeDetail {
    preference: SiteThemePreference;
    theme: SiteResolvedTheme;
  }

  interface SiteThemeController {
    getPreference: () => SiteThemePreference;
    getTheme: () => SiteResolvedTheme;
    setPreference: (preference: SiteThemePreference) => void;
  }

  interface TurnstileRenderOptions {
    sitekey: string;
    size?: "normal" | "compact" | "flexible";
    theme?: SiteResolvedTheme | "auto";
    action?: string;
    /** "interaction-only" keeps the widget hidden unless a challenge is needed. */
    appearance?: "always" | "execute" | "interaction-only";
    callback?: (token: string) => void;
    "response-field"?: boolean;
    "expired-callback"?: () => void;
    "error-callback"?: () => void;
  }

  interface Window {
    SiteTheme?: SiteThemeController;
    turnstile?: {
      ready: (callback: () => void) => void;
      render: (element: HTMLElement, options: TurnstileRenderOptions) => string;
      getResponse: (widgetId?: string) => string;
      reset: (widgetId?: string) => void;
      remove?: (widgetId?: string) => void;
    };
  }

  interface WindowEventMap {
    "site:theme-change": CustomEvent<SiteThemeChangeDetail>;
  }
}
