import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { routes } from "@/config/routes";
import type { QuestionSummary } from "@/domain/answer";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";

const linkStyle =
  "flex min-h-16 flex-col justify-center rounded-lg border border-line-strong bg-surface px-4 py-3 transition-colors hover:bg-soft";

export function QuestionPager(props: {
  previous?: QuestionSummary;
  next?: QuestionSummary;
  lang: Lang;
  t: Dictionary["question"];
}) {
  const { previous, next, lang, t } = props;
  return (
    <nav aria-label={`${t.previous}, ${t.next}`} className="grid gap-3 sm:grid-cols-2">
      {previous && (
        <Link href={routes.question(lang, previous.slug)} rel="prev" className={linkStyle}>
          <span className="flex items-center gap-1 text-sm text-muted">
            <ArrowLeft aria-hidden size={16} /> {t.previous}
          </span>
          <span lang="en" className="line-clamp-2 font-medium wrap-anywhere">
            {previous.text}
          </span>
        </Link>
      )}
      {next && (
        <Link href={routes.question(lang, next.slug)} rel="next" className={`${linkStyle} sm:col-start-2 sm:text-end`}>
          <span className="flex items-center gap-1 text-sm text-muted sm:justify-end">
            {t.next} <ArrowRight aria-hidden size={16} />
          </span>
          <span lang="en" className="line-clamp-2 font-medium wrap-anywhere">
            {next.text}
          </span>
        </Link>
      )}
    </nav>
  );
}
