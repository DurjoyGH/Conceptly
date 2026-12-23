"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { primaryButton } from "@/components/ui/button-styles";
import { DEFAULT_LANG, isLang } from "@/domain/localized";
import { getDictionary } from "@/i18n";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const segment = usePathname().split("/")[1];
  const { errors } = getDictionary(isLang(segment) ? segment : DEFAULT_LANG);

  useEffect(() => {
    console.error("Page failed to render", error.digest ?? error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-24 sm:px-6">
      <h1 className="text-3xl font-semibold">{errors.genericTitle}</h1>
      <p className="reading mt-3 text-muted">{errors.genericText}</p>
      <button type="button" onClick={reset} className={`${primaryButton} mt-8`}>
        {errors.retry}
      </button>
    </div>
  );
}
