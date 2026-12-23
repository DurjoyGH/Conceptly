import "server-only";
import { z } from "zod";
import { CATEGORY_SLUGS } from "@/domain/category";
import { DEFAULT_LANG, LANGS } from "@/domain/localized";
import { questionSlugSchema } from "@/domain/question";

const langQuery = z.object({ lang: z.enum(LANGS).default(DEFAULT_LANG) });
const listQuery = langQuery.extend({ category: z.enum(CATEGORY_SLUGS).optional() });
const slugParams = z.object({ slug: questionSlugSchema });

function query(request: Request): Record<string, string> {
  return Object.fromEntries(new URL(request.url).searchParams);
}

export const parseLang = (request: Request) => langQuery.parse(query(request)).lang;
export const parseListQuery = (request: Request) => listQuery.parse(query(request));
export const parseSlug = async (params: Promise<{ slug: string }>) => slugParams.parse(await params).slug;
