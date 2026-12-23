import { z } from "zod";

export const LANGS = ["en", "bn"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

export function isLang(value: unknown): value is Lang {
  return LANGS.some((lang) => lang === value);
}

export const localizedTextSchema = z.strictObject({
  en: z.string().trim().min(1),
  bn: z.string().trim().min(1),
});

export type LocalizedText = z.infer<typeof localizedTextSchema>;

/** The same shape with every `{ en, bn }` pair collapsed to a plain string. */
export type Localize<T> = T extends LocalizedText
  ? string
  : T extends readonly (infer Item)[]
    ? Localize<Item>[]
    : T extends object
      ? { [Key in keyof T]: Localize<T[Key]> }
      : T;

function isLocalizedText(value: object): value is LocalizedText {
  return (
    Object.keys(value).length === 2 &&
    "en" in value &&
    "bn" in value &&
    typeof value.en === "string" &&
    typeof value.bn === "string"
  );
}

function resolve(value: unknown, lang: Lang): unknown {
  if (Array.isArray(value)) return value.map((item) => resolve(item, lang));
  if (value === null || typeof value !== "object") return value;
  if (isLocalizedText(value)) return value[lang];
  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [key, resolve(entry, lang)]),
  );
}

/** Picks one language out of a content tree, so the browser never receives both. */
export function localize<T>(value: T, lang: Lang): Localize<T> {
  return resolve(value, lang) as Localize<T>;
}
