"use client";

import { animate, useMotionValue, useMotionValueEvent } from "motion/react";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Paper } from "@/components/ui/paper";
import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { buildSearchTree, searchPath } from "@/lib/algorithms/search-tree";
import { fill, formatNumber } from "@/lib/format";

const VALUES = [4, 9, 12, 17, 21, 26, 31, 35, 42, 48, 53, 60, 67, 74, 88];
const FIRST_TARGET = 53;
/** Where each number starts, in hundredths of the drawing's width. Placed by hand so the links cross. */
const TANGLED = [
  [71, 12], [24, 57], [88, 36], [47, 8], [9, 31], [61, 63], [34, 25], [79, 58],
  [15, 10], [55, 35], [30, 41], [93, 13], [45, 52], [8, 60], [67, 27],
] as const;
const TREE = buildSearchTree(VALUES);
const POINTS = new Map(
  TREE.map(({ value, order, depth }) => [
    value,
    { from: TANGLED[order], to: [((order + 0.5) / VALUES.length) * 100, 8 + depth * 18.5] as const },
  ]),
);
const LINKS = TREE.flatMap(({ value, parent }) => (parent === null ? [] : [{ value, parent }]));

/** How far each letter strays: right, down (in em) and turned (in degrees). */
const STRAY = [
  [-0.03, 0.1, -9], [0.03, -0.12, 8], [-0.02, 0.09, 6], [0.04, 0.15, -12], [0, -0.1, -7],
  [0.03, 0.12, 11], [-0.03, -0.09, -10], [0.04, 0.11, 7], [0.02, -0.07, 12],
] as const;

type Variables = CSSProperties & Record<`--${string}`, number>;

export function ClarityHero(props: { lang: Lang; t: Dictionary["home"]; children: ReactNode }) {
  const { lang, t, children } = props;
  const sliderId = useId();
  const root = useRef<HTMLElement>(null);
  const lines = useRef<SVGGElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const intro = useRef<{ stop: () => void } | null>(null);
  const clear = useMotionValue(0);
  const [isClear, setIsClear] = useState(false);
  const [target, setTarget] = useState(FIRST_TARGET);
  const path = searchPath(TREE, target);

  // Runs on every animation frame, so it writes to the page directly instead of rendering again.
  const draw = (amount: number) => {
    root.current?.style.setProperty("--clear", String(amount));
    if (slider.current) slider.current.value = String(Math.round(amount * 100));
    LINKS.forEach(({ value, parent }, index) => {
      const line = lines.current?.children[index];
      const [start, end] = [parent, value].map((number) => {
        const { from, to } = POINTS.get(number)!;
        return [from[0] + (to[0] - from[0]) * amount, from[1] + (to[1] - from[1]) * amount];
      });
      line?.setAttribute("x1", String(start[0]));
      line?.setAttribute("y1", String(start[1]));
      line?.setAttribute("x2", String(end[0]));
      line?.setAttribute("y2", String(end[1]));
    });
    setIsClear(amount > 0.75);
  };
  useMotionValueEvent(clear, "change", draw);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      clear.set(1);
      return;
    }
    intro.current = animate(clear, 1, { delay: 0.9, duration: 2, ease: [0.22, 1, 0.36, 1] });
    return () => intro.current?.stop();
  }, [clear]);

  const drag = (percent: number) => {
    intro.current?.stop();
    clear.set(percent / 100);
  };
  const number = (value: number) => formatNumber(value, lang);
  const caption = isClear
    ? fill(t.stage.clearText, { n: target, count: number(path.length), path: path.join(" → ") })
    : fill(t.stage.tangledText, { n: target });
  const { before, tangled, middle, clear: clearWord } = t.headline;

  return (
    <section
      ref={root}
      style={{ "--clear": 0 } as Variables}
      className="relative overflow-x-clip border-b border-line lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
    >
      <div className="px-4 pb-10 pt-10 sm:px-6 sm:pt-14 lg:self-center lg:py-16 lg:pe-10 lg:ps-[max(1.5rem,calc(100%-34.5rem))]">
        <h1 className="text-[clamp(3.25rem,15vw,5.5rem)] font-semibold leading-[1.02] tracking-[-0.03em] lg:text-[clamp(4.5rem,7.4vw,7rem)] lang-bn:leading-[1.25] lang-bn:tracking-normal">
          <span className="sr-only">{[before, tangled.join(""), middle, clearWord].filter(Boolean).join(" ")}</span>
          <span aria-hidden="true" className="block">
            {before && <span className="block text-[0.5em] leading-[1.1] tracking-normal text-muted">{before}</span>}
            <span className="block whitespace-nowrap">
              {tangled.map((letter, index) => {
                const [dx, dy, turn] = STRAY[index];
                return (
                  <span key={index} className="loose-letter" style={{ "--dx": dx, "--dy": dy, "--turn": turn } as Variables}>
                    {letter}
                  </span>
                );
              })}
            </span>
            <span className="block">
              <span className="text-[0.5em] tracking-normal text-muted">{middle} </span>
              <span className="text-brand-text">{clearWord}</span>
            </span>
          </span>
        </h1>
        {children}
      </div>

      <div className="graph-paper relative border-t border-line bg-surface px-3 pb-8 pt-8 sm:px-6 lg:flex lg:min-h-[38rem] lg:flex-col lg:justify-center lg:border-s lg:border-t-0 lg:px-10 lg:py-10">
        <div className="mx-auto w-full max-w-xl">
          <div role="group" aria-label={t.stage.label} className="clarity-stage">
            <svg aria-hidden="true" viewBox="0 0 100 72" className="absolute inset-0 size-full overflow-visible">
              <g ref={lines}>
                {LINKS.map(({ value, parent }) => {
                  const lit = isClear && path.includes(value) && path.includes(parent);
                  const [start, end] = [POINTS.get(parent)!.from, POINTS.get(value)!.from];
                  return (
                    <line
                      key={value}
                      x1={start[0]}
                      y1={start[1]}
                      x2={end[0]}
                      y2={end[1]}
                      strokeWidth={lit ? 1 : 0.4}
                      className={`transition-[stroke,stroke-width] duration-300 ${lit ? "stroke-accent" : "stroke-line-strong"}`}
                    />
                  );
                })}
              </g>
            </svg>
            {TREE.map(({ value }) => {
              const { from, to } = POINTS.get(value)!;
              const look =
                value === target
                  ? "border-brand bg-brand text-on-brand"
                  : isClear && path.includes(value)
                    ? "border-accent bg-accent-soft text-ink"
                    : "border-line-strong bg-surface text-ink hover:border-brand-text hover:bg-brand-soft";
              return (
                <button
                  key={value}
                  type="button"
                  aria-label={fill(t.stage.find, { n: value })}
                  aria-pressed={value === target}
                  onClick={() => setTarget(value)}
                  style={{ "--fx": from[0], "--fy": from[1], "--tx": to[0], "--ty": to[1] } as Variables}
                  className={`clarity-node grid place-items-center rounded-full border-2 font-mono text-[0.8125rem] font-medium tabular-nums transition-colors duration-200 focus-visible:rounded-full sm:text-base ${look}`}
                >
                  {value}
                </button>
              );
            })}
          </div>

          <div className="relative mt-5 lg:-ms-24 lg:mt-7">
            <Paper className="paper-sm [--lines:4] sm:[--lines:3]">
              <p aria-live="polite">{caption}</p>
            </Paper>
          </div>
          <div className="mt-5">
            <label htmlFor={sliderId} className="sr-only">
              {t.stage.slider}
            </label>
            <div className="flex items-center gap-3 text-[0.9375rem] font-medium">
              <span aria-hidden="true" className={isClear ? "text-muted" : "text-ink"}>
                {t.stage.confusion}
              </span>
              <input
                ref={slider}
                id={sliderId}
                type="range"
                min={0}
                max={100}
                defaultValue={0}
                onInput={(event) => drag(Number(event.currentTarget.value))}
                className="h-11 min-w-0 flex-1 cursor-grab accent-brand active:cursor-grabbing"
              />
              <span aria-hidden="true" className={isClear ? "text-brand-text" : "text-muted"}>
                {t.stage.clarity}
              </span>
            </div>
            <p className="text-sm text-muted">{t.stage.hint}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
