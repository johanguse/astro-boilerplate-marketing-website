const themeStorageKey = "theme";
const themeOptions = new Set(["light", "dark", "system"]);
const systemColorScheme = window.matchMedia("(prefers-color-scheme: dark)");

function getStoredPreference() {
  try {
    const storedPreference = localStorage.getItem(themeStorageKey);
    return themeOptions.has(storedPreference) ? storedPreference : "system";
  } catch {
    return "system";
  }
}

let themePreference = getStoredPreference();

function getResolvedTheme(preference = themePreference) {
  if (preference === "system") {
    return systemColorScheme.matches ? "dark" : "light";
  }

  return preference;
}

function writePreference(preference) {
  try {
    localStorage.setItem(themeStorageKey, preference);
  } catch {
    // Ignore storage failures; the current document can still reflect the choice.
  }
}

function updateThemeColor() {
  const body = document.body;
  if (!body) return;

  const bgColor = window.getComputedStyle(body).backgroundColor;

  document.querySelectorAll("meta[name='theme-color']").forEach((meta) => {
    meta.setAttribute("content", bgColor);
  });
}

function updateControls() {
  document.querySelectorAll("[data-theme-option]").forEach((control) => {
    const isActive =
      control.getAttribute("data-theme-option") === themePreference;

    control.setAttribute("aria-pressed", String(isActive));

    if (isActive) {
      control.setAttribute("data-active", "true");
    } else {
      control.removeAttribute("data-active");
    }
  });
}

function dispatchThemeChange() {
  window.dispatchEvent(
    new CustomEvent("site:theme-change", {
      detail: {
        preference: themePreference,
        theme: getResolvedTheme(),
      },
    })
  );
}

function reflectPreference({ notify = true } = {}) {
  const resolvedTheme = getResolvedTheme();
  const root = document.firstElementChild;

  root.setAttribute("data-theme", resolvedTheme);
  root.setAttribute("data-theme-preference", themePreference);

  updateControls();
  updateThemeColor();

  if (notify) dispatchThemeChange();
}

function setPreference(nextPreference) {
  if (!themeOptions.has(nextPreference)) return;

  themePreference = nextPreference;
  writePreference(themePreference);
  reflectPreference();
}

window.SiteTheme = {
  getPreference: () => themePreference,
  getTheme: () => getResolvedTheme(),
  setPreference,
};

// Set early so no page flashes and CSS is made aware before hydration.
reflectPreference({ notify: false });

document.addEventListener("click", (event) => {
  const control =
    event.target instanceof Element
      ? event.target.closest("[data-theme-option]")
      : null;

  if (!(control instanceof HTMLElement)) return;

  const nextPreference = control.getAttribute("data-theme-option");
  setPreference(nextPreference);
});

document.addEventListener("DOMContentLoaded", () => {
  reflectPreference();
});

document.addEventListener("astro:after-swap", () => {
  reflectPreference();
});

// Set theme-color value before page transition to avoid navigation bar
// color flickering in Android dark mode.
document.addEventListener("astro:before-swap", (event) => {
  const bgColor = document
    .querySelector("meta[name='theme-color']")
    ?.getAttribute("content");

  if (!bgColor) return;

  event.newDocument
    .querySelectorAll("meta[name='theme-color']")
    .forEach((meta) => {
      meta.setAttribute("content", bgColor);
    });
});

systemColorScheme.addEventListener("change", () => {
  if (themePreference !== "system") return;
  reflectPreference();
});
