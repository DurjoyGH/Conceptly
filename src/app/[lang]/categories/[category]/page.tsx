import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryArt } from "@/components/category/category-art";
import { QuestionBrowser } from "@/components/question/question-browser";
import { CATEGORY_LOOK } from "@/config/category-look";
import { routes } from "@/config/routes";
import { CATEGORY_SLUGS } from "@/domain/category";
import { isLang } from "@/domain/localized";
import { getDictionary } from "@/i18n";
import { questionCount } from "@/lib/question-count";
import { listCategories, listQuestions } from "@/server/queries";

export const ensureStatic = "navigation";

type Props = PageProps<"/[lang]/categories/[category]">;

export function generateStaticParams() {
  return CATEGORY_SLUGS.map((category) => ({ category }));
}

async function loadCategory(params: Props["params"]) {
  const { lang, category: slug } = await params;
  if (!isLang(lang)) notFound();
  const category = (await listCategories(lang)).find((item) => item.slug === slug);
  if (!category) notFound();
  return { lang, category };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await loadCategory(params);
  return { title: category.name, description: category.description };
}

export default async function CategoryPage({ params }: Props) {
  const { lang, category } = await loadCategory(params);
  const t = getDictionary(lang);
  const questions = await listQuestions(category.slug);

  const { tone } = CATEGORY_LOOK[category.slug];

  return (
    <>
      <header className={`relative overflow-hidden border-b border-line ${tone}`}>
        <div className="gutter grid items-end gap-x-12 pb-10 pt-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:pb-14">
          <div>
            <Link
              href={routes.bank(lang)}
              className="inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium underline-offset-4 hover:underline focus-visible:outline-current"
            >
              <ArrowLeft aria-hidden size={16} />
              {t.bank.allCategories}
            </Link>
            <h1 className="mt-6 max-w-3xl text-[clamp(2.25rem,6vw,4rem)] font-semibold leading-[1.08] tracking-[-0.02em] lang-bn:leading-tight lang-bn:tracking-normal">
              {category.name}
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed">{category.description}</p>
            <p className="mt-4 font-label text-lg">
              {questionCount(category, lang, t.bank)}
            </p>
          </div>
          <CategoryArt category={category.slug} className="hidden w-80 lg:block" />
        </div>
      </header>

      <nav aria-label={t.bank.shelf} className="border-b border-line bg-surface">
        <ul className="gutter-snap no-scrollbar flex gap-x-7 overflow-x-auto">
          {CATEGORY_SLUGS.map((slug) => (
            <li key={slug} className="shrink-0">
              <Link
                href={routes.category(lang, slug)}
                aria-current={slug === category.slug ? "page" : undefined}
                className="flex min-h-13 items-center whitespace-nowrap border-y-2 border-transparent text-[0.9375rem] font-medium text-muted transition-colors hover:text-ink focus-visible:-outline-offset-2 aria-[current]:border-b-brand aria-[current]:text-brand-text"
              >
                {CATEGORY_LOOK[slug].short[lang]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="gutter py-10 lg:py-16">
        <QuestionBrowser sections={category.sections} questions={questions} lang={lang} t={t} />
      </div>
    </>
  );
}
