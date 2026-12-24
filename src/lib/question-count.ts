import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";
import { fill, formatNumber } from "./format";

/** How many questions a category has, and how many are answered once there are any. */
export function questionCount(
  category: { total: number; answered: number },
  lang: Lang,
  t: Pick<Dictionary["bank"], "count" | "countOnly">,
): string {
  return fill(category.answered > 0 ? t.count : t.countOnly, {
    total: formatNumber(category.total, lang),
    answered: formatNumber(category.answered, lang),
  });
}
