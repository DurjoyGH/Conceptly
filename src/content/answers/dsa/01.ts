import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, map, range, text, trace, vars } from "../builders";

/** Runs the one-pass algorithm and records what the reader should see at each element. */
function record(nums: number[], target: number): FrameInput[] {
  const seen = new Map<number, number>();
  const frames = [
    frame(
      text("Nothing seen yet", "এখনো কিছু দেখা হয়নি"),
      text(
        `We need two elements that add up to ${target}. The map will remember each value we pass and where it was.`,
        `এমন দুটি element চাই, যাদের যোগফল ${target}। যে মানগুলো পার হয়ে যাব, সেগুলো কোথায় ছিল তা map মনে রাখবে।`,
      ),
      [array(nums, { pointers: {} }), vars({ target, "need": "–" }), map(text("Seen: value → index", "দেখা হয়েছে: মান → index"), seen)],
    ),
  ];
  for (const [i, value] of nums.entries()) {
    const need = target - value;
    const partner = seen.get(need);
    const label = text("Seen: value → index", "দেখা হয়েছে: মান → index");
    if (partner !== undefined) {
      frames.push(
        frame(
          text(`${need} is in the map`, `${need} map-এ আছে`),
          text(
            `${value} needs ${need}, and the map says ${need} was at index ${partner}. The answer is [${partner}, ${i}].`,
            `${value}-এর জোড়া হতে হবে ${need}। map বলছে, ${need} ছিল index ${partner}-এ। উত্তর [${partner}, ${i}]।`,
          ),
          [
            array(nums, { marks: { muted: range(0, i - 1), done: [partner, i] }, pointers: { i } }),
            vars({ target, need }, ["need"]),
            map(label, seen, { done: [need] }),
          ],
          "success",
        ),
      );
      return frames;
    }
    const before = [...seen];
    seen.set(value, i);
    frames.push(
      frame(
        text(`Look for ${need}`, `${need} খুঁজি`),
        text(
          `At index ${i} the value is ${value}, so its partner must be ${need}. ${before.length === 0 ? "The map is empty" : `${need} is not in the map`}, so we store ${value} and move on.`,
          `index ${i}-এ মান ${value}, তাই এর জোড়া হতে হবে ${need}। ${before.length === 0 ? "map এখন খালি" : `${need} map-এ নেই`}, তাই ${value}-কে জমা রেখে এগিয়ে যাই।`,
        ),
        [
          array(nums, { marks: { muted: range(0, i - 1), active: [i] }, pointers: { i } }),
          vars({ target, need }, ["need"]),
          map(label, seen, { active: [value] }),
        ],
      ),
    );
  }
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Walk through the array once. For each number `x`, the only useful partner is `target - x`, so ask a hash map whether that value has already appeared. If it has, return the two indices. If not, store `x` with its index and continue. That is O(n) time on average and O(n) extra space, compared with O(n²) time for checking every pair.",
    "array-টির ওপর দিয়ে একবারই যান। প্রতিটি সংখ্যা `x`-এর জোড়া হতে পারে শুধু একটিই মান, `target - x`। তাই hash map-কে জিজ্ঞেস করুন, মানটি আগে এসেছে কি না। এলে দুটি index return করুন, না এলে `x`-কে তার index-সহ জমা রেখে এগিয়ে যান। এতে গড়ে O(n) time আর O(n) বাড়তি space লাগে। সব জোড়া মিলিয়ে দেখলে লাগত O(n²) time।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You get a list of numbers and a target. Somewhere in the list are two elements that add up to the target, and you must report **where** they are, not what they are.",
            "আপনাকে কিছু সংখ্যা আর একটি target দেওয়া হলো। এর ভেতরে এমন দুটি element আছে, যাদের যোগফল ঠিক target-এর সমান। আপনাকে বলতে হবে সংখ্যা দুটি **কোথায়** আছে, সংখ্যা দুটি কী তা নয়।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Indices, not values.** If you sort the array, the original positions are lost unless you save them first.",
              "**মান নয়, index চাই।** array সাজিয়ে ফেললে আসল অবস্থান হারিয়ে যায়, যদি না আগে থেকে সেগুলো আলাদা করে রাখেন।",
            ),
            text(
              "**Two different elements.** You cannot use one element twice. With `[4, 1]` and target 8, a single 4 is not an answer. Two separate 4s would be.",
              "**দুটি আলাদা element।** একই element দুবার ধরা যাবে না। `[4, 1]` আর target 8 হলে একটিমাত্র 4 দিয়ে উত্তর হয় না। তবে আলাদা দুটি 4 থাকলে হতো।",
            ),
            text(
              "**Exactly one pair exists.** You can stop at the first match and never have to choose between answers.",
              "**ঠিক একটি জোড়াই আছে।** তাই প্রথম মিল পেলেই থামা যায়, একাধিক উত্তরের মধ্যে বাছাই করতে হয় না।",
            ),
            text(
              "**Up to 100,000 elements.** Checking every pair means about 5 billion checks in the worst case. This is the condition that rules out the obvious solution.",
              "**সর্বোচ্চ ১,০০,০০০ element।** সব জোড়া মিলিয়ে দেখতে গেলে সবচেয়ে খারাপ ক্ষেত্রে প্রায় ৫০০ কোটি বার দেখতে হয়। এই শর্তটিই সহজ সমাধানটিকে বাতিল করে দেয়।",
            ),
          ],
        },
        {
          type: "example",
          input: "nums = [4, 9, 1, 7], target = 8",
          output: "[2, 3]",
          text: text(
            "`nums[2] + nums[3]` is 1 + 7 = 8. Notice that 4 is half of 8, but there is only one 4, so it cannot pair with itself.",
            "`nums[2] + nums[3]` হলো 1 + 7 = 8। খেয়াল করুন, 4 হলো 8-এর অর্ধেক, কিন্তু 4 আছে মাত্র একটি। তাই সে নিজের সঙ্গে জোড়া বাঁধতে পারে না।",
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
              title: text("Start with the obvious solution", "সহজ সমাধানটি দিয়ে শুরু করুন"),
              text: text(
                "Take each element and compare it with every element after it. It is correct and it is O(n²). Say it out loud, because the next step comes from asking what makes it slow.",
                "প্রতিটি element ধরে তার পরের সবগুলোর সঙ্গে মিলিয়ে দেখুন। এতে উত্তর ঠিকই আসে, তবে সময় লাগে O(n²)। ইন্টারভিউতে এটি মুখে বলুন, কারণ পরের ধাপটি আসে একটি প্রশ্ন থেকে: এটি এত ধীর কেন?",
              ),
            },
            {
              title: text("Find the repeated work", "কোন কাজটি বারবার হচ্ছে?"),
              text: text(
                "The inner loop searches the array for one specific number. When you stand on `x`, only `target - x` can complete the pair. So the real question is: have I seen `target - x`?",
                "ভেতরের loop আসলে পুরো array-তে একটি নির্দিষ্ট সংখ্যাই খুঁজছে। আপনি যখন `x`-এ দাঁড়িয়ে, তখন জোড়া পূরণ করতে পারে শুধু `target - x`। তাহলে আসল প্রশ্ন দাঁড়ায়: `target - x` কি আগে দেখেছি?",
              ),
            },
            {
              title: text("Pick a structure that answers that question fast", "যে structure এই প্রশ্নের উত্তর দ্রুত দেয়, সেটি নিন"),
              text: text(
                "“Have I seen this value, and where?” is a lookup by key. A hash map does that in O(1) on average. Use the value as the key and its index as the stored data.",
                "“মানটি কি দেখেছি, দেখলে কোথায়?” এটি আসলে key দিয়ে খোঁজা। hash map গড়ে O(1) সময়ে এই কাজ করে। তাই মানটিকে key বানান, আর তার index জমা রাখুন value হিসেবে।",
              ),
            },
            {
              title: text("Check first, then store", "আগে খুঁজুন, পরে জমা রাখুন"),
              text: text(
                "If you store `x` before looking for its partner, a single 4 will find itself when the target is 8. Checking first means the map only holds earlier elements, so the two indices are always different.",
                "জোড়া খোঁজার আগেই `x`-কে জমা রাখলে target 8-এর বেলায় একটিমাত্র 4 নিজেকেই নিজের জোড়া ভেবে বসবে। আগে খুঁজলে map-এ শুধু আগের element-গুলোই থাকে, তাই index দুটি সবসময় আলাদা হয়।",
              ),
            },
          ],
        },
        trace(
          text("One pass with a hash map", "hash map নিয়ে একবারেই শেষ"),
          {
            active: text("being read or stored now", "এখন পড়া বা জমা রাখা হচ্ছে"),
            done: text("the matching pair", "মিলে যাওয়া জোড়া"),
            muted: text("already passed", "পার হয়ে এসেছি"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record([4, 9, 1, 7], 8) },
            { id: "equal-values", label: text("Two equal values", "একই মান দুবার"), frames: record([4, 6, 4], 8) },
            { id: "negatives", label: text("Negative numbers", "ঋণাত্মক সংখ্যা"), frames: record([5, -3, 11, 2, 8], -1) },
          ],
        ),
        {
          type: "note",
          tone: "tip",
          title: text("When you would not use a hash map", "কখন hash map লাগবে না"),
          text: text(
            "If the array is already sorted, two pointers do the job in O(n) time and O(1) space: start at both ends, move the left one right when the sum is too small and the right one left when it is too large. Here the array is unsorted and you need the original indices, so sorting costs O(n log n) and extra bookkeeping.",
            "array আগে থেকেই সাজানো থাকলে two pointers দিয়ে O(n) time আর O(1) space-এ কাজ হয়ে যায়: দুই প্রান্ত থেকে শুরু করুন, যোগফল ছোট হলে বাঁ দিকেরটি ডানে সরান, বড় হলে ডান দিকেরটি বাঁয়ে। কিন্তু এখানে array সাজানো নয়, আবার আসল index-ও লাগবে। সাজাতে গেলে O(n log n) সময় যাবে, index-ও আলাদা করে মনে রাখতে হবে।",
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
              "**The same value twice:** `[4, 6, 4]` with target 8 must return `[0, 2]`. Checking before storing handles it.",
              "**একই মান দুবার:** `[4, 6, 4]` আর target 8 হলে উত্তর `[0, 2]`। জমা রাখার আগে খুঁজলে এটি নিজে থেকেই ঠিক হয়ে যায়।",
            ),
            text(
              "**Negative numbers and zero:** nothing changes, because `target - x` is still one exact value. Do not skip numbers larger than the target. With negatives around, they can still be part of the answer.",
              "**ঋণাত্মক সংখ্যা ও শূন্য:** কিছুই বদলায় না, কারণ `target - x` তখনও একটিই নির্দিষ্ট মান। তবে target-এর চেয়ে বড় সংখ্যা বাদ দেবেন না। ঋণাত্মক সংখ্যা থাকলে সেটিও উত্তরের অংশ হতে পারে।",
            ),
            text(
              "**Overflow:** `target - x` can leave the 32-bit range when one is very large and the other very negative. Computing it in `long long` is safe.",
              "**Overflow:** একটি মান খুব বড় আর অন্যটি খুব ঋণাত্মক হলে `target - x` 32-bit সীমার বাইরে চলে যেতে পারে। হিসাবটি `long long`-এ করলে সমস্যা থাকে না।",
            ),
            text(
              "**No pair:** the problem promises one, but real callers break promises. Decide what to return anyway, such as an empty list.",
              "**কোনো জোড়া নেই:** প্রশ্নে বলা আছে একটি থাকবেই, কিন্তু বাস্তবে সবাই কথা রাখে না। তখন কী return হবে, যেমন খালি list, সেটি আগেই ঠিক করে নিন।",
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
              approach: text("Hash map, one pass", "Hash map, একবার ঘুরে"),
              time: "O(n) average",
              space: "O(n)",
              why: text(
                "Each element costs one lookup and one insert, both O(1) on average. In the worst case the map holds almost every element. If many keys collide, a single lookup can take O(n), so the strict worst case is O(n²).",
                "প্রতিটি element-এর জন্য একবার খোঁজা আর একবার জমা রাখা, দুটিই গড়ে O(1)। সবচেয়ে খারাপ ক্ষেত্রে প্রায় সব element-ই map-এ জমা হয়। অনেক key-তে collision হলে একটি lookup-এই O(n) লেগে যেতে পারে, তাই একদম কড়া হিসাবে worst case O(n²)।",
              ),
              chosen: true,
            },
            {
              approach: text("Sort with saved indices, then two pointers", "index রেখে sort, তারপর two pointers"),
              time: "O(n log n)",
              space: "O(n)",
              why: text(
                "Sorting dominates, and the original indices need their own copy. The guarantee does not depend on hashing, which is its one advantage.",
                "সময়ের বেশির ভাগই যায় sorting-এ, আর আসল index-এর জন্য আলাদা copy লাগে। সুবিধা একটিই: এর গতি hashing-এর ওপর নির্ভর করে না।",
              ),
            },
            {
              approach: text("Check every pair", "সব জোড়া মিলিয়ে দেখা"),
              time: "O(n²)",
              space: "O(1)",
              why: text(
                "There are n(n − 1) / 2 pairs. It needs no memory but is too slow for 100,000 elements.",
                "জোড়া আছে n(n − 1) / 2টি। বাড়তি memory লাগে না, তবে ১,০০,০০০ element-এর জন্য খুব ধীর।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Turn “find a pair” into “for this element, which exact value am I missing?”",
      "“একটি জোড়া খোঁজো” প্রশ্নটিকে বদলে নিন: “এই element-এর সঙ্গে ঠিক কোন মানটি দরকার?”",
    ),
    text(
      "A hash map trades O(n) memory for removing the inner search loop.",
      "hash map-এ O(n) memory খরচ হয়, বিনিময়ে ভেতরের খোঁজার loop-টি আর লাগে না।",
    ),
    text(
      "Look up before you insert, so an element never pairs with itself.",
      "আগে খুঁজুন, পরে জমা রাখুন। তাহলে কোনো element নিজের সঙ্গে জোড়া বাঁধবে না।",
    ),
    text(
      "If the input is already sorted, two pointers need no extra memory.",
      "input আগে থেকেই সাজানো থাকলে two pointers-এ বাড়তি memory লাগে না।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <iostream>
#include <unordered_map>
#include <vector>

// Returns the indices of the two elements that add up to target,
// or an empty vector when there is no such pair.
std::vector<int> findPair(const std::vector<int>& nums, int target) {
    std::unordered_map<long long, int> indexOf;  // value -> where we saw it
    indexOf.reserve(nums.size());

    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        const long long need = static_cast<long long>(target) - nums[i];

        // Look before storing, so an element cannot pair with itself.
        const auto partner = indexOf.find(need);
        if (partner != indexOf.end()) {
            return {partner->second, i};
        }
        indexOf[nums[i]] = i;
    }
    return {};
}

int main() {
    const std::vector<int> nums = {4, 9, 1, 7};
    const std::vector<int> pair = findPair(nums, 8);
    std::cout << "[" << pair[0] << ", " << pair[1] << "]\n";  // [2, 3]
    return 0;
}
`,
    notes: [
      text(
        "`find` returns an iterator, so one lookup tells us both whether the value exists and where it was.",
        "`find` একটি iterator return করে। তাই একবার খুঁজেই জানা যায় মানটি আছে কি না, আর থাকলে কোথায়।",
      ),
      text(
        "`need` is a `long long`, because subtracting two 32-bit numbers can overflow an `int`.",
        "`need` রাখা হয়েছে `long long`-এ, কারণ দুটি 32-bit সংখ্যার বিয়োগফল `int`-এ না-ও আঁটতে পারে।",
      ),
      text(
        "`reserve` avoids rehashing while the map grows. The algorithm is correct without it.",
        "`reserve` দিলে map বড় হওয়ার সময় বারবার rehash করতে হয় না। এটি না দিলেও algorithm ঠিকই কাজ করে।",
      ),
    ],
  },
  references: cite("gfg-two-sum", "cppref-unordered-map", "mit-lec4-hashing", "tih-hash"),
};
