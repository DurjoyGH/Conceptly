"use client";

import { scaleLinear, scaleLog } from "d3-scale";
import { line } from "d3-shape";
import { useId, useState } from "react";
import type { VisualOf } from "@/domain/answer";
import type { Lang } from "@/domain/localized";
import type { GrowthCurve } from "@/domain/visual";
import { growth, OPERATIONS_PER_SECOND } from "@/lib/algorithms/growth";
import { formatCount } from "@/lib/format";
import { Choices } from "./choices";
import type { VisualProps } from "./types";

type Chart = VisualOf<"growth-chart">;

/** Each curve keeps its color, name and dash wherever it appears. */
const CURVES: Record<GrowthCurve, { name: string; color: string; dash?: string }> = {
  logarithmic: { name: "O(log n)", color: "var(--series-1)", dash: "2 4" },
  linear: { name: "O(n)", color: "var(--series-2)" },
  linearithmic: { name: "O(n log n)", color: "var(--series-3)", dash: "8 4" },
  quadratic: { name: "O(n²)", color: "var(--series-4)" },
};

interface Copy {
  size: string;
  steps: string;
  curve: string;
  axisX: string;
  axisY: string;
  time: string;
  second: string;
  units: { micro: string; milli: string; second: string; minute: string; hour: string };
}

const COPY: Record<Lang, Copy> = {
  en: {
    size: "Input size n",
    steps: "Steps",
    curve: "Growth",
    axisX: "input size n",
    axisY: "steps",
    time: "Rough time",
    second: "about 1 second",
    units: { micro: "under 1 ms", milli: "ms", second: "s", minute: "min", hour: "h" },
  },
  bn: {
    size: "Input-এর আকার n",
    steps: "ধাপ",
    curve: "বৃদ্ধি",
    axisX: "input-এর আকার n",
    axisY: "ধাপ",
    time: "আনুমানিক সময়",
    second: "প্রায় ১ সেকেন্ড",
    units: { micro: "১ ms-এর কম", milli: "ms", second: "সেকেন্ড", minute: "মিনিট", hour: "ঘণ্টা" },
  },
};

const WIDTH = 480;
const HEIGHT = 280;
const PLOT = { left: 34, right: 398, top: 14, bottom: 244 };
const MAX_N = 20;
const MAX_STEPS = 120;

function Swatch({ curve }: { curve: GrowthCurve }) {
  const { color, dash } = CURVES[curve];
  return (
    <svg aria-hidden="true" width={26} height={8} className="shrink-0">
      <line x1={1} x2={25} y1={4} y2={4} stroke={color} strokeWidth={3} strokeDasharray={dash} />
    </svg>
  );
}

function ShapeChart({ curves, lang }: { curves: GrowthCurve[]; lang: Lang }) {
  const copy = COPY[lang];
  const id = useId();
  const [n, setN] = useState(8);
  const x = scaleLinear([1, MAX_N], [PLOT.left, PLOT.right]);
  const y = scaleLinear([0, MAX_STEPS], [PLOT.bottom, PLOT.top]);
  const path = line<number>((value) => x(value));

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={id} className="flex items-baseline justify-between text-sm text-muted">
          {copy.size}
          <output htmlFor={id} className="text-lg font-semibold tabular-nums text-ink">
            {formatCount(n, lang)}
          </output>
        </label>
        <input
          id={id}
          type="range"
          min={1}
          max={MAX_N}
          value={n}
          onChange={(event) => setN(Number(event.target.value))}
          className="h-11 w-full accent-brand"
        />
      </div>
      <svg aria-hidden="true" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full">
        <defs>
          <clipPath id={`${id}-plot`}>
            <rect x={PLOT.left} y={PLOT.top} width={PLOT.right - PLOT.left + 2} height={PLOT.bottom - PLOT.top + 2} />
          </clipPath>
        </defs>
        {y.ticks(4).map((tick) => (
          <g key={tick}>
            <line x1={PLOT.left} x2={PLOT.right} y1={y(tick)} y2={y(tick)} stroke="var(--line)" />
            <text x={PLOT.left - 6} y={y(tick) + 4} textAnchor="end" fontSize={11} fill="var(--ink-muted)">
              {formatCount(tick, lang)}
            </text>
          </g>
        ))}
        {[1, 5, 10, 15, 20].map((tick) => (
          <text key={tick} x={x(tick)} y={PLOT.bottom + 16} textAnchor="middle" fontSize={11} fill="var(--ink-muted)">
            {formatCount(tick, lang)}
          </text>
        ))}
        <text x={PLOT.right} y={HEIGHT - 4} textAnchor="end" fontSize={12} fill="var(--ink-muted)">
          {copy.axisX}
        </text>
        <line x1={x(n)} x2={x(n)} y1={PLOT.top} y2={PLOT.bottom} stroke="var(--line-strong)" strokeDasharray="3 3" />
        {curves.map((curve) => {
          const style = CURVES[curve];
          const values = Array.from({ length: (MAX_N - 1) * 4 + 1 }, (_, index) => 1 + index / 4);
          const end = Math.min(growth(curve, MAX_N), MAX_STEPS);
          const exitX = curve === "quadratic" ? Math.sqrt(MAX_STEPS) : MAX_N;
          return (
            <g key={curve}>
              <path
                d={path.y((value) => y(growth(curve, value)))(values) ?? undefined}
                clipPath={`url(#${id}-plot)`}
                fill="none"
                stroke={style.color}
                strokeWidth={2.5}
                strokeDasharray={style.dash}
              />
              {growth(curve, n) <= MAX_STEPS && (
                <circle cx={x(n)} cy={y(growth(curve, n))} r={5} fill={style.color} stroke="var(--surface)" strokeWidth={2} />
              )}
              <text x={x(exitX) + 8} y={y(end) + 4} fontSize={12.5} fontWeight={500} fill="var(--ink)">
                {style.name}
              </text>
            </g>
          );
        })}
      </svg>
      <table className="w-full max-w-md text-sm">
        <thead>
          <tr className="border-b border-line text-start text-muted">
            <th scope="col" className="py-1.5 text-start font-medium">{copy.curve}</th>
            <th scope="col" className="py-1.5 text-end font-medium">{copy.steps}</th>
          </tr>
        </thead>
        <tbody>
          {curves.map((curve) => (
            <tr key={curve} className="border-b border-line">
              <th scope="row" className="flex items-center gap-2 py-1.5 font-medium">
                <Swatch curve={curve} />
                {CURVES[curve].name}
              </th>
              <td className="py-1.5 text-end font-mono tabular-nums">{formatCount(Math.round(growth(curve, n)), lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function duration(operations: number, lang: Lang): string {
  const { units } = COPY[lang];
  const seconds = operations / OPERATIONS_PER_SECOND;
  const show = (value: number, unit: string) => `${formatCount(value >= 10 ? Math.round(value) : Number(value.toFixed(1)), lang)} ${unit}`;
  if (seconds < 0.001) return units.micro;
  if (seconds < 1) return show(seconds * 1000, units.milli);
  if (seconds < 60) return show(seconds, units.second);
  if (seconds < 3600) return show(seconds / 60, units.minute);
  return show(seconds / 3600, units.hour);
}

const SIZES = ["100", "1000", "10000", "100000", "1000000"] as const;

function BudgetChart({ curves, lang }: { curves: GrowthCurve[]; lang: Lang }) {
  const copy = COPY[lang];
  const [size, setSize] = useState<(typeof SIZES)[number]>("1000");
  const n = Number(size);
  const share = scaleLog([1, 1e12], [0, 100]).clamp(true);
  const limit = share(OPERATIONS_PER_SECOND);

  return (
    <div className="space-y-5">
      <Choices
        legend={copy.size}
        options={SIZES.map((value) => ({ value, label: formatCount(Number(value), lang) }))}
        value={size}
        onChange={setSize}
      />
      <table className="w-full border-separate border-spacing-y-1.5 text-sm">
        <thead className="text-muted">
          <tr>
            <th scope="col" className="text-start font-medium">{copy.curve}</th>
            <th scope="col" className="text-end font-medium">{copy.steps}</th>
            <th scope="col" className="text-end font-medium">{copy.time}</th>
          </tr>
        </thead>
        {curves.map((curve) => {
          const operations = growth(curve, n);
          return (
            <tbody key={curve}>
              <tr>
                <th scope="row" className="text-start font-medium">{CURVES[curve].name}</th>
                <td className="text-end font-mono tabular-nums">{formatCount(Math.round(operations), lang)}</td>
                <td className="text-end font-semibold tabular-nums">{duration(operations, lang)}</td>
              </tr>
              <tr aria-hidden="true">
                <td colSpan={3}>
                  <div className="relative h-4 rounded-e bg-soft">
                    <div
                      className="h-full rounded-e transition-[width] duration-300"
                      style={{ width: `${share(operations)}%`, background: CURVES[curve].color }}
                    />
                    <span className="absolute inset-y-[-3px] border-s-2 border-dashed border-ink" style={{ left: `${limit}%` }} />
                  </div>
                </td>
              </tr>
            </tbody>
          );
        })}
      </table>
      <p aria-hidden="true" className="flex items-center gap-2 text-sm text-muted">
        <span className="h-4 border-s-2 border-dashed border-ink" /> {copy.second}
      </p>
    </div>
  );
}

/** Compares how fast different growth rates climb. */
export function GrowthChart({ chart, lang }: Pick<VisualProps, "lang"> & { chart: Chart }) {
  const View = chart.view === "shape" ? ShapeChart : BudgetChart;
  return (
    <div className="space-y-5">
      <p className="font-semibold">{chart.title}</p>
      <View curves={chart.curves} lang={lang} />
    </div>
  );
}
