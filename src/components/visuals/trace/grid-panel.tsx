"use client";

import { MARK_BOX, MarkText } from "./marks";
import { PanelLabel } from "./panel-label";
import type { PanelProps } from "./types";

export function GridPanel({ panel }: PanelProps<"grid">) {
  const columns = Math.max(...panel.rows.map((row) => row.length), panel.columnLabels?.length ?? 0);
  return (
    <div>
      <PanelLabel>{panel.label}</PanelLabel>
      <table
        aria-label={panel.label}
        className="w-full table-fixed border-separate border-spacing-0.5 sm:border-spacing-1"
        style={{ maxWidth: `${columns * 3.25 + (panel.rowLabels ? 5 : 0)}rem` }}
      >
        {panel.rowLabels && (
          <colgroup>
            <col className="w-16 sm:w-20" />
          </colgroup>
        )}
        {panel.columnLabels && (
          <thead>
            <tr>
              {panel.rowLabels && <td />}
              {panel.columnLabels.map((name, index) => (
                <th key={index} scope="col" className="font-label text-xs font-normal text-muted">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {panel.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {panel.rowLabels && (
                <th scope="row" className="pe-1 text-end font-label text-xs font-normal leading-4 text-muted">
                  {panel.rowLabels[rowIndex]}
                </th>
              )}
              {row.map((cell, columnIndex) => (
                <td
                  key={columnIndex}
                  className={`h-9 rounded border-2 p-0 text-center font-mono text-xs font-medium leading-4 tabular-nums transition-colors duration-300 sm:h-10 sm:text-sm ${MARK_BOX[cell.mark ?? "plain"]}`}
                >
                  {cell.value}
                  <MarkText mark={cell.mark} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
