import type { Lang } from "@/domain/localized";
import type { Dictionary } from "@/i18n";

export interface VisualProps {
  lang: Lang;
  t: Dictionary["player"];
}
