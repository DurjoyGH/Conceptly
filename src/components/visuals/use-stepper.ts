"use client";

import { useEffect, useState } from "react";

export interface Stepper {
  index: number;
  count: number;
  playing: boolean;
  next: () => void;
  previous: () => void;
  restart: () => void;
  togglePlay: () => void;
}

/** Position in a list of steps, moved by hand or by a timer that stops at the end. */
export function useStepper(count: number, delayMs = 2200): Stepper {
  const [index, setIndex] = useState(0);
  const [wantsPlay, setWantsPlay] = useState(false);
  const last = count - 1;
  const playing = wantsPlay && index < last;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex((current) => Math.min(current + 1, last)), delayMs);
    return () => clearTimeout(timer);
  }, [playing, index, last, delayMs]);

  const moveTo = (target: number) => {
    setWantsPlay(false);
    setIndex(Math.max(0, Math.min(target, last)));
  };

  return {
    index,
    count,
    playing,
    next: () => moveTo(index + 1),
    previous: () => moveTo(index - 1),
    restart: () => moveTo(0),
    togglePlay: () => {
      if (index === last) setIndex(0);
      setWantsPlay(!playing);
    },
  };
}
