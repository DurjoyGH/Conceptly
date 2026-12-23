import { Check, Minus } from "lucide-react";
import type { ReactNode } from "react";
import { Paper } from "@/components/ui/paper";
import { RichText } from "@/components/ui/rich-text";
import { Analogy } from "@/components/visuals/analogy";
import { FlowDiagram } from "@/components/visuals/flow-diagram";
import { Visual } from "@/components/visuals/registry";
import type { Lang } from "@/domain/localized";
import type { Block, BlockOf } from "@/domain/question";
import type { Dictionary } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { getHighlightedCode } from "@/server/queries";
import { CodeBlock } from "./code-block";

function Figure({ caption, children }: { caption?: string; children: ReactNode }) {
  return (
    <figure className="rounded-xl border border-line bg-surface p-4 sm:p-6">
      {children}
      {caption && <figcaption className="mt-5 border-t border-line pt-3 text-sm text-muted">{caption}</figcaption>}
    </figure>
  );
}

function List({ block }: { block: BlockOf<"list"> }) {
  const items = block.items.map((item) => (
    <li key={item} className="ps-1">
      <RichText>{item}</RichText>
    </li>
  ));
  const shared = "reading space-y-2 ps-6 marker:text-accent";
  return block.ordered ? (
    <ol className={`${shared} list-decimal`}>{items}</ol>
  ) : (
    <ul className={`${shared} list-disc`}>{items}</ul>
  );
}

function Steps({ block, lang }: { block: BlockOf<"steps">; lang: Lang }) {
  return (
    <ol className="space-y-6">
      {block.items.map((item, index) => (
        <li key={item.title} className="grid grid-cols-[2rem_1fr] gap-x-3">
          <span aria-hidden="true" className="font-label text-2xl leading-8 text-accent">
            {formatNumber(index + 1, lang)}
          </span>
          <div>
            <h3 className="text-lg font-semibold leading-8">{item.title}</h3>
            <p className="reading">
              <RichText>{item.text}</RichText>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Table({ block }: { block: BlockOf<"table"> }) {
  return (
    <div role="region" aria-label={block.caption} tabIndex={0} className="overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full min-w-lg text-[0.9375rem]">
        <caption className="px-4 py-3 text-start font-semibold">{block.caption}</caption>
        <thead className="bg-soft">
          <tr>
            {block.headers.map((header) => (
              <th key={header} scope="col" className="px-4 py-2 text-start font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <tr key={row[0]} className="border-t border-line align-top">
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row" className="px-4 py-3 text-start font-medium">
                    <RichText>{cell}</RichText>
                  </th>
                ) : (
                  <td key={index} className="px-4 py-3">
                    <RichText>{cell}</RichText>
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Note({ block }: { block: BlockOf<"note"> }) {
  const isWarning = block.tone === "warning";
  return (
    <aside>
      <Paper className={isWarning ? "[--paper:var(--warn-soft)]" : "[--paper:var(--accent-soft)]"}>
        <p className={`pe-4 font-semibold ${isWarning ? "text-warn" : "text-accent"}`}>{block.title}</p>
        <p>
          <RichText>{block.text}</RichText>
        </p>
      </Paper>
    </aside>
  );
}

function Tradeoffs({ block }: { block: BlockOf<"tradeoffs"> }) {
  const sides = [
    { title: block.prosTitle, items: block.pros, Icon: Check, color: "text-accent" },
    { title: block.consTitle, items: block.cons, Icon: Minus, color: "text-warn" },
  ];
  return (
    <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
      {sides.map(({ title, items, Icon, color }) => (
        <div key={title}>
          <h3 className="font-semibold">{title}</h3>
          <ul className="mt-2 space-y-2">
            {items.map((item) => (
              <li key={item} className="flex gap-2">
                <Icon aria-hidden size={18} className={`mt-1 shrink-0 ${color}`} />
                <span>
                  <RichText>{item}</RichText>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Renders one piece of an answer. Adding a content type means adding one case here. */
export async function AnswerBlock({ block, lang, t }: { block: Block; lang: Lang; t: Dictionary }) {
  switch (block.type) {
    case "text":
      return (
        <p className="reading">
          <RichText>{block.text}</RichText>
        </p>
      );
    case "list":
      return <List block={block} />;
    case "steps":
      return <Steps block={block} lang={lang} />;
    case "table":
      return <Table block={block} />;
    case "note":
      return <Note block={block} />;
    case "tradeoffs":
      return <Tradeoffs block={block} />;
    case "analogy":
      return <Analogy analogy={block} t={t.visual} />;
    case "code":
      return (
        <CodeBlock
          title={block.title}
          code={block.code}
          lines={await getHighlightedCode(block.code, block.language)}
          t={t.code}
        />
      );
    case "visual":
      return (
        <Figure caption={block.caption}>
          <Visual id={block.id} lang={lang} t={t.player} />
        </Figure>
      );
    case "flow":
      return (
        <Figure>
          <FlowDiagram flow={block} lang={lang} t={t.player} />
        </Figure>
      );
  }
}
