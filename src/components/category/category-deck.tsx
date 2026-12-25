import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Carousel } from "@/components/ui/carousel";
import { CATEGORY_LOOK } from "@/config/category-look";
import { routes } from "@/config/routes";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { questionCount } from "@/lib/question-count";
import type { CategoryOverview } from "@/server/queries";
import { CategoryArt } from "./category-art";

/** The tabs step across the folders, so every name stays visible when the folders overlap. */
const TAB_POSITION = ["ms-0", "ms-[18%]", "ms-[36%]"];

/** The six categories as a row of overlapping folders. */
export function CategoryDeck({ categories, lang, t }: { categories: CategoryOverview[]; lang: Lang; t: Dictionary }) {
  return (
    <Carousel
      label={t.home.categoriesTitle}
      t={t.carousel}
      heading={
        <>
          <h2 id="categories-title" className="text-3xl font-semibold leading-tight sm:text-4xl lang-bn:leading-snug">
            {t.home.categoriesTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">{t.home.categoriesLead}</p>
        </>
      }
    >
      {categories.map((category, index) => {
        const { short, tone } = CATEGORY_LOOK[category.slug];
        return (
          <li
            key={category.slug}
            style={{ "--i": index, "--timeline": "--row" } as CSSProperties}
            className="reveal relative w-[min(21rem,84vw)] shrink-0 snap-start not-first:-ms-6"
          >
            <div className="group flex h-full flex-col transition-transform duration-300 ease-calm hover:-translate-y-2 focus-within:-translate-y-2">
              <span
                aria-hidden="true"
                className={`lifted relative -mb-px w-fit [clip-path:inset(-1rem_-1rem_0)] rounded-t-xl px-4 pb-1 pt-2 font-label text-base leading-6 ${tone} ${TAB_POSITION[index % 3]}`}
              >
                {short[lang]}
              </span>
              <div className={`lifted flex grow flex-col rounded-2xl p-6 pe-10 ${index % 3 === 0 ? "rounded-ss-none" : ""} ${tone}`}>
                <CategoryArt category={category.slug} className="h-40 w-full self-start" />
                <h3 className="mt-6 text-2xl font-semibold leading-tight lang-bn:leading-snug">
                  <Link
                    href={routes.category(lang, category.slug)}
                    className="after:absolute after:inset-0 focus-visible:outline-current"
                  >
                    {category.name}
                  </Link>
                </h3>
                <p className="mt-2 leading-relaxed">{category.description}</p>
                <p className="mt-auto flex items-center justify-between gap-4 pt-6 font-label text-base">
                  {questionCount(category, lang, t.bank)}
                  <ArrowRight
                    aria-hidden
                    size={20}
                    strokeWidth={1.75}
                    className="shrink-0 transition-transform duration-200 ease-calm group-hover:translate-x-1"
                  />
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </Carousel>
  );
}
