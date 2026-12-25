import "server-only";
import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import type { CodeLanguage } from "@/domain/answer";

export interface HighlightedToken {
  text: string;
  light?: string;
  dark?: string;
}
export type HighlightedLine = HighlightedToken[];

let highlighter: Promise<HighlighterCore> | undefined;

function getHighlighter(): Promise<HighlighterCore> {
  highlighter ??= createHighlighterCore({
    themes: [import("shiki/themes/github-light-high-contrast.mjs"), import("@shikijs/themes/github-dark-default")],
    langs: [
      import("shiki/langs/cpp.mjs"),
      import("shiki/langs/sql.mjs"),
      import("shiki/langs/javascript.mjs"),
      import("shiki/langs/typescript.mjs"),
      import("shiki/langs/java.mjs"),
      import("shiki/langs/python.mjs"),
      import("shiki/langs/json.mjs"),
      import("shiki/langs/http.mjs"),
      import("shiki/langs/yaml.mjs"),
      import("shiki/langs/docker.mjs"),
    ],
    engine: createJavaScriptRegexEngine(),
  });
  return highlighter;
}

/** Returns coloured tokens rather than HTML, so React renders code as text and never as markup. */
export async function highlightCode(code: string, language: CodeLanguage): Promise<HighlightedLine[]> {
  const shiki = await getHighlighter();
  const lines = shiki.codeToTokensWithThemes(code.trimEnd(), {
    lang: language,
    themes: { light: "github-light-high-contrast", dark: "github-dark-default" },
  });
  return lines.map((line) =>
    line.map((token) => ({
      text: token.content,
      light: token.variants.light?.color,
      dark: token.variants.dark?.color,
    })),
  );
}
