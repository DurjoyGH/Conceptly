import Link from "next/link";
import type { Route } from "next";
import type { CSSProperties } from "react";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { fill, formatNumber, localizeDigits } from "@/lib/format";

const MINUTES = Array.from({ length: 11 }, (_, minute) => minute);

/** The ten-minute rule drawn to scale: most of the line is thinking time. */
export function TenMinutes({ lang, t, problem }: { lang: Lang; t: Dictionary["home"]; problem?: Route }) {
  const [before, during, after] = t.method;
  const minute = (value: number) => fill(t.minute, { n: formatNumber(value, lang) });

  return (
    <section aria-labelledby="method-title" className="bg-brand text-on-brand">
      <div className="gutter py-16 lg:py-24">
        <div className="grid items-end gap-x-16 gap-y-6 lg:grid-cols-[auto_minmax(0,1fr)]">
          <p aria-hidden="true" className="-ms-[0.06em] font-label text-[clamp(6rem,24vw,13rem)] leading-[0.8] tabular-nums lang-bn:leading-none">
            {localizeDigits("10:00", lang)}
          </p>
          <div className="max-w-xl lg:pb-2">
            <h2 id="method-title" className="text-3xl font-semibold leading-tight sm:text-4xl lang-bn:leading-snug">
              {t.methodTitle}
            </h2>
            <p className="mt-3 text-lg leading-relaxed">{t.methodLead}</p>
          </div>
        </div>

        <div aria-hidden="true" className="mt-14 hidden items-end lg:grid lg:grid-cols-[1fr_3fr_1fr]">
          <span className="border-b-2 border-current" />
          <span className="flex justify-between border-b-2 border-current">
            {MINUTES.map((value) => (
              <span
                key={value}
                style={{ "--i": value / 3 } as CSSProperties}
                className={`reveal w-0.5 bg-current ${value % 5 === 0 ? "h-10" : "h-5"}`}
              />
            ))}
          </span>
          <span className="border-b-2 border-dashed border-current" />
        </div>
        <ol className="mt-12 grid gap-y-9 lg:mt-5 lg:grid-cols-[1fr_3fr_1fr]">
          {[
            { ...before, time: null },
            { ...during, time: `${minute(0)} → ${minute(10)}` },
            { ...after, time: minute(10) },
          ].map(({ title, text, time }, index) => (
            <li key={title} className={index === 1 ? "lg:pe-16" : "lg:pe-6"}>
              <p className="min-h-6 font-label text-base">{time ?? <span className="hidden lg:inline">&nbsp;</span>}</p>
              <h3 className="text-xl font-semibold leading-snug">{title}</h3>
              <p className="mt-2 max-w-md leading-relaxed">{text}</p>
              {index === 1 && problem && (
                <Link
                  href={problem}
                  className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-surface px-5 text-[0.9375rem] font-medium text-brand-text transition-colors hover:bg-brand-soft focus-visible:outline-current"
                >
                  {t.secondary}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
