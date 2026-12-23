"use client";

import { useLayoutEffect } from "react";
import { restoreTheme, THEME_KEY } from "./theme";

const SCRIPT = `(function(){var t;try{t=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;

/**
 * Sets the theme before first paint. The type changes in the browser because
 * React warns about executable scripts it renders there. Switching language
 * replaces the <html> element, so the theme is put back before that paint too.
 */
export function ThemeScript() {
  useLayoutEffect(restoreTheme);

  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SCRIPT }}
    />
  );
}
