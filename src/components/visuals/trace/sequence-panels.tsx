"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { MARK_BOX, MarkText } from "./marks";
import { PanelLabel } from "./panel-label";
import { longest, Reserve } from "./reserve";
import type { Cell, PanelProps } from "./types";

const SLIDE = { duration: 0.25, ease: [0.22, 1, 0.36, 1] } as const;

/** Items keep their identity by value, so a queue slides forward instead of repainting. */
function keysOf(items: Cell[]): string[] {
  const seen = new Map<string, number>();
  return items.map(({ id, value }) => {
    if (id) return id;
    const count = (seen.get(value) ?? 0) + 1;
    seen.set(value, count);
    return `${value}#${count}`;
  });
}

export function StackPanel({ panel, peers, t }: PanelProps<"stack">) {
  const slots = Math.max(1, ...peers.map((peer) => peer.items.length));
  return (
    <div className="w-fit min-w-28">
      <ol
        aria-label={panel.label}
        className="flex flex-col-reverse gap-1 rounded-b-lg border-2 border-t-0 border-line-strong p-1.5"
        style={{ minHeight: `${slots * 2.5 + 0.75}rem` }}
      >
        {panel.items.length === 0 && <li className="py-1 text-center text-sm text-muted">{t.empty}</li>}
        <AnimatePresence initial={false} mode="popLayout">
          {panel.items.map((item, index) => (
            <m.li
              key={`${index}-${item.id ?? item.value}`}
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16, transition: { duration: 0.12 } }}
              transition={SLIDE}
              className={`flex min-h-9 items-center justify-center gap-2 rounded border-2 px-2 font-mono text-sm font-medium ${MARK_BOX[item.mark ?? "plain"]}`}
            >
              {item.value}
              <MarkText mark={item.mark} />
              {item.note && <span className="font-label text-xs">{item.note}</span>}
              {index === panel.items.length - 1 && <span className="font-label text-xs">{t.top}</span>}
            </m.li>
          ))}
        </AnimatePresence>
      </ol>
      <p aria-hidden="true" className="mt-1 text-center text-sm font-medium text-muted">
        {panel.label}
      </p>
    </div>
  );
}

const QUEUE_ROW = "flex min-h-10 flex-wrap items-center gap-1";
const QUEUE_ITEM = "grid min-h-9 min-w-9 place-items-center rounded border-2 px-2 font-mono text-sm font-medium";

export function QueuePanel({ panel, peers, t }: PanelProps<"queue">) {
  const keys = keysOf(panel.items);
  const fullest = longest(peers, (peer) => peer.items.map(({ value }) => value));
  return (
    <div>
      <PanelLabel>{panel.label}</PanelLabel>
      <div className="flex items-center gap-2 border-y-2 border-line-strong py-1.5">
        <span className="font-label text-xs text-muted">{t.front}</span>
        <Reserve
          className="flex-1"
          tallest={
            <div className={QUEUE_ROW}>
              {fullest.items.map(({ value }, index) => (
                <span key={index} className={QUEUE_ITEM}>
                  {value}
                </span>
              ))}
            </div>
          }
        >
          <ol aria-label={panel.label} className={`${QUEUE_ROW} self-start`}>
            {panel.items.length === 0 && <li className="text-sm text-muted">{t.empty}</li>}
            <AnimatePresence initial={false} mode="popLayout">
              {panel.items.map((item, index) => (
                <m.li
                  key={keys[index]}
                  layout
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24, transition: { duration: 0.12 } }}
                  transition={SLIDE}
                  className={`${QUEUE_ITEM} ${MARK_BOX[item.mark ?? "plain"]}`}
                >
                  <span>
                    {item.value}
                    <MarkText mark={item.mark} />
                  </span>
                </m.li>
              ))}
            </AnimatePresence>
          </ol>
        </Reserve>
        <span className="font-label text-xs text-muted">{t.back}</span>
      </div>
    </div>
  );
}

const MAP_ROW = "flex flex-wrap content-start gap-1.5";
const MAP_ENTRY = "flex min-h-9 items-center rounded border-2 font-mono text-sm";
const MAP_KEY = "px-2 font-semibold";
const MAP_VALUE = "border-s border-current/30 px-2";

export function MapPanel({ panel, peers, t }: PanelProps<"map">) {
  const fullest = longest(peers, (peer) => peer.entries.map(({ key, value }) => key + value));
  return (
    <div>
      <PanelLabel>{panel.label}</PanelLabel>
      <Reserve
        tallest={
          <div className={MAP_ROW}>
            {fullest.entries.map(({ key, value }) => (
              <div key={key} className={MAP_ENTRY}>
                <span className={MAP_KEY}>{key}</span>
                <span className={MAP_VALUE}>{value}</span>
              </div>
            ))}
          </div>
        }
      >
        <dl aria-label={panel.label} className={MAP_ROW}>
          {panel.entries.length === 0 && (
            <div>
              <dt className="sr-only">{panel.label}</dt>
              <dd className="py-1.5 text-sm text-muted">{t.empty}</dd>
            </div>
          )}
          {panel.entries.map((entry) => (
            <m.div
              key={entry.key}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SLIDE}
              className={`${MAP_ENTRY} transition-colors duration-300 ${MARK_BOX[entry.mark ?? "plain"]}`}
            >
              <dt className={MAP_KEY}>{entry.key}</dt>
              <dd className={MAP_VALUE}>
                {entry.value}
                <MarkText mark={entry.mark} />
              </dd>
            </m.div>
          ))}
        </dl>
      </Reserve>
    </div>
  );
}

const VARS_ROW = "flex flex-wrap content-start gap-x-5 gap-y-1.5 font-mono text-sm";
const VARS_VALUE = "min-w-8 rounded border-2 px-1.5 py-0.5 text-center font-medium tabular-nums";

export function VarsPanel({ panel, peers }: PanelProps<"vars">) {
  const fullest = longest(peers, (peer) => peer.items.map(({ name, value }) => name + value));
  return (
    <Reserve
      tallest={
        <div className={VARS_ROW}>
          {fullest.items.map(({ name, value }) => (
            <div key={name} className="flex items-center gap-1.5">
              <span>{name} =</span>
              <span className={VARS_VALUE}>{value}</span>
            </div>
          ))}
        </div>
      }
    >
      <dl className={VARS_ROW}>
        {panel.items.map((item) => (
          <div key={item.name} className="flex items-center gap-1.5">
            <dt className="text-muted">{item.name} =</dt>
            <dd className={`${VARS_VALUE} transition-colors duration-300 ${MARK_BOX[item.mark ?? "plain"]}`}>
              {item.value}
              <MarkText mark={item.mark} />
            </dd>
          </div>
        ))}
      </dl>
    </Reserve>
  );
}
