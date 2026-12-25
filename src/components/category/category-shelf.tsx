"use client";

import { ArrowRight, Plus } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import { useId, useState } from "react";
import { CATEGORY_LOOK } from "@/config/category-look";
import { routes } from "@/config/routes";
import type { CategorySlug } from "@/domain/category";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { fill, formatNumber } from "@/lib/format";
import { questionCount } from "@/lib/question-count";
import { CategoryArt } from "./category-art";

export interface ShelfCategory {
  slug: CategorySlug;
  name: string;
  description: string;
  total: number;
  answered: number;
  sections: { id: string; name: string; from: number; to: number }[];
}

/**
 * The categories as books on a shelf. One is always open. On a wide screen the
 * open book takes the free width, on a small one it opens downwards.
 *
 * On a wide screen the panel is placed against the shelf, not its book. Its
 * width is the shelf minus six closed books and the gaps, so the text does not
 * wrap again while a book opens. The book only clips it.
 */
export function CategoryShelf(props: { categories: ShelfCategory[]; lang: Lang; t: Dictionary["bank"] }) {
  const { categories, lang, t } = props;
  const scope = useId();
  const [open, setOpen] = useState<CategorySlug>(categories[0].slug);
  const number = (value: number) => formatNumber(value, lang);

  return (
    <ul aria-label={t.shelf} className="flex flex-col gap-1 rounded-xl shadow-[0_6px_14px_rgb(0_0_0/0.07)] lg:rounded-lg lg:relative lg:h-[39rem] lg:flex-row lg:gap-1.5">
      {categories.map((category) => {
        const { short, tone } = CATEGORY_LOOK[category.slug];
        const isOpen = category.slug === open;
        const panel = `${scope}-${category.slug}`;
        const href = routes.category(lang, category.slug);
        return (
          <li
            key={category.slug}
            className={`rounded-xl ring-1 ring-inset ring-ink/10 [clip-path:inset(0_round_0.75rem)] transition-[flex-grow] duration-500 ease-calm lg:h-full lg:min-w-0 lg:basis-20 lg:rounded-lg lg:[clip-path:inset(0_round_0.5rem)] ${tone} ${isOpen ? "lg:grow" : "lg:grow-0"}`}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panel}
              aria-disabled={isOpen}
              onClick={() => setOpen(category.slug)}
              className="group flex min-h-16 w-full items-center gap-4 px-5 text-start text-lg font-medium focus-visible:outline-current focus-visible:-outline-offset-4 aria-disabled:cursor-default lg:h-full lg:w-20 lg:min-h-0 lg:flex-col lg:justify-between lg:px-0 lg:py-6"
            >
              <span className="grow lg:rotate-180 lg:grow-0 lg:whitespace-nowrap lg:text-xl lg:transition-transform lg:duration-300 lg:ease-calm lg:[writing-mode:vertical-rl] lg:group-hover:translate-y-1.5 lg:group-aria-disabled:translate-y-0">
                {short[lang]}
              </span>
              <Plus
                aria-hidden
                size={20}
                strokeWidth={1.75}
                className="shrink-0 group-aria-expanded:invisible"
              />
            </button>
            <div
              id={panel}
              hidden={!isOpen}
              className="px-5 pb-6 pt-2 lg:absolute lg:top-0 lg:ms-20 lg:h-full lg:w-[calc(100%-31.875rem)] lg:border-s lg:border-current/20 lg:px-8 lg:py-6"
            >
              <div className="flex h-full animate-settle flex-col">
                <div className="flex items-start justify-between gap-6">
                  <div className="min-w-0">
                    <h2 className="text-2xl font-semibold leading-tight sm:text-3xl lg:text-2xl xl:text-3xl lang-bn:leading-snug">
                      <Link href={href} className="underline-offset-4 hover:underline focus-visible:outline-current">
                        {category.name}
                      </Link>
                    </h2>
                    <p className="mt-3 max-w-md leading-relaxed">{category.description}</p>
                  </div>
                  <CategoryArt category={category.slug} className="hidden w-44 shrink-0 sm:block lg:w-36 xl:-mt-2 xl:w-52" />
                </div>
                <h3 className="sr-only">{t.sections}</h3>
                <ul className="mt-6 flex flex-col lg:grow lg:justify-end">
                  {category.sections.map((section) => (
                    <li
                      key={section.id}
                      className="border-t border-current/20 last:border-b lg:max-h-20 lg:min-h-9 lg:grow lg:basis-9"
                    >
                      <Link
                        href={`${href}#section-${section.id.toLowerCase()}` as Route}
                        className="flex h-full min-h-11 items-center justify-between gap-6 py-2 leading-snug lg:min-h-9 lg:py-1 underline-offset-4 hover:underline focus-visible:outline-current"
                      >
                        {section.name}
                        <span className="shrink-0 font-label tabular-nums">
                          {fill(t.range, { from: number(section.from), to: number(section.to) })}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                  <Link
                    href={href}
                    className="group inline-flex min-h-11 items-center gap-2 rounded-lg border border-current px-5 text-[0.9375rem] font-medium focus-visible:outline-current"
                  >
                    {fill(t.open, { total: number(category.total) })}
                    <ArrowRight
                      aria-hidden
                      size={18}
                      strokeWidth={1.75}
                      className="transition-transform duration-200 ease-calm group-hover:translate-x-1"
                    />
                  </Link>
                  <p className="font-label text-base">
                    {questionCount(category, lang, t)}
                  </p>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
