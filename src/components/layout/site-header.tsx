import Link from "next/link";
import { routes } from "@/config/routes";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { LanguageSwitch } from "./language-switch";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader({ lang, t }: { lang: Lang; t: Dictionary["nav"] }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link href={routes.home(lang)} aria-label={t.home} className="flex min-h-11 items-center">
          <Logo />
        </Link>
        <nav aria-label={t.main} className="flex items-center sm:gap-1">
          <Link
            href={routes.bank(lang)}
            className="flex h-11 items-center whitespace-nowrap rounded-lg px-2 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-soft sm:px-3"
          >
            {t.bank}
          </Link>
          <LanguageSwitch lang={lang} text={t.switchLanguage} label={t.switchLanguageLabel} />
          <ThemeToggle toDark={t.toDark} toLight={t.toLight} />
        </nav>
      </div>
    </header>
  );
}
