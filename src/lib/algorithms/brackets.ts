const OPENING_FOR: Readonly<Record<string, string>> = { ")": "(", "]": "[", "}": "{" };

export interface BracketStep {
  /** Position being read, or the string length for the final check. */
  index: number;
  action: "push" | "pop" | "mismatch" | "nothing-open" | "all-closed" | "left-open";
  /** The stack after this step, bottom first. */
  stack: string[];
}

export function isBracketString(input: string): boolean {
  return /^[()[\]{}]*$/.test(input);
}

/** Records what a stack does while checking a string made only of brackets. */
export function traceBrackets(input: string): BracketStep[] {
  const steps: BracketStep[] = [];
  const stack: string[] = [];

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    const opening = OPENING_FOR[char];
    if (opening === undefined) {
      stack.push(char);
      steps.push({ index, action: "push", stack: [...stack] });
      continue;
    }
    if (stack.at(-1) !== opening) {
      const action = stack.length === 0 ? "nothing-open" : "mismatch";
      steps.push({ index, action, stack: [...stack] });
      return steps;
    }
    stack.pop();
    steps.push({ index, action: "pop", stack: [...stack] });
  }
  steps.push({
    index: input.length,
    action: stack.length === 0 ? "all-closed" : "left-open",
    stack: [...stack],
  });
  return steps;
}
