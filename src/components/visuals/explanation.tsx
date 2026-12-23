import type { ReactNode } from "react";
import { Paper } from "@/components/ui/paper";

export type Tone = "normal" | "success" | "error";

const TONES: Record<Tone, string> = {
  normal: "[--paper:var(--soft)]",
  success: "[--paper:var(--accent-soft)]",
  error: "[--paper:var(--danger-soft)]",
};

/**
 * The sentence that explains the current state. Announced politely when it
 * changes. `lines` reserves room for the longest text, so that the controls
 * below stay in place from step to step.
 */
export function Explanation(props: { tone?: Tone; title?: string; children: ReactNode; lines?: string }) {
  return (
    <div aria-live="polite">
      <Paper className={`paper-sm text-ink ${TONES[props.tone ?? "normal"]} ${props.lines ?? "[--lines:3] sm:[--lines:2]"}`}>
        {props.title && <p className="pe-4 font-semibold">{props.title}</p>}
        <div>{props.children}</div>
      </Paper>
    </div>
  );
}
