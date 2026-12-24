import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, text, trace, vars, type Marks } from "../builders";

const NUMS = [3, 8, 12, 17, 23, 31];
const TARGET = 31;

interface Search {
  low: number;
  high: number;
  mid?: number;
}

/** Everything outside low..high is ruled out. `marks` adds what is special about one step. */
function panels({ low, high, mid }: Search, marks: Marks = {}, changed: string[] = []) {
  return [
    array(NUMS, {
      marks: {
        window: range(low, high),
        muted: [...range(0, low - 1), ...range(high + 1, NUMS.length - 1)],
        active: mid === undefined ? [] : [mid],
        ...marks,
      },
      pointers: { low, ...(mid !== undefined && { mid }), high },
    }),
    vars({ low, mid: mid ?? "–", high }, changed),
  ];
}

const middle = (low: number, high: number) => low + Math.floor((high - low) / 2);

/** Finds the last value that is not larger than the target, using low = mid. Rounding down gets stuck. */
function recordLowEqualsMid(roundUp: boolean): FrameInput[] {
  let low = 0;
  let high = NUMS.length - 1;
  const frames = [
    frame(
      roundUp ? text("Same code, but mid rounds up", "একই code, শুধু mid উপরের দিকে") : text("The code uses low = mid", "code-এ আছে low = mid"),
      roundUp
        ? text(
            "Now mid is low + (high − low + 1) / 2. When two elements are left, that picks the one on the right.",
            "এবার mid হলো low + (high − low + 1) / 2। দুটি element বাকি থাকলে এতে ডান দিকেরটি ধরা পড়ে।",
          )
        : text(
            `We want the last value that is at most ${TARGET}. While low < high: if nums[mid] ≤ ${TARGET} set low = mid, otherwise high = mid − 1.`,
            `${TARGET}-এর চেয়ে বড় নয়, এমন শেষ মানটি চাই। low < high থাকা পর্যন্ত: nums[mid] ≤ ${TARGET} হলে low = mid, নইলে high = mid − 1।`,
          ),
      panels({ low, high }),
    ),
  ];
  while (low < high) {
    const mid = roundUp ? low + Math.floor((high - low + 1) / 2) : middle(low, high);
    const before = low;
    if (NUMS[mid] <= TARGET) low = mid;
    else high = mid - 1;
    if (low === before) {
      frames.push(
        frame(
          text(`mid is ${mid} again`, `mid আবারও ${mid}`),
          text(
            `Two elements are left. (${before} + ${high}) / 2 rounds down to ${mid}, which is low itself. Setting low = mid changes nothing.`,
            `বাকি আছে দুটি element। (${before} + ${high}) / 2 নিচের দিকে নিলে হয় ${mid}, মানে low নিজেই। তাই low = mid করলে কিছুই বদলায় না।`,
          ),
          panels({ low, high, mid }, { active: [], warn: [mid] }),
        ),
        frame(
          text("The loop never ends", "loop আর শেষ হয় না"),
          text(
            `low is still ${low} and high is still ${high}, so the next round does exactly the same thing. The program hangs.`,
            `low এখনো ${low}, high এখনো ${high}। তাই পরের দফাতেও হুবহু একই কাজ হবে। program এখানেই আটকে থাকবে।`,
          ),
          panels({ low, high, mid }, { active: [], warn: [low, high] }),
          "error",
        ),
      );
      return frames;
    }
    frames.push(
      frame(
        text(`mid = ${mid}, low moves to ${mid}`, `mid = ${mid}, low এল ${mid}-এ`),
        text(
          `The range had ${high - before + 1} elements. nums[${mid}] is ${NUMS[mid]}, which is not larger than ${TARGET}, so it may be the answer and we keep it: low = ${mid}.`,
          `হাতে ছিল ${high - before + 1}টি element। nums[${mid}] হলো ${NUMS[mid]}, ${TARGET}-এর চেয়ে বড় নয়। এটিই উত্তর হতে পারে, তাই একে রেখে দিই: low = ${mid}।`,
        ),
        panels({ low, high, mid }, {}, ["low", "mid"]),
      ),
    );
  }
  frames.push(
    frame(
      text("One element left, so stop", "একটিই বাকি, তাই থামি"),
      text(
        `low and high are both ${low}, so the loop ends. nums[${low}] = ${NUMS[low]} is the last value that is at most ${TARGET}.`,
        `low আর high দুটিই এখন ${low}, তাই loop শেষ। ${TARGET}-এর চেয়ে বড় নয় এমন শেষ মান nums[${low}] = ${NUMS[low]}।`,
      ),
      panels({ low, high }, { window: [], done: [low] }),
      "success",
    ),
  );
  return frames;
}

/** Exact search with a closed range, but the loop stops while one element is still unchecked. */
function recordMissedElement(): FrameInput[] {
  let low = 0;
  let high = NUMS.length - 1;
  const frames = [
    frame(
      text("The loop says low < high", "loop-এর শর্ত low < high"),
      text(
        `We want the index of ${TARGET}. high starts at the last index, so both ends are still candidates. That needs low <= high, but this code uses low < high.`,
        `${TARGET} কোন index-এ আছে, জানতে চাই। high শুরু শেষ index থেকে, তাই দুই মাথাই হিসাবে আছে। দরকার ছিল low <= high, কিন্তু code-এ আছে low < high।`,
      ),
      panels({ low, high }),
    ),
  ];
  while (low < high) {
    const mid = middle(low, high);
    if (NUMS[mid] === TARGET) return frames;
    if (NUMS[mid] < TARGET) low = mid + 1;
    else high = mid - 1;
    frames.push(
      frame(
        text(`mid = ${mid}, low moves to ${low}`, `mid = ${mid}, low এল ${low}-এ`),
        text(
          `nums[${mid}] is ${NUMS[mid]}, smaller than ${TARGET}. It cannot be the answer, so low = mid + 1 = ${low} is correct here.`,
          `nums[${mid}] হলো ${NUMS[mid]}, ${TARGET}-এর চেয়ে ছোট। এটি উত্তর হতে পারে না, তাই low = mid + 1 = ${low} করা এখানে ঠিকই আছে।`,
        ),
        panels({ low, high, mid }, {}, ["low", "mid"]),
      ),
    );
  }
  frames.push(
    frame(
      text(`Index ${low} was never checked`, `index ${low} দেখাই হলো না`),
      text(
        `low = high = ${low}, so low < high is false and the loop stops. The code returns -1, although nums[${low}] is ${NUMS[low]}. With low <= high it would be found.`,
        `low = high = ${low}, তাই low < high মিথ্যা, loop থেমে গেল। code -1 return করল, অথচ nums[${low}]-ই ${NUMS[low]}। low <= high দিলে পাওয়া যেত।`,
      ),
      panels({ low, high }, { warn: [low] }),
      "error",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Binary search needs data that is sorted by the same rule you search with, or more generally a yes/no condition that changes only once along the range. It also needs fast access by index, otherwise the O(log n) speed is lost. Most bugs come from mixing two styles: the starting value of `high`, the loop condition and the way `low` and `high` move must all agree. The classic infinite loop is `low = mid` while `mid` rounds down. The classic missed element is a loop that stops while one candidate is still unchecked. Also compute the middle as `low + (high - low) / 2` to avoid overflow.",
    "binary search-এর জন্য data সাজানো থাকতে হবে, আর যে নিয়মে সাজানো সেই নিয়মেই খুঁজতে হবে। আরও সাধারণভাবে বললে, এমন একটি হ্যাঁ/না শর্ত চাই যা পুরো range-এ একবারই বদলায়। index ধরে দ্রুত পৌঁছানোর সুযোগও লাগবে, নইলে O(log n)-এর গতি থাকে না। বেশির ভাগ bug আসে দুই ধরনের লেখা মিশিয়ে ফেললে: `high`-এর শুরুর মান, loop-এর শর্ত, আর `low` ও `high` কীভাবে সরে, এই তিনটির মিল থাকতেই হবে। infinite loop-এর পরিচিত কারণ `mid` নিচের দিকে নিয়ে `low = mid` লেখা। element বাদ পড়ার পরিচিত কারণ, একটি element দেখা বাকি থাকতেই loop থেমে যাওয়া। আর overflow এড়াতে মাঝখানটা বের করুন `low + (high - low) / 2` দিয়ে।",
  ),
  sections: [
    {
      id: "conditions",
      title: text("What must hold before you use it", "ব্যবহারের আগে কী কী থাকতে হবে"),
      blocks: [
        {
          type: "text",
          text: text(
            "Each step looks at one element and throws away half of the range. That is safe only if the element really tells you which half cannot hold the answer.",
            "প্রতি ধাপে একটি element দেখে অর্ধেক range ফেলে দেওয়া হয়। এটি তখনই নিরাপদ, যখন ওই একটি element দেখেই নিশ্চিত বলা যায়, উত্তর কোন অর্ধেকে নেই।",
          ),
        },
        {
          type: "list",
          ordered: true,
          items: [
            text(
              "**Sorted, by the same comparison.** A list sorted without regard to upper and lower case cannot be searched with a comparison that cares about it. The search does not crash. It can simply miss a value that is there.",
              "**সাজানো, আর একই নিয়মে।** বড় হাতের-ছোট হাতের অক্ষর এক ধরে সাজানো list-এ, দুটিকে আলাদা ধরে খুঁজলে চলবে না। program crash করবে না, কিন্তু যে মান আছে সেটিও হয়তো খুঁজে পাবে না।",
            ),
            text(
              "**Or a condition that flips only once.** The values can answer no, no, no, yes, yes. Sorted data is one example. “Can we ship everything in d days?” is another: if d days are enough, so is every larger number. Then you search over possible answers, with no array at all.",
              "**অথবা এমন শর্ত, যা একবারই বদলায়।** উত্তরগুলো হতে হবে না, না, না, হ্যাঁ, হ্যাঁ। সাজানো data এর একটি উদাহরণ। আরেকটি: “d দিনে কি সব মাল পাঠানো যাবে?” d দিন যথেষ্ট হলে তার চেয়ে বেশি দিনও যথেষ্ট। তখন array ছাড়াই সম্ভাব্য উত্তরগুলোর মধ্যে খোঁজা যায়।",
            ),
            text(
              "**Fast access by index.** On a linked list the answer is still correct, but walking to each middle node makes it O(n).",
              "**index ধরে দ্রুত পৌঁছানো।** linked list-এও উত্তর ঠিকই আসে, কিন্তু প্রতিবার মাঝের node পর্যন্ত হেঁটে যেতে যেতে সময় হয়ে যায় O(n)।",
            ),
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("Duplicates and unsorted data", "একই মান বারবার, আর এলোমেলো data"),
          text: text(
            "Duplicates are allowed, but a plain search may return any of the equal elements. Unsorted data must be sorted first, which costs O(n log n). For a single lookup, a simple O(n) scan is cheaper. Sorting pays off when you search many times.",
            "একই মান বারবার থাকলে অসুবিধা নেই, তবে সাধারণ search সেগুলোর যেকোনো একটি ফেরত দিতে পারে। data এলোমেলো হলে আগে সাজাতে হবে, তাতে O(n log n) লাগে। মাত্র একবার খুঁজতে হলে সোজা O(n) scan-ই সস্তা। বহুবার খুঁজতে হলে সাজানোর খরচ উঠে আসে।",
          ),
        },
        {
          type: "visual",
          component: "simulation",
          id: "binary-search",
          caption: text(
            "A correct search. Try 50, which is not in the array, and see how low passes high.",
            "এটি একটি সঠিক search। 50 দিয়ে দেখুন, যা array-তে নেই। দেখবেন low কীভাবে high-কে পেরিয়ে যায়।",
          ),
        },
      ],
    },
    {
      id: "consistent-code",
      title: text("Two correct versions", "দুটি সঠিক version"),
      blocks: [
        {
          type: "text",
          text: text(
            "Before writing the loop, decide what `low` and `high` mean. Either both ends are still candidates, or `high` is one past the last candidate. Everything else follows from that choice.",
            "loop লেখার আগে ঠিক করুন `low` আর `high` মানে কী। হয় দুই মাথাই এখনো হিসাবে আছে, নয়তো `high` শেষ element-এর এক ঘর পরে। বাকি সব এই একটি সিদ্ধান্ত থেকেই আসে।",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("Closed range, and half-open range", "দুই মাথা ধরে, আর এক মাথা বাদ দিয়ে"),
          code: `// Closed range [low, high]: the index of target, or -1.
int find(const std::vector<int>& nums, int target) {
    int low = 0;
    int high = static_cast<int>(nums.size()) - 1;
    while (low <= high) {                      // one element left is still a range
        const int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) low = mid + 1;  // mid is ruled out
        else high = mid - 1;                    // mid is ruled out
    }
    return -1;
}

// Half-open range [low, high): the first index with nums[index] >= target.
int firstAtLeast(const std::vector<int>& nums, int target) {
    int low = 0;
    int high = static_cast<int>(nums.size());
    while (low < high) {                       // low == high means nothing is left
        const int mid = low + (high - low) / 2;
        if (nums[mid] < target) low = mid + 1;  // mid is ruled out
        else high = mid;                        // mid may be the answer
    }
    return low;                                // nums.size() if there is none
}`,
        },
        {
          type: "text",
          text: text(
            "In the second version `high = mid` is safe. `mid` rounds down, so while `low < high` it is always smaller than `high`, and the range shrinks every time.",
            "দ্বিতীয়টিতে `high = mid` লেখা নিরাপদ। `mid` নিচের দিকে নেওয়া হয়, তাই `low < high` থাকা পর্যন্ত সেটি সবসময় `high`-এর চেয়ে ছোট। ফলে range প্রতিবারই ছোট হয়।",
          ),
        },
      ],
    },
    {
      id: "mistakes",
      title: text("Mistakes that loop forever or miss elements", "যেসব ভুলে loop আটকে যায় বা element বাদ পড়ে"),
      blocks: [
        trace(
          text("Two broken searches and one fix", "দুটি ভুল search আর একটি সংশোধন"),
          {
            window: text("still possible", "এখনো সম্ভব"),
            active: text("mid, checked now", "mid, এখন দেখা হচ্ছে"),
            muted: text("ruled out", "বাদ"),
            warn: text("where the bug shows", "bug যেখানে ধরা পড়ে"),
            done: text("the answer", "উত্তর"),
          },
          [
            { id: "stuck", label: text("Infinite loop", "Infinite loop"), frames: recordLowEqualsMid(false) },
            { id: "fixed", label: text("Fixed by rounding up", "উপরের দিকে নিয়ে ঠিক করা"), frames: recordLowEqualsMid(true) },
            { id: "missed", label: text("Missed element", "বাদ পড়া element"), frames: recordMissedElement() },
          ],
        ),
        {
          type: "table",
          caption: text("Common mistakes and their effect", "পরিচিত ভুল আর তার ফল"),
          headers: [text("Mistake", "ভুল"), text("What happens", "কী হয়"), text("Fix", "ঠিক করার উপায়")],
          rows: [
            [
              text("`low = mid` while `mid` rounds down", "`mid` নিচের দিকে নিয়ে `low = mid`"),
              text("Infinite loop when two elements are left", "দুটি element বাকি থাকলে infinite loop"),
              text("Round `mid` up. Write `low = mid + 1` only if `mid` cannot be the answer", "`mid` উপরের দিকে নিন। `low = mid + 1` লিখুন শুধু তখনই, যখন `mid` উত্তর হতে পারে না"),
            ],
            [
              text("`high = mid` together with `low <= high`", "`low <= high`-এর সঙ্গে `high = mid`"),
              text("Infinite loop when `low == high`", "`low == high` হলে infinite loop"),
              text("Use `high = mid - 1`, or switch completely to the half-open version", "`high = mid - 1` লিখুন, নয়তো পুরোটাই half-open version-এ লিখুন"),
            ],
            [
              text("`low < high` in an exact search on a closed range", "দুই মাথা ধরা exact search-এ `low < high`"),
              text("The last remaining element is never checked", "শেষ যে element বাকি থাকে, সেটি দেখাই হয় না"),
              text("Use `low <= high`", "`low <= high` লিখুন"),
            ],
            [
              text("`high = mid - 1` when `mid` may be the answer", "`mid` উত্তর হতে পারে, তবু `high = mid - 1`"),
              text("The correct element is thrown away", "সঠিক element-টিই বাদ পড়ে যায়"),
              text("Keep it with `high = mid`", "`high = mid` লিখে তাকে রেখে দিন"),
            ],
            [
              text("Returning on the first match when the first occurrence is wanted", "প্রথম অবস্থান চাই, অথচ যেকোনো মিল পেলেই return"),
              text("Any of the duplicates may come back", "একই মানগুলোর যেকোনোটি ফেরত আসতে পারে"),
              text("Keep searching to the left, as `firstAtLeast` does", "বাঁ দিকে খুঁজতে থাকুন, যেমন `firstAtLeast` করে"),
            ],
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("A quick test before you say it is done", "“হয়ে গেছে” বলার আগে ছোট একটি পরীক্ষা"),
          text: text(
            "Run the loop by hand with one and with two elements left. If the range does not get smaller in every branch, it can loop forever. Then try an empty array, the first element, the last element and a missing value.",
            "একটি আর দুটি element বাকি আছে ধরে loop-টি হাতে চালিয়ে দেখুন। কোনো branch-এ range ছোট না হলে সেটি চিরকাল ঘুরতে পারে। এরপর দেখুন খালি array, প্রথম element, শেষ element, আর যে মান নেই সেটি দিয়ে।",
          ),
        },
      ],
    },
    {
      id: "overflow",
      title: text("The overflow bug in (low + high) / 2", "(low + high) / 2-এর overflow"),
      blocks: [
        {
          type: "text",
          text: text(
            "With 32-bit integers, `low + high` can pass 2,147,483,647 once an array has about a billion elements (2³⁰) or more. In Java the sum turns negative and the index is invalid. In C++ signed overflow is undefined behavior. This bug sat in Java's own library for about nine years before someone hit it.",
            "32-bit integer হলে, array-তে প্রায় ১০০ কোটি (2³⁰) বা তার বেশি element থাকলে `low + high` ছাড়িয়ে যেতে পারে 2,147,483,647। Java-তে যোগফল তখন ঋণাত্মক হয়ে যায়, index আর ঠিক থাকে না। C++-এ signed overflow মানে undefined behavior। Java-র নিজের library-তেই এই bug প্রায় নয় বছর ছিল, তারপর কারও কাছে ধরা পড়ে।",
          ),
        },
        {
          type: "text",
          text: text(
            "`low + (high - low) / 2` gives the same middle and never leaves the range, as long as both are non-negative indices. C++20 also has `std::midpoint`. One more trap: if the indices are unsigned, such as `size_t`, then `high = mid - 1` with `mid` at 0 wraps around to a huge number. The half-open version avoids that.",
            "`low + (high - low) / 2` একই মাঝখান দেয়, আর index দুটি ঋণাত্মক না হলে কখনো সীমার বাইরে যায় না। C++20-এ `std::midpoint`-ও আছে। আরেকটি ফাঁদ: index যদি unsigned হয়, যেমন `size_t`, তাহলে `mid` 0 থাকা অবস্থায় `high = mid - 1` ঘুরে গিয়ে বিশাল একটি সংখ্যা হয়ে যায়। half-open version-এ এই সমস্যা নেই।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "You need an order, or a condition that flips once, plus fast access by index.",
      "চাই সাজানো ক্রম, বা একবারই বদলায় এমন শর্ত। সঙ্গে চাই index ধরে দ্রুত পৌঁছানো।",
    ),
    text(
      "Decide whether `high` is included, then make the start value, loop condition and updates match.",
      "`high` হিসাবে থাকবে কি না আগে ঠিক করুন। তারপর শুরুর মান, loop-এর শর্ত আর update মিলিয়ে লিখুন।",
    ),
    text(
      "Every branch must shrink the range. Be suspicious of `low = mid`.",
      "প্রতিটি branch-এ range ছোট হতেই হবে। `low = mid` দেখলেই সতর্ক হোন।",
    ),
    text(
      "Write the middle as `low + (high - low) / 2`.",
      "মাঝখান বের করতে লিখুন `low + (high - low) / 2`।",
    ),
  ],
  references: cite("cpalgo-binary-search", "google-binsearch-bug", "cppref-lower-bound", "cppref-midpoint", "py-bisect"),
};
