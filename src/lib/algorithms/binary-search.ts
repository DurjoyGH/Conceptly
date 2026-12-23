export interface BinarySearchStep {
  low: number;
  high: number;
  /** Null once the range is empty. */
  mid: number | null;
  outcome: "go-right" | "go-left" | "found" | "missing";
}

/** Records every comparison a binary search makes on a sorted array. */
export function traceBinarySearch(values: readonly number[], target: number): BinarySearchStep[] {
  const steps: BinarySearchStep[] = [];
  let low = 0;
  let high = values.length - 1;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    if (values[mid] === target) {
      steps.push({ low, high, mid, outcome: "found" });
      return steps;
    }
    if (values[mid] < target) {
      steps.push({ low, high, mid, outcome: "go-right" });
      low = mid + 1;
    } else {
      steps.push({ low, high, mid, outcome: "go-left" });
      high = mid - 1;
    }
  }
  steps.push({ low, high, mid: null, outcome: "missing" });
  return steps;
}
