import Link from "next/link";
import { CATEGORY_LOOK } from "@/config/category-look";
import { routes } from "@/config/routes";
import { CATEGORY_SLUGS } from "@/domain/category";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { Logo } from "./logo";

const link =
  "inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-current sm:min-h-9";

export function SiteFooter({ lang, t, bankLabel }: { lang: Lang; t: Dictionary["footer"]; bankLabel: string }) {
  return (
    <footer className="bg-deep text-on-deep">
      <div className="gutter pb-10 pt-16 lg:pt-20">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_auto]">
          <p className="max-w-2xl text-[clamp(2.5rem,7vw,4.75rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-balance lang-bn:leading-tight lang-bn:tracking-normal">
            {t.tagline}
          </p>
          <nav aria-label={t.areas} className="lg:min-w-80">
            <Link href={routes.bank(lang)} className={`${link} text-lg font-medium`}>
              {bankLabel}
            </Link>
            <ul className="mt-2 grid grid-cols-2 gap-x-8">
              {CATEGORY_SLUGS.map((slug) => (
                <li key={slug}>
                  <Link href={routes.category(lang, slug)} className={link}>
                    {CATEGORY_LOOK[slug].short[lang]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-on-deep/20 pt-6 text-sm">
          <Logo onDark />
          <p>{t.note}</p>
        </div>
      </div>
    </footer>
  );
}
