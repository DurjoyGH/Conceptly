"use client";

import { useEffect, useState } from "react";
import { primaryButton } from "@/components/ui/button-styles";
import { RichText } from "@/components/ui/rich-text";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { formatClock } from "@/lib/countdown";
import { localizeDigits } from "@/lib/format";
import type { RevealedSolution } from "@/server/queries";
import { CodeBlock } from "./code-block";
import { TOTAL_SECONDS, useThinkingTimer } from "./thinking-timer";

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; solution: RevealedSolution };

async function fetchSolution(slug: string, lang: Lang, signal: AbortSignal): Promise<RevealedSolution> {
  const response = await fetch(`/api/v1/questions/${encodeURIComponent(slug)}/solution?lang=${lang}`, { signal });
  if (!response.ok) throw new Error(`Solution request failed with ${response.status}`);
  const body: { data: RevealedSolution } = await response.json();
  return body.data;
}

interface SolutionProps {
  slug: string;
  lang: Lang;
  t: Dictionary["timer"];
  code: Dictionary["code"];
}

function RevealedCode({ slug, lang, t, code }: SolutionProps) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchSolution(slug, lang, controller.signal).then(
      (solution) => setState({ status: "ready", solution }),
      () => {
        if (!controller.signal.aborted) setState({ status: "error" });
      },
    );
    return () => controller.abort();
  }, [slug, lang, attempt]);

  if (state.status === "loading") {
    return (
      <p role="status" className="grid min-h-64 place-items-center rounded-xl bg-soft text-muted">
        {t.loading}
      </p>
    );
  }
  if (state.status === "error") {
    const retry = () => {
      setState({ status: "loading" });
      setAttempt((count) => count + 1);
    };
    return (
      <div role="alert" className="grid min-h-64 place-content-center justify-items-center gap-4 rounded-xl bg-soft p-6 text-center">
        <p>{t.error}</p>
        <button type="button" onClick={retry} className={primaryButton}>
          {t.retry}
        </button>
      </div>
    );
  }
  return (
    <div className="animate-settle space-y-6">
      <CodeBlock title="solution.cpp" code={state.solution.code} lines={state.solution.lines} t={code} />
      <div>
        <h3 className="text-lg font-semibold">{t.notes}</h3>
        <ul className="reading mt-2 list-disc space-y-2 ps-6 marker:text-accent">
          {state.solution.notes.map((note) => (
            <li key={note}>
              <RichText>{note}</RichText>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Keeps the reference solution closed for the thinking period, then loads it. */
export function SolutionPanel(props: SolutionProps) {
  const { slug, lang, t } = props;
  const seconds = useThinkingTimer(slug) ?? TOTAL_SECONDS;
  const isOpen = seconds === 0;

  return (
    <>
      <p role="status" className="sr-only">
        {isOpen ? t.announceReady : ""}
      </p>
      {isOpen ? (
        <RevealedCode {...props} />
      ) : (
        <div className="grid min-h-64 place-content-center justify-items-center rounded-xl bg-soft p-6 text-center">
          <p className="text-muted">{t.locked}</p>
          <p role="timer" className="mt-1 text-6xl font-semibold leading-tight tabular-nums">
            {localizeDigits(formatClock(seconds), lang)}
          </p>
          <div aria-hidden="true" className="mt-4 h-1.5 w-56 max-w-full overflow-hidden rounded-full bg-line">
            <div
              className="h-full origin-left rounded-full bg-accent"
              style={{ transform: `scaleX(${1 - seconds / TOTAL_SECONDS})` }}
            />
          </div>
          <p className="mt-5 max-w-md text-[0.9375rem] text-muted">{t.lockedText}</p>
        </div>
      )}
    </>
  );
}
