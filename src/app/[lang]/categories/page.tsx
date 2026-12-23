import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuestionList } from "@/components/question/question-list";
import { routes } from "@/config/routes";
import { isLang } from "@/domain/localized";
import { getDictionary } from "@/i18n";
import { fill, formatNumber } from "@/lib/format";
import { listCategories, listQuestions } from "@/server/queries";

export const ensureStatic = "navigation";

type Props = PageProps<"/[lang]/categories">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { bank } = getDictionary(lang);
  return { title: bank.title, description: bank.lead };
}

export default async function QuestionBankPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDictionary(lang);
  const [categories, questions] = await Promise.all([listCategories(lang), listQuestions(lang)]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">{t.bank.title}</h1>
        <p className="reading mt-3 text-muted">{t.bank.lead}</p>
      </header>
      <div className="mt-12 space-y-14">
        {categories.map((category) => (
          <section
            key={category.slug}
            aria-labelledby={category.slug}
            className="grid gap-x-14 gap-y-5 lg:grid-cols-[20rem_minmax(0,1fr)]"
          >
            <div>
              <h2 id={category.slug} className="text-xl font-semibold leading-snug">
                <Link
                  href={routes.category(lang, category.slug)}
                  className="underline-offset-4 hover:text-brand-text hover:underline"
                >
                  {category.name}
                </Link>
              </h2>
              <p className="mt-2 text-[0.9375rem] text-muted">{category.description}</p>
              <p className="mt-2 font-label text-[0.9375rem] text-accent">
                {fill(t.bank.count, {
                  available: formatNumber(category.available, lang),
                  planned: formatNumber(category.planned, lang),
                })}
              </p>
            </div>
            <QuestionList
              questions={questions.filter((question) => question.category === category.slug)}
              lang={lang}
              t={t}
              headingLevel={3}
            />
          </section>
        ))}
      </div>
    </div>
  );
}
