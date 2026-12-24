import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, map, range, text, trace, type Marks } from "../builders";

/** Counts the first word, spends those letters on the second, and records each step. */
function record(first: string, second: string): FrameInput[] {
  const left = new Map<string, number>();
  for (const letter of first) left.set(letter, (left.get(letter) ?? 0) + 1);

  const panels = (firstMarks: Marks, secondMarks: Marks, mapMarks: Parameters<typeof map>[2]) => [
    array([...first], { label: text("First string", "প্রথম string"), marks: firstMarks, showIndex: false }),
    array([...second], { label: text("Second string", "দ্বিতীয় string"), marks: secondMarks, showIndex: false }),
    map(text("Letters left: letter → count", "হাতে আছে: অক্ষর → কয়টি"), left, mapMarks),
  ];
  const emptied = () => [...left].filter(([, count]) => count === 0).map(([letter]) => letter);

  const frames = [
    frame(
      text("Count the first string", "প্রথম string-এর অক্ষর গুনে নিই"),
      text(
        `Both strings have ${first.length} letters, so we go on. The counters now hold every letter of "${first}".`,
        `দুটি string-এই ${first.length}টি করে অক্ষর, তাই এগোনো যায়। "${first}"-এর প্রতিটি অক্ষর এখন counter-এ জমা আছে।`,
      ),
      panels({ active: range(0, first.length - 1) }, {}, {}),
    ),
  ];
  const passed = { muted: range(0, first.length - 1) };

  for (const [i, letter] of [...second].entries()) {
    const count = left.get(letter) ?? 0;
    if (count === 0) {
      frames.push(
        frame(
          text(`No "${letter}" left`, `"${letter}" আর নেই`),
          text(
            `The second string asks for another "${letter}", but the first one has none left to give. The answer is false.`,
            `দ্বিতীয় string-এ আরও একটি "${letter}" চাই, কিন্তু প্রথমটির কাছে দেওয়ার মতো আর নেই। উত্তর false।`,
          ),
          panels(passed, { muted: range(0, i - 1), warn: [i] }, { done: emptied(), warn: [letter] }),
          "error",
        ),
      );
      return frames;
    }
    left.set(letter, count - 1);
    frames.push(
      frame(
        text(`Use one "${letter}"`, `একটি "${letter}" খরচ করি`),
        text(
          `The counter for "${letter}" is ${count}, so we can use one. It drops to ${count - 1}.`,
          `"${letter}"-এর counter-এ আছে ${count}, তাই একটি খরচ করা যায়। এখন থাকল ${count - 1}।`,
        ),
        panels(passed, { muted: range(0, i - 1), active: [i] }, { done: emptied(), active: [letter] }),
      ),
    );
  }
  frames.push(
    frame(
      text("Nothing missing, nothing left", "কিছু কম পড়েনি, কিছু বাকিও নেই"),
      text(
        "Every letter was found. The lengths were equal, so nothing can be left over either. The answer is true.",
        "প্রতিটি অক্ষরই পাওয়া গেছে। দৈর্ঘ্য সমান ছিল, তাই বাড়তি কিছু পড়ে থাকারও উপায় নেই। উত্তর true।",
      ),
      panels(passed, { done: range(0, second.length - 1) }, { done: emptied() }),
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Two strings are rearrangements of each other exactly when every character appears the same number of times in both. So I first compare the lengths, then count the letters of the first string in 26 counters and subtract the letters of the second. If a counter would drop below zero, the answer is `false`. That is O(n) time and O(1) extra space. For Unicode I would normalize both strings, agree on what counts as one character, and keep the counts in a hash map.",
    "একটি string-এর অক্ষর এদিক-ওদিক করে অন্যটি বানানো যায় তখনই, যখন প্রতিটি character দুটিতেই সমান সংখ্যক বার থাকে। তাই আগে দৈর্ঘ্য মিলিয়ে নেব, তারপর 26টি counter-এ প্রথম string-এর অক্ষর গুনে দ্বিতীয়টির অক্ষর এক এক করে বিয়োগ করব। কোনো counter শূন্যের নিচে নামতে চাইলেই উত্তর `false`। সময় O(n), বাড়তি space O(1)। Unicode হলে দুটি string-কে আগে normalize করব, এক character বলতে কী বুঝব তা ঠিক করব, আর গোনার জন্য hash map নেব।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You get two strings. You have to say whether the letters of one, all of them and each used once, can be put in a new order to spell the other. Such strings are called **anagrams**. You do not have to produce the new order.",
            "আপনার হাতে দুটি string। একটির সব অক্ষর ঠিক একবার করে ব্যবহার করে, শুধু জায়গা বদলে, অন্যটি লেখা যায় কি না তা বলতে হবে। এমন দুটি string-কে বলে **anagram**। কীভাবে সাজালে মিলবে, সেটি দেখানোর দরকার নেই।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**All the characters.** Nothing may be left over, so strings of different lengths can never match.",
              "**সব অক্ষর লাগবে।** একটিও বাদ রাখা যাবে না। তাই দৈর্ঘ্য আলাদা হলে মেলার কোনো সম্ভাবনাই নেই।",
            ),
            text(
              "**Repeats matter.** `aab` and `abb` use the same two letters, but not the same number of each.",
              "**কতবার আছে, সেটিও দেখতে হবে।** `aab` আর `abb`-তে অক্ষর একই দুটি, কিন্তু কোনটি কয়বার আছে তা মেলে না।",
            ),
            text(
              "**Only lowercase English letters.** There are just 26 possible values, so the counters fit in a small fixed array.",
              "**শুধু ছোট হাতের ইংরেজি অক্ষর।** সম্ভাব্য মান মাত্র 26টি, তাই ছোট একটি নির্দিষ্ট মাপের array-তেই সব counter এঁটে যায়।",
            ),
          ],
        },
        {
          type: "example",
          input: '"listen", "silent"',
          output: "true",
          text: text(
            "Both have one each of e, i, l, n, s and t. Order is the only difference, and order does not count here.",
            "দুটিতেই e, i, l, n, s আর t একবার করে আছে। তফাত শুধু ক্রমে, আর এখানে ক্রমের কোনো দাম নেই।",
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
              title: text("Do not try the arrangements", "সব রকম করে সাজিয়ে দেখতে যাবেন না"),
              text: text(
                "Ten different letters already have 3,628,800 orders. You need something that stays the same however the letters are moved.",
                "দশটি আলাদা অক্ষরই ৩৬,২৮,৮০০ ভাবে সাজানো যায়। তার চেয়ে এমন কিছু খুঁজুন, যা অক্ষর যেভাবেই সরান না কেন, বদলায় না।",
              ),
            },
            {
              title: text("Sorting is a good first answer", "প্রথম উত্তর হিসেবে sorting ভালো"),
              text: text(
                "Sort both strings and compare them. Anagrams become identical. It is short and correct, and it costs O(n log n). But sorting gives you a full order, which nobody asked for.",
                "দুটি string-ই sort করে মিলিয়ে দেখুন। anagram হলে দুটি হুবহু এক হয়ে যাবে। code ছোট, উত্তরও ঠিক, সময় লাগে O(n log n)। তবে sort করলে পুরো একটি ক্রম পাওয়া যায়, যেটি আসলে কেউ চায়নি।",
              ),
            },
            {
              title: text("Keep only the counts", "শুধু সংখ্যাটুকু রাখুন"),
              text: text(
                "What survives every rearrangement is how many times each letter appears. Adding up letter codes is not enough: `ad` and `bc` have the same sum.",
                "যেভাবেই সাজান, কোন অক্ষর কয়বার আছে তা একই থাকে। অক্ষরের code যোগ করে মেলালে কিন্তু হবে না: `ad` আর `bc`-র যোগফল সমান।",
              ),
            },
            {
              title: text("Fill, then spend", "আগে জমা, পরে খরচ"),
              text: text(
                "Compare the lengths first. Add one for each letter of the first string, then take one away for each letter of the second. A letter that has run out ends the check at once. If none runs out, equal lengths guarantee that every counter is back at zero.",
                "শুরুতেই দৈর্ঘ্য মেলান। প্রথম string-এর প্রতিটি অক্ষরের জন্য এক যোগ করুন, দ্বিতীয়টির প্রতিটির জন্য এক বিয়োগ করুন। কোনো অক্ষর ফুরিয়ে গেলে সেখানেই শেষ। কোনোটি না ফুরালে, দৈর্ঘ্য সমান বলে সব counter শেষে শূন্যেই ফিরবে।",
              ),
            },
          ],
        },
        trace(
          text("Spending the letters of the first string", "প্রথম string-এর অক্ষর খরচ করা"),
          {
            active: text("being counted or used now", "এখন গোনা বা খরচ হচ্ছে"),
            done: text("used up, or fully matched", "সব খরচ হয়েছে বা মিলে গেছে"),
            muted: text("already read", "পড়া হয়ে গেছে"),
            warn: text("needed, but none left", "দরকার, কিন্তু আর নেই"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record("listen", "silent") },
            { id: "wrong-counts", label: text("Same letters, wrong counts", "অক্ষর এক, সংখ্যা আলাদা"), frames: record("aabc", "abbc") },
          ],
        ),
        { type: "heading", text: text("If any Unicode character is allowed", "যেকোনো Unicode character থাকলে") },
        {
          type: "text",
          text: text(
            "Counting still works. What changes is **what you count** and **where you keep the counts**. Unicode gives each symbol a number called a code point, but one visible character can take several of them. In Bengali, “কি” is two code points, ক and the vowel sign ি. A **grapheme cluster** is the group that a reader sees as one character.",
            "গোনার বুদ্ধিটা একই থাকে। বদলায় দুটি জিনিস: **কী গুনবেন** আর **কোথায় রাখবেন**। Unicode প্রতিটি চিহ্নকে একটি নম্বর দেয়, যার নাম code point। কিন্তু চোখে দেখা একটি character-এ কয়েকটি code point থাকতে পারে। যেমন “কি” লিখতে লাগে দুটি code point: ক আর ি-কার। পাঠক যেটুকুকে এক character হিসেবে দেখেন, সেই পুরো দলটির নাম **grapheme cluster**।",
          ),
        },
        {
          type: "table",
          caption: text("The letter é can be stored in two ways", "é অক্ষরটি দুভাবে রাখা যায়"),
          headers: [
            text("What you count", "কী গুনছেন"),
            text("é as one code point", "é একটি code point হলে"),
            text("e plus a separate accent", "e আর আলাদা accent হলে"),
          ],
          rows: [
            [text("UTF-8 bytes", "UTF-8 byte"), text("2", "2"), text("3", "3")],
            [text("Code points", "Code point"), text("1", "1"), text("2", "2")],
            [text("Grapheme clusters", "Grapheme cluster"), text("1", "1"), text("1", "1")],
          ],
        },
        {
          type: "list",
          ordered: true,
          items: [
            text(
              "**Normalize both strings to the same form.** NFC usually joins a letter and its accent into one code point. NFD splits them apart. Either is fine, as long as both strings use the same one. Without this, two strings that look identical can fail.",
              "**দুটি string-কেই একই form-এ normalize করুন।** NFC-তে অক্ষর আর accent সাধারণত জুড়ে একটি code point হয়ে যায়। NFD-তে সেগুলো আলাদা থাকে। যেকোনোটি নিন, তবে দুটি string-এ একই form হতে হবে। তা না হলে দেখতে হুবহু এক দুটি string-ও মিলবে না।",
            ),
            text(
              "**Choose the unit, and say it.** With code points, `éa` and `eá` match in NFD, because the accent is a loose piece, but not in NFC. If an accent must stay with its letter, count grapheme clusters. Then both forms agree.",
              "**কোন একক ধরে গুনবেন, ঠিক করে বলুন।** code point ধরে গুনলে `éa` আর `eá` NFD-তে মিলে যায়, কারণ accent তখন আলাদা একটি টুকরো। NFC-তে আবার মেলে না। accent-কে তার অক্ষরের সঙ্গেই রাখতে চাইলে grapheme cluster গুনুন। তখন দুই form-এই একই উত্তর আসে।",
            ),
            text(
              "**Swap the 26 counters for a hash map.** There are over a million possible code points and no fixed list of clusters, but a string holds only a few different ones. Compare lengths in the unit you chose, never in bytes.",
              "**26টি counter-এর জায়গায় hash map নিন।** সম্ভাব্য code point দশ লাখের বেশি, cluster-এর তো বাঁধা কোনো তালিকাই নেই। অথচ একটি string-এ আলাদা character থাকে অল্প কয়েকটি। দৈর্ঘ্য মেলাবেন ওই একক ধরেই, byte ধরে নয়।",
            ),
          ],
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
              "**Two empty strings:** there is nothing to rearrange, so the answer is `true`. One empty and one non-empty string fail the length check.",
              "**দুটিই খালি string:** সাজানোর কিছু নেই, তাই উত্তর `true`। একটি খালি আর অন্যটি খালি না হলে দৈর্ঘ্যেই আটকে যাবে।",
            ),
            text(
              "**Different lengths:** without the check, `ab` and `abc` can slip through. If the longer string is counted first, no counter goes below zero and the extra `c` is never noticed.",
              "**দৈর্ঘ্য আলাদা:** এটি না দেখলে `ab` আর `abc` ভুল করে মিলে যেতে পারে। বড়টি আগে গুনলে কোনো counter শূন্যের নিচে নামে না, বাড়তি `c`-টিও চোখে পড়ে না।",
            ),
            text(
              "**The same string twice:** it counts as a rearrangement under this wording. Some versions of the question exclude it, so ask.",
              "**একই string দুবার:** এই প্রশ্নের ভাষা অনুযায়ী এটিও মিলবে। কোনো কোনো প্রশ্নে এটি বাদ রাখা হয়, তাই জিজ্ঞেস করে নিন।",
            ),
            text(
              "**A character outside a to z:** `c - 'a'` would then point outside the array. If you cannot trust the input, check it first or use the hash map.",
              "**a থেকে z-এর বাইরের character:** তখন `c - 'a'` array-র সীমানার বাইরে চলে যাবে। input-এর ওপর ভরসা না থাকলে আগে যাচাই করুন, নয়তো hash map নিন।",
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
              approach: text("26 counters", "26টি counter"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "Each string is read once. The number of counters is always 26, however long the strings are, so the space is constant and not O(n).",
                "প্রতিটি string একবারই পড়া হয়। string যত বড়ই হোক, counter সবসময় 26টি। তাই space O(n) নয়, O(1)।",
              ),
              chosen: true,
            },
            {
              approach: text("Hash map, for Unicode", "Hash map, Unicode-এর জন্য"),
              time: "O(n) average",
              space: "O(k)",
              why: text(
                "k is the number of different characters in the text. Normalizing and splitting into clusters also takes time proportional to the text, and the normalized copies need O(n) space.",
                "k হলো লেখায় কয় রকমের character আছে। normalize করা আর cluster-এ ভাগ করার সময়ও লেখার দৈর্ঘ্যের সমানুপাতিক। normalize করা copy রাখলে তার জন্য O(n) space লাগবে।",
              ),
            },
            {
              approach: text("Sort both, then compare", "দুটিই sort করে মেলানো"),
              time: "O(n log n)",
              space: "O(n)",
              why: text(
                "The space is for copies. Sorting in place avoids them, but it changes the caller's strings.",
                "space লাগে copy রাখতে। সরাসরি আসল string sort করলে copy লাগে না, কিন্তু যিনি function-টি call করেছেন তাঁর string বদলে যায়।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "When order does not matter, compare counts instead of sequences.",
      "ক্রমের গুরুত্ব না থাকলে পুরো string না মিলিয়ে কোনটি কয়বার আছে, তা মেলান।",
    ),
    text(
      "Check the lengths first. It is cheap, and it also makes the early exit correct.",
      "আগে দৈর্ঘ্য দেখুন। এতে খরচ প্রায় নেই, আবার মাঝপথে থেমে যাওয়ার যুক্তিটিও এর ওপরেই দাঁড়িয়ে।",
    ),
    text(
      "A fixed alphabet means a fixed array and O(1) space.",
      "অক্ষরের তালিকা নির্দিষ্ট হলে নির্দিষ্ট মাপের array-ই যথেষ্ট, space O(1)।",
    ),
    text(
      "For Unicode: normalize, choose code points or grapheme clusters, then count in a hash map.",
      "Unicode হলে আগে normalize, তারপর code point না grapheme cluster তা ঠিক করা, শেষে hash map-এ গোনা।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <array>
#include <iostream>
#include <string>

// Both strings must contain only the letters 'a' to 'z'.
bool isRearrangement(const std::string& first, const std::string& second) {
    if (first.size() != second.size()) {
        return false;
    }

    std::array<int, 26> left{};  // every counter starts at zero
    for (char c : first) {
        ++left[c - 'a'];
    }
    for (char c : second) {
        if (left[c - 'a'] == 0) {
            return false;  // second needs a letter that first has run out of
        }
        --left[c - 'a'];
    }
    // The lengths are equal, so every counter is back at zero here.
    return true;
}

int main() {
    std::cout << std::boolalpha;
    std::cout << isRearrangement("listen", "silent") << "\n";  // true
    return 0;
}
`,
    notes: [
      text(
        "The braces in `left{}` matter. Without them the 26 counters would start with unknown values.",
        "`left{}`-এর শেষের বন্ধনী দুটি জরুরি। সেগুলো না দিলে 26টি counter-এ শুরুতে কী মান থাকবে, তার ঠিক নেই।",
      ),
      text(
        "No final loop over the counters is needed. The length check and the early `return false` already cover that case.",
        "শেষে আবার সব counter ঘুরে দেখার দরকার নেই। দৈর্ঘ্য মেলানো আর মাঝপথের `return false` মিলেই কাজটি হয়ে যায়।",
      ),
      text(
        "For Unicode, replace the array with `std::unordered_map`. The C++ standard library cannot normalize text or find grapheme clusters, so use a library such as ICU for that.",
        "Unicode হলে array-র জায়গায় `std::unordered_map` নিন। C++-এর standard library দিয়ে normalize করা বা grapheme cluster বের করা যায় না, তার জন্য ICU-র মতো library লাগে।",
      ),
    ],
  },
  references: cite("gfg-anagram", "tih-string", "unicode-normalization", "cppref-unordered-map", "unicode-segmentation"),
};
