"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { primaryButton } from "@/components/ui/button-styles";
import { routes } from "@/config/routes";
import { DEFAULT_LANG, isLang } from "@/domain/localized";
import { getDictionary } from "@/i18n";

export function NotFoundMessage() {
  const segment = usePathname().split("/")[1];
  const lang = isLang(segment) ? segment : DEFAULT_LANG;
  const { errors } = getDictionary(lang);

  return (
    <div className="mx-auto max-w-2xl px-4 py-24 sm:px-6">
      <h1 className="text-3xl font-semibold">{errors.notFoundTitle}</h1>
      <p className="reading mt-3 text-muted">{errors.notFoundText}</p>
      <Link href={routes.bank(lang)} className={`${primaryButton} mt-8`}>
        {errors.toBank}
      </Link>
    </div>
  );
}
