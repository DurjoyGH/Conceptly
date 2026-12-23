import type { Route } from "next";
import type { CategorySlug } from "@/domain/category";
import type { Lang } from "@/domain/localized";

export const routes = {
  home: (lang: Lang) => `/${lang}` as Route,
  bank: (lang: Lang) => `/${lang}/categories` as Route,
  category: (lang: Lang, category: CategorySlug) => `/${lang}/categories/${category}` as Route,
  question: (lang: Lang, slug: string) => `/${lang}/questions/${slug}` as Route,
};
