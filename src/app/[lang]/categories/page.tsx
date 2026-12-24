import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryShelf } from "@/components/category/category-shelf";
import { QuestionCollections } from "@/components/question/question-collections";
import { isLang } from "@/domain/localized";
import { getDictionary } from "@/i18n";
import { listCategories, listQuestions } from "@/server/queries";

export const ensureStatic = "navigation";

type Props = PageProps<"/[lang]/categories">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { bank } = getDictionary(lang);
  return { title: bank.title, description: bank.lead };
}

/** Enough to choose from without turning the row into a second question list. */
const COLLECTION_SIZE = 8;

export default async function QuestionBankPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDictionary(lang);
  const [categories, questions] = await Promise.all([listCategories(lang), listQuestions()]);

  const shelf = categories.map(({ slug, name, description, total, answered, sections }) => ({
    slug,
    name,
    description,
    total,
    answered,
    sections: sections.flatMap((section) => {
      const numbers = questions
        .filter((question) => question.category === slug && question.section === section.id)
        .map((question) => question.number);
      return numbers.length > 0 ? [{ ...section, from: Math.min(...numbers), to: Math.max(...numbers) }] : [];
    }),
  }));

  const answered = questions.filter((question) => question.answer);
  const collections = [
    { id: "warmUp" as const, questions: answered.filter((q) => q.answer?.kind === "problem" && q.difficulty === "easy") },
    { id: "concepts" as const, questions: answered.filter((q) => q.answer?.kind === "concept") },
    { id: "hard" as const, questions: answered.filter((q) => q.answer?.kind === "problem" && q.difficulty === "challenging") },
  ]
    .filter((collection) => collection.questions.length > 0)
    .map((collection) => ({ ...collection, questions: collection.questions.slice(0, COLLECTION_SIZE) }));

  return (
    <>
      <div className="gutter pb-16 pt-12 lg:pb-24 lg:pt-16">
        <header className="mb-10 grid items-end gap-x-16 gap-y-4 lg:mb-12 lg:grid-cols-[minmax(0,1fr)_26rem]">
          <h1 className="text-[clamp(3rem,9vw,6rem)] font-semibold leading-none tracking-[-0.03em] lang-bn:leading-tight lang-bn:tracking-normal">
            {t.bank.title}
          </h1>
          <p className="text-lg leading-relaxed text-muted lg:pb-2">{t.bank.lead}</p>
        </header>
        <CategoryShelf categories={shelf} lang={lang} t={t.bank} />
      </div>
      {collections.length > 0 && (
        <section aria-labelledby="start-title" className="bg-soft py-16 lg:py-24">
          <QuestionCollections collections={collections} lang={lang} t={t} />
        </section>
      )}
    </>
  );
}
