import type { QuestionSummary } from "@/domain/answer";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { fill, formatNumber } from "@/lib/format";

type MetaFields = Pick<QuestionSummary, "difficulty" | "answer">;

export function QuestionMeta(props: { question: MetaFields; lang: Lang; t: Dictionary["question"] }) {
  const { question, lang, t } = props;
  const { answer } = question;
  const items = answer
    ? [
        t[question.difficulty],
        t[answer.kind],
        fill(t.minutes, { count: formatNumber(answer.readingMinutes, lang) }),
      ]
    : [t[question.difficulty], t.unanswered];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
