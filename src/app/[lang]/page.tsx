import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryDeck } from "@/components/category/category-deck";
import { ClarityHero } from "@/components/home/clarity-hero";
import { IdeaLab } from "@/components/home/idea-lab";
import { TenMinutes } from "@/components/home/ten-minutes";
import { primaryButton, secondaryButton } from "@/components/ui/button-styles";
import { routes } from "@/config/routes";
import { isLang } from "@/domain/localized";
import { getDictionary } from "@/i18n";
import { listCategories, listQuestions } from "@/server/queries";

export const ensureStatic = "navigation";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDictionary(lang);
  const [categories, questions] = await Promise.all([listCategories(lang), listQuestions("dsa")]);
  const timedProblem = questions.find((question) => question.answer?.kind === "problem");
  const timedRoute = timedProblem && routes.question(lang, timedProblem.slug);

  return (
    <>
      <ClarityHero lang={lang} t={t.home}>
        <p className="mt-7 max-w-lg text-pretty text-lg leading-relaxed text-muted">{t.home.lead}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={routes.bank(lang)} className={primaryButton}>
            {t.home.primary}
          </Link>
          {timedRoute && (
            <Link href={timedRoute} className={secondaryButton}>
              {t.home.secondary}
            </Link>
          )}
        </div>
      </ClarityHero>

      <section aria-labelledby="lab-title" className="bg-soft">
        <div className="gutter py-16 lg:py-24">
          <div className="mb-10 max-w-2xl">
            <h2 id="lab-title" className="text-3xl font-semibold leading-tight sm:text-4xl lang-bn:leading-snug">
              {t.home.labTitle}
            </h2>
            <p className="mt-3 text-lg leading-relaxed text-muted">{t.home.labLead}</p>
          </div>
          <IdeaLab lang={lang} t={t} label={t.home.labTitle} />
        </div>
      </section>

      <TenMinutes lang={lang} t={t.home} problem={timedRoute} />

      <section aria-labelledby="categories-title" className="overflow-x-clip py-16 lg:py-24">
        <CategoryDeck categories={categories} lang={lang} t={t} />
      </section>
    </>
  );
}
