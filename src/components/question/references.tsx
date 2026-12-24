import { ExternalLink } from "lucide-react";
import type { PublicAnswer } from "@/domain/answer";
import type { Dictionary } from "@/i18n";

/** Outside sources that were read while the answer was written. */
export function References(props: { references: PublicAnswer["references"]; t: Dictionary["question"] }) {
  return (
    <section id="references" aria-labelledby="references-title">
      <h2 id="references-title" className="text-xl font-semibold leading-snug">
        {props.t.references}
      </h2>
      <p className="mt-1 text-[0.9375rem] text-muted">{props.t.referencesText}</p>
      <ul className="mt-3 space-y-1" lang="en">
        {props.references.map(({ title, publisher, url }) => (
          <li key={url}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-8 items-baseline gap-2 text-[0.9375rem] underline-offset-4 hover:underline"
            >
              <span>
                <span className="font-medium text-brand-text">{title}</span>
                <span className="text-muted">, {publisher}</span>
              </span>
              <ExternalLink aria-hidden size={14} className="shrink-0 translate-y-0.5 text-muted" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
