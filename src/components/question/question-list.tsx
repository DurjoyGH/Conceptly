import Link from "next/link";
import { routes } from "@/config/routes";
import type { QuestionSummary } from "@/domain/answer";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { QuestionMeta } from "./question-meta";

/** Questions as printed in the source document, so the text is marked as English in every language. */
export function QuestionList(props: { questions: QuestionSummary[]; lang: Lang; t: Dictionary }) {
  const { questions, lang, t } = props;
  if (questions.length === 0) return <p className="py-6 text-muted">{t.bank.empty}</p>;

  return (
    <ol className="divide-y divide-line border-y border-line">
      {questions.map((question) => (
        <li key={question.slug} className="group relative grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-2 py-5">
          <span aria-hidden="true" className="font-label text-lg leading-7 text-accent">
            {formatNumber(question.number, lang)}
          </span>
          <div>
            <h3 className="text-[1.0625rem] font-medium leading-7 text-pretty">
              <Link
                href={routes.question(lang, question.slug)}
                lang="en"
                className="after:absolute after:inset-0 group-hover:text-brand-text"
              >
                {question.text}
              </Link>
            </h3>
            <div className="mt-1.5">
              <QuestionMeta question={question} lang={lang} t={t.question} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
