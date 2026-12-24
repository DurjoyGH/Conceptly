import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import type { LocalizedText } from "@/domain/localized";
import { cite } from "../../sources";
import { array, frame, map, range, text, trace, vars } from "../builders";

const LAST_SEEN = text("Last seen: character → index", "শেষ দেখা: character → index");

/** Says what the last-seen index of the new character means for the window. */
function explainStep(char: string, previous: number | undefined, left: number, oldLeft: number): LocalizedText {
  if (previous === undefined) {
    return text(`“${char}” is new, so the window simply grows.`, `“${char}” এই প্রথম এল, তাই window শুধু বড় হয়।`);
  }
  if (previous < oldLeft) {
    return text(
      `“${char}” was last seen at index ${previous}, but the window starts at ${oldLeft}. That copy is already outside, so \`left\` stays.`,
      `“${char}” শেষবার ছিল index ${previous}-এ, কিন্তু window শুরু ${oldLeft} থেকে। ওটি আগেই বাইরে, তাই \`left\` নড়ে না।`,
    );
  }
  return text(
    `“${char}” is already in the window, at index ${previous}. \`left\` jumps to ${left}, just past that copy.`,
    `“${char}” window-এর ভেতরে আগেই আছে, index ${previous}-এ। তাই \`left\` এক লাফে ঠিক তার পরে, ${left}-এ যায়।`,
  );
}

/** Runs the sliding window and records the state after each character. */
function record(input: string): FrameInput[] {
  const chars = [...input];
  const lastSeen = new Map<string, number>();
  let left = 0;
  let best = { from: 0, length: 0 };
  const frames = [
    frame(
      text("An empty window", "শুরুতে window খালি"),
      text(
        "`right` reads one character at a time. The map remembers the last index of every character we have read.",
        "`right` একটি করে character পড়বে। কোন character শেষবার কোন index-এ ছিল, map তা মনে রাখবে।",
      ),
      [array(chars, { pointers: {} }), vars({ window: "–", length: 0, best: 0 }), map(LAST_SEEN, [])],
    ),
  ];
  for (const [right, char] of chars.entries()) {
    const previous = lastSeen.get(char);
    const oldLeft = left;
    left = Math.max(left, (previous ?? -1) + 1);
    lastSeen.set(char, right);
    const length = right - left + 1;
    const improved = length > best.length;
    if (improved) best = { from: left, length };
    const step = explainStep(char, previous, left, oldLeft);
    frames.push(
      frame(
        text(`Read “${char}” at index ${right}`, `index ${right}-এ “${char}” পড়ি`),
        text(
          `${step.en} ${improved ? `Length ${length} is a new best.` : `The best length stays ${best.length}.`}`,
          `${step.bn} ${improved ? `দৈর্ঘ্য ${length}, এখন পর্যন্ত সবচেয়ে বড়।` : `সবচেয়ে বড় দৈর্ঘ্য ${best.length}-ই থাকল।`}`,
        ),
        [
          array(chars, {
            marks: { muted: range(0, left - 1), window: range(left, right - 1), active: [right] },
            pointers: { left, right },
          }),
          vars(
            { window: input.slice(left, right + 1), length, best: best.length },
            improved ? ["length", "best"] : ["length"],
          ),
          map(LAST_SEEN, lastSeen, { active: [char] }),
        ],
      ),
    );
  }
  const answer = input.slice(best.from, best.from + best.length);
  frames.push(
    frame(
      text(`The answer is ${best.length}`, `উত্তর ${best.length}`),
      text(
        `Every character has been the right end once. The longest window without a repeat was “${answer}”.`,
        `প্রতিটি character একবার করে window-এর ডান প্রান্ত হয়েছে। পুনরাবৃত্তি ছাড়া সবচেয়ে লম্বা window ছিল “${answer}”।`,
      ),
      [
        array(chars, { marks: { done: range(best.from, best.from + best.length - 1) }, pointers: {} }),
        vars({ window: answer, length: best.length, best: best.length }),
        map(LAST_SEEN, lastSeen),
      ],
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Use a sliding window that never contains a repeated character. Move the right end forward one character at a time, and remember the last index where each character appeared. If the new character is already inside the window, move the left end to just after its earlier copy. The left end must never move backwards, so take the larger of its current value and that new position. The answer is the longest window seen on the way. This is O(n) time, and the memory depends only on how many different characters exist.",
    "এমন একটি sliding window রাখুন, যার ভেতরে কোনো character দুবার নেই। ডান প্রান্তটি এক ঘর করে এগোবে, আর কোন character শেষবার কোথায় ছিল তা মনে রাখবেন। নতুন character-টি window-এর ভেতরে আগেই থাকলে বাঁ প্রান্তকে তার আগের copy-র ঠিক পরে নিয়ে যান। বাঁ প্রান্ত কখনো পেছাবে না, তাই তার এখনকার জায়গা আর নতুন জায়গার মধ্যে যেটি বড় সেটিই নিন। চলার পথে সবচেয়ে লম্বা window-টিই উত্তর। সময় O(n), আর memory কত লাগবে তা ঠিক হয় কত রকম character আসতে পারে তা দিয়ে।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You look for the longest stretch of neighbouring characters in which nothing appears twice. Only its length is returned.",
            "পাশাপাশি থাকা character-দের এমন একটি টানা অংশ খুঁজছেন, যেখানে কিছুই দুবার নেই। সবচেয়ে লম্বা অংশটির দৈর্ঘ্য বললেই হবে।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Contiguous.** You cannot skip characters. In `abcabdeb`, picking a, b, c, d and e from different places is not allowed.",
              "**টানা অংশ হতে হবে।** মাঝখান থেকে কিছু বাদ দেওয়া যাবে না। `abcabdeb` থেকে এখান-ওখান থেকে a, b, c, d, e তুলে নিলে তা উত্তর নয়।",
            ),
            text(
              "**Up to 100,000 characters.** There are about 5 billion substrings, so you cannot look at each of them.",
              "**সর্বোচ্চ ১,০০,০০০ character।** এত বড় string-এ টানা অংশ আছে প্রায় ৫০০ কোটি। সবগুলো দেখা সম্ভব নয়।",
            ),
            text(
              "**The alphabet is not stated.** Ask whether the text is plain ASCII, any byte, or full Unicode. It changes how you store the last positions.",
              "**কোন কোন character আসবে, বলা নেই।** শুধু ASCII, যেকোনো byte, নাকি পুরো Unicode, জিজ্ঞেস করে নিন। শেষ অবস্থানগুলো কীভাবে রাখবেন, তা এর ওপর নির্ভর করে।",
            ),
          ],
        },
        {
          type: "example",
          input: 's = "abcabdeb"',
          output: "5",
          text: text(
            "`cabde` sits at indices 2 to 6. Extending it left adds a second b, and extending it right does the same.",
            "`cabde` আছে index 2 থেকে 6 পর্যন্ত। বাঁয়ে এক ঘর বাড়ালে আরেকটি b ঢোকে, ডানে বাড়ালেও তা-ই।",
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
              title: text("Try every starting point", "প্রতিটি জায়গা থেকে শুরু করে দেখা"),
              text: text(
                "From each index, extend to the right until a character repeats. This is correct, but the next start reads almost all of the same characters again.",
                "প্রতিটি index থেকে ডানে যেতে থাকুন, যতক্ষণ না কিছু দ্বিতীয়বার আসে। উত্তর ঠিকই হয়, কিন্তু পরের index থেকে শুরু করলে প্রায় সেই একই character-গুলো আবার পড়তে হয়।",
              ),
            },
            {
              title: text("Notice what survives a repeat", "পুনরাবৃত্তি হলে কতটুকু টিকে থাকে?"),
              text: text(
                "Suppose the window is `cab` and the next character is another a. The part after the first a, which is `b`, still has no repeats. So you can keep it and drop only what comes before.",
                "ধরুন window-তে আছে `cab`, আর এরপর এল আরেকটি a। প্রথম a-র পরের অংশ `b`-তে কোনো পুনরাবৃত্তি নেই। তাই সেটুকু রেখে শুধু আগের অংশ ফেলে দিলেই চলে।",
              ),
            },
            {
              title: text("Slide a window", "window সরিয়ে নিন"),
              text: text(
                "For each right end, keep the smallest left end that leaves no repeat. As right moves on, this left end can only stay or move right, because adding a character never repairs a repeat.",
                "প্রতিটি right-এর জন্য এমন সবচেয়ে ছোট left রাখুন, যাতে window-তে পুনরাবৃত্তি না থাকে। right এগোলে left হয় একই জায়গায় থাকে, নয়তো ডানে যায়। কারণ নতুন character যোগ করে পুরোনো পুনরাবৃত্তি দূর করা যায় না।",
              ),
            },
            {
              title: text("Jump instead of stepping", "এক ঘর করে নয়, এক লাফে"),
              text: text(
                "If you store the last index of each character, you know where the earlier copy is. Set `left` to one past it directly, without removing characters one by one.",
                "প্রতিটি character-এর শেষ index জমা থাকলে আগের copy কোথায়, তা জানাই আছে। তাই একটি একটি করে না সরিয়ে `left`-কে সরাসরি তার পরের ঘরে বসান।",
              ),
            },
            {
              title: text("Never move left backwards", "left যেন কখনো না পেছায়"),
              text: text(
                "The stored index may belong to a copy that the window has already passed. Use `max(left, lastSeen + 1)`. The second scenario below shows why.",
                "জমা থাকা index-টি এমন copy-রও হতে পারে, যাকে window আগেই পার হয়ে এসেছে। তাই নিন `max(left, lastSeen + 1)`। কেন, তা নিচের দ্বিতীয় উদাহরণে দেখুন।",
              ),
            },
          ],
        },
        trace(
          text("The window grows and jumps", "window বাড়ে, আবার লাফ দেয়"),
          {
            active: text("character read now", "এখন যে character পড়া হলো"),
            window: text("current window", "এখনকার window"),
            muted: text("left behind", "পেছনে ফেলে আসা"),
            done: text("longest window", "সবচেয়ে লম্বা window"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record("abcabdeb") },
            { id: "old-copy", label: text("A copy outside the window", "window-এর বাইরের copy"), frames: record("abba") },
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
              "**`abba`:** at the last a, the stored index is 0 while `left` is already 2. Setting `left` to 1 would bring back a window with two b’s and give 3. The right answer is 2.",
              "**`abba`:** শেষ a-তে এসে জমা থাকা index 0, অথচ `left` ততক্ষণে 2। `left`-কে 1-এ বসালে window-তে আবার দুটি b ঢুকে যায়, উত্তর আসে 3। ঠিক উত্তর 2।",
            ),
            text(
              "**Empty string:** the loop never runs and the answer is 0.",
              "**খালি string:** loop একবারও চলে না, উত্তর 0।",
            ),
            text(
              "**All the same:** `aaaa` gives 1. The window is pushed forward at every step.",
              "**সব একই character:** `aaaa`-এর উত্তর 1। প্রতি ধাপে window এক ঘর করে সরে যায়।",
            ),
            text(
              "**No repeat at all:** the window reaches the last character and is the whole string. Update the best length inside the loop, not only when a repeat appears.",
              "**কোনো পুনরাবৃত্তি নেই:** window শেষ পর্যন্ত গিয়ে পুরো string-ই হয়ে যায়। তাই সবচেয়ে বড় দৈর্ঘ্য প্রতি ধাপেই update করুন, শুধু পুনরাবৃত্তি পেলে নয়।",
            ),
            text(
              "**Text beyond ASCII:** in UTF-8 a Bengali letter takes three bytes. Counting bytes then gives a wrong answer. Decode to code points first and use a hash map for the last positions.",
              "**ASCII-র বাইরের লেখা:** UTF-8-এ একটি বাংলা অক্ষর তিন byte নেয়। তখন byte ধরে গুনলে উত্তর ভুল আসবে। আগে code point-এ ভেঙে নিন, আর শেষ অবস্থান রাখুন hash map-এ।",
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
          type: "text",
          text: text(
            "n is the length of the string and k is the number of different characters that can occur, such as 26, 128 or 256.",
            "n হলো string-এর দৈর্ঘ্য, আর k হলো মোট কত রকম character আসতে পারে, যেমন 26, 128 বা 256।",
          ),
        },
        {
          type: "complexity",
          rows: [
            {
              approach: text("Window with last-seen indices", "শেষ index মনে রেখে window"),
              time: "O(n)",
              space: "O(k)",
              why: text(
                "One step per character, with one read and one write in a table. For a fixed alphabet the table has a constant size, so people also call this O(1) space.",
                "প্রতি character-এ একটিই ধাপ: table থেকে একবার পড়া, একবার লেখা। k নির্দিষ্ট হলে table-এর মাপও নির্দিষ্ট, তাই অনেকে একে O(1) space-ও বলেন।",
              ),
              chosen: true,
            },
            {
              approach: text("Window with a set", "set দিয়ে window"),
              time: "O(n)",
              space: "O(k)",
              why: text(
                "The left end moves one step at a time and removes characters from the set. Each character enters once and leaves at most once, so there are at most 2n steps.",
                "left এক ঘর করে এগোয় আর set থেকে character সরায়। প্রতিটি character একবার ঢোকে, বড়জোর একবার বেরোয়। তাই মোট ধাপ 2n-এর বেশি নয়।",
              ),
            },
            {
              approach: text("Extend from every start", "প্রতিটি index থেকে বাড়ানো"),
              time: "O(n · min(n, k))",
              space: "O(k)",
              why: text(
                "A stretch without repeats cannot be longer than k, so each start stops within k + 1 steps. It is usually quoted as O(n²), which is what you get when k is as large as n.",
                "পুনরাবৃত্তি ছাড়া কোনো অংশ k-এর চেয়ে লম্বা হতে পারে না। তাই প্রতিটি শুরু থেকে k + 1 ধাপের মধ্যেই থামতে হয়। সাধারণত একে O(n²) বলা হয়, k যখন n-এর মতো বড় তখন সেটিই দাঁড়ায়।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "“Longest contiguous part that satisfies a rule” is a strong hint for a sliding window.",
      "“শর্ত মেনে চলে এমন সবচেয়ে লম্বা টানা অংশ” শুনলেই sliding window-এর কথা ভাবুন।",
    ),
    text(
      "The window works because both ends only move right. Protect that with `max`.",
      "দুই প্রান্তই শুধু ডানে যায় বলে window কাজ করে। `max` দিয়ে সেটি নিশ্চিত করুন।",
    ),
    text(
      "Storing the last position, not just “seen or not”, lets the left end jump.",
      "শুধু “দেখেছি কি না” নয়, শেষ অবস্থানটিও রাখুন। তাহলে left এক লাফে যেতে পারে।",
    ),
    text(
      "Ask which characters can occur before you choose between an array and a hash map.",
      "array নেবেন না hash map, তা ঠিক করার আগে জেনে নিন কোন কোন character আসতে পারে।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <algorithm>
#include <array>
#include <iostream>
#include <string>

// Length of the longest contiguous part of s in which no byte repeats.
int longestWithoutRepeat(const std::string& s) {
    std::array<int, 256> lastSeen;  // byte value -> its last index, or -1
    lastSeen.fill(-1);

    int left = 0;
    int best = 0;
    for (int right = 0; right < static_cast<int>(s.size()); ++right) {
        const auto c = static_cast<unsigned char>(s[right]);

        // An old copy may lie before the window, so left never moves back.
        left = std::max(left, lastSeen[c] + 1);
        lastSeen[c] = right;
        best = std::max(best, right - left + 1);
    }
    return best;
}

int main() {
    std::cout << longestWithoutRepeat("abcabdeb") << "\n";  // 5
    return 0;
}
`,
    notes: [
      text(
        "`char` is signed on many platforms, so a byte above 127 would become a negative index. The cast to `unsigned char` prevents that.",
        "অনেক platform-এ `char` signed। তাই 127-এর বড় byte ঋণাত্মক index হয়ে যেতে পারে। `unsigned char`-এ cast করলে সেটি হয় না।",
      ),
      text(
        "Starting every entry at −1 means “never seen”. Then `lastSeen[c] + 1` is 0 and the `max` leaves `left` alone, so no extra condition is needed.",
        "শুরুতে সব ঘরে −1, মানে “এখনো দেখিনি”। তখন `lastSeen[c] + 1` হয় 0, আর `max`-এর কারণে `left` একই থাকে। আলাদা শর্ত লাগে না।",
      ),
      text(
        "The function treats each byte as one character, which is right for ASCII. See the edge cases for other text.",
        "এখানে প্রতিটি byte-কে একটি character ধরা হয়েছে, ASCII-র জন্য সেটি ঠিক। অন্য লেখার জন্য edge case-গুলো দেখুন।",
      ),
    ],
  },
  references: cite("gfg-longest-unique", "usaco-sliding", "tih-array", "tih-string"),
};
