import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { routes } from "@/config/routes";
import type { Lang } from "@/domain/localized";
import type { LocalizedSummary } from "@/domain/question";
import type { Dictionary } from "@/i18n";
import { QuestionMeta } from "./question-meta";

export function QuestionList(props: {
  questions: LocalizedSummary[];
  lang: Lang;
  t: Dictionary;
  /** Matches the heading that introduces the list. */
  headingLevel: 2 | 3;
}) {
  const { questions, lang, t, headingLevel } = props;
  const Heading = `h${headingLevel}` as const;
  if (questions.length === 0) return <p className="py-6 text-muted">{t.bank.empty}</p>;

  return (
    <ul className="divide-y divide-line border-y border-line">
      {questions.map((question) => (
        <li key={question.slug} className="group relative py-5">
          <div className="flex items-start justify-between gap-4">
            <Heading className="text-lg font-semibold leading-snug">
              <Link
                href={routes.question(lang, question.slug)}
                className="after:absolute after:inset-0 group-hover:text-brand-text"
              >
                {question.title}
              </Link>
            </Heading>
            <ArrowRight
              aria-hidden
              size={18}
              strokeWidth={1.75}
              className="mt-1 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-1"
            />
          </div>
          <p className="mt-1 max-w-2xl text-[0.9375rem] text-muted">{question.prompt}</p>
          <div className="mt-2">
            <QuestionMeta question={question} lang={lang} t={t.question} />
          </div>
        </li>
      ))}
    </ul>
  );
}
