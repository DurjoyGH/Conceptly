import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark } from "@/domain/visual";
import type { LocalizedText } from "@/domain/localized";
import { cite } from "../../sources";
import { array, frame, range, text, trace } from "../builders";

/** What each of the three columns is worth. */
const PLACES = [4, 2, 1];

const bitsOf = (value: number) => PLACES.map((place) => (value & place ? "1" : "0"));
const binary = (value: number) => bitsOf(value).join("");

function bitRow(value: number, markOf: (column: number) => Mark | undefined = () => undefined) {
  return bitsOf(value).map((bit, column) => ({ value: bit, mark: markOf(column) }));
}

/** XORs the values one by one and shows which bits each of them flips. */
function record(nums: number[], ending: FrameInput): FrameInput[] {
  let result = 0;
  const seen = new Map<number, number>();
  const labels = [text("before", "আগে"), text("number", "সংখ্যা"), text("after", "পরে")];
  const columnLabels = PLACES.map(String);

  const frames = [
    frame(
      text("Start with 0", "0 দিয়ে শুরু"),
      text(
        "We keep one running result, written in binary. The columns are worth 4, 2 and 1. A 1 in the next number flips that column.",
        "হাতে রাখি একটিমাত্র result, লিখি binary-তে। column তিনটির মান 4, 2 আর 1। পরের সংখ্যার যে column-এ 1, result-এর সেই column উল্টে যায়।",
      ),
      [
        array(nums, { pointers: {} }),
        { kind: "grid" as const, rowLabels: labels, columnLabels, rows: [bitRow(0), PLACES.map(() => ({ value: "–" })), bitRow(0)] },
      ],
    ),
  ];
  for (const [i, value] of nums.entries()) {
    const before = result;
    result ^= value;
    const count = (seen.get(value) ?? 0) + 1;
    seen.set(value, count);
    const flips = (column: number) => (value & PLACES[column]) !== 0;
    const remark: LocalizedText =
      count === 1
        ? text("", "")
        : count === 2
          ? text(` This second ${value} undoes the flips of the first one.`, ` প্রথম ${value} যা যা উল্টেছিল, এই দ্বিতীয়টি তা আবার সোজা করে দিল।`)
          : text(` The third ${value} flips the same columns once more, and nothing undoes it.`, ` তৃতীয় ${value} একই column আবার উল্টে দিল, আর তা সোজা করার কেউ নেই।`);
    frames.push(
      frame(
        text(`XOR with ${value}`, `${value}-এর সঙ্গে XOR`),
        text(
          `${value} is ${binary(value)}. The result goes from ${binary(before)} to ${binary(result)}, which is ${result}.${remark.en}`,
          `${value} মানে ${binary(value)}। result ছিল ${binary(before)}, হলো ${binary(result)}, অর্থাৎ ${result}।${remark.bn}`,
        ),
        [
          array(nums, { marks: { muted: range(0, i - 1), active: [i] }, pointers: { i } }),
          {
            kind: "grid",
            rowLabels: labels,
            columnLabels,
            rows: [bitRow(before), bitRow(value, (column) => (flips(column) ? "window" : undefined)), bitRow(result, (column) => (flips(column) ? "active" : undefined))],
          },
        ],
      ),
    );
  }
  const last = frames[frames.length - 1];
  return [...frames, { ...ending, panels: last.panels }];
}

/** Looks at one column of bits at a time, for all numbers together. */
function recordColumns(nums: number[]): FrameInput[] {
  const totals = PLACES.map((place) => nums.filter((value) => value & place).length);
  const panel = (current: number) => ({
    kind: "grid" as const,
    rowLabels: [...nums.map(String), text("ones", "কয়টি 1")],
    columnLabels: PLACES.map(String),
    rows: [
      ...nums.map((value) => bitRow(value, (column) => (column === current ? "window" : undefined))),
      totals.map((total, column) => ({
        value: column <= current ? String(total) : "?",
        mark: column === current ? ("active" as const) : column < current ? ("done" as const) : ("muted" as const),
      })),
    ],
  });
  const frames = [
    frame(
      text("Write all numbers in binary", "সব সংখ্যা binary-তে লিখি"),
      text(
        "XOR treats each column separately. For every column, only one thing matters: is the number of 1s even or odd?",
        "XOR প্রতিটি column আলাদা করে দেখে। প্রতি column-এ জানার বিষয় একটিই: 1-এর সংখ্যা জোড়, না বিজোড়?",
      ),
      [panel(-1)],
    ),
    ...PLACES.map((place, column) => {
      const total = totals[column];
      const odd = total % 2 === 1;
      return frame(
        text(`Column ${place}: ${total} ones`, `column ${place}: ${total}টি 1`),
        odd
          ? text(
              `${total} is odd. Pairs always add two 1s or none, so the extra 1 comes from the single number. Its bit here is 1.`,
              `${total} বিজোড়। জোড়া সংখ্যাগুলো হয় দুটি 1 দেয়, নয় একটিও না। তাই বাড়তি 1-টি এসেছে একা সংখ্যাটি থেকে, এখানে তার bit 1।`,
            )
          : text(
              `${total} is even. The pairs explain all of these 1s, so the single number has bit 0 here.`,
              `${total} জোড়। সব 1-ই এসেছে জোড়া সংখ্যাগুলো থেকে, তাই একা সংখ্যাটির bit এখানে 0।`,
            ),
        [panel(column)],
      );
    }),
  ];
  const answer = PLACES.reduce((sum, place, column) => sum + (totals[column] % 2) * place, 0);
  frames.push(
    frame(
      text(`Odd, even, odd: ${binary(answer)}`, `বিজোড়, জোড়, বিজোড়: ${binary(answer)}`),
      text(
        `That is ${answer}. The order of the numbers never mattered, because counting 1s in a column gives the same total in any order.`,
        `অর্থাৎ ${answer}। সংখ্যাগুলো কোন ক্রমে আছে, তাতে কিছুই বদলায় না, কারণ যেদিক থেকেই গুনি, column-এ 1-এর সংখ্যা একই।`,
      ),
      [panel(PLACES.length)],
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "XOR all the numbers together, and what remains is the answer. XOR of a value with itself is 0, XOR with 0 changes nothing, and the order does not matter. So every pair cancels, wherever its two copies stand, and only the single value is left. That is one pass, O(n) time, and one variable, O(1) space. It works because every other value appears an even number of times. With three copies it would fail.",
    "সব সংখ্যা একে একে XOR করুন, শেষে যা থাকবে সেটিই উত্তর। কোনো মান নিজের সঙ্গে XOR হলে 0 হয়, 0-এর সঙ্গে XOR করলে বদলায় না, আর কোনটি আগে কোনটি পরে তাতে কিছু যায় আসে না। তাই জোড়ার দুটি যেখানেই থাকুক, কাটাকাটি হয়ে যায়, পড়ে থাকে শুধু একা মানটি। array একবার ঘুরতে হয়, তাই O(n) time। variable লাগে একটি, তাই O(1) space। এটি খাটে কারণ বাকি সব মান জোড় সংখ্যক বার আছে। তিনবার করে থাকলে খাটত না।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "Without the limits this is a counting exercise. The whole difficulty is in the last line of the question: one pass over the data, and memory that does not grow with it.",
            "শর্ত না থাকলে এটি শুধু গোনার কাজ। আসল কঠিন অংশ প্রশ্নের শেষ লাইনে: সময় হতে হবে O(n), আর array বড় হলেও বাড়তি memory বাড়তে পারবে না।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**O(1) extra space** rules out a hash set or a count per value. Those can hold about n / 2 entries.",
              "**O(1) বাড়তি space** চাই, তাই hash set বা প্রতিটি মানের গণনা রাখা চলবে না। তাতে প্রায় n / 2টি entry জমতে পারে।",
            ),
            text(
              "**O(n) time** rules out sorting, which would put equal values side by side but costs O(n log n) with an ordinary comparison sort.",
              "**O(n) time** চাই, তাই sort-ও চলবে না। sort করলে একই মান পাশাপাশি আসত ঠিকই, কিন্তু সাধারণ comparison sort-এ লাগে O(n log n)।",
            ),
            text(
              "**Exactly twice, except one.** This is a strong promise, and the solution uses all of it. It also means the length of the array is always odd.",
              "**একটি বাদে সবাই ঠিক দুবার।** এটি খুব শক্ত একটি শর্ত, আর সমাধানটি পুরোপুরি এর ওপরই দাঁড়িয়ে। এর মানে array-র দৈর্ঘ্যও সবসময় বিজোড়।",
            ),
          ],
        },
        {
          type: "example",
          input: "nums = [7, 3, 5, 3, 7]",
          output: "5",
          text: text(
            "The two 7s are at opposite ends and the 3s surround the 5. A method that only compares neighbors would not find the pairs.",
            "7 দুটি আছে দুই মাথায়, আর 5-এর দুই পাশে দুটি 3। শুধু পাশের ঘরের সঙ্গে মিলিয়ে দেখলে জোড়াগুলো ধরা পড়বে না।",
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
              title: text("Say what you wish you had", "আগে বলুন, কেমন একটি জিনিস দরকার"),
              text: text(
                "With one variable you cannot remember which values you have seen. You need an operation where the second copy of a value erases the first, no matter what came in between.",
                "একটিমাত্র variable-এ কোন কোন মান দেখেছেন, তা মনে রাখা সম্ভব নয়। তাই এমন একটি operation দরকার, যাতে কোনো মানের দ্বিতীয় কপি এসে প্রথমটিকে মুছে দেয়, মাঝখানে যা-ই আসুক।",
              ),
            },
            {
              title: text("Meet XOR", "XOR-কে চিনে নিন"),
              text: text(
                "XOR, written `^`, compares two numbers bit by bit. The result has a 1 where the bits differ and a 0 where they are equal. Read it as a switch: a 1 flips the bit, a 0 leaves it alone.",
                "XOR লেখা হয় `^` দিয়ে। এটি দুটি সংখ্যাকে bit ধরে ধরে মেলায়। bit দুটি আলাদা হলে ফল 1, একই হলে 0। একে switch ভাবতে পারেন: 1 এলে bit উল্টে যায়, 0 এলে যেমন ছিল তেমনই থাকে।",
              ),
            },
            {
              title: text("Check the three facts you need", "যে তিনটি নিয়ম লাগবে, মিলিয়ে নিন"),
              text: text(
                "`x ^ x` is 0, because flipping twice changes nothing. `x ^ 0` is `x`. And you may reorder and regroup freely: 7 ^ 3 ^ 5 ^ 3 ^ 7 is the same as (7 ^ 7) ^ (3 ^ 3) ^ 5.",
                "`x ^ x` হলো 0, কারণ দুবার উল্টালে আগের মতোই হয়ে যায়। `x ^ 0` হলো `x`। আর ক্রম বা দল ইচ্ছেমতো বদলানো যায়: 7 ^ 3 ^ 5 ^ 3 ^ 7 আর (7 ^ 7) ^ (3 ^ 3) ^ 5 একই কথা।",
              ),
            },
            {
              title: text("Put them together", "এবার জোড়া দিন"),
              text: text(
                "Every pair turns into 0, and the zeros change nothing, so 0 ^ 0 ^ 5 = 5 remains. You never move the numbers yourself. The rules only prove that the order in the array is irrelevant.",
                "প্রতিটি জোড়া 0 হয়ে যায়, আর 0 কিছু বদলায় না। তাই থাকে 0 ^ 0 ^ 5 = 5। সংখ্যাগুলো আপনাকে সরাতে হয় না। নিয়মগুলো শুধু প্রমাণ করে, array-তে কে কোথায় আছে তাতে কিছু যায় আসে না।",
              ),
            },
          ],
        },
        trace(
          text("Flipping bits", "bit উল্টানো"),
          {
            active: text("this step", "এই ধাপ"),
            window: text("bits that matter in this step", "এই ধাপে যে bit-গুলো দেখছি"),
            muted: text("already passed, or not counted yet", "পার হয়ে এসেছি, বা এখনো গোনা হয়নি"),
            done: text("counted", "গোনা শেষ"),
          },
          [
            {
              id: "sample",
              label: text("The sample", "প্রশ্নের উদাহরণ"),
              frames: record(
                [7, 3, 5, 3, 7],
                frame(
                  text("5 is left", "রইল 5"),
                  text(
                    "Both 7s and both 3s have undone each other. Only the flips made by 5 are still there.",
                    "দুটি 7 আর দুটি 3 একে অন্যকে কেটে দিয়েছে। টিকে আছে শুধু 5-এর উল্টানো bit-গুলো।",
                  ),
                  [],
                  "success",
                ),
              ),
            },
            { id: "by-column", label: text("Why it works", "কেন কাজ করে"), frames: recordColumns([7, 3, 5, 3, 7]) },
            {
              id: "three-copies",
              label: text("Three copies", "তিনটি করে থাকলে"),
              frames: record(
                [5, 5, 5, 2],
                frame(
                  text("7 is not even in the array", "7 তো array-তেই নেই"),
                  text(
                    "The single value is 2, but one 5 was never cancelled, so we get 5 ^ 2 = 7. The trick needs an even number of copies.",
                    "একা মানটি 2, কিন্তু একটি 5 কাটা পড়েনি। তাই পেলাম 5 ^ 2 = 7। কৌশলটি খাটে শুধু জোড় সংখ্যক কপি থাকলে।",
                  ),
                  [],
                  "error",
                ),
              ),
            },
          ],
        ),
        {
          type: "note",
          tone: "tip",
          title: text("Likely follow-up questions", "এরপর যা জিজ্ঞেস করতে পারে"),
          text: text(
            "**Others appear three times:** count the 1s in each of the 32 bit positions. Where the count is not divisible by 3, the single value has a 1. That is still O(n) time and O(1) space. **Two single values:** XOR of everything gives `a ^ b`. Pick any bit that is 1 there. `a` and `b` differ in it, so split the numbers by that bit and XOR each group.",
            "**বাকিরা তিনবার করে থাকলে:** 32টি bit-এর প্রতিটির জন্য কয়টি 1 আছে গুনুন। সংখ্যাটি 3 দিয়ে ভাগ না গেলে একা মানের ওই bit 1। এতেও O(n) time আর O(1) space। **একা মান দুটি হলে:** সব XOR করলে পাবেন `a ^ b`। তার যেকোনো একটি 1 bit নিন। ওই bit-এ `a` আর `b` আলাদা, তাই সেটি দেখে সংখ্যাগুলো দুই দলে ভাগ করে প্রতি দল আলাদা XOR করুন।",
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
              "**Only one element:** 0 ^ x is x, so the loop already returns it.",
              "**মাত্র একটি element:** 0 ^ x হলো x, তাই loop থেকেই ঠিক উত্তর আসে।",
            ),
            text(
              "**Negative numbers:** XOR works on the stored bits, including the sign bit. Two equal negative numbers have equal bits, so they cancel like any others.",
              "**ঋণাত্মক সংখ্যা:** XOR কাজ করে memory-তে রাখা bit নিয়ে, sign bit-ও তার মধ্যে পড়ে। সমান দুটি ঋণাত্মক সংখ্যার সব bit একই, তাই সেগুলোও কেটে যায়।",
            ),
            text(
              "**The single value is 0:** the result is 0, which is right. But an empty array gives 0 too, so a caller cannot tell the two apart.",
              "**একা মানটিই 0:** ফল আসে 0, আর সেটিই ঠিক। তবে খালি array দিলেও 0 আসে, তাই শুধু ফল দেখে দুটিকে আলাদা করা যায় না।",
            ),
            text(
              "**A broken promise:** XOR never notices. If the input breaks the rule, you get a number that looks fine and is wrong. Use counting when you cannot trust the data.",
              "**শর্ত ভাঙা input:** XOR তা টের পায় না। input-এ গোলমাল থাকলে এমন একটি সংখ্যা দেবে, যা দেখতে ঠিকঠাক কিন্তু ভুল। data-র ওপর ভরসা না থাকলে গুনে দেখুন।",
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
              approach: text("XOR everything", "সব XOR করা"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "One very cheap operation per element and one integer of state. This is the only row that meets both limits.",
                "প্রতি element-এ খুব সস্তা একটি operation, আর মনে রাখতে হয় একটি integer। দুই শর্তই মানে শুধু এই পদ্ধতি।",
              ),
              chosen: true,
            },
            {
              approach: text("Hash set of unpaired values", "জোড়া না পাওয়া মানের hash set"),
              time: "O(n) average",
              space: "O(n)",
              why: text(
                "Add a value the first time and remove it the second time. Up to n / 2 + 1 values can wait at once.",
                "প্রথমবার দেখলে মানটি রাখুন, দ্বিতীয়বার দেখলে সরিয়ে দিন। একসঙ্গে n / 2 + 1টি পর্যন্ত মান জমতে পারে।",
              ),
            },
            {
              approach: text("Sort, then compare neighbors", "sort করে পাশেরটির সঙ্গে মেলানো"),
              time: "O(n log n)",
              space: "O(1) to O(n)",
              why: text(
                "The space depends on the sorting algorithm. It also changes the input unless you copy it.",
                "space কত লাগবে তা নির্ভর করে sorting algorithm-এর ওপর। copy না করলে input-ও বদলে যায়।",
              ),
            },
            {
              approach: text("Count each value with a second loop", "প্রতিটি মান আরেকটি loop দিয়ে গোনা"),
              time: "O(n²)",
              space: "O(1)",
              why: text(
                "It saves memory but reads the array again for every element.",
                "memory বাঁচে, কিন্তু প্রতিটি element-এর জন্য পুরো array আবার পড়তে হয়।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "`x ^ x` is 0 and `x ^ 0` is `x`. Together they make pairs disappear in any order.",
      "`x ^ x` হলো 0, আর `x ^ 0` হলো `x`। এই দুটি মিলেই জোড়াগুলো যেকোনো ক্রমে উধাও হয়ে যায়।",
    ),
    text(
      "XOR keeps only one fact per bit: whether the number of 1s so far is odd or even.",
      "XOR প্রতি bit-এ একটি কথাই মনে রাখে: এখন পর্যন্ত 1 এসেছে জোড় বার, না বিজোড় বার।",
    ),
    text(
      "The trick depends on even counts. State that condition before you use it.",
      "কৌশলটি টিকে আছে জোড় সংখ্যক কপির ওপর। ব্যবহার করার আগে শর্তটি বলে নিন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <iostream>
#include <vector>

// Every value must appear exactly twice, except one that appears once.
// Returns that single value. An empty input returns 0.
int findSingle(const std::vector<int>& nums) {
    int result = 0;
    for (const int value : nums) {
        result ^= value;  // the second copy of a value undoes the first
    }
    return result;
}

int main() {
    std::cout << findSingle({7, 3, 5, 3, 7}) << "\n";  // 5
    return 0;
}
`,
    notes: [
      text(
        "Starting with 0 is safe, because `0 ^ x` is `x`. The first element needs no special treatment.",
        "0 দিয়ে শুরু করায় ঝুঁকি নেই, কারণ `0 ^ x` হলো `x`। প্রথম element-এর জন্য আলাদা কিছু লিখতে হয় না।",
      ),
      text(
        "XOR cannot overflow, unlike a solution that adds numbers up. Each result bit depends only on the two bits in the same position.",
        "যোগফল দিয়ে করা সমাধানে overflow হতে পারে, XOR-এ সেই ভয় নেই। ফলের প্রতিটি bit নির্ভর করে শুধু একই জায়গার দুটি bit-এর ওপর।",
      ),
      text(
        "In C++ `^` means XOR, not “to the power of”. It also binds more weakly than `==`, so write `(a ^ b) == 0` with parentheses.",
        "C++-এ `^` মানে XOR, ঘাত নয়। আর এর আগে `==`-এর হিসাব হয়, তাই `(a ^ b) == 0` লিখতে বন্ধনী দিতেই হবে।",
      ),
    ],
  },
  references: cite("gfg-missing-single", "wiki-xor", "cpalgo-bits"),
};
