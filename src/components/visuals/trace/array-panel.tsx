"use client";

import * as m from "motion/react-m";
import { useId } from "react";
import { MARK_BOX, MarkText } from "./marks";
import { PanelLabel } from "./panel-label";
import type { Cell, PanelProps } from "./types";

const BAR_HEIGHT = 120;
/** Longer text, such as whole words, may wrap to a second row. Numbers always share one. */
const isWide = (cell: Cell) => cell.value.length > 4;

export function ArrayPanel({ panel, peers, t }: PanelProps<"array">) {
  const scope = useId();
  const wide = peers.some((peer) => peer.cells.some(isWide));
  const hasNotes = peers.some((peer) => peer.cells.some((cell) => cell.note));
  const pointerRows = Math.max(
    0,
    ...peers.flatMap((peer) =>
      peer.cells.map((_, index) => peer.pointers.filter((pointer) => pointer.at === index).length),
    ),
  );
  const largest = Math.max(1, ...peers.flatMap((peer) => peer.cells.map((cell) => Number(cell.value) || 0)));

  return (
    <div>
      <PanelLabel>{panel.label}</PanelLabel>
      <ol aria-label={panel.label} className={`flex items-end gap-1 ${wide ? "flex-wrap" : ""}`}>
        {panel.cells.length === 0 && (
          <li className={`text-sm text-muted ${hasNotes ? "pb-5" : ""}`}>
            <span className="grid min-h-10 place-items-center sm:min-h-11">{t.empty}</span>
          </li>
        )}
        {panel.cells.map((cell, index) => (
          <m.li
            key={cell.id ?? index}
            layout={cell.id ? "position" : false}
            className={`text-center ${wide ? "" : "min-w-0 max-w-14 flex-1"}`}
          >
            {panel.view === "bars" && (
              <span
                aria-hidden="true"
                className={`mb-1 block rounded-t border-2 transition-colors duration-300 ${MARK_BOX[cell.mark ?? "plain"]}`}
                style={{ height: Math.max(4, ((Number(cell.value) || 0) / largest) * BAR_HEIGHT) }}
              />
            )}
            {panel.showIndex && (
              <span aria-hidden="true" className="block font-label text-xs leading-5 text-muted">
                {index}
              </span>
            )}
            <span
              className={`grid min-h-10 place-items-center rounded-md border-2 font-mono text-[0.8125rem] font-medium tabular-nums transition-colors duration-300 sm:min-h-11 sm:text-[0.9375rem] ${wide ? "px-2" : ""} ${MARK_BOX[cell.mark ?? "plain"]}`}
            >
              <span>
                {cell.value === "" ? "\u00a0" : cell.value}
                <MarkText mark={cell.mark} />
              </span>
            </span>
            {hasNotes && <span className="block min-h-5 font-label text-xs leading-5 text-ink">{cell.note}</span>}
            {pointerRows > 0 && (
              <span className="flex flex-col items-center font-label text-xs leading-4 text-ink" style={{ minHeight: `${pointerRows}rem` }}>
                {panel.pointers
                  .filter((pointer) => pointer.at === index)
                  .map((pointer) => (
                    <m.span key={pointer.label} layoutId={`${scope}-${pointer.label}`} className="whitespace-nowrap font-semibold text-brand-text">
                      {pointer.label}
                    </m.span>
                  ))}
              </span>
            )}
          </m.li>
        ))}
      </ol>
    </div>
  );
}
