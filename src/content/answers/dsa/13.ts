import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import type { LocalizedText } from "@/domain/localized";
import { cite } from "../../sources";
import { array, frame, map, range, text, trace, vars, type Marks } from "../builders";

const FOUND = text("Triplets found", "পাওয়া triplet");

/** Puts negative numbers in brackets, so that a sum stays readable. */
const term = (value: number) => (value < 0 ? `(${value})` : String(value));

/** Runs sort plus two pointers and records every sum that is checked. */
function record(input: number[]): FrameInput[] {
  const nums = [...input].sort((a, b) => a - b);
  const n = nums.length;
  const found: string[] = [];
  const panels = (marks: Marks, pointers: Record<string, number>, sum: number | string) => [
    array(nums, { marks, pointers }),
    vars({ sum }, sum === "–" ? [] : ["sum"]),
    map(FOUND, found.map((triplet, index) => [index + 1, triplet] as const)),
  ];
  const frames = [
    frame(
      text("Sort first", "আগে সাজিয়ে নিই"),
      text(
        `Sorted, [${input.join(", ")}] becomes [${nums.join(", ")}]. Equal values now stand side by side.`,
        `[${input.join(", ")}] সাজালে হয় [${nums.join(", ")}]। একই মানগুলো এখন পাশাপাশি।`,
      ),
      panels({}, {}, "–"),
    ),
  ];

  for (let first = 0; first + 2 < n && nums[first] <= 0; first++) {
    if (first > 0 && nums[first] === nums[first - 1]) {
      frames.push(
        frame(
          text(`Skip the second ${nums[first]}`, `পরের ${nums[first]} বাদ`),
          text(
            `${nums[first]} has already been the first number. Starting with it again would only repeat the same triplets.`,
            `${nums[first]} একবার প্রথম সংখ্যা হয়ে গেছে। আবার তাকে দিয়ে শুরু করলে একই triplet-ই ফিরে আসবে।`,
          ),
          panels({ muted: range(0, first - 1), warn: [first] }, { first }, "–"),
        ),
      );
      continue;
    }
    let left = first + 1;
    let right = n - 1;
    while (left < right) {
      const [a, b, c] = [nums[first], nums[left], nums[right]];
      const sum = a + b + c;
      const equation = `${a} + ${term(b)} + ${term(c)} = ${sum}`;
      const at = { left, right };
      let title: LocalizedText;
      let body: LocalizedText;
      if (sum < 0) {
        title = text("Too small, move left", "কম হলো, left সরাই");
        body = text(
          `${equation}. Even with ${c}, the largest number still available, ${b} cannot bring the sum up to 0. So \`left\` moves past it.`,
          `${equation}। হাতে থাকা সবচেয়ে বড় সংখ্যা ${c}-কে নিয়েও ${b} দিয়ে 0 হলো না। তাই \`left\` তাকে পার হয়ে যায়।`,
        );
        left++;
      } else if (sum > 0) {
        title = text("Too large, move right", "বেশি হলো, right সরাই");
        body = text(
          `${equation}. Even with ${b}, the smallest number still available, ${c} keeps the sum above 0. So \`right\` moves past it.`,
          `${equation}। হাতে থাকা সবচেয়ে ছোট সংখ্যা ${b}-কে নিলেও ${c}-এর জন্য যোগফল 0-এর বেশি থাকে। তাই \`right\` তাকে পার হয়ে যায়।`,
        );
        right--;
      } else {
        found.push(`[${a}, ${b}, ${c}]`);
        left++;
        right--;
        let skipped = 0;
        while (left < right && nums[left] === nums[left - 1]) {
          left++;
          skipped++;
        }
        title = text(`Found [${a}, ${b}, ${c}]`, `পেলাম [${a}, ${b}, ${c}]`);
        body =
          skipped > 0
            ? text(
                `${equation}. Both pointers move in, and \`left\` also jumps over the equal ${b}, which would give the same triplet.`,
                `${equation}। দুটি pointer-ই ভেতরে আসে। \`left\` পাশের একই মান ${b}-ও পার হয়, নইলে একই triplet আবার আসত।`,
              )
            : text(
                `${equation}. With ${a} and ${b} fixed, only ${c} completes the sum, so both pointers move in.`,
                `${equation}। ${a} আর ${b} ঠিক থাকলে 0 বানাতে পারে শুধু ${c}। তাই দুটি pointer-ই ভেতরে আসে।`,
              );
      }
      frames.push(
        frame(
          title,
          body,
          panels(
            {
              muted: [...range(0, first - 1), ...range(first + 1, at.left - 1), ...range(at.right + 1, n - 1)],
              window: range(at.left + 1, at.right - 1),
              [sum === 0 ? "done" : "active"]: [first, at.left, at.right],
            },
            { first, ...at },
            sum,
          ),
        ),
      );
    }
  }
  frames.push(
    frame(
      found.length === 1 ? text("One triplet", "একটি triplet") : text(`${found.length} triplets`, `${found.length}টি triplet`),
      text(
        "No starting number is left. Nothing was found twice, so there is nothing to clean up.",
        "শুরু করার মতো আর কোনো সংখ্যা নেই। কোনোটিই দুবার আসেনি, তাই পরে আর বাছাই করতে হয় না।",
      ),
      panels({}, {}, "–"),
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Sort the array, then fix the first number of the triplet and look for two others to its right that add up to its negative. Since the rest is sorted, two pointers find those pairs in one pass: move the left pointer when the sum is too small and the right pointer when it is too large. To avoid duplicate triplets, skip a value that was already used in the same position. That is O(n²) time overall. For 3,000 elements this means about 4.5 million steps, not the 4.5 billion that three loops would need.",
    "আগে array সাজিয়ে নিন। তারপর triplet-এর প্রথম সংখ্যাটি ঠিক করে তার ডানে এমন দুটি সংখ্যা খুঁজুন, যাদের যোগফল প্রথমটির ঠিক উল্টো। বাকি অংশ সাজানো, তাই two pointers দিয়ে একবার ঘুরেই জোড়াগুলো পাওয়া যায়: যোগফল কম হলে left সরান, বেশি হলে right। একই triplet যেন দুবার না আসে, সেজন্য একই জায়গায় আগে ব্যবহার করা মান বাদ দিয়ে যান। মোট সময় O(n²)। ৩,০০০ element-এ সেটি প্রায় ৪৫ লাখ ধাপ, তিনটি loop চালালে লাগত প্রায় ৪৫০ কোটি।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "Find every set of three numbers from the array that add up to zero, and report each set once.",
            "array থেকে তিনটি করে সংখ্যা নিয়ে যতভাবে শূন্য বানানো যায়, সবগুলো বের করতে হবে। তবে একই তিনটি সংখ্যা একবারের বেশি দেখানো যাবে না।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Three different positions.** One element cannot be used twice, but two equal values at different positions can both be used. That is how `[-2, -2, 4]` appears in the sample.",
              "**তিনটি আলাদা অবস্থান।** একই element দুবার নেওয়া যাবে না। তবে একই মান দুই জায়গায় থাকলে দুটিই নেওয়া যায়। উদাহরণে `[-2, -2, 4]` এভাবেই এসেছে।",
            ),
            text(
              "**Unique by value.** `[-2, -1, 3]` can be built with either −2, but it counts as one triplet.",
              "**মানের হিসাবে আলাদা।** দুটি −2-এর যেকোনোটি দিয়ে `[-2, -1, 3]` বানানো যায়, কিন্তু সেটি একটিই triplet।",
            ),
            text(
              "**Up to 3,000 elements.** Three nested loops would check about 4.5 billion triplets. The limit is small enough for O(n²).",
              "**সর্বোচ্চ ৩,০০০ element।** তিনটি loop চালালে প্রায় ৪৫০ কোটি triplet দেখতে হয়। সীমাটি দেখেই বোঝা যায়, O(n²) হলে চলবে।",
            ),
          ],
        },
        {
          type: "example",
          input: "nums = [3, -2, 0, -1, -2, 4, -3]",
          output: "[[-3, -1, 4], [-3, 0, 3], [-2, -2, 4], [-2, -1, 3]]",
          text: text(
            "There are four answers. The order of the triplets, and of the numbers inside them, does not matter. This solution returns them sorted as a side effect.",
            "উত্তর চারটি। triplet-গুলো কোন ক্রমে আছে, বা ভেতরের সংখ্যাগুলো কোন ক্রমে, তাতে কিছু যায় আসে না। এই সমাধানে সেগুলো এমনিতেই সাজানো অবস্থায় আসে।",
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
              title: text("Three loops and a set", "তিনটি loop আর একটি set"),
              text: text(
                "Try every triplet, sort its three numbers, and put it in a set to remove repeats. Correct, but O(n³).",
                "সব triplet দেখুন, ভেতরের তিনটি সংখ্যা সাজিয়ে set-এ রাখুন, তাহলে একই জিনিস দুবার থাকবে না। উত্তর ঠিক, কিন্তু সময় O(n³)।",
              ),
            },
            {
              title: text("Reduce it to a problem you know", "চেনা একটি সমস্যায় নামিয়ে আনুন"),
              text: text(
                "Fix the first number a. Now you need two numbers that add up to −a. That is the pair-sum question, asked once for every a.",
                "প্রথম সংখ্যা a ঠিক করে ফেলুন। এখন দরকার এমন দুটি সংখ্যা, যাদের যোগফল −a। এটি তো জোড়া খোঁজার সেই পরিচিত প্রশ্ন, শুধু প্রতিটি a-র জন্য একবার করে।",
              ),
            },
            {
              title: text("Sort, because it pays twice", "সাজিয়ে নিন, লাভ দুদিকেই"),
              text: text(
                "In a sorted array two pointers solve pair-sum in O(n) without extra memory. Sorting also puts equal values next to each other, which makes duplicates easy to skip. The O(n log n) cost disappears next to O(n²).",
                "সাজানো array-তে two pointers দিয়ে O(n)-এ জোড়া পাওয়া যায়, বাড়তি memory ছাড়াই। আবার একই মানগুলো পাশাপাশি চলে আসে, তাই বাদ দেওয়াও সহজ। O(n²)-এর পাশে সাজানোর O(n log n) খরচ চোখেই পড়ে না।",
              ),
            },
            {
              title: text("Move the pointer that cannot succeed", "যার আর আশা নেই, তাকে সরান"),
              text: text(
                "If the sum is negative, the left number failed even with the largest partner, so drop it. If the sum is positive, the right number failed even with the smallest partner, so drop that one. No valid pair is ever thrown away.",
                "যোগফল ঋণাত্মক মানে, সবচেয়ে বড় সঙ্গী পেয়েও বাঁ দিকের সংখ্যাটি পারেনি। তাকে বাদ দিন। ধনাত্মক মানে, সবচেয়ে ছোট সঙ্গী নিয়েও ডান দিকেরটি বেশি হয়ে গেছে। তখন সেটি বাদ। এভাবে কোনো ঠিক জোড়া হারায় না।",
              ),
            },
            {
              title: text("Skip repeats at both levels", "দুই জায়গাতেই পুনরাবৃত্তি বাদ দিন"),
              text: text(
                "Skip a first number equal to the previous first number. After a match, move `left` past equal values. The third number then takes care of itself, because the first two decide it.",
                "আগের প্রথম সংখ্যার সমান হলে সেই প্রথম সংখ্যা বাদ। মিল পাওয়ার পর `left`-কে একই মানগুলো পার করিয়ে দিন। তৃতীয়টি নিয়ে ভাবতে হয় না, কারণ প্রথম দুটি ঠিক হলে সেটিও ঠিক হয়ে যায়।",
              ),
            },
          ],
        },
        trace(
          text("One fixed number, two moving pointers", "একটি সংখ্যা স্থির, দুটি pointer সচল"),
          {
            active: text("the three numbers being added", "যে তিনটি সংখ্যা যোগ হচ্ছে"),
            window: text("still possible partners", "এখনো সঙ্গী হতে পারে"),
            done: text("sum is zero", "যোগফল শূন্য"),
            muted: text("ruled out for this first number", "এই প্রথম সংখ্যার জন্য বাতিল"),
            warn: text("repeated first number", "প্রথম সংখ্যা আবার একই"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record([3, -2, 0, -1, -2, 4, -3]) },
            { id: "repeats", label: text("Many repeats", "অনেক পুনরাবৃত্তি"), frames: record([2, 0, -2, 0, 2]) },
          ],
        ),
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
              "**Comparing with the wrong neighbour:** skip a first number when it equals the one **before** it. If you compare with the one after it, you jump over the first −2 and lose `[-2, -2, 4]`.",
              "**ভুল পাশের সঙ্গে তুলনা:** প্রথম সংখ্যাটি তার **আগেরটির** সমান হলে বাদ দিন। পরেরটির সঙ্গে মেলালে প্রথম −2-ই বাদ পড়ে যায়, আর `[-2, -2, 4]` হারিয়ে যায়।",
            ),
            text(
              "**All zeros:** `[0, 0, 0, 0, 0]` must return a single `[0, 0, 0]`. Both skip rules are needed for that.",
              "**সবই শূন্য:** `[0, 0, 0, 0, 0]` থেকে একটিই `[0, 0, 0]` আসবে। তার জন্য দুটি skip-এর নিয়মই লাগে।",
            ),
            text(
              "**Fewer than three elements:** the answer is empty. In C++, `nums.size() - 2` wraps to a huge number when the size is 0 or 1, so write the condition as `first + 2 < n`.",
              "**তিনটির কম element:** উত্তর খালি। C++-এ size 0 বা 1 হলে `nums.size() - 2` ঘুরে বিশাল একটি সংখ্যা হয়ে যায়। তাই শর্তটি লিখুন `first + 2 < n`।",
            ),
            text(
              "**Overflow:** three values near the 32-bit limit do not fit in an `int` when added. Wrapped around, such a sum could even look like zero. Add them as `long long`.",
              "**Overflow:** 32-bit সীমার কাছাকাছি তিনটি মান যোগ করলে `int`-এ আঁটে না। সীমা পেরিয়ে ঘুরে এসে ভুল যোগফলটি শূন্যের মতোও দেখাতে পারে। তাই `long long`-এ যোগ করুন।",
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
              approach: text("Sort and two pointers", "Sort ও two pointers"),
              time: "O(n²)",
              space: "O(n)",
              why: text(
                "Sorting is O(n log n). Then each first number costs one pass of at most n steps. The O(n) is a copy that keeps the caller’s array unchanged. If you may sort in place, only the O(log n) stack of a typical sort remains. The result is not counted.",
                "sort করতে O(n log n)। তারপর প্রতিটি প্রথম সংখ্যার জন্য একবার ঘোরা, বড়জোর n ধাপ। O(n) space লাগে copy-র জন্য, যাতে মূল array বদলে না যায়। মূল array-ই সাজানো গেলে থাকে শুধু sort-এর নিজের O(log n) stack। ফলাফলের জায়গা ধরা হয়নি।",
              ),
              chosen: true,
            },
            {
              approach: text("Fix one number, hash set for the pair", "একটি স্থির, জোড়ার জন্য hash set"),
              time: "O(n²) average",
              space: "O(n)",
              why: text(
                "Pair-sum with a hash set for each first number. Duplicates need extra care, and hashing is usually slower than walking through a sorted array.",
                "প্রতিটি প্রথম সংখ্যার জন্য hash set দিয়ে জোড়া খোঁজা। পুনরাবৃত্তি সামলাতে বাড়তি যত্ন লাগে, আর সাজানো array ধরে এগোনোর চেয়ে hashing সাধারণত ধীর।",
              ),
            },
            {
              approach: text("Three nested loops", "তিনটি loop"),
              time: "O(n³)",
              space: "O(1)",
              why: text(
                "Every triplet of positions is checked. The set that removes duplicates comes on top of that.",
                "অবস্থানের সব triplet দেখা হয়। একই triplet বাদ দেওয়ার set-এর জায়গা আলাদা।",
              ),
            },
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("A similar question with a different output", "প্রায় একই প্রশ্ন, কিন্তু উত্তর আলাদা"),
          text: text(
            "Some versions ask for all index triplets, not unique values. With n zeros, every choice of three positions is then an answer, so the output alone has O(n³) entries. Check which version you were given before you quote O(n²).",
            "কোথাও কোথাও আলাদা মান নয়, index-এর সব triplet চাওয়া হয়। তখন n-টি শূন্য থাকলে যেকোনো তিনটি অবস্থানই উত্তর, মানে শুধু ফলাফলই O(n³) মাপের। O(n²) বলার আগে দেখে নিন কোনটি চাওয়া হয়েছে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Fixing one element turns a three-number problem into a two-number problem.",
      "একটি element স্থির করলে তিন সংখ্যার সমস্যা দুই সংখ্যার সমস্যায় নেমে আসে।",
    ),
    text(
      "Two pointers are safe because each move drops a number that has already failed with its best partner.",
      "two pointers-এ ভরসা করা যায়, কারণ প্রতিবার এমন সংখ্যাই বাদ যায়, যে তার সেরা সঙ্গী নিয়েও পারেনি।",
    ),
    text(
      "Sorting makes duplicates neighbours, so you can skip them instead of collecting them in a set.",
      "সাজালে একই মান পাশাপাশি আসে। তাই set-এ জমিয়ে বাছতে হয় না, চলার পথেই বাদ দেওয়া যায়।",
    ),
    text(
      "Compare with the previous value when you skip, never with the next one.",
      "বাদ দেওয়ার সময় আগের মানের সঙ্গে মেলান, পরেরটির সঙ্গে নয়।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <algorithm>
#include <array>
#include <cstddef>
#include <iostream>
#include <vector>

// All unique triplets that sum to zero. Takes a copy, because it sorts.
std::vector<std::array<int, 3>> zeroSumTriplets(std::vector<int> nums) {
    std::sort(nums.begin(), nums.end());
    const int n = static_cast<int>(nums.size());
    std::vector<std::array<int, 3>> triplets;

    // Once the smallest number is positive, no later sum can be zero.
    for (int first = 0; first + 2 < n && nums[first] <= 0; ++first) {
        if (first > 0 && nums[first] == nums[first - 1]) {
            continue;  // this value has already been the first number
        }
        int left = first + 1;
        int right = n - 1;
        while (left < right) {
            const long long sum = static_cast<long long>(nums[first]) + nums[left] + nums[right];
            if (sum < 0) {
                ++left;
            } else if (sum > 0) {
                --right;
            } else {
                triplets.push_back({nums[first], nums[left], nums[right]});
                ++left;
                --right;
                while (left < right && nums[left] == nums[left - 1]) {
                    ++left;
                }
            }
        }
    }
    return triplets;
}

int main() {
    const auto triplets = zeroSumTriplets({3, -2, 0, -1, -2, 4, -3});

    std::cout << "[";
    for (std::size_t i = 0; i < triplets.size(); ++i) {
        const auto& [a, b, c] = triplets[i];
        std::cout << (i == 0 ? "" : ", ") << "[" << a << ", " << b << ", " << c << "]";
    }
    std::cout << "]\n";  // [[-3, -1, 4], [-3, 0, 3], [-2, -2, 4], [-2, -1, 3]]
    return 0;
}
`,
    notes: [
      text(
        "After a match only `left` skips equal values. If `right` lands on an equal value, the sum is now positive, and the normal rule moves it on.",
        "মিল পাওয়ার পর শুধু `left`-ই একই মান পার হয়। `right` একই মানে গিয়ে পড়লে যোগফল ধনাত্মক হয়ে যায়, তখন সাধারণ নিয়মেই সে সরে আসে।",
      ),
      text(
        "Casting the first operand to `long long` is enough, because the rest of the addition is then done in 64 bits too.",
        "শুধু প্রথম সংখ্যাটিকে `long long` করলেই হয়। তাহলে বাকি যোগটুকুও 64 bit-এ হয়।",
      ),
      text(
        "The condition `nums[first] <= 0` only saves time. The result is the same without it.",
        "`nums[first] <= 0` শর্তটি শুধু সময় বাঁচায়। এটি না থাকলেও ফল একই।",
      ),
    ],
  },
  references: cite("gfg-3sum", "usaco-twopointers", "cppref-sort"),
};
