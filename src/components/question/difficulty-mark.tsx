import type { QuestionSummary } from "@/domain/answer";
import type { Dictionary } from "@/i18n";

const LEVEL = { easy: 1, intermediate: 2, challenging: 3 } as const;

/** One to three bars with the word beside them, so it reads without the drawing. */
export function DifficultyMark(props: { difficulty: QuestionSummary["difficulty"]; t: Dictionary["question"] }) {
  const { difficulty, t } = props;
  return (
    <span className="inline-flex items-center gap-2">
      <svg aria-hidden="true" viewBox="0 0 16 14" className="h-3.5 w-4 shrink-0">
        {[1, 2, 3].map((bar) => (
          <rect
            key={bar}
            x={(bar - 1) * 6}
            y={14 - bar * 4 - 2}
            width={4}
            height={bar * 4 + 2}
            rx={1}
            className={bar <= LEVEL[difficulty] ? "fill-accent" : "fill-line-strong/35"}
          />
        ))}
      </svg>
      {t[difficulty]}
    </span>
  );
}
