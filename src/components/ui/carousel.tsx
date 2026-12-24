"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Dictionary } from "@/i18n";

/**
 * A row that scrolls sideways and snaps to its items. Touch, trackpad and Tab
 * work without this script. The buttons and the progress line are additions.
 */
export function Carousel(props: {
  label: string;
  heading: ReactNode;
  t: Dictionary["carousel"];
  /** Change it when the items are replaced, so the new row starts from its first item. */
  itemsKey?: string;
  children: ReactNode;
}) {
  const { label, heading, t, itemsKey, children } = props;
  const scroller = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = () => {
    const row = scroller.current;
    if (!row) return;
    const room = row.scrollWidth - row.clientWidth;
    const start = row.scrollLeft < 8;
    const end = row.scrollLeft > room - 8;
    setEdge((current) => (current.start === start && current.end === end ? current : { start, end }));
    if (bar.current) {
      const shown = row.clientWidth / row.scrollWidth;
      const position = room > 0 ? row.scrollLeft / room : 0;
      bar.current.style.transform = `translateX(${position * (1 - shown) * 100}%) scaleX(${shown})`;
    }
  };
  useEffect(() => {
    const row = scroller.current;
    if (!row) return;
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    // The items can get their size after the row does, for example when a font arrives.
    for (const item of row.children) observer.observe(item);
    return () => observer.disconnect();
  }, [itemsKey]);

  const move = (direction: 1 | -1) => {
    const row = scroller.current;
    if (!row) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({ left: direction * row.clientWidth * 0.75, behavior: calm ? "auto" : "smooth" });
  };
  const button =
    "grid size-11 place-items-center rounded-lg border border-line-strong bg-surface transition-colors hover:bg-soft aria-disabled:cursor-default aria-disabled:border-line aria-disabled:text-muted aria-disabled:opacity-60 aria-disabled:hover:bg-surface";

  return (
    <div role="group" aria-label={label}>
      <div className="gutter flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0 flex-1 basis-80">{heading}</div>
        <div className={`gap-2 ${edge.start && edge.end ? "hidden" : "hidden sm:flex"}`}>
          <button type="button" aria-label={t.previous} aria-disabled={edge.start} onClick={() => move(-1)} className={button}>
            <ChevronLeft aria-hidden size={18} strokeWidth={1.75} />
          </button>
          <button type="button" aria-label={t.next} aria-disabled={edge.end} onClick={() => move(1)} className={button}>
            <ChevronRight aria-hidden size={18} strokeWidth={1.75} />
          </button>
        </div>
      </div>
      <ul key={itemsKey} ref={scroller} onScroll={measure} className="gutter-snap no-scrollbar flex [view-timeline-name:--row] snap-x snap-proximity overflow-x-auto pb-8 pt-8">
        {children}
      </ul>
      <div className={`gutter ${edge.start && edge.end ? "invisible" : ""}`}>
        <span aria-hidden="true" className="block h-0.5 overflow-hidden rounded bg-line-strong/30">
          <span ref={bar} className="block h-full origin-left bg-brand" />
        </span>
      </div>
    </div>
  );
}
