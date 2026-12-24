import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { primaryButton, secondaryButton } from "@/components/ui/button-styles";
import { Simulation } from "@/components/visuals/registry";
import { routes } from "@/config/routes";
import { isLang } from "@/domain/localized";
import { getDictionary } from "@/i18n";
import { fill, formatNumber } from "@/lib/format";
import { listCategories, listQuestions } from "@/server/queries";

export const ensureStatic = "navigation";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDictionary(lang);
  const [categories, questions] = await Promise.all([listCategories(lang), listQuestions("dsa")]);
  const timedProblem = questions.find((question) => question.answer?.kind === "problem");

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-x-14 gap-y-12 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:py-20">
        <div>
          <h1 className="text-4xl font-semibold leading-[1.15] sm:text-5xl sm:leading-[1.12]">{t.home.title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{t.home.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={routes.bank(lang)} className={primaryButton}>
              {t.home.primary}
            </Link>
            {timedProblem && (
              <Link href={routes.question(lang, timedProblem.slug)} className={secondaryButton}>
                {t.home.secondary}
              </Link>
            )}
          </div>
        </div>
        <section aria-labelledby="demo-title" className="min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-6">
          <h2 id="demo-title" className="text-lg font-semibold">
            {t.home.demoTitle}
          </h2>
          <p className="mb-5 mt-1 text-[0.9375rem] text-muted">{t.home.demoCaption}</p>
          <Simulation id="binary-search" lang={lang} t={t.player} />
        </section>
      </section>

      <section aria-labelledby="method-title" className="bg-soft">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <h2 id="method-title" className="text-3xl font-semibold leading-tight">
            {t.home.methodTitle}
          </h2>
          <p className="reading mt-3 max-w-2xl text-muted">{t.home.methodLead}</p>
          <ol className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
            {t.home.method.map((step, index) => (
              <li key={step.title} className="border-t-2 border-accent pt-4">
                <span className="font-label text-lg text-accent">{formatNumber(index + 1, lang)}</span>
                <h3 className="mt-1 text-xl font-semibold leading-snug">{step.title}</h3>
                <p className="mt-2 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="categories-title" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <h2 id="categories-title" className="text-3xl font-semibold leading-tight">
          {t.home.categoriesTitle}
        </h2>
        <p className="reading mt-3 max-w-2xl text-muted">{t.home.categoriesLead}</p>
        <ul className="mt-10 grid gap-x-14 md:grid-cols-2">
          {categories.map((category) => (
            <li key={category.slug} className="group relative border-t border-line py-6">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-xl font-semibold leading-snug">
                  <Link
                    href={routes.category(lang, category.slug)}
                    className="after:absolute after:inset-0 group-hover:text-brand-text"
                  >
                    {category.name}
                  </Link>
                </h3>
                <ArrowRight
                  aria-hidden
                  size={18}
                  strokeWidth={1.75}
                  className="mt-1.5 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-1"
                />
              </div>
              <p className="mt-1 text-muted">{category.description}</p>
              <p className="mt-2 font-label text-[0.9375rem] text-accent">
                {fill(t.bank.count, {
                  total: formatNumber(category.total, lang),
                  answered: formatNumber(category.answered, lang),
                })}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
