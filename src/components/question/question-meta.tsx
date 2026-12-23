import type { Lang } from "@/domain/localized";
import type { LocalizedSummary } from "@/domain/question";
import type { Dictionary } from "@/i18n";
import { fill, formatNumber } from "@/lib/format";

type MetaFields = Pick<LocalizedSummary, "kind" | "difficulty" | "readingMinutes">;

export function QuestionMeta(props: { question: MetaFields; lang: Lang; t: Dictionary["question"] }) {
  const { question, lang, t } = props;
  const items = [
    question.kind === "problem" ? t.problem : t.concept,
    t[question.difficulty],
    fill(t.minutes, { count: formatNumber(question.readingMinutes, lang) }),
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
