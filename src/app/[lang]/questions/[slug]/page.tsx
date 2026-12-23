import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswerBlock } from "@/components/question/answer-block";
import { QuestionMeta } from "@/components/question/question-meta";
import { QuestionPager } from "@/components/question/question-pager";
import { SolutionPanel } from "@/components/question/solution-panel";
import { TableOfContents } from "@/components/question/table-of-contents";
import { ThinkingClock } from "@/components/question/thinking-clock";
import { Paper } from "@/components/ui/paper";
import { RichText } from "@/components/ui/rich-text";
import { routes } from "@/config/routes";
import { DEFAULT_LANG, isLang } from "@/domain/localized";
import { questionSlugSchema } from "@/domain/question";
import { getDictionary } from "@/i18n";
import { fill, formatNumber } from "@/lib/format";
import { getQuestion, listCategories, listQuestions } from "@/server/queries";

// Unlisted questions are rendered fully before the first response, so a missing one is a real 404.
export const ensureStatic = "navigation";

type Props = PageProps<"/[lang]/questions/[slug]">;

export async function generateStaticParams() {
  return (await listQuestions(DEFAULT_LANG)).map(({ slug }) => ({ slug }));
}

async function loadQuestion(params: Props["params"]) {
  const { lang, slug } = await params;
  if (!isLang(lang) || !questionSlugSchema.safeParse(slug).success) notFound();
  const question = await getQuestion(slug, lang);
  if (!question) notFound();
  return { lang, question };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { question } = await loadQuestion(params);
  return { title: question.title, description: question.prompt };
}

export default async function QuestionPage({ params }: Props) {
  const { lang, question } = await loadQuestion(params);
  const [questions, categories] = await Promise.all([listQuestions(lang), listCategories(lang)]);
  const t = getDictionary(lang);
  const category = categories.find(({ slug }) => slug === question.category);
  const position = questions.findIndex(({ slug }) => slug === question.slug);
  const isProblem = question.kind === "problem";
  const contents = [
    ...question.sections.map(({ id, title }) => ({ id, title })),
    ...(isProblem ? [{ id: "solution", title: t.timer.title }] : []),
    { id: "takeaways", title: t.question.takeaways },
  ];

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <header className="max-w-3xl">
        <p className="flex flex-wrap items-center gap-x-3 text-[0.9375rem]">
          <span className="font-label text-muted">
            {fill(t.question.number, { number: formatNumber(question.order, lang) })}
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
        <h1 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">{question.title}</h1>
        <p className="reading mt-4 text-muted">{question.prompt}</p>
        <div className="mt-4">
          <QuestionMeta question={question} lang={lang} t={t.question} />
        </div>
      </header>

      <div className="mt-10 grid gap-x-14 gap-y-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="space-y-6 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:p-1">
          {isProblem && <ThinkingClock slug={question.slug} lang={lang} t={t.timer} />}
          <TableOfContents title={t.question.onThisPage} entries={contents} />
        </aside>

        <div className="min-w-0 max-w-3xl space-y-14">
          <section aria-labelledby="short-answer">
            <Paper className="paper-lg">
              <h2 id="short-answer" className="font-semibold text-brand-text">
                {t.question.shortAnswer}
              </h2>
              <p>
                <RichText>{question.shortAnswer}</RichText>
              </p>
            </Paper>
          </section>

          {question.sections.map((section) => (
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
              <SolutionPanel slug={question.slug} lang={lang} t={t.timer} code={t.code} />
            </section>
          )}

          <section id="takeaways" aria-labelledby="takeaways-title">
            <h2 id="takeaways-title" className="text-2xl font-semibold leading-snug">
              {t.question.takeaways}
            </h2>
            <ul className="reading mt-4 list-disc space-y-2 ps-6 marker:text-accent">
              {question.takeaways.map((takeaway) => (
                <li key={takeaway} className="ps-1">
                  <RichText>{takeaway}</RichText>
                </li>
              ))}
            </ul>
          </section>

          <QuestionPager
            previous={questions[position - 1]}
            next={questions[position + 1]}
            lang={lang}
            t={t.question}
          />
        </div>
      </div>
    </article>
  );
}
