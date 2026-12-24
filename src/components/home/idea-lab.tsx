"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Simulation } from "@/components/visuals/registry";
import { CATEGORY_LOOK } from "@/config/category-look";
import type { CategorySlug } from "@/domain/category";
import type { Lang } from "@/domain/localized";
import type { SimulationId } from "@/domain/visual";
import type { Dictionary } from "@/i18n";

type IdeaId = keyof Dictionary["home"]["ideas"] & SimulationId;

const IDEAS: readonly { id: IdeaId; category: CategorySlug }[] = [
  { id: "binary-search", category: "dsa" },
  { id: "payment-dispatch", category: "oop" },
  { id: "retry-timeline", category: "system-design" },
  { id: "sql-joins", category: "database-design" },
  { id: "jwt-inspector", category: "web-security" },
  { id: "token-bucket", category: "api-devops" },
];

const loadMotion = () => import("@/components/visuals/trace/motion-features").then((module) => module.default);

/** One working diagram per category, behind a set of tabs. Each diagram downloads when it is opened. */
export function IdeaLab({ lang, t, label }: { lang: Lang; t: Dictionary; label: string }) {
  const scope = useId();
  const tabs = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<IdeaId>("binary-search");
  const idea = t.home.ideas[selected];

  const moveWithKeys = (event: KeyboardEvent, index: number) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (index + step + IDEAS.length) % IDEAS.length;
    setSelected(IDEAS[next].id);
    tabs.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[next]?.focus();
  };

  return (
    <LazyMotion features={loadMotion} strict>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
        <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
          <div
            ref={tabs}
            role="tablist"
            aria-label={label}
            className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-1 overflow-x-auto px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:py-6"
          >
            {IDEAS.map(({ id, category }, index) => {
              const isSelected = id === selected;
              return (
                <button
                  key={id}
                  id={`${scope}-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`${scope}-panel`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={(event) => {
                    setSelected(id);
                    // On a phone the row scrolls, and the tab may be cut off at the edge.
                    event.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
                  }}
                  onKeyDown={(event) => moveWithKeys(event, index)}
                  className={`relative shrink-0 snap-start rounded-t-xl px-4 py-3 text-start transition-colors lg:rounded-e-none lg:rounded-s-xl lg:py-3.5 ${
                    isSelected ? "text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {isSelected && (
                    <m.span
                      layoutId={`${scope}-tab`}
                      className="absolute inset-0 rounded-t-xl bg-surface lg:rounded-e-none lg:rounded-s-xl"
                    />
                  )}
                  <span className="relative block whitespace-nowrap font-medium leading-6">{t.home.ideas[id].title}</span>
                  <span className="relative block whitespace-nowrap font-label text-sm leading-5 text-muted">
                    {CATEGORY_LOOK[category].short[lang]}
                  </span>
                </button>
              );
            })}
          </div>
          <div
            key={selected}
            id={`${scope}-panel`}
            role="tabpanel"
            aria-labelledby={`${scope}-${selected}`}
            className="min-h-[34rem] min-w-0 rounded-2xl rounded-ss-none bg-surface p-4 sm:p-8 lg:rounded-ss-2xl"
          >
            <div className="animate-settle">
              <p className="mb-6 max-w-2xl text-lg leading-relaxed">{idea.text}</p>
              <Simulation id={selected} lang={lang} t={t.player} />
            </div>
          </div>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
