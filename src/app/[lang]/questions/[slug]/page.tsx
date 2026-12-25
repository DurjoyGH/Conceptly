import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AnswerBlock } from "@/components/question/answer-block";
import { QuestionMeta } from "@/components/question/question-meta";
import { QuestionPager } from "@/components/question/question-pager";
import { References } from "@/components/question/references";
import { SolutionPanel } from "@/components/question/solution-panel";
import { TableOfContents } from "@/components/question/table-of-contents";
import { ThinkingClock } from "@/components/question/thinking-clock";
import { Paper } from "@/components/ui/paper";
import { RichText } from "@/components/ui/rich-text";
import { routes } from "@/config/routes";
import type { LocalizedQuestion } from "@/domain/answer";
import { isLang, type Lang } from "@/domain/localized";
import { questionSlugSchema } from "@/domain/question";
import { getDictionary, type Dictionary } from "@/i18n";
import { fill, formatNumber } from "@/lib/format";
import { getQuestion, listCategories, listQuestions } from "@/server/queries";

// Unlisted questions are rendered fully before the first response, so a missing one is a real 404.
export const ensureStatic = "navigation";

type Props = PageProps<"/[lang]/questions/[slug]">;

export async function generateStaticParams() {
  return (await listQuestions()).map(({ slug }) => ({ slug }));
}

async function loadQuestion(params: Props["params"]) {
  const { lang, slug } = await params;
  if (!isLang(lang) || !questionSlugSchema.safeParse(slug).success) notFound();
  const question = await getQuestion(slug, lang);
  if (!question) notFound();
  return { lang, question };
}

/** Long questions are cut at a word, because search results and browser tabs are short. */
function shorten(text: string, limit: number): string {
  if (text.length <= limit) return text;
  return `${text.slice(0, text.lastIndexOf(" ", limit))}…`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { question } = await loadQuestion(params);
  return { title: shorten(question.text, 60), description: shorten(question.answer?.shortAnswer ?? question.text, 160) };
}

export default async function QuestionPage({ params }: Props) {
  const { lang, question } = await loadQuestion(params);
  const [questions, categories] = await Promise.all([listQuestions(), listCategories(lang)]);
  const t = getDictionary(lang);
  const category = categories.find(({ slug }) => slug === question.category);
  const position = questions.findIndex(({ slug }) => slug === question.slug);
  const { answer } = question;
  const pager = (
    <QuestionPager previous={questions[position - 1]} next={questions[position + 1]} lang={lang} t={t.question} />
  );

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <header className="max-w-3xl">
        <p className="flex flex-wrap items-center gap-x-3 text-[0.9375rem]">
          <span className="font-label text-muted">
            {fill(t.question.number, { number: formatNumber(question.number, lang) })}
          </span>
          {category && (
            <Link
              href={routes.category(lang, category.slug)}
              className="py-1 font-medium text-brand-text underline-offset-4 hover:underline"
            >
              {category.name}
            </Link>
          )}
        </p>
        {/* The original wording, which stays in English on every page. */}
        <div lang="en">
          <h1 className="mt-2 text-2xl font-semibold leading-snug text-pretty wrap-anywhere sm:text-[1.75rem]">{question.text}</h1>
          {question.details && <p className="reading mt-4 text-muted">{question.details}</p>}
        </div>
        <div className="mt-4">
          <QuestionMeta question={question} lang={lang} t={t.question} />
        </div>
      </header>

      {answer ? (
        <AnswerBody slug={question.slug} answer={answer} lang={lang} t={t} pager={pager} />
      ) : (
        <div className="mt-10 max-w-3xl space-y-14">
          <section aria-labelledby="unanswered" className="rounded-xl bg-soft p-6">
            <h2 id="unanswered" className="text-lg font-semibold">
              {t.question.unansweredTitle}
            </h2>
            <p className="mt-1 text-muted">{t.question.unansweredText}</p>
            {category && (
              <Link
                href={routes.category(lang, category.slug)}
                className="mt-3 inline-block py-1 font-medium text-brand-text underline-offset-4 hover:underline"
              >
                {fill(t.question.toCategory, { category: category.name })}
              </Link>
            )}
          </section>
          {pager}
        </div>
      )}
    </article>
  );
}

function AnswerBody(props: {
  slug: string;
  answer: NonNullable<LocalizedQuestion["answer"]>;
  lang: Lang;
  t: Dictionary;
  pager: ReactNode;
}) {
  const { slug, answer, lang, t } = props;
  const isProblem = answer.kind === "problem";
  const contents = [
    ...answer.sections.map(({ id, title }) => ({ id, title })),
    ...(isProblem ? [{ id: "solution", title: t.timer.title }] : []),
    { id: "takeaways", title: t.question.takeaways },
    { id: "references", title: t.question.references },
  ];

  return (
      <div className="mt-10 grid gap-x-14 gap-y-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="space-y-6 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:p-1">
          {isProblem && <ThinkingClock slug={slug} lang={lang} t={t.timer} />}
          <TableOfContents title={t.question.onThisPage} entries={contents} />
        </aside>

        <div className="min-w-0 max-w-3xl space-y-14">
          <section aria-labelledby="short-answer">
            <Paper className="paper-lg">
              <h2 id="short-answer" className="font-semibold text-brand-text">
                {t.question.shortAnswer}
              </h2>
              <p>
                <RichText>{answer.shortAnswer}</RichText>
              </p>
            </Paper>
          </section>

          {answer.sections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="space-y-6">
              <h2 id={`${section.id}-title`} className="text-2xl font-semibold leading-snug">
                {section.title}
              </h2>
              {section.blocks.map((block, index) => (
                <AnswerBlock key={index} block={block} lang={lang} t={t} />
              ))}
            </section>
          ))}

          {isProblem && (
            <section id="solution" aria-labelledby="solution-title" className="space-y-6">
              <h2 id="solution-title" className="text-2xl font-semibold leading-snug">
                {t.timer.title}
              </h2>
              <SolutionPanel slug={slug} lang={lang} t={t.timer} code={t.code} />
            </section>
          )}

          <section id="takeaways" aria-labelledby="takeaways-title">
            <h2 id="takeaways-title" className="text-2xl font-semibold leading-snug">
              {t.question.takeaways}
            </h2>
            <ul className="reading mt-4 list-disc space-y-2 ps-6 marker:text-accent">
              {answer.takeaways.map((takeaway) => (
                <li key={takeaway} className="ps-1">
                  <RichText>{takeaway}</RichText>
                </li>
              ))}
            </ul>
          </section>

          <References references={answer.references} t={t.question} />
          {props.pager}
        </div>
      </div>
  );
}
