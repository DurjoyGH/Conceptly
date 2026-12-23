import type { Lang } from "@/domain/localized";
import { bn } from "./bn";
import { en, type Dictionary } from "./en";

const DICTIONARIES: Record<Lang, Dictionary> = { en, bn };

export function getDictionary(lang: Lang): Dictionary {
  return DICTIONARIES[lang];
}

export type { Dictionary };
