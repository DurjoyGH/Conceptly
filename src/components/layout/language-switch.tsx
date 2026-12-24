"use client";

import { Languages } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/domain/localized";
import { LANG_COOKIE } from "@/i18n/negotiate";

const ONE_YEAR_SECONDS = 31_536_000;

function rememberLang(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
}

/** Links to the same page in the other language. */
export function LanguageSwitch({ lang, text, label }: { lang: Lang; text: string; label: string }) {
  const pathname = usePathname();
  const target: Lang = lang === "en" ? "bn" : "en";
  const href = `/${target}${pathname.replace(/^\/[^/]+/, "")}` as Route;

  return (
    <Link
      href={href}
      hrefLang={target}
      scroll={false}
      onClick={() => rememberLang(target)}
      className="flex h-11 items-center gap-2 rounded-lg px-2 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-soft sm:px-3"
    >
      <Languages aria-hidden size={18} strokeWidth={1.75} className="hidden text-muted sm:block" />
      <span lang={target}>{text}</span>
      <span className="sr-only">, {label}</span>
    </Link>
  );
}
