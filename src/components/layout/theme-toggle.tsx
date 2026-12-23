"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { readTheme, saveTheme, subscribeToTheme } from "./theme";

export function ThemeToggle({ toDark, toLight }: { toDark: string; toLight: string }) {
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, () => "light" as const);
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => saveTheme(next)}
      aria-label={next === "dark" ? toDark : toLight}
      className="grid size-11 place-items-center rounded-lg text-muted transition-colors hover:bg-soft hover:text-ink"
    >
      {/* Both icons render and CSS picks one, so the right icon shows before hydration. */}
      <Moon aria-hidden size={18} strokeWidth={1.75} className="dark:hidden" />
      <Sun aria-hidden size={18} strokeWidth={1.75} className="hidden dark:block" />
    </button>
  );
}
