import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuestionList } from "@/components/question/question-list";
import { routes } from "@/config/routes";
import { CATEGORY_SLUGS } from "@/domain/category";
import { isLang } from "@/domain/localized";
import { getDictionary } from "@/i18n";
import { fill, formatNumber } from "@/lib/format";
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

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <Link
        href={routes.bank(lang)}
        className="inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-brand-text underline-offset-4 hover:underline"
      >
        <ArrowLeft aria-hidden size={16} />
        {t.bank.allCategories}
      </Link>
      <header className="mt-3">
        <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">{category.name}</h1>
        <p className="reading mt-3 text-muted">{category.description}</p>
        <p className="mt-2 font-label text-accent">
          {fill(t.bank.count, {
            total: formatNumber(category.total, lang),
            answered: formatNumber(category.answered, lang),
          })}
        </p>
      </header>
      {category.sections.map((section) => {
        const id = `section-${section.id.toLowerCase()}`;
        return (
          <section key={section.id} id={id} aria-labelledby={`${id}-title`} className="mt-12">
            <h2 id={`${id}-title`} className="mb-4 text-xl font-semibold leading-snug">
              {section.name}
            </h2>
            <QuestionList
              questions={questions.filter((question) => question.section === section.id)}
              lang={lang}
              t={t}
            />
          </section>
        );
      })}
    </div>
  );
}
