import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, range, stack, text, trace, vars } from "../builders";

/** One node per state: `y` means the flag was taken and `n` means it was skipped. */
type Choices = string;

const FLAGS = ["a", "b", "c"];

const chosen = (choices: Choices) => FLAGS.filter((_, index) => choices[index] === "y");
const show = (choices: Choices) => chosen(choices).join("") || "∅";
const list = (choices: Choices) => `[${chosen(choices).join(", ")}]`;

/** Every node of the decision tree, parents first. */
function allNodes(choices: Choices = ""): Choices[] {
  if (choices.length === FLAGS.length) return [choices];
  return [choices, ...allNodes(`${choices}y`), ...allNodes(`${choices}n`)];
}

/** Runs the backtracking search and records the state each time a combination is complete. */
function record(): FrameInput[] {
  const nodes = allNodes();
  const finished: Choices[] = [];

  const panels = (current: Choices) => {
    const markOf = (node: Choices): Mark | undefined => {
      if (node === current) return "active";
      if (finished.includes(node)) return "done";
      return current.startsWith(node) ? "window" : undefined;
    };
    const path = chosen(current);
    return [
      {
        kind: "tree" as const,
        nodes: nodes.map((node) => ({
          id: `n${node}`,
          value: show(node),
          parent: node === "" ? null : `n${node.slice(0, -1)}`,
          ...(node !== "" && { side: node.endsWith("y") ? ("left" as const) : ("right" as const) }),
          mark: markOf(node),
        })),
      },
      stack(text("Flags chosen so far", "এখন পর্যন্ত নেওয়া flag"), path, { window: range(0, path.length - 1) }),
      vars({ saved: `${finished.length} / ${2 ** FLAGS.length}` }),
    ];
  };

  const frames = [
    frame(
      text("Three yes-or-no questions", "তিনটি হ্যাঁ বা না প্রশ্ন"),
      text(
        "Each level of the tree asks about one flag: a, then b, then c. Going left takes the flag, going right skips it.",
        "tree-র প্রতি ধাপে একটি flag নিয়ে প্রশ্ন: আগে a, তারপর b, তারপর c। বাঁয়ে গেলে flag-টি নিলাম, ডানে গেলে বাদ দিলাম।",
      ),
      panels(""),
    ),
  ];
  let previous: Choices = "";
  const visit = (choices: Choices) => {
    if (choices.length < FLAGS.length) {
      visit(`${choices}y`);
      visit(`${choices}n`);
      return;
    }
    finished.push(choices);
    frames.push(frame(text(`Save ${list(choices)}`, `${list(choices)} জমা`), describe(previous, choices), panels(choices)));
    previous = choices;
  };
  visit("");
  frames.push(
    frame(
      text("All 8 are found", "আটটিই পাওয়া গেছে"),
      text(
        "Every path from the top to a leaf is a different set of answers, so nothing is missing and nothing repeats.",
        "উপর থেকে নিচ পর্যন্ত প্রতিটি পথে উত্তরগুলো আলাদা। তাই কোনো combination বাদ পড়েনি, দুবারও আসেনি।",
      ),
      panels(""),
      "success",
    ),
  );
  return frames;
}

/** Says what was undone and what was decided on the way from one leaf to the next. */
function describe(from: Choices, to: Choices) {
  if (from === "") {
    return text(
      "Say yes to a, b and c. All three questions are answered, so save a copy of the current choice.",
      "a, b, c তিনটিতেই হ্যাঁ বলি। সব প্রশ্নের উত্তর দেওয়া হয়ে গেছে, তাই এখনকার বাছাইয়ের একটি copy জমা রাখি।",
    );
  }
  const turn = [...to].findIndex((choice, index) => choice !== from[index]);
  const flag = FLAGS[turn];
  const later = FLAGS.slice(turn + 1);
  if (later.length === 0) {
    return text(
      `Go back one step and take ${flag} off again. This time say no to ${flag}, and that completes another combination.`,
      `এক ধাপ ফিরে গিয়ে ${flag}-কে সরিয়ে দিই। এবার ${flag}-তে না বলি, তাতেই আরেকটি combination তৈরি।`,
    );
  }
  const names = later.join(" and ");
  const namesBn = later.join(" আর ");
  return text(
    `Both answers for ${names} are used up, so go back to ${flag}, take it off, and say no to it. Then start again with yes for ${names}.`,
    `${namesBn} নিয়ে যা দেখার, দেখা শেষ। তাই ${flag} পর্যন্ত ফিরে সেটিকে সরিয়ে দিই, আর না বলি। তারপর ${namesBn}-তে আবার হ্যাঁ দিয়ে শুরু।`,
  );
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Every flag is either on or off, so n flags give 2ⁿ combinations. I would build them with backtracking: take the next flag and solve the rest, then remove it and solve the rest again. When all flags are decided, save a copy. The time is O(n · 2ⁿ), because there are 2ⁿ results of up to n flags each. The results need O(n · 2ⁿ) space, and the search itself only O(n) more. For 16 flags that is 65,536 combinations.",
    "প্রতিটি flag হয় চালু, নয় বন্ধ। তাই n-টি flag থেকে মোট combination হয় 2ⁿটি। আমি এগুলো বানাব backtracking দিয়ে: পরের flag-টি নিয়ে বাকিগুলো শেষ করি, তারপর সেটি সরিয়ে দিয়ে বাকিগুলো আবার করি। সব flag-এর সিদ্ধান্ত হয়ে গেলে একটি copy জমা রাখি। ফলাফল 2ⁿটি, প্রতিটিতে সর্বোচ্চ n-টি flag, তাই সময় O(n · 2ⁿ)। ফলাফল রাখতে জায়গা লাগে O(n · 2ⁿ), আর খোঁজার কাজে বাড়তি মাত্র O(n)। 16টি flag হলে combination ৬৫,৫৩৬টি।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You are asked for all subsets of a set, also called its **power set**. Order does not matter: having a and b enabled is one situation, whichever you switched on first.",
            "এখানে চাওয়া হয়েছে একটি set-এর সব subset, যাকে **power set** বলে। কোনটি আগে, কোনটি পরে, তাতে কিছু যায় আসে না। a আর b চালু থাকা মানে একটিই অবস্থা, আগে যেটিই চালু করে থাকুন।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Count the results before you code.** Each new flag doubles the number of combinations, so there are 2 · 2 · … · 2 = 2ⁿ. No algorithm can be faster than writing them all down.",
              "**code লেখার আগে ফলাফল গুনে নিন।** একটি flag বাড়লেই combination দ্বিগুণ হয়, তাই মোট 2 · 2 · … · 2 = 2ⁿটি। সব লিখতে যতটা সময় লাগে, তার চেয়ে দ্রুত কোনো algorithm সম্ভব নয়।",
            ),
            text(
              "**The empty choice and the full choice both count.** They are the two results people forget.",
              "**কিছুই না নেওয়া আর সব নেওয়া, দুটিই ধরতে হবে।** ভুল করে বাদ পড়ে সাধারণত এ দুটিই।",
            ),
            text(
              "**The flags are distinct.** You never have to remove repeated results.",
              "**সব flag আলাদা।** তাই একই ফলাফল দুবার আসার চিন্তা নেই।",
            ),
            text(
              "**At most 16 flags.** This small limit tells you an exponential answer is expected. With 30 flags there would be more than a billion combinations.",
              "**সর্বোচ্চ 16টি flag।** সীমাটি এত ছোট দেখেই বোঝা যায়, exponential সমাধানই আশা করা হচ্ছে। flag 30টি হলে combination হতো ১০০ কোটিরও বেশি।",
            ),
          ],
        },
        {
          type: "example",
          input: '["a", "b", "c"]',
          output: "[a, b, c], [a, b], [a, c], [a], [b, c], [b], [c], []",
          text: text(
            "Three flags give 2³ = 8 combinations. Any order is accepted. This is the order the code below produces.",
            "তিনটি flag থেকে 2³ = 8টি combination। যেকোনো ক্রমে দিলেই চলে। আমাদের code এই ক্রমে দেয়।",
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
              title: text("See why plain loops fail", "শুধু loop দিয়ে কেন হয় না"),
              text: text(
                "For three flags you could write three nested loops. For n flags you would need n of them, and n is only known when the program runs. Recursion gives you a loop nest of any depth.",
                "তিনটি flag হলে তিনটি nested loop লিখলেই হতো। n-টির জন্য চাই n-টি loop, অথচ n কত তা জানা যাবে program চলার সময়। যত গভীর দরকার, recursion ঠিক তত গভীর loop-এর কাজ করে দেয়।",
              ),
            },
            {
              title: text("Turn it into yes-or-no questions", "হ্যাঁ বা না প্রশ্নে ভাগ করুন"),
              text: text(
                "Decide one flag at a time. After deciding a, the remaining problem is the same one with a smaller list. That is what makes recursion fit.",
                "একবারে একটি flag নিয়ে সিদ্ধান্ত নিন। a নিয়ে সিদ্ধান্ত হয়ে গেলে যা বাকি থাকে, তা একই সমস্যা, শুধু list-টি ছোট। তাই recursion এখানে মানিয়ে যায়।",
              ),
            },
            {
              title: text("Choose, explore, undo", "নিন, ঘুরে আসুন, সরিয়ে দিন"),
              text: text(
                "Keep a single list of chosen flags. Add the flag, solve the rest, remove it, solve the rest again. The removal is the “back” in backtracking. Without it, flags from one branch leak into the next.",
                "নেওয়া flag-গুলোর জন্য একটিই list রাখুন। flag যোগ করুন, বাকিগুলো শেষ করুন, flag-টি সরিয়ে দিন, বাকিগুলো আবার করুন। এই সরিয়ে দেওয়াটাই backtracking-এর আসল কথা। এটি ভুলে গেলে এক শাখার flag পরের শাখায় থেকে যায়।",
              ),
            },
            {
              title: text("Save a copy", "copy জমা রাখুন"),
              text: text(
                "The same list keeps changing during the search. In languages that store references, such as Java, Python or JavaScript, saving the list itself gives you 2ⁿ entries that all end up empty.",
                "খোঁজার পুরো সময় একই list বারবার বদলায়। Java, Python বা JavaScript-এ list রাখলে আসলে তার reference জমা হয়। তাই copy না করলে শেষে 2ⁿটি ঘরেই দেখবেন একই খালি list।",
              ),
            },
          ],
        },
        trace(
          text("Walking the decision tree", "সিদ্ধান্তের tree ধরে হাঁটা"),
          {
            active: text("where we are now", "এখন এখানে"),
            window: text("choices that led here", "যে সিদ্ধান্তগুলো ধরে এখানে এসেছি"),
            done: text("saved", "জমা হয়েছে"),
          },
          [{ id: "three-flags", label: text("Flags a, b, c", "flag a, b, c"), frames: record() }],
        ),
        { type: "heading", text: text("The same set as binary numbers", "একই জিনিস binary সংখ্যায়") },
        {
          type: "text",
          text: text(
            "There is a neat alternative without recursion. Give each flag one bit. Then every number from 0 to 2ⁿ − 1 describes exactly one combination, and a plain loop visits them all. To test flag number `i` in a number `mask`, look at `mask & (1 << i)`.",
            "recursion ছাড়াও সুন্দর একটি উপায় আছে। প্রতিটি flag-কে একটি করে bit দিন। তাহলে 0 থেকে 2ⁿ − 1 পর্যন্ত প্রতিটি সংখ্যা ঠিক একটি combination বোঝায়, আর সাধারণ একটি loop-ই সবগুলো ঘুরে আসে। `mask` সংখ্যাটিতে `i` নম্বর flag চালু আছে কি না, জানতে দেখুন `mask & (1 << i)`।",
          ),
        },
        {
          type: "table",
          caption: text("Some of the 8 numbers for flags a, b, c", "a, b, c-এর ৮টি সংখ্যার কয়েকটি"),
          headers: [text("Number", "সংখ্যা"), text("Bits (c b a)", "Bit (c b a)"), text("Enabled flags", "চালু flag")],
          rows: [
            [text("0", "0"), text("0 0 0", "0 0 0"), text("none", "একটিও না")],
            [text("3", "3"), text("0 1 1", "0 1 1"), text("a, b", "a, b")],
            [text("5", "5"), text("1 0 1", "1 0 1"), text("a, c", "a, c")],
            [text("7", "7"), text("1 1 1", "1 1 1"), text("a, b, c", "a, b, c")],
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("Which one to write", "কোনটি লিখবেন"),
          text: text(
            "Both cost the same. Backtracking is the more useful pattern, because you can cut off a branch early, for example when two flags must never be on together. Bits are better when you want to store combinations: 65,536 numbers of 4 bytes take 256 KB, far less than lists of names.",
            "খরচ দুটিরই সমান। backtracking শেখা বেশি কাজে দেয়, কারণ কোনো শাখা অকাজের বুঝলে মাঝপথেই ছেঁটে ফেলা যায়, যেমন দুটি flag যদি কখনো একসঙ্গে চালু থাকতে না পারে। আর combination জমিয়ে রাখতে চাইলে bit ভালো: 4 byte-এর ৬৫,৫৩৬টি সংখ্যা মানে মাত্র 256 KB, নামের list রাখলে লাগত অনেক বেশি।",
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
              "**No flags at all:** the answer is one combination, the empty one, not zero combinations. 2⁰ is 1.",
              "**একটিও flag নেই:** উত্তর শূন্যটি নয়, একটি combination, আর সেটি খালি। কারণ 2⁰ হলো 1।",
            ),
            text(
              "**Repeated flags:** with `[a, a]` this method returns `[a]` twice. The question rules it out, but if it can happen, remove duplicates first.",
              "**একই flag দুবার:** `[a, a]` দিলে এই পদ্ধতিতে `[a]` দুবার আসবে। প্রশ্নে এমন হবে না বলা আছে। হওয়ার সম্ভাবনা থাকলে আগে duplicate বাদ দিন।",
            ),
            text(
              "**More flags than expected:** with 40 flags the program does not crash at once. It keeps running until it has eaten all the memory. Reject large input early, with a clear message.",
              "**ভাবনার চেয়ে বেশি flag:** 40টি flag দিলে program সঙ্গে সঙ্গে থামে না। চলতেই থাকে, আর সব memory খেয়ে ফেলে। তাই input বেশি বড় হলে শুরুতেই স্পষ্ট বার্তা দিয়ে ফিরিয়ে দিন।",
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
              approach: text("Backtracking", "Backtracking"),
              time: "O(n · 2ⁿ)",
              space: "O(n) extra, O(n · 2ⁿ) output",
              why: text(
                "The search makes 2ⁿ⁺¹ − 1 calls, and each of the 2ⁿ saves copies up to n flags. On average a combination holds n / 2 flags, so 16 flags give 65,536 lists with 524,288 names in total. Beyond the output, the current list and the recursion are both at most n deep.",
                "মোট call হয় 2ⁿ⁺¹ − 1টি। জমা রাখা হয় 2ⁿ বার, প্রতিবার সর্বোচ্চ n-টি flag copy হয়। গড়ে একটি combination-এ থাকে n / 2টি flag। তাই 16টি flag হলে list হয় ৬৫,৫৩৬টি, তাতে মোট নাম ৫,২৪,২৮৮টি। output বাদ দিলে বাড়তি জায়গা লাগে শুধু এখনকার list আর recursion-এর জন্য, দুটিই সর্বোচ্চ n গভীর।",
              ),
              chosen: true,
            },
            {
              approach: text("Counting with bits", "bit দিয়ে গোনা"),
              time: "O(n · 2ⁿ)",
              space: "O(1) extra, O(n · 2ⁿ) output",
              why: text(
                "The loop runs 2ⁿ times and tests n bits each time. There is no recursion, but also no easy way to skip a whole group of bad combinations.",
                "loop চলে 2ⁿ বার, প্রতিবার n-টি bit দেখা হয়। recursion লাগে না। তবে অকাজের combination-এর পুরো একটি দলকে একসঙ্গে এড়িয়ে যাওয়ার সহজ উপায়ও নেই।",
              ),
            },
          ],
        },
        {
          type: "text",
          text: text(
            "If the caller only needs to look at each combination once, hand them over one at a time instead of collecting them. The time stays the same and the space drops to O(n).",
            "যিনি ব্যবহার করবেন, তাঁর যদি প্রতিটি combination একবার দেখলেই চলে, তাহলে সব জমিয়ে না রেখে একটি একটি করে দিন। সময় একই থাকবে, কিন্তু space নেমে আসবে O(n)-এ।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Work out the size of the output first. Here it is 2ⁿ, and that sets the minimum running time.",
      "আগে হিসাব করুন output কত বড়। এখানে 2ⁿটি, আর এর চেয়ে কম সময়ে কাজ শেষ করা সম্ভব নয়।",
    ),
    text(
      "Backtracking is three moves: choose, explore, undo.",
      "backtracking মানে তিনটি কাজ: নিন, ঘুরে আসুন, সরিয়ে দিন।",
    ),
    text(
      "Save a copy of the current choice, never the list you are still changing.",
      "যে list এখনো বদলাচ্ছে সেটি নয়, জমা রাখুন তার copy।",
    ),
    text(
      "State the space of the output and the extra space separately.",
      "output-এর জায়গা আর বাড়তি জায়গা আলাদা করে বলুন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <cstddef>
#include <iostream>
#include <string>
#include <vector>

using Flags = std::vector<std::string>;

// Decides flags[next], then lets the recursion decide the rest.
void decide(const Flags& flags, std::size_t next, Flags& enabled, std::vector<Flags>& result) {
    if (next == flags.size()) {
        result.push_back(enabled);  // stores a copy
        return;
    }

    enabled.push_back(flags[next]);  // choose
    decide(flags, next + 1, enabled, result);
    enabled.pop_back();  // undo

    decide(flags, next + 1, enabled, result);  // skip this flag
}

// Returns every subset of the given distinct flags, 2^n in total.
std::vector<Flags> allCombinations(const Flags& flags) {
    std::vector<Flags> result;
    Flags enabled;
    decide(flags, 0, enabled, result);
    return result;
}

int main() {
    for (const Flags& combination : allCombinations({"a", "b", "c"})) {
        std::cout << "[";
        for (std::size_t i = 0; i < combination.size(); ++i) {
            std::cout << (i == 0 ? "" : ", ") << combination[i];
        }
        std::cout << "]\n";
    }
    return 0;
}
`,
    notes: [
      text(
        "`enabled` is passed by reference, so the whole search shares one list. Passing it by value would also be correct, but would copy the list on every call.",
        "`enabled` reference হিসেবে যায়, তাই পুরো খোঁজে একটিই list ব্যবহার হয়। value হিসেবে দিলেও উত্তর ঠিক আসত, তবে প্রতি call-এ list copy হতো।",
      ),
      text(
        "The recursion is only n + 1 calls deep, which is 17 for 16 flags. Stack overflow is not a concern here, although the number of calls is large.",
        "recursion সর্বোচ্চ n + 1 ধাপ গভীর হয়, 16টি flag-এ 17। মোট call অনেক হলেও stack overflow-এর ভয় এখানে নেই।",
      ),
      text(
        "When n is 0, the first call goes straight to the save and returns one empty combination. No special case is needed.",
        "n যদি 0 হয়, প্রথম call-ই সরাসরি জমা রাখার ধাপে চলে যায়, ফলে একটি খালি combination আসে। আলাদা কোনো শর্ত লিখতে হয় না।",
      ),
    ],
  },
  references: cite("gfg-subsets", "introcs-recursion", "cpalgo-bits"),
};
