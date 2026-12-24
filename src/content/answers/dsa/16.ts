import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, text, trace, vars, type Marks } from "../builders";

/** Runs the search and records two frames per round: which half is sorted, then which half stays. */
function record(nums: number[], target: number): FrameInput[] {
  let low = 0;
  let high = nums.length - 1;

  const draw = (marks: Marks, mid?: number) => [
    array(nums, { view: "bars", marks, pointers: { low, high, ...(mid !== undefined && { mid }) } }),
    vars({ target, low, high }),
  ];
  const ruledOut = () => [...range(0, low - 1), ...range(high + 1, nums.length - 1)];

  const frames = [
    frame(
      text(`Search for ${target}`, `${target} খুঁজি`),
      text(
        "If the target exists, it lies between low and high. We look at the middle, then use the half that is sorted to decide where to go.",
        "target থাকলে আছে low থেকে high-এর মধ্যেই। মাঝখানটা দেখব, তারপর যে অর্ধেক সাজানো আছে, সেটি দেখে ঠিক করব কোন দিকে যাব।",
      ),
      draw({}),
    ),
  ];

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    const middle = nums[mid];
    if (middle === target) {
      frames.push(
        frame(
          text(`Found at index ${mid}`, `পাওয়া গেল index ${mid}-এ`),
          text(
            `The middle is index ${mid}, and its value is ${target}. That is the target, so return ${mid}.`,
            `মাঝখানে index ${mid}, আর মান ${target}। এটিই target, তাই ${mid} return করি।`,
          ),
          draw({ muted: ruledOut(), done: [mid] }, mid),
          "success",
        ),
      );
      return frames;
    }

    const start = nums[low];
    const end = nums[high];
    const leftSorted = start <= middle;
    const sorted = leftSorted ? range(low, mid) : range(mid, high);
    frames.push(
      frame(
        leftSorted ? text("The left half is sorted", "বাঁ অর্ধেক সাজানো") : text("The right half is sorted", "ডান অর্ধেক সাজানো"),
        low === mid
          ? text(
              `The middle is ${middle}, not ${target}. It is also the first element of the range, so the left half holds one element, and one element is always sorted.`,
              `মাঝখানে ${middle}, ${target} নয়। range-এর প্রথম element-ও এটিই। তার মানে বাঁ অর্ধেকে আছে একটিই element, আর একটি element সবসময়ই সাজানো।`,
            )
          : leftSorted
            ? text(
                `The middle is ${middle}, not ${target}. The range starts at ${start}, which is smaller, so there is no drop between them. The left half is sorted.`,
                `মাঝখানে ${middle}, ${target} নয়। range শুরু ${start} দিয়ে, যা মাঝেরটির চেয়ে ছোট। মাঝপথে মান কোথাও হঠাৎ কমেনি, তাই বাঁ অর্ধেক সাজানো।`,
              )
            : text(
                `The middle is ${middle}, not ${target}. The range starts at ${start}, which is larger, so the drop is in the left half. The right half must be sorted.`,
                `মাঝখানে ${middle}, ${target} নয়। range শুরু ${start} দিয়ে, যা মাঝেরটির চেয়ে বড়। মান কমেছে বাঁ অর্ধেকেই, তাই ডান অর্ধেক সাজানো।`,
              ),
        draw({ muted: ruledOut(), window: sorted, active: [mid] }, mid),
      ),
    );

    const inside = leftSorted ? start <= target && target < middle : middle < target && target <= end;
    const goLeft = leftSorted === inside;
    if (goLeft) high = mid - 1;
    else low = mid + 1;
    const [from, to] = leftSorted ? [start, middle] : [middle, end];
    const move = goLeft ? `high = ${high}` : `low = ${low}`;
    frames.push(
      frame(
        inside
          ? text(`${target} fits in the sorted half`, `${target} সাজানো অর্ধেকেই থাকার কথা`)
          : text(`${target} does not fit there`, `${target} ওখানে থাকতে পারে না`),
        inside
          ? text(
              `${target} is between ${from} and ${to}, so it can only be in the sorted half. We drop everything else: ${move}.`,
              `${target} পড়ে ${from} আর ${to}-এর মাঝে। থাকলে সাজানো অর্ধেকেই থাকবে, তাই বাকি সব বাদ: ${move}।`,
            )
          : from === to
            ? text(
                `The sorted half holds only ${from}, so ${target} is not in it. We drop it and keep the other side: ${move}.`,
                `সাজানো অর্ধেকে আছে শুধু ${from}, তাই ${target} সেখানে নেই। এটি বাদ দিয়ে অন্য পাশটি রাখি: ${move}।`,
              )
            : text(
                `${target} is not between ${from} and ${to}, so it cannot be in the sorted half. We drop that half and keep the other one: ${move}.`,
                `${target} পড়ে ${from} থেকে ${to}-এর বাইরে, তাই সাজানো অর্ধেকে সে নেই। ওই অর্ধেক বাদ দিয়ে অন্যটি রাখি: ${move}।`,
              ),
        draw({ muted: ruledOut() }),
      ),
    );
  }

  frames.push(
    frame(
      text("Nothing left to check", "দেখার আর কিছু নেই"),
      text(
        `low has passed high, so every index has been ruled out. ${target} is not in the array. Return -1.`,
        `low এখন high-কে পেরিয়ে গেছে, মানে সব index-ই বাদ পড়েছে। ${target} এই array-তে নেই। -1 return করি।`,
      ),
      draw({ muted: ruledOut() }),
      "error",
    ),
  );
  return frames;
}

const SAMPLE = [15, 18, 2, 3, 6, 12];

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Use binary search with one extra question. A rotated sorted array has only one place where the values drop, so when you cut the range in the middle, at least one half has no drop and is fully sorted. Compare `nums[low]` with `nums[mid]` to see which half that is. Then check whether the target lies between the two ends of that sorted half: if it does, keep that half, otherwise keep the other one. Every round removes half of the range, so it takes O(log n) time and O(1) space, and an unrotated array needs no special case.",
    "এটি binary search-ই, সঙ্গে শুধু একটি বাড়তি প্রশ্ন। সাজানো array ঘুরিয়ে দিলে মান হঠাৎ কমে মাত্র এক জায়গায়। তাই মাঝখান দিয়ে ভাগ করলে অন্তত একটি অর্ধেক পুরোপুরি সাজানো থাকেই। কোনটি সাজানো, তা বোঝা যায় `nums[low]` আর `nums[mid]` মিলিয়ে দেখলে। এরপর দেখুন target ওই সাজানো অর্ধেকের দুই মাথার মাঝে পড়ে কি না। পড়লে সেটি রাখুন, না পড়লে অন্যটি। প্রতিবার অর্ধেক বাদ যায় বলে সময় O(log n), space O(1)। array ঘোরানো না থাকলেও একই code চলে।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "Rotating a sorted array means cutting it somewhere and swapping the two pieces. `[2, 3, 6, 12, 15, 18]` cut after 12 becomes `[15, 18, 2, 3, 6, 12]`. You get the result, not the place of the cut, and you must find one value in it.",
            "সাজানো array-কে rotate করা মানে কোনো এক জায়গায় কেটে দুই টুকরো অদলবদল করা। `[2, 3, 6, 12, 15, 18]`-কে 12-এর পরে কাটলে হয় `[15, 18, 2, 3, 6, 12]`। আপনি পাবেন শেষের array-টি, কোথায় কাটা হয়েছে তা কেউ বলবে না। এর ভেতর থেকেই একটি মান খুঁজতে হবে।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**O(log n) is required.** Checking every element is O(n), so you must keep throwing away half of the array.",
              "**O(log n) লাগবেই।** সব element দেখলে O(n) হয়ে যায়। তাই প্রতি ধাপে অর্ধেক array বাদ দিতে হবে।",
            ),
            text(
              "**The array as a whole is not sorted.** Ordinary binary search looks at the middle value and knows which way to go. Here the middle is 2 and the target is 6, but a larger value could be on either side.",
              "**পুরো array-টি সাজানো নয়।** সাধারণ binary search মাঝের মান দেখেই বুঝে যায় কোন দিকে যেতে হবে। এখানে মাঝখানে 2, target 6, অথচ 2-এর চেয়ে বড় মান দুই দিকেই আছে।",
            ),
            text(
              "**All values are distinct.** This looks like a small detail, but the solution depends on it.",
              "**সব মান আলাদা।** শুনতে সামান্য, কিন্তু পুরো সমাধানটি এর ওপরই দাঁড়িয়ে।",
            ),
            text(
              "**The array may not be rotated at all.** The same code should handle that case.",
              "**array একদম ঘোরানো না-ও থাকতে পারে।** একই code দিয়ে সেটিও সামলানো চাই।",
            ),
          ],
        },
        {
          type: "example",
          input: "nums = [15, 18, 2, 3, 6, 12], target = 6",
          output: "4",
          text: text(
            "`nums[4]` is 6. The values rise from 15 to 18, drop to 2, then rise again to 12. That single drop is the key to the solution.",
            "`nums[4]` হলো 6। মান 15 থেকে 18 পর্যন্ত বাড়ে, হঠাৎ নেমে যায় 2-এ, তারপর আবার বাড়তে বাড়তে 12। এই একটিমাত্র পতনই সমাধানের চাবিকাঠি।",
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
              title: text("Count the drops", "মান কতবার কমে, গুনে দেখুন"),
              text: text(
                "A rotated array of distinct values has at most one place where a value is followed by a smaller one. Cut the range in the middle, and that drop can be in only one half. The other half is sorted from end to end.",
                "আলাদা আলাদা মানের array যতই ঘোরান, বড় মানের পরেই ছোট মান আসে বড়জোর এক জায়গায়। মাঝখান দিয়ে ভাগ করলে সেই পতন পড়ে যেকোনো একটি অর্ধেকে। অন্য অর্ধেক তখন আগাগোড়া সাজানো।",
              ),
            },
            {
              title: text("Find the sorted half with one comparison", "এক তুলনাতেই সাজানো অর্ধেকটি চিনুন"),
              text: text(
                "If `nums[low] <= nums[mid]`, the values did not drop on the way to the middle, so the left half is sorted. Otherwise the drop is on the left, and the right half is sorted.",
                "`nums[low] <= nums[mid]` হলে মাঝখান পর্যন্ত মান কোথাও কমেনি, অর্থাৎ বাঁ অর্ধেক সাজানো। তা না হলে পতন হয়েছে বাঁ দিকেই, তাই ডান অর্ধেক সাজানো।",
              ),
            },
            {
              title: text("Decide using the sorted half only", "সিদ্ধান্ত নিন শুধু সাজানো অর্ধেক দেখে"),
              text: text(
                "A sorted half is easy to judge: the target can be inside only if it lies between the two ends. If it does, go there. If it does not, the target must be in the other half, if it exists at all. You never need to reason about the messy half.",
                "সাজানো অর্ধেক নিয়ে কথা বলা সহজ: target তার দুই মাথার মাঝে না পড়লে ভেতরে থাকার উপায় নেই। মাঝে পড়লে ওখানেই যান। না পড়লে target থাকতে পারে শুধু অন্য অর্ধেকে, যদি আদৌ থাকে। এলোমেলো অর্ধেকটি নিয়ে আপনাকে মাথাই ঘামাতে হয় না।",
              ),
            },
            {
              title: text("Repeat on what is left", "যা রইল, তাতে আবার একই কাজ"),
              text: text(
                "The part you keep is again a sorted or a rotated array, so the same argument holds in every round. If you keep a fully sorted part, the left half is sorted every time and this becomes ordinary binary search.",
                "যে অংশ রাখলেন, সেটিও হয় সাজানো, নয়তো ঘোরানো সাজানো array। তাই একই যুক্তি প্রতিবার খাটে। পুরোপুরি সাজানো অংশে চলে এলে বাঁ অর্ধেক প্রতিবারই সাজানো পাবেন, তখন এটি সাধারণ binary search হয়ে যায়।",
              ),
            },
          ],
        },
        trace(
          text("Use the sorted half to choose a side", "সাজানো অর্ধেক দেখে দিক বাছাই"),
          {
            active: text("the middle element", "মাঝের element"),
            window: text("the half that is sorted", "যে অর্ধেক সাজানো"),
            muted: text("ruled out", "বাদ পড়েছে"),
            done: text("the target", "target"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record(SAMPLE, 6) },
            { id: "missing", label: text("The target is missing", "target নেই"), frames: record(SAMPLE, 5) },
            { id: "unrotated", label: text("Not rotated", "ঘোরানো নয়"), frames: record([2, 3, 6, 12, 15, 18], 15) },
          ],
        ),
        {
          type: "note",
          tone: "warning",
          title: text("What breaks when values repeat", "একই মান বারবার এলে যা ভেঙে পড়ে"),
          text: text(
            "Compare `[3, 1, 3, 3, 3]` with `[3, 3, 3, 1, 3]`. In both, the first, middle and last values are 3, but the 1 is on different sides. One comparison cannot tell you which half is sorted. The usual fix is to move `low` and `high` inwards by one when all three are equal. That stays correct, but the worst case becomes O(n).",
            "`[3, 1, 3, 3, 3]` আর `[3, 3, 3, 1, 3]` পাশাপাশি রাখুন। দুটিতেই প্রথম, মাঝের আর শেষ মান 3, অথচ 1 আছে দুই আলাদা পাশে। কোন অর্ধেক সাজানো, এক তুলনায় তা আর বলা যায় না। সাধারণত তিনটি মান সমান হলে `low` আর `high` এক ঘর করে ভেতরে সরানো হয়। তাতে উত্তর ঠিক থাকে, কিন্তু worst case হয়ে যায় O(n)।",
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
              "**Two elements left:** the middle is then the first element, so `low` and `mid` are equal. Writing `<` instead of `<=` makes `[3, 1]` with target 1 return -1, because the code believes the right half is sorted.",
              "**দুটি element বাকি:** তখন মাঝখান মানে প্রথমটিই, অর্থাৎ `low` আর `mid` সমান। `<=`-এর জায়গায় `<` লিখলে `[3, 1]`-এ target 1 খুঁজে পাবেন না, আসবে -1। কারণ code তখন ধরে নেয় ডান অর্ধেক সাজানো।",
            ),
            text(
              "**The target is at an end of the range:** the check must include `nums[low]` on the left side and `nums[high]` on the right side. The middle has already been compared.",
              "**target range-এর একদম মাথায়:** বাঁ দিকের check-এ `nums[low]` আর ডান দিকের check-এ `nums[high]`-কেও ধরতে হবে। মাঝেরটি আগেই মিলিয়ে দেখা হয়ে গেছে।",
            ),
            text(
              "**Not rotated:** there is no drop, so the left half is always sorted. No extra branch is needed.",
              "**ঘোরানো নয়:** কোথাও পতন নেই, তাই বাঁ অর্ধেক প্রতিবারই সাজানো। আলাদা শর্ত লেখার দরকার নেই।",
            ),
            text(
              "**Empty array or one element:** with no elements `high` starts at -1 and the loop does not run. With one element, the first comparison decides.",
              "**খালি array বা একটি element:** element না থাকলে `high` শুরুই হয় -1 থেকে, loop চলে না। একটি থাকলে প্রথম তুলনাতেই উত্তর জানা যায়।",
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
              approach: text("One binary search", "একটিই binary search"),
              time: "O(log n)",
              space: "O(1)",
              why: text(
                "Each round does a few comparisons and drops the middle element together with one half. This is the worst case, not an average, and it relies on distinct values.",
                "প্রতি ধাপে কয়েকটি তুলনা, আর তাতেই মাঝের element-সহ একটি অর্ধেক বাদ। এটি গড় নয়, worst case-এর হিসাব। তবে মানগুলো আলাদা হওয়া চাই।",
              ),
              chosen: true,
            },
            {
              approach: text("Find the smallest value first, then search", "আগে সবচেয়ে ছোটটি বের করে, তারপর খোঁজা"),
              time: "O(log n)",
              space: "O(1)",
              why: text(
                "One binary search finds the drop, a second ordinary one searches the correct piece. It is two simple loops instead of one careful loop, and just as good in an interview.",
                "একটি binary search পতনের জায়গাটি বের করে, আরেকটি সাধারণ binary search ঠিক টুকরোটিতে খোঁজে। একটি সূক্ষ্ম loop-এর বদলে দুটি সহজ loop। ইন্টারভিউতে এটিও সমান ভালো উত্তর।",
              ),
            },
            {
              approach: text("Check every element", "সব element দেখা"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "Correct for any array, sorted or not, but it does not meet the O(log n) requirement.",
                "array যেমনই হোক, উত্তর ঠিক আসে। কিন্তু O(log n)-এর শর্ত পূরণ হয় না।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "One rotation creates at most one drop, so one half is always sorted.",
      "একবার ঘোরালে মান কমে বড়জোর এক জায়গায়, তাই একটি অর্ধেক সবসময় সাজানো থাকে।",
    ),
    text(
      "Decide with the half you understand. If the target is not there, it can only be on the other side.",
      "যে অর্ধেকটি বোঝেন, সেটি দেখেই সিদ্ধান্ত নিন। target সেখানে না থাকলে থাকতে পারে শুধু অন্য পাশে।",
    ),
    text(
      "Use `<=` when comparing the first and the middle value, because they can be the same element.",
      "প্রথম আর মাঝের মান মেলাতে `<=` লিখুন, কারণ দুটি একই element-ও হতে পারে।",
    ),
    text(
      "With duplicates, no algorithm based on these comparisons can promise O(log n).",
      "duplicate থাকলে এ ধরনের তুলনা দিয়ে O(log n)-এর নিশ্চয়তা আর দেওয়া যায় না।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <iostream>
#include <vector>

// Returns the index of target in a rotated sorted array of distinct values, or -1.
int searchRotated(const std::vector<int>& nums, int target) {
    int low = 0;
    int high = static_cast<int>(nums.size()) - 1;

    while (low <= high) {
        const int mid = low + (high - low) / 2;
        if (nums[mid] == target) {
            return mid;
        }

        if (nums[low] <= nums[mid]) {  // The left half is sorted.
            const bool inLeft = nums[low] <= target && target < nums[mid];
            if (inLeft) {
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        } else {  // The drop is on the left, so the right half is sorted.
            const bool inRight = nums[mid] < target && target <= nums[high];
            if (inRight) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
    }
    return -1;
}

int main() {
    const std::vector<int> nums = {15, 18, 2, 3, 6, 12};
    std::cout << searchRotated(nums, 6) << "\n";  // 4
    return 0;
}
`,
    notes: [
      text(
        "Here `high` is the last index still in play, so the loop runs while `low <= high`. A range of one element still has to be checked.",
        "এখানে `high` হলো শেষ index, যেটি এখনো হিসাবে আছে। তাই loop চলে যতক্ষণ `low <= high`। একটিমাত্র element বাকি থাকলেও সেটি দেখতে হবে।",
      ),
      text(
        "The middle is tested first. After that it can be left out of both halves, so the range gets smaller in every round.",
        "সবার আগে মাঝেরটি মিলিয়ে দেখা হয়। তাই পরে কোনো অর্ধেকেই তাকে রাখতে হয় না, আর range প্রতিবারই ছোট হয়।",
      ),
      text(
        "`inLeft` and `inRight` are named on purpose. In an interview it is easy to mix up these four boundary checks, and names make them easy to explain.",
        "`inLeft` আর `inRight` নাম দুটি ইচ্ছা করেই দেওয়া। ইন্টারভিউর চাপে এই চারটি তুলনা গুলিয়ে ফেলা সহজ, নাম থাকলে বুঝিয়ে বলাও সহজ হয়।",
      ),
    ],
  },
  references: cite("gfg-rotated", "erickson-recursion", "cpalgo-binary-search"),
};
