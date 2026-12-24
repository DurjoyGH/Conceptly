import { Fragment } from "react";

const MARKS = /(\*\*[^*]+\*\*|`[^`]+`)/g;

/** Renders `code` and **strong** marks. Anything else stays plain text, never HTML. */
export function RichText({ children }: { children: string }) {
  return children.split(MARKS).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        // Short code stays on one line. Longer code may wrap, so it never overflows a phone.
        <code
          key={index}
          className={`rounded bg-soft px-1.5 py-0.5 font-mono text-[0.86em] text-ink ${part.length <= 18 ? "whitespace-nowrap" : "wrap-anywhere"}`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}
