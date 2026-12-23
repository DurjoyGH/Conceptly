import type { CSSProperties } from "react";
import type { Dictionary } from "@/i18n";
import { fill } from "@/lib/format";
import type { HighlightedLine } from "@/server/highlight";
import { CopyButton } from "./copy-button";

export function CodeBlock(props: {
  title: string;
  code: string;
  lines: HighlightedLine[];
  t: Dictionary["code"];
}) {
  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-surface">
      <figcaption className="flex items-center justify-between gap-3 border-b border-line py-1 ps-4 pe-1 text-sm font-medium">
        {props.title}
        <CopyButton text={props.code} t={props.t} />
      </figcaption>
      <pre
        tabIndex={0}
        role="region"
        aria-label={fill(props.t.scrollLabel, { title: props.title })}
        className="overflow-x-auto p-4 font-mono text-[0.8125rem] leading-6 sm:text-sm sm:leading-7"
      >
        <code>
          {props.lines.map((line, lineIndex) => (
            <span key={lineIndex} className="block min-h-6">
              {line.map((token, tokenIndex) => (
                <span
                  key={tokenIndex}
                  className="token"
                  style={{ "--token-light": token.light, "--token-dark": token.dark } as CSSProperties}
                >
                  {token.text}
                </span>
              ))}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
