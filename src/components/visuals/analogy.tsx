"use client";

import { useState, type CSSProperties } from "react";
import { RichText } from "@/components/ui/rich-text";
import type { BlockOf } from "@/domain/answer";
import type { Dictionary } from "@/i18n";
import { SCENES } from "./analogy-scenes";

function partStyle(active: boolean): CSSProperties {
  return {
    color: active ? "var(--accent)" : "var(--ink-muted)",
    "--part": active ? "var(--accent-soft)" : "var(--surface)",
  } as CSSProperties;
}

export function Analogy({ analogy, t }: { analogy: BlockOf<"analogy">; t: Dictionary["visual"] }) {
  const [active, setActive] = useState(0);
  const pair = analogy.pairs[active];
  const scene = analogy.scene && SCENES[analogy.scene];

  return (
    <section aria-label={t.analogy} className="rounded-xl border border-line bg-surface p-5 sm:p-6">
      <p className="text-sm text-accent">{t.analogy}</p>
      <h3 className="mt-1 text-xl font-semibold leading-snug">{analogy.title}</h3>
      <p className="reading mt-2">
        <RichText>{analogy.text}</RichText>
      </p>
      <div className={`mt-6 grid items-center gap-6 ${scene ? "md:grid-cols-2" : ""}`}>
        {scene && (
          <svg viewBox="0 0 240 150" aria-hidden="true" className="mx-auto w-full max-w-sm" style={partStyle(false)}>
            {scene((index, children) => (
              <g key={index} style={partStyle(index === active)} className="transition-colors duration-300">
                {children}
              </g>
            ))}
          </svg>
        )}
        <div>
          <p className="mb-2 text-sm text-muted">{t.analogyHint}</p>
          <ul className="space-y-2">
            {analogy.pairs.map((item, index) => (
              <li key={item.real}>
                <button
                  type="button"
                  aria-pressed={index === active}
                  onClick={() => setActive(index)}
                  className="grid min-h-12 w-full grid-cols-2 items-center gap-3 rounded-lg border border-line-strong px-3 py-2 text-start text-sm transition-colors hover:bg-soft aria-pressed:border-accent aria-pressed:bg-accent-soft"
                >
                  <span>
                    <span className="sr-only">{t.real}: </span>
                    {item.real}
                  </span>
                  <span className="font-semibold">
                    <span className="sr-only">{t.concept}: </span>
                    <RichText>{item.concept}</RichText>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p aria-live="polite" className="mt-5 min-h-14 text-[0.9375rem]">
        <RichText>{pair.why}</RichText>
      </p>
      <p className="mt-3 border-t border-line pt-3 text-sm text-muted">
        <span className="font-semibold">{t.limit}: </span>
        <RichText>{analogy.limit}</RichText>
      </p>
    </section>
  );
}
