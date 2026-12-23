export const THEME_KEY = "conceptly:theme";
export type Theme = "light" | "dark";

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

/** Mirrors the inline script in ThemeScript, for page changes that happen without a reload. */
export function restoreTheme(): void {
  const root = document.documentElement;
  if (root.dataset.theme) return;
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(THEME_KEY);
  } catch {
    // Storage can be blocked. The system preference is used instead.
  }
  if (stored === "light" || stored === "dark") root.dataset.theme = stored;
  else root.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function saveTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage can be blocked. The theme still applies to this page.
  }
}

export function subscribeToTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
