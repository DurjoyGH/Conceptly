"use client";

import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { fill, formatNumber } from "@/lib/format";
import type { VisualProps } from "./types";
import type { Stepper } from "./use-stepper";

const ICON = { size: 18, strokeWidth: 1.75, "aria-hidden": true } as const;

function IconButton(props: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={props.label}
      title={props.label}
      onClick={props.onClick}
      // aria-disabled keeps keyboard focus in place when the last step is reached.
      aria-disabled={props.disabled}
      className="grid size-11 place-items-center rounded-lg text-ink transition-colors hover:bg-soft aria-disabled:text-muted aria-disabled:opacity-50"
    >
      {props.children}
    </button>
  );
}

export function StepControls({ stepper, lang, t }: VisualProps & { stepper: Stepper }) {
  const { index, count, playing } = stepper;
  const atEnd = index === count - 1;

  return (
    <div role="group" aria-label={t.controls} className="flex flex-wrap items-center gap-1">
      <IconButton label={t.previous} onClick={stepper.previous} disabled={index === 0}>
        <ChevronLeft {...ICON} />
      </IconButton>
      <button
        type="button"
        onClick={stepper.next}
        aria-disabled={atEnd}
        className="flex h-11 items-center gap-1 rounded-lg bg-brand ps-4 pe-3 text-[0.9375rem] font-medium text-on-brand transition-colors hover:bg-brand-hover aria-disabled:bg-soft aria-disabled:text-muted"
      >
        {t.next}
        <ChevronRight {...ICON} />
      </button>
      <IconButton label={playing ? t.pause : t.play} onClick={stepper.togglePlay}>
        {playing ? <Pause {...ICON} /> : <Play {...ICON} />}
      </IconButton>
      <IconButton label={t.restart} onClick={stepper.restart} disabled={index === 0}>
        <RotateCcw {...ICON} />
      </IconButton>
      <span className="ms-auto font-label text-sm tabular-nums text-muted">
        {fill(t.step, {
          current: formatNumber(index + 1, lang),
          total: formatNumber(count, lang),
        })}
      </span>
    </div>
  );
}
