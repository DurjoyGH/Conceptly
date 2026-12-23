"use client";

import { useState } from "react";
import type { Lang } from "@/domain/localized";
import { fill, formatNumber } from "@/lib/format";
import { Explanation } from "./explanation";
import type { VisualProps } from "./types";

const METHODS = ["Card", "Wallet", "Cash"] as const;
const FEATURES = ["Logged", "Retrying", "FraudChecked"] as const;
type Feature = (typeof FEATURES)[number];

interface Copy {
  legend: string;
  features: Record<Feature, string>;
  inheritance: string;
  composition: string;
  classes: string;
  none: string;
  some: string;
}

const COPY: Record<Lang, Copy> = {
  en: {
    legend: "Any payment may also need",
    features: { Logged: "Logging", Retrying: "Retry", FraudChecked: "Fraud check" },
    inheritance: "Inheritance: one class per combination",
    composition: "Composition: small parts you combine",
    classes: "{count} classes",
    none: "With no extra features both designs look the same. Add a feature and compare the counts.",
    some: "Inheritance needs {many} classes because every combination is a new type. Composition needs {few}, and you choose the parts when you create the object.",
  },
  bn: {
    legend: "যেকোনো payment-এ আরও লাগতে পারে",
    features: { Logged: "Logging", Retrying: "Retry", FraudChecked: "Fraud check" },
    inheritance: "Inheritance: প্রতিটি সমন্বয়ে একটি class",
    composition: "Composition: ছোট ছোট অংশ জোড়া দেওয়া",
    classes: "{count}টি class",
    none: "বাড়তি feature না থাকলে দুটি design দেখতে একই। একটি feature যোগ করে সংখ্যাগুলো তুলনা করুন।",
    some: "Inheritance-এ লাগছে {many}টি class, কারণ প্রতিটি সমন্বয় একটি নতুন type। Composition-এ লাগছে {few}টি, আর কোন অংশ লাগবে তা object বানানোর সময় ঠিক করা যায়।",
  },
};

/** Every subset of the chosen features, each needing its own subclass. */
function combinations(features: readonly Feature[]): Feature[][] {
  return features.reduce<Feature[][]>(
    (sets, feature) => [...sets, ...sets.map((set) => [...set, feature])],
    [[]],
  );
}

function ClassList({ title, count, names }: { title: string; count: string; names: string[] }) {
  return (
    <div className="rounded-lg bg-soft p-4">
      <p className="text-sm text-muted">{title}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{count}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {names.map((name) => (
          <li
            key={name}
            className="animate-settle rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-xs wrap-anywhere"
          >
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ClassExplosionVisual({ lang }: VisualProps) {
  const copy = COPY[lang];
  const [chosen, setChosen] = useState<Feature[]>(["Logged"]);
  const features = FEATURES.filter((feature) => chosen.includes(feature));
  const subclasses = combinations(features).flatMap((set) =>
    METHODS.map((method) => `${set.join("")}${method}`),
  );
  const parts = [...METHODS, ...features];
  const count = (value: number) => fill(copy.classes, { count: formatNumber(value, lang) });

  const toggle = (feature: Feature) =>
    setChosen((current) =>
      current.includes(feature) ? current.filter((item) => item !== feature) : [...current, feature],
    );

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm text-muted">{copy.legend}</legend>
        <div className="flex flex-wrap gap-2">
          {FEATURES.map((feature) => (
            <label
              key={feature}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line-strong px-3 text-sm font-medium hover:bg-soft"
            >
              <input
                type="checkbox"
                checked={chosen.includes(feature)}
                onChange={() => toggle(feature)}
                className="size-4 accent-brand"
              />
              {copy.features[feature]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 md:grid-cols-2">
        <ClassList title={copy.inheritance} count={count(subclasses.length)} names={subclasses} />
        <ClassList title={copy.composition} count={count(parts.length)} names={parts} />
      </div>
      <Explanation lines="[--lines:5] sm:[--lines:2]">
        {features.length === 0
          ? copy.none
          : fill(copy.some, {
              many: formatNumber(subclasses.length, lang),
              few: formatNumber(parts.length, lang),
            })}
      </Explanation>
    </div>
  );
}
