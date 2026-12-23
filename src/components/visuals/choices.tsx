"use client";

import { useEffect, useEffectEvent, useId, useRef, type ReactNode } from "react";

export interface Choice<T extends string> {
  value: T;
  label: ReactNode;
}

/** A row of options built on native radios, so arrow keys and screen readers work as expected. */
export function Choices<T extends string>(props: {
  legend: string;
  options: readonly Choice<T>[];
  value: T | null;
  onChange: (value: T) => void;
  mono?: boolean;
}) {
  const name = useId();
  const fieldset = useRef<HTMLFieldSetElement>(null);

  // On a slow connection a reader can pick an option before React takes over.
  // The browser keeps that choice, so adopt it instead of showing the old one.
  const adoptEarlyChoice = useEffectEvent(() => {
    const checked = fieldset.current?.querySelector<HTMLInputElement>("input:checked")?.value;
    const option = props.options.find(({ value }) => value === checked);
    if (option && option.value !== props.value) props.onChange(option.value);
  });
  useEffect(() => adoptEarlyChoice(), []);

  return (
    <fieldset ref={fieldset}>
      <legend className="mb-2 text-sm text-muted">{props.legend}</legend>
      <div className="flex flex-wrap gap-2">
        {props.options.map((option) => (
          <label
            key={option.value}
            className={`flex min-h-11 cursor-pointer items-center rounded-lg border border-line-strong px-3 text-sm font-medium text-ink transition-colors hover:bg-soft has-checked:border-brand-text has-checked:bg-brand-soft has-checked:text-brand-text has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-text ${props.mono ? "font-mono" : ""}`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={props.value === option.value}
              onChange={() => props.onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
