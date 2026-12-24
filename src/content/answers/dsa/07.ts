import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, map, range, text, trace } from "../builders";

/** Counts every letter, then rereads the string and records both passes. */
function record(word: string): FrameInput[] {
  const letters = [...word];
  const counts = new Map<string, number>();
  const label = text("Letter → how many times", "অক্ষর → কতবার");
  const frames: FrameInput[] = [];

  for (const [i, letter] of letters.entries()) {
    const count = (counts.get(letter) ?? 0) + 1;
    counts.set(letter, count);
    frames.push(
      frame(
        text(`Pass 1: count "${letter}"`, `প্রথমবার: "${letter}" গুনি`),
        count === 1
          ? text(
              `"${letter}" appears for the first time. We cannot call it unique yet, because another one may come later.`,
              `"${letter}" এই প্রথম এল। তবে এখনই বলা যায় না যে এটি একবারই আছে, পরে আবার আসতে পারে।`,
            )
          : text(
              `"${letter}" is here again, so its count becomes ${count}. It can no longer be the answer.`,
              `"${letter}" আবার এল, গণনা হলো ${count}। এটি আর উত্তর হতে পারবে না।`,
            ),
        [
          array(letters, { marks: { muted: range(0, i - 1), active: [i] }, pointers: { i } }),
          map(label, counts, { active: [letter] }),
        ],
      ),
    );
  }

  for (const [i, letter] of letters.entries()) {
    const count = counts.get(letter) ?? 0;
    const found = count === 1;
    frames.push(
      frame(
        text(`Pass 2: check "${letter}"`, `দ্বিতীয়বার: "${letter}" দেখি`),
        found
          ? text(
              `"${letter}" has count 1, and every letter before it is repeated. The answer is index ${i}.`,
              `"${letter}" আছে একবারই, আর এর আগের সব অক্ষর একাধিকবার আছে। উত্তর index ${i}।`,
            )
          : text(
              `Index ${i} holds "${letter}", which appears ${count} times in total. Move on.`,
              `index ${i}-এ "${letter}", পুরো string-এ এটি আছে ${count} বার। পরেরটিতে যাই।`,
            ),
        [
          array(letters, {
            marks: { muted: range(0, i - 1), ...(found ? { done: [i] } : { active: [i] }) },
            pointers: { i },
          }),
          map(label, counts, found ? { done: [letter] } : { active: [letter] }),
        ],
        found ? "success" : undefined,
      ),
    );
    if (found) return frames;
  }

  frames.push(
    frame(
      text("Nothing appears once", "একবার আছে এমন অক্ষর নেই"),
      text(
        "The second pass reached the end without finding a count of 1. The answer is -1.",
        "দ্বিতীয়বার শেষ পর্যন্ত গিয়েও গণনা 1 এমন কোনো অক্ষর পাওয়া গেল না। উত্তর -1।",
      ),
      [array(letters, { marks: { muted: range(0, letters.length - 1) } }), map(label, counts)],
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "I read the string twice. The first pass counts how often each letter appears. The second pass goes through the string again from the left and returns the index of the first letter whose count is 1. If there is none, I return `-1`. One look at a letter is not enough, because a repeat may still come later. Two passes are still O(n), and 26 counters are O(1) extra space.",
    "string-টি দুবার পড়ব। প্রথমবার গুনব কোন অক্ষর কয়বার আছে। দ্বিতীয়বার আবার বাঁ দিক থেকে শুরু করব, আর যে অক্ষরের গণনা 1 প্রথমে পাব, তার index return করব। এমন অক্ষর না থাকলে `-1`। একটি অক্ষর একবার দেখেই সিদ্ধান্ত নেওয়া যায় না, কারণ সেটি পরে আবার আসতে পারে। দুবার পড়লেও সময় O(n)-ই থাকে, আর 26টি counter মানে বাড়তি space O(1)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "Among the letters that appear exactly once in the whole string, find the one that comes earliest and return its position. The word “first” is about the place in the string, not about the alphabet.",
            "পুরো string-এ যে অক্ষরগুলো ঠিক একবার আছে, সেগুলোর মধ্যে সবার আগে কোনটি এসেছে তা খুঁজে তার index return করতে হবে। “প্রথম” মানে এখানে string-এ আগে আসা, বর্ণমালায় আগে থাকা নয়।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Exactly once in the whole string.** You can only be sure of that after you have seen the last character.",
              "**পুরো string-এ ঠিক একবার।** শেষ character পর্যন্ত না দেখে এটি নিশ্চিত করে বলা যায় না।",
            ),
            text(
              "**An index is wanted, starting from 0.** If every letter is repeated, the answer is `-1`.",
              "**চাই index, গোনা শুরু 0 থেকে।** সব অক্ষরই একাধিকবার থাকলে উত্তর `-1`।",
            ),
            text(
              "**Up to 100,000 lowercase letters.** Few different letters and a long string: this is a hint to count.",
              "**১,০০,০০০ পর্যন্ত ছোট হাতের অক্ষর।** string লম্বা, কিন্তু অক্ষর মাত্র কয়েক রকম। এটিই ইঙ্গিত দেয়, গুনে ফেলুন।",
            ),
          ],
        },
        {
          type: "example",
          input: '"swiss"',
          output: "1",
          text: text(
            "`s` appears three times, `w` and `i` once each. `w` is at index 1 and comes before `i`.",
            "`s` আছে তিনবার, `w` আর `i` একবার করে। `w` আছে index 1-এ, `i`-এর আগে।",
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
              title: text("The direct way", "সরাসরি পথ"),
              text: text(
                "For each letter, scan the string for another copy. For 50,000 times `a` followed by 50,000 times `b`, every `b` first walks past all the `a`s. That is about 2.5 billion comparisons.",
                "প্রতিটি অক্ষর ধরে পুরো string-এ তার আরেকটি কপি খুঁজুন। ভাবুন ৫০,০০০টি `a`, তারপর ৫০,০০০টি `b`। প্রতিটি `b`-র বেলায় আগে সব `a` পেরোতে হবে। তুলনা দাঁড়ায় প্রায় ২৫০ কোটি।",
              ),
            },
            {
              title: text("Notice what is asked again and again", "একই প্রশ্ন বারবার উঠছে"),
              text: text(
                "The scan keeps asking “how many of this letter are there?” There are only 26 different questions of that kind. Answer all of them once, in advance.",
                "প্রতিবার খোঁজার মানে একটিই প্রশ্ন: “এই অক্ষরটি কয়টি আছে?” এমন আলাদা প্রশ্ন হতে পারে মাত্র 26টি। তাই শুরুতেই একবারে সবগুলোর উত্তর বের করে রাখুন।",
              ),
            },
            {
              title: text("First pass: count", "প্রথমবার: গুনুন"),
              text: text(
                "Keep one counter per letter. The letter itself tells you which counter to use, so each update takes constant time.",
                "প্রতিটি অক্ষরের জন্য একটি counter রাখুন। কোন counter লাগবে, তা অক্ষরটিই বলে দেয়। তাই প্রতিবার গুনতে নির্দিষ্ট অল্প সময় লাগে।",
              ),
            },
            {
              title: text("Second pass: read the string again", "দ্বিতীয়বার: string-টিই আবার পড়ুন"),
              text: text(
                "Go from left to right and stop at the first letter with count 1. Loop over the string and not over the counters, because the counters are in alphabetical order and have forgotten the positions.",
                "বাঁ থেকে ডানে যান, গণনা 1 এমন প্রথম অক্ষরেই থামুন। loop চালাবেন string-এর ওপর, counter-এর ওপর নয়। কারণ counter সাজানো আছে বর্ণমালার ক্রমে, কে আগে এসেছিল তা সেখানে লেখা নেই।",
              ),
            },
          ],
        },
        trace(
          text("Count first, then look", "আগে গুনি, তারপর খুঁজি"),
          {
            active: text("being read now", "এখন পড়া হচ্ছে"),
            done: text("the answer", "উত্তর"),
            muted: text("already read in this pass", "এই দফায় পড়া হয়ে গেছে"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record("swiss") },
            { id: "none", label: text("Every letter repeats", "সব অক্ষর একাধিকবার"), frames: record("abba") },
          ],
        ),
        {
          type: "note",
          tone: "tip",
          title: text("Can it be done in one pass?", "একবার পড়েই কি হয়?"),
          text: text(
            "Yes. For each letter store its index the first time, and a “repeated” mark the second time. At the end take the smallest stored index among the 26 entries. This helps when the text arrives as a stream and cannot be read again. For a string in memory it is still O(n), only with more to explain.",
            "হয়। প্রতিটি অক্ষর প্রথমবার এলে তার index রাখুন, আবার এলে লিখে রাখুন “একাধিকবার”। শেষে 26টি ঘরের মধ্যে সবচেয়ে ছোট index-টি নিন। লেখা যখন stream হয়ে আসে, আবার পড়ার সুযোগ থাকে না, তখন এটি কাজে লাগে। string memory-তে থাকলে সময় সেই O(n)-ই, শুধু বোঝাতে কথা বেশি লাগে।",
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
              "**Empty string:** neither pass does anything, so the answer is `-1`.",
              "**খালি string:** কোনোবারই পড়ার কিছু থাকে না, তাই উত্তর `-1`।",
            ),
            text(
              "**The unique letter is last:** in `aab` the answer is 2. The second pass must be allowed to reach the end.",
              "**একবার আসা অক্ষরটি একদম শেষে:** `aab`-এর উত্তর 2। দ্বিতীয়বার পড়ার সময় শেষ পর্যন্ত যেতে দিতে হবে।",
            ),
            text(
              "**Alphabetical order is a trap:** in `zab` all three letters are unique and the answer is 0, for `z`. A loop over the counters would find `a` first and return 1.",
              "**বর্ণমালার ক্রমে ফাঁদ:** `zab`-এ তিনটি অক্ষরই একবার করে আছে, উত্তর 0, অর্থাৎ `z`। counter-এর ওপর loop চালালে আগে `a` পাওয়া যেত, উত্তর আসত 1।",
            ),
            text(
              "**Other characters:** 26 counters work only for `a` to `z`. For any byte use 256 counters, and for wider text use a hash map.",
              "**অন্য character থাকলে:** 26টি counter চলে শুধু `a` থেকে `z` পর্যন্ত। যেকোনো byte-এর জন্য 256টি counter নিন, আরও বড় পরিসরের লেখার জন্য hash map।",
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
              approach: text("Count, then read again", "গুনে নিয়ে আবার পড়া"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "Two passes read at most 2n letters, and constant factors are dropped. The 26 counters do not grow with the string.",
                "দুবারে সর্বোচ্চ 2n অক্ষর পড়তে হয়, আর Big-O-তে 2-এর মতো ধ্রুবক ধরা হয় না। string বড় হলেও counter সেই 26টিই থাকে।",
              ),
              chosen: true,
            },
            {
              approach: text("One pass with stored indices", "index রেখে একবার পড়া"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "n letters, plus a final look at 26 entries.",
                "n-টি অক্ষর পড়া, আর শেষে 26টি ঘর দেখা।",
              ),
            },
            {
              approach: text("Search for a copy of each letter", "প্রতিটি অক্ষরের কপি খোঁজা"),
              time: "O(n²)",
              space: "O(1)",
              why: text(
                "Each of the n letters may need a scan over a large part of the string.",
                "n-টি অক্ষরের প্রতিটির জন্য string-এর বড় একটি অংশ ঘুরতে হতে পারে।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "If a decision depends on the whole input, collect the facts in one pass and decide in the next.",
      "সিদ্ধান্ত নিতে পুরো input জানা লাগলে একবার ঘুরে তথ্য জোগাড় করুন, পরেরবার সিদ্ধান্ত নিন।",
    ),
    text(
      "Two passes one after the other are O(n). Only a loop inside a loop multiplies.",
      "পরপর দুবার ঘুরলেও O(n)। গুণ হয় তখন, যখন এক loop-এর ভেতরে আরেকটি loop চলে।",
    ),
    text(
      "Counters keep amounts, not order. For “first”, go back to the string.",
      "counter-এ সংখ্যা থাকে, ক্রম থাকে না। “প্রথম” খুঁজতে হলে string-এই ফিরে যান।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <array>
#include <iostream>
#include <string>

// Index of the first letter that appears exactly once, or -1.
// The text must contain only the letters 'a' to 'z'.
int firstUniqueIndex(const std::string& text) {
    std::array<int, 26> count{};  // every counter starts at zero
    for (char c : text) {
        ++count[c - 'a'];
    }
    // Read the text again, not the counters, to respect the original order.
    for (std::size_t i = 0; i < text.size(); ++i) {
        if (count[text[i] - 'a'] == 1) {
            return static_cast<int>(i);
        }
    }
    return -1;
}

int main() {
    std::cout << firstUniqueIndex("swiss") << "\n";  // 1
    return 0;
}
`,
    notes: [
      text(
        "`c - 'a'` turns a letter into a position from 0 to 25. Because the position is computed directly, this small array does the job of a hash map without any hashing.",
        "`c - 'a'` দিয়ে অক্ষরটি 0 থেকে 25-এর মধ্যে একটি অবস্থানে বদলে যায়। অবস্থানটি সরাসরি হিসাব করা যায় বলে hashing ছাড়াই ছোট এই array hash map-এর কাজ করে দেয়।",
      ),
      text(
        "The loop index is `std::size_t`, the type of `text.size()`. It is converted to `int` only for the result, which must be able to hold -1.",
        "loop-এর index `std::size_t`, কারণ `text.size()`-ও তা-ই। `int` বানানো হয় শুধু return করার সময়, কারণ ফলাফলে -1-ও রাখতে হতে পারে।",
      ),
    ],
  },
  references: cite("gfg-first-unique", "tih-string", "mit-lec4-hashing"),
};
