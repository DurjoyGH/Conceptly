import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, text, trace, vars } from "../builders";

interface Search {
  /** The search looks for the first element that is at least this large. */
  value: number;
  low: number;
  high: number;
}

/** Draws the elements that are still unknown, plus whatever has been found so far. */
function panels(nums: number[], { value, low, high }: Search, found: number[], mid?: number, changed: string[] = []) {
  return [
    array(nums, {
      marks: {
        muted: [...range(0, low - 1), ...range(high, nums.length - 1)],
        window: range(low, high - 1),
        done: found,
        ...(mid !== undefined && { active: [mid] }),
      },
      pointers: { low, high, ...(mid !== undefined && { mid }) },
    }),
    vars({ value, low, high }, changed),
  ];
}

/** Finds the first element that is at least `value`, one frame per comparison. */
function searchBoundary(nums: number[], value: number, found: number[], frames: FrameInput[]): number {
  let low = 0;
  let high = nums.length;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    const seen = nums[mid];
    if (seen >= value) {
      high = mid;
      frames.push(
        frame(
          text(`${seen} ≥ ${value}, so high moves`, `${seen} ≥ ${value}, তাই high সরবে`),
          text(
            `The middle is index ${mid}, and its value ${seen} is large enough. The boundary is here or further left, so high moves to ${mid}.`,
            `মাঝখানে index ${mid}, মান ${seen}। এটি যথেষ্ট বড়, তাই boundary হয় এখানেই, নয়তো আরও বাঁয়ে। high চলে এল ${mid}-এ।`,
          ),
          panels(nums, { value, low, high }, found, mid, ["high"]),
        ),
      );
    } else {
      low = mid + 1;
      frames.push(
        frame(
          text(`${seen} < ${value}, so low moves`, `${seen} < ${value}, তাই low সরবে`),
          text(
            `The middle is index ${mid}, and its value ${seen} is too small. The boundary must be to its right, so low moves to ${low}.`,
            `মাঝখানে index ${mid}, মান ${seen}। এটি ছোট, তাই boundary আছে এর ডানে কোথাও। low চলে গেল ${low}-এ।`,
          ),
          panels(nums, { value, low, high }, found, mid, ["low"]),
        ),
      );
    }
  }
  return low;
}

/** Runs both searches and records the state after every comparison. */
function record(nums: number[], target: number): FrameInput[] {
  const size = nums.length;
  const next = target + 1;
  const frames = [
    frame(
      text(`Where do the ${target}s begin?`, `${target} কোথা থেকে শুরু?`),
      text(
        `First search: find the first value that is ${target} or more. Everything between low and high is still unknown. high starts at ${size}, one past the end.`,
        `প্রথম search: ${target} বা তার চেয়ে বড় প্রথম মানটি খুঁজব। low থেকে high-এর আগে পর্যন্ত সবই এখনো অজানা। high শুরু হয় ${size} থেকে, মানে শেষ index-এর ঠিক পরে।`,
      ),
      panels(nums, { value: target, low: 0, high: size }, []),
    ),
  ];

  const first = searchBoundary(nums, target, [], frames);
  if (first === size || nums[first] !== target) {
    frames.push(
      frame(
        text(`${target} is not there`, `${target} নেই`),
        text(
          `low and high meet at index ${first}, where the value is ${nums[first]}, not ${target}. So the array has no ${target}, and the answer is [-1, -1]. No second search is needed.`,
          `low আর high মিলেছে index ${first}-এ, কিন্তু সেখানে আছে ${nums[first]}, ${target} নয়। মানে array-তে ${target} নেই, উত্তর [-1, -1]। দ্বিতীয় search আর লাগবে না।`,
        ),
        panels(nums, { value: target, low: first, high: first }, []),
        "error",
      ),
    );
    return frames;
  }
  frames.push(
    frame(
      text(`The first ${target} is at index ${first}`, `প্রথম ${target} আছে index ${first}-এ`),
      text(
        `low and high have met at ${first}, so nothing is unknown any more. The second search looks for the first value that is ${next} or more, again over the whole array.`,
        `low আর high মিলেছে ${first}-এ, অজানা আর কিছু নেই। এবার দ্বিতীয় search: পুরো array-তে ${next} বা তার চেয়ে বড় প্রথম মানটি খুঁজব।`,
      ),
      panels(nums, { value: target, low: first, high: first }, [first]),
      "success",
    ),
  );

  const afterLast = searchBoundary(nums, next, [first], frames);
  const last = afterLast - 1;
  frames.push(
    frame(
      text(`The last ${target} is at index ${last}`, `শেষ ${target} আছে index ${last}-এ`),
      afterLast === size
        ? text(
            `No value is ${next} or more, so the search ends at ${size}, one past the end. The last ${target} sits just before that. The answer is [${first}, ${last}].`,
            `${next} বা তার চেয়ে বড় কোনো মানই নেই, তাই search থেমেছে ${size}-এ, শেষ index-এর ঠিক পরে। শেষ ${target} তার এক ঘর আগে। উত্তর [${first}, ${last}]।`,
          )
        : text(
            `The first value that is ${next} or more is at index ${afterLast}. The last ${target} sits just before it. The answer is [${first}, ${last}].`,
            `${next} বা তার চেয়ে বড় প্রথম মানটি আছে index ${afterLast}-এ। শেষ ${target} তার এক ঘর আগে। উত্তর [${first}, ${last}]।`,
          ),
      panels(nums, { value: next, low: afterLast, high: afterLast }, range(first, last)),
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Run binary search twice, and search for a boundary instead of a value. The first search finds the first element that is at least `target`. If that element is missing or is not `target`, return `[-1, -1]`. The second search finds the first element that is at least `target + 1`, and the last `target` sits one place before it. Each search halves the range no matter how many duplicates there are, so the total is O(log n) time and O(1) space.",
    "binary search চালাব দুবার, তবে কোনো মান খুঁজতে নয়, একটি boundary খুঁজতে। প্রথমবার বের করব `target` বা তার চেয়ে বড় প্রথম element-টি। সেখানে কিছু না থাকলে বা `target` না থাকলে return করব `[-1, -1]`। দ্বিতীয়বার বের করব `target + 1` বা তার চেয়ে বড় প্রথম element, শেষ `target` থাকে ঠিক তার এক ঘর আগে। duplicate যতই থাকুক, প্রতি ধাপে range অর্ধেক হয়। তাই মোট সময় O(log n), space O(1)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "The array is sorted, so all copies of the target stand next to each other in one block. You need the two ends of that block.",
            "array সাজানো, তাই target-এর সব কপি পাশাপাশি এক জায়গায় থাকে। আপনাকে বের করতে হবে সেই অংশের দুই মাথা।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Two positions, not one.** Ordinary binary search stops at any copy of the target. It does not tell you whether that copy is the first, the last or one in the middle.",
              "**একটি নয়, দুটি index চাই।** সাধারণ binary search target-এর যেকোনো একটি কপি পেলেই থেমে যায়। সেটি প্রথম, শেষ, না মাঝের কোনোটি, তা বলে না।",
            ),
            text(
              "**O(log n) even when every element is the target.** This condition is there to rule out one tempting shortcut, which we will look at below.",
              "**সব element target হলেও O(log n)।** একটি লোভনীয় shortcut আটকাতেই এই শর্ত। shortcut-টি কী, একটু পরেই দেখব।",
            ),
            text(
              "**The target may be absent.** Then the answer is `[-1, -1]`, not the place where it would have been.",
              "**target না-ও থাকতে পারে।** তখন উত্তর `[-1, -1]`। থাকলে কোথায় থাকত, সেটি উত্তর নয়।",
            ),
          ],
        },
        {
          type: "example",
          input: "nums = [2, 4, 4, 4, 7, 9], target = 4",
          output: "[1, 3]",
          text: text(
            "The 4s fill indices 1, 2 and 3, so the block starts at 1 and ends at 3. If there were only one 4, both numbers would be the same.",
            "4 আছে index 1, 2 আর 3-এ। তাই শুরু 1-এ, শেষ 3-এ। 4 মাত্র একটি থাকলে দুটি সংখ্যাই এক হতো।",
          ),
        },
      ],
    },
    {
      id: "approach",
      title: text("How to think about it", "যেভাবে ভাবতে হবে"),
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: text("See why the shortcut fails", "shortcut-টি কোথায় আটকায়"),
              text: text(
                "The tempting plan is to find any 4 with binary search, then walk left and right until the 4s end. With three copies that is fine. With 100,000 copies you walk over all of them, so the worst case is O(n).",
                "প্রথমেই মাথায় আসে: binary search দিয়ে যেকোনো একটি 4 খুঁজি, তারপর বাঁয়ে-ডানে হেঁটে দেখি 4 কোথায় শেষ। তিনটি কপি থাকলে সমস্যা নেই। কিন্তু ১,০০,০০০টি কপি থাকলে সবগুলোর ওপর দিয়েই হাঁটতে হবে, অর্থাৎ worst case O(n)।",
              ),
            },
            {
              title: text("Ask a question that changes its answer only once", "এমন প্রশ্ন করুন, যার উত্তর একবারই বদলায়"),
              text: text(
                "Ask every element: are you at least 4? For `[2, 4, 4, 4, 7, 9]` the answers are no, yes, yes, yes, yes, yes. Because the array is sorted, the answers change from no to yes only once. The first yes is the first 4, and binary search can find that change without caring about duplicates.",
                "প্রতিটি element-কে জিজ্ঞেস করুন: আপনি কি 4 বা তার চেয়ে বড়? `[2, 4, 4, 4, 7, 9]`-এর উত্তর: না, হ্যাঁ, হ্যাঁ, হ্যাঁ, হ্যাঁ, হ্যাঁ। array সাজানো বলে “না” থেকে “হ্যাঁ” হয় একবারই। প্রথম “হ্যাঁ”-টিই প্রথম 4। এই বদলের জায়গাটিই boundary, আর duplicate থাকলেও binary search সেটি খুঁজে পায়।",
              ),
            },
            {
              title: text("Do not stop when you see the target", "target দেখলেই থামবেন না"),
              text: text(
                "When the middle element says yes, it may be the first yes, but there could be another one to its left. So keep it as a candidate and continue left with `high = mid`. When it says no, it can never be the answer, so skip it with `low = mid + 1`.",
                "মাঝের element “হ্যাঁ” বললে সেটিই প্রথম “হ্যাঁ” হতে পারে, আবার তার বাঁয়েও আরেকটি থাকতে পারে। তাই তাকে হাতে রেখেই বাঁয়ে যান: `high = mid`। আর “না” বললে সেটি কখনোই উত্তর নয়, তাই তাকে বাদ দিয়ে এগোন: `low = mid + 1`।",
              ),
            },
            {
              title: text("Reuse the same search for the other end", "একই search দিয়ে অন্য মাথাটিও বের করুন"),
              text: text(
                "The values are whole numbers, so the first element that is at least 5 comes right after the last 4. Search for `target + 1` and subtract one from the result.",
                "মানগুলো পূর্ণসংখ্যা, তাই 5 বা তার চেয়ে বড় প্রথম element-টি থাকে শেষ 4-এর ঠিক পরে। `target + 1` দিয়ে একই search চালান, তারপর ফল থেকে এক বাদ দিন।",
              ),
            },
          ],
        },
        trace(
          text("Two searches, two boundaries", "দুটি search, দুটি boundary"),
          {
            active: text("the middle element, and the end that moved", "মাঝের element, আর যে মাথাটি সরল"),
            window: text("still unknown", "এখনো অজানা"),
            muted: text("already known to be too small, or large enough", "ছোট না যথেষ্ট বড়, তা জানা হয়ে গেছে"),
            done: text("part of the answer", "উত্তরের অংশ"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record([2, 4, 4, 4, 7, 9], 4) },
            { id: "all-equal", label: text("Every element is 4", "সবগুলোই 4"), frames: record([4, 4, 4, 4, 4, 4, 4, 4], 4) },
            { id: "absent", label: text("The target is absent", "target নেই"), frames: record([2, 4, 4, 4, 7, 9], 5) },
          ],
        ),
        {
          type: "note",
          tone: "tip",
          title: text("These searches have standard names", "library-তে এই search-গুলো আগে থেকেই আছে"),
          text: text(
            "The first element that is at least `x` is called the **lower bound** of `x`. The first element greater than `x` is the **upper bound**. C++ offers them as `std::lower_bound` and `std::upper_bound`, Python as `bisect_left` and `bisect_right`. Mention them, but be ready to write the loop yourself. For values that are not whole numbers, `target + 1` makes no sense, so use the upper bound.",
            "`x` বা তার চেয়ে বড় প্রথম element-কে বলে `x`-এর **lower bound**, আর `x`-এর চেয়ে বড় প্রথম element-কে বলে **upper bound**। C++-এ এগুলো `std::lower_bound` আর `std::upper_bound`, Python-এ `bisect_left` আর `bisect_right`। ইন্টারভিউতে নামগুলো বলুন, তবে loop-টি নিজে লেখার প্রস্তুতিও রাখুন। মান পূর্ণসংখ্যা না হলে `target + 1`-এর কোনো মানে থাকে না, তখন upper bound লাগবে।",
          ),
        },
      ],
    },
    {
      id: "edge-cases",
      title: text("Edge cases to mention", "যেসব edge case বলা উচিত"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**The target is larger than everything:** the first search returns `n`, which is not a valid index. Check for that before you read the element, or you read past the end of the array.",
              "**target সবার চেয়ে বড়:** প্রথম search তখন `n` return করে, যা কোনো সঠিক index নয়। element পড়ার আগে এটি দেখে নিন, নইলে array-এর বাইরে পড়তে যাবেন।",
            ),
            text(
              "**Empty array:** the loop never runs and the result is 0, which equals the size. The same check covers it.",
              "**খালি array:** loop একবারও চলে না, ফল আসে 0, আর size-ও 0। তাই একই check-এই কাজ হয়ে যায়।",
            ),
            text(
              "**The target is the largest 32-bit integer:** `target + 1` overflows an `int`. Compute it as `long long`.",
              "**target সবচেয়ে বড় 32-bit সংখ্যা:** `target + 1` তখন `int`-এ আঁটে না, overflow হয়। হিসাবটি `long long`-এ করুন।",
            ),
            text(
              "**One copy only:** both searches lead to the same index, so `[3, 3]` is a correct answer for a target that appears once at index 3.",
              "**মাত্র একটি কপি:** দুই মাথাই তখন এক জায়গায়। target শুধু index 3-এ থাকলে উত্তর `[3, 3]`, আর সেটিই ঠিক।",
            ),
          ],
        },
      ],
    },
    {
      id: "complexity",
      title: text("Time and space complexity", "Time ও space complexity"),
      blocks: [
        {
          type: "complexity",
          rows: [
            {
              approach: text("Two boundary searches", "দুবার boundary খোঁজা"),
              time: "O(log n)",
              space: "O(1)",
              why: text(
                "Each comparison removes at least half of the unknown range, whatever the values are. For a million elements that is at most 20 comparisons per search, 40 in total.",
                "মান যা-ই হোক, প্রতিটি তুলনায় অজানা অংশের অন্তত অর্ধেক বাদ যায়। দশ লাখ element থাকলেও প্রতি search-এ লাগে বড়জোর ২০টি তুলনা, দুবারে ৪০টি।",
              ),
              chosen: true,
            },
            {
              approach: text("Find one copy, then walk outwards", "একটি খুঁজে দুই দিকে হাঁটা"),
              time: "O(log n + k)",
              space: "O(1)",
              why: text(
                "Here k is the number of copies of the target. When every element is the target, k = n and this becomes O(n), which the question forbids.",
                "এখানে k হলো target-এর কপির সংখ্যা। সব element target হলে k = n, তখন সময় দাঁড়ায় O(n)। প্রশ্নে এটিই মানা করা আছে।",
              ),
            },
            {
              approach: text("Scan from left to right", "বাঁ থেকে ডানে সব দেখা"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "Simple and correct, but it ignores the fact that the array is sorted.",
                "সহজ, উত্তরও ঠিক। কিন্তু array যে সাজানো, সেই সুবিধাটি কাজে লাগে না।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "With duplicates, search for a boundary, not for the value itself.",
      "duplicate থাকলে মানটি নয়, boundary খুঁজুন।",
    ),
    text(
      "Binary search works on any yes/no question whose answer changes only once along the array.",
      "array ধরে এগোলে যে হ্যাঁ/না প্রশ্নের উত্তর একবারই বদলায়, তার ওপরই binary search চালানো যায়।",
    ),
    text(
      "The end of one block is the start of the next, so one function finds both positions.",
      "একটি অংশ যেখানে শেষ, পরেরটি সেখানেই শুরু। তাই একটি function দিয়েই দুই মাথা পাওয়া যায়।",
    ),
    text(
      "A boundary search can return `n`. Check that before reading the array.",
      "boundary খোঁজার ফল `n`-ও হতে পারে। array পড়ার আগে সেটি দেখে নিন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <iostream>
#include <vector>

// Returns the index of the first element that is >= value,
// or nums.size() when every element is smaller.
int firstAtLeast(const std::vector<int>& nums, long long value) {
    int low = 0;
    int high = static_cast<int>(nums.size());  // One past the end is a possible result.

    while (low < high) {
        const int mid = low + (high - low) / 2;
        if (nums[mid] >= value) {
            high = mid;  // mid could be the first one, so keep it.
        } else {
            low = mid + 1;  // mid is too small.
        }
    }
    return low;
}

// Returns {first, last} for target, or {-1, -1} when it is absent.
std::vector<int> findRange(const std::vector<int>& nums, int target) {
    const int first = firstAtLeast(nums, target);
    if (first == static_cast<int>(nums.size()) || nums[first] != target) {
        return {-1, -1};
    }
    const int afterLast = firstAtLeast(nums, static_cast<long long>(target) + 1);
    return {first, afterLast - 1};
}

int main() {
    const std::vector<int> nums = {2, 4, 4, 4, 7, 9};
    const std::vector<int> positions = findRange(nums, 4);
    std::cout << "[" << positions[0] << ", " << positions[1] << "]\n";  // [1, 3]
    return 0;
}
`,
    notes: [
      text(
        "`high` is one past the last unknown index. The loop always ends, because `mid` is smaller than `high`, so both branches shrink the range.",
        "`high` থাকে শেষ অজানা index-এর ঠিক পরে। `mid` সবসময় `high`-এর চেয়ে ছোট, তাই দুই দিকেই range ছোট হয়, আর loop একসময় থামবেই।",
      ),
      text(
        "`low + (high - low) / 2` gives the same middle as `(low + high) / 2`, but the sum cannot overflow on very large arrays.",
        "`low + (high - low) / 2` আর `(low + high) / 2` একই মাঝখান দেয়। তবে প্রথমটিতে খুব বড় array-তেও যোগফল overflow করে না।",
      ),
      text(
        "`value` is a `long long`, so `target + 1` is safe even when `target` is the largest `int`.",
        "`value` রাখা হয়েছে `long long`-এ। তাই `target` সবচেয়ে বড় `int` হলেও `target + 1` নিরাপদ।",
      ),
    ],
  },
  references: cite("cpalgo-binary-search", "gfg-first-last", "cppref-lower-bound", "py-bisect", "google-binsearch-bug"),
};
