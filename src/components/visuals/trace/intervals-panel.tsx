"use client";

import { scaleLinear } from "d3-scale";
import { MARK_SHAPE, useDescribe } from "./marks";
import { PanelLabel } from "./panel-label";
import type { PanelProps } from "./types";

const WIDTH = 360;
const ROW = 30;
const EDGE = 14;

export function IntervalsPanel({ panel, peers }: PanelProps<"intervals">) {
  const describe = useDescribe();
  const x = scaleLinear([panel.min, panel.max], [EDGE, WIDTH - EDGE]);
  const rows = Math.max(...peers.map((peer) => peer.items.length));
  const bottom = rows * ROW + 24;
  const ticks = x.ticks(Math.min(10, panel.max - panel.min));
  const summary = panel.items.map((item) =>
    describe(`${item.label ? `${item.label} ` : ""}[${item.start}, ${item.end}]`, item.mark),
  );
  if (panel.marker) summary.push(`${panel.marker.label}: ${panel.marker.at}`);

  return (
    <div>
      <PanelLabel>{panel.label}</PanelLabel>
      <svg
        role="img"
        aria-label={summary.join("; ")}
        viewBox={`0 0 ${WIDTH} ${bottom + 20}`}
        className="w-full max-w-xl"
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={x(tick)} x2={x(tick)} y1={20} y2={bottom} stroke="var(--line)" />
            <text x={x(tick)} y={bottom + 14} textAnchor="middle" fontSize={11} fill="var(--ink-muted)">
              {tick}
            </text>
          </g>
        ))}
        {panel.items.map((item, index) => {
          const style = MARK_SHAPE[item.mark ?? "plain"];
          const y = 24 + index * ROW;
          return (
            <g key={index} className="transition-opacity duration-300">
              <rect
                x={x(item.start)}
                y={y}
                width={Math.max(3, x(item.end) - x(item.start))}
                height={ROW - 8}
                rx={4}
                fill={style.fill}
                stroke={style.stroke}
                strokeWidth={style.width}
                strokeDasharray={style.dash}
                className="transition-colors duration-300"
              />
              <text
                x={(x(item.start) + x(item.end)) / 2}
                y={y + (ROW - 8) / 2 + 4}
                textAnchor="middle"
                fontSize={12}
                fontWeight={500}
                fill={style.text}
              >
                {item.label ?? `${item.start}–${item.end}`}
              </text>
            </g>
          );
        })}
        {panel.marker && (
          <g style={{ transform: `translateX(${x(panel.marker.at)}px)` }} className="transition-transform duration-300">
            <line y1={18} y2={bottom} stroke="var(--brand-text)" strokeWidth={2.5} strokeDasharray="6 3" />
            <text
              y={12}
              textAnchor={x(panel.marker.at) > WIDTH / 2 ? "end" : "start"}
              fontSize={12}
              fontWeight={600}
              fill="var(--brand-text)"
            >
              {panel.marker.label}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
