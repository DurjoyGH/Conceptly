export const BASE62_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export interface Base62Step {
  value: number;
  quotient: number;
  remainder: number;
  char: string;
}

/** Repeated division by 62. Read the characters from the last step to the first. */
export function traceBase62(id: number): Base62Step[] {
  if (!Number.isSafeInteger(id) || id < 0) throw new RangeError("id must be a non-negative integer");
  const steps: Base62Step[] = [];
  let value = id;
  do {
    const quotient = Math.floor(value / 62);
    const remainder = value % 62;
    steps.push({ value, quotient, remainder, char: BASE62_ALPHABET[remainder] });
    value = quotient;
  } while (value > 0);
  return steps;
}

export function toBase62(id: number): string {
  return traceBase62(id)
    .map((step) => step.char)
    .reverse()
    .join("");
}
