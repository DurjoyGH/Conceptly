"use client";

import Link from "next/link";
import { useState } from "react";
import { Choices } from "@/components/visuals/choices";
import { routes } from "@/config/routes";
import type { QuestionSummary } from "@/domain/answer";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { fill, formatNumber } from "@/lib/format";
import { DifficultyMark } from "./difficulty-mark";

type Difficulty = QuestionSummary["difficulty"];
const DIFFICULTIES: readonly Difficulty[] = ["easy", "intermediate", "challenging"];

/** Every question of a category in its sections, with a difficulty filter beside them. */
export function QuestionBrowser(props: {
  sections: { id: string; name: string }[];
  questions: QuestionSummary[];
  lang: Lang;
  t: Dictionary;
}) {
  const { sections, questions, lang, t } = props;
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all");
  const number = (value: number) => formatNumber(value, lang);
  const matches = (question: QuestionSummary) => difficulty === "all" || question.difficulty === difficulty;
  const shown = questions.filter(matches);
  const hasAnswers = questions.some((question) => question.answer);
  const anchor = (id: string) => `section-${id.toLowerCase()}`;
  const option = (value: Difficulty | "all", label: string, count: number) => ({
    value,
    label: (
      <span className="flex w-full items-center justify-between gap-3">
        {label}
        <span className="font-label tabular-nums">{number(count)}</span>
      </span>
    ),
  });

  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="space-y-8 lg:sticky lg:top-24 lg:self-start">
        <nav aria-labelledby="sections-title">
          <h2 id="sections-title" className="text-sm text-muted">
            {t.bank.sections}
          </h2>
          <ul className="mt-1">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${anchor(section.id)}`}
                  className="flex min-h-11 items-center py-1.5 font-medium leading-snug underline-offset-4 hover:text-brand-text hover:underline"
                >
                  {section.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="lg:[&_label]:w-full">
          <Choices
            legend={t.bank.difficulty}
            options={[
              option("all", t.bank.all, questions.length),
              ...DIFFICULTIES.map((level) =>
                option(level, t.question[level], questions.filter((question) => question.difficulty === level).length),
              ),
            ]}
            value={difficulty}
            onChange={setDifficulty}
          />
        </div>
        <p aria-live="polite" className="text-sm text-muted">
          {fill(t.bank.showing, { shown: number(shown.length), total: number(questions.length) })}
        </p>
      </div>

      <div className="min-w-0 space-y-14">
        {questions.length > 0 && !hasAnswers && (
          <p className="rounded-xl bg-soft px-5 py-4">
            {fill(t.bank.unansweredNote, { total: number(questions.length) })}
          </p>
        )}
        {sections.map((section) => {
          const id = anchor(section.id);
          const own = questions.filter((question) => question.section === section.id);
          const visible = own.filter(matches);
          return (
            <section key={section.id} id={id} aria-labelledby={`${id}-title`}>
              <h2 id={`${id}-title`} className="text-2xl font-semibold leading-snug">
                {section.name}
              </h2>
              {visible.length === 0 ? (
                <p className="mt-4 text-muted">{own.length === 0 ? t.bank.empty : t.bank.noneMatch}</p>
              ) : (
                <ol className="mt-4 divide-y divide-line border-t border-line-strong">
                  {visible.map((question) => (
                    <QuestionRow key={question.slug} question={question} lang={lang} t={t.question} notes={hasAnswers} />
                  ))}
                </ol>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** Questions keep their source wording, so the text is marked as English in every language. */
function QuestionRow(props: { question: QuestionSummary; lang: Lang; t: Dictionary["question"]; notes: boolean }) {
  const { question, lang, t, notes } = props;
  const { answer } = question;
  return (
    <li className="group relative grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3 py-6 transition-colors hover:bg-surface sm:grid-cols-[5rem_minmax(0,1fr)]">
      <span
        aria-hidden="true"
        className="font-label text-3xl leading-8 text-line-strong tabular-nums transition-colors group-hover:text-brand-text sm:ps-2 sm:text-5xl sm:leading-10"
      >
        {formatNumber(question.number, lang)}
      </span>
      <div className="sm:pe-4">
        <h3 className="text-lg font-medium leading-8 text-pretty wrap-anywhere">
          <Link
            href={routes.question(lang, question.slug)}
            lang="en"
            className="after:absolute after:inset-0 group-hover:text-brand-text"
          >
            {question.text}
          </Link>
        </h3>
        <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          <DifficultyMark difficulty={question.difficulty} t={t} />
          {answer && <span>{t[answer.kind]}</span>}
          {answer && <span>{fill(t.minutes, { count: formatNumber(answer.readingMinutes, lang) })}</span>}
          {!answer && notes && <span>{t.unanswered}</span>}
        </p>
      </div>
    </li>
  );
}
