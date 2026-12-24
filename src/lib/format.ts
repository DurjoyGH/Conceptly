import type { Lang } from "@/domain/localized";

const LOCALES: Record<Lang, string> = { en: "en-US", bn: "bn-BD" };

export function formatNumber(value: number, lang: Lang): string {
  return new Intl.NumberFormat(LOCALES[lang], { useGrouping: false }).format(value);
}

/** A number with separators, for counts that can grow large. */
export function formatCount(value: number, lang: Lang): string {
  return new Intl.NumberFormat(LOCALES[lang], { maximumFractionDigits: 1 }).format(value);
}

const BENGALI_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Swaps digits inside a preformatted string, such as a clock. */
export function localizeDigits(value: string, lang: Lang): string {
  return lang === "bn" ? value.replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)]) : value;
}

/** Fills `{name}` slots in a dictionary string. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, key: string) => String(values[key] ?? slot));
}
