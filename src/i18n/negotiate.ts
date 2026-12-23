import { DEFAULT_LANG, isLang, type Lang } from "@/domain/localized";

export const LANG_COOKIE = "conceptly_lang";

/** A saved choice wins. Otherwise Bengali is used when the browser prefers it to English. */
export function negotiateLang(cookie: string | undefined, acceptLanguage: string | null): Lang {
  if (isLang(cookie)) return cookie;
  for (const entry of (acceptLanguage ?? "").split(",")) {
    const base = entry.trim().slice(0, 2).toLowerCase();
    if (isLang(base)) return base;
  }
  return DEFAULT_LANG;
}
