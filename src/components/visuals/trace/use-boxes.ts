"use client";

import { useEffect, useRef, useState } from "react";

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export const middleX = (box: Box) => (box.left + box.right) / 2;
export const middleY = (box: Box) => (box.top + box.bottom) / 2;

/**
 * Measures every `data-box` element inside a container, so an SVG layer can draw lines between
 * real, wrapping text boxes. `signature` changes when the content does.
 */
export function useBoxes(signature: string) {
  const ref = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<{ width: number; height: number; boxes: ReadonlyMap<string, Box> } | null>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const elements = [...container.querySelectorAll<HTMLElement>("[data-box]")];
    const observer = new ResizeObserver(() => {
      const origin = container.getBoundingClientRect();
      const boxes = elements.map((element): [string, Box] => {
        const rect = element.getBoundingClientRect();
        return [
          element.dataset.box ?? "",
          {
            left: rect.left - origin.left,
            right: rect.right - origin.left,
            top: rect.top - origin.top,
            bottom: rect.bottom - origin.top,
          },
        ];
      });
      setLayout({ width: origin.width, height: origin.height, boxes: new Map(boxes) });
    });
    observer.observe(container);
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [signature]);

  return [ref, layout] as const;
}
