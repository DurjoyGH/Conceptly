"use client";

import { LockKeyhole, LockKeyholeOpen } from "lucide-react";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { formatClock } from "@/lib/countdown";
import { localizeDigits } from "@/lib/format";
import { TOTAL_SECONDS, useThinkingTimer } from "./thinking-timer";

/** Small clock that stays in view while reading and links to the solution. */
export function ThinkingClock({ slug, lang, t }: { slug: string; lang: Lang; t: Dictionary["timer"] }) {
  const seconds = useThinkingTimer(slug) ?? TOTAL_SECONDS;
  const isOpen = seconds === 0;
  const Icon = isOpen ? LockKeyholeOpen : LockKeyhole;

  return (
    <a
      href="#solution"
      className="flex min-h-12 items-center gap-3 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm transition-colors hover:bg-soft"
    >
      <Icon aria-hidden size={18} strokeWidth={1.75} className="shrink-0 text-accent" />
      <span className="text-muted">{isOpen ? t.ready : t.locked}</span>
      {!isOpen && (
        <span role="timer" className="ms-auto text-lg font-semibold tabular-nums">
          {localizeDigits(formatClock(seconds), lang)}
        </span>
      )}
      <span className="sr-only">. {t.goTo}</span>
    </a>
  );
}
