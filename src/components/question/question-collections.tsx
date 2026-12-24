"use client";

import Link from "next/link";
import { useState } from "react";
import { Carousel } from "@/components/ui/carousel";
import { Paper } from "@/components/ui/paper";
import { Choices } from "@/components/visuals/choices";
import { routes } from "@/config/routes";
import type { QuestionSummary } from "@/domain/answer";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { fill, formatNumber } from "@/lib/format";
import { DifficultyMark } from "./difficulty-mark";

export type CollectionId = keyof Dictionary["bank"]["collections"];

/** Answered questions as index cards, one group at a time. */
export function QuestionCollections(props: {
  collections: { id: CollectionId; questions: QuestionSummary[] }[];
  lang: Lang;
  t: Dictionary;
}) {
  const { collections, lang, t } = props;
  const [selected, setSelected] = useState(collections[0].id);
  const questions = collections.find(({ id }) => id === selected)?.questions ?? [];

  return (
    <Carousel
      label={t.bank.startTitle}
      t={t.carousel}
      itemsKey={selected}
      heading={
        <>
          <h2 id="start-title" className="text-3xl font-semibold leading-tight sm:text-4xl lang-bn:leading-snug">
            {t.bank.startTitle}
          </h2>
          <p className="mb-6 mt-3 max-w-2xl text-lg leading-relaxed text-muted">{t.bank.startLead}</p>
          <Choices
            legend={t.bank.collection}
            options={collections.map(({ id }) => ({ value: id, label: t.bank.collections[id] }))}
            value={selected}
            onChange={setSelected}
          />
        </>
      }
    >
      {questions.map((question) => (
        <li
          key={question.slug}
          className="group relative w-[min(19rem,82vw)] shrink-0 animate-settle snap-start not-first:ms-5"
        >
          <Paper className="flex h-full min-h-72 flex-col transition-transform duration-300 ease-calm group-hover:-translate-y-1.5">
            <p aria-hidden="true" className="font-label text-3xl text-accent">
              {formatNumber(question.number, lang)}
            </p>
            <h3 className="mb-7 mt-7 line-clamp-6 text-lg font-medium leading-(--rule) wrap-anywhere">
              <Link
                href={routes.question(lang, question.slug)}
                lang="en"
                className="after:absolute after:inset-0 group-hover:text-brand-text"
              >
                {question.text}
              </Link>
            </h3>
            <p className="mt-auto flex flex-wrap justify-between gap-x-4 text-sm leading-(--rule) text-muted">
              <DifficultyMark difficulty={question.difficulty} t={t.question} />
              {question.answer && (
                <span>{fill(t.question.minutes, { count: formatNumber(question.answer.readingMinutes, lang) })}</span>
              )}
            </p>
          </Paper>
        </li>
      ))}
    </Carousel>
  );
}
