import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, text, trace, type Marks } from "../builders";

const isLetterOrDigit = (char: string) => /[a-z0-9]/i.test(char);
/** A space would look like an empty box, so sentences name it. */
const nameOf = (char: string) => (char === " " ? text("The space", "ফাঁকা জায়গাটি") : text(`"${char}"`, `"${char}"`));

/** Walks two pointers inward and records every skip and every comparison. */
function record(sentence: string): FrameInput[] {
  const chars = [...sentence];
  const last = chars.length - 1;
  let left = 0;
  let right = last;
  const cells = chars.map((char) => (char === " " ? "\u00a0" : char));
  const panel = (marks: Marks) => [
    array(cells, {
      marks: { muted: [...range(0, left - 1), ...range(right + 1, last)], ...marks },
      pointers: { L: left, R: right },
    }),
  ];

  const frames = [
    frame(
      text("Start at both ends", "দুই প্রান্ত থেকে শুরু"),
      text(
        "L stands on the first character and R on the last. They will walk toward each other.",
        "L দাঁড়িয়ে প্রথম character-এ, R শেষেরটিতে। দুজন একে অন্যের দিকে এগোবে।",
      ),
      panel({ active: [left, right] }),
    ),
  ];

  while (left < right) {
    const skipLeft = !isLetterOrDigit(chars[left]);
    if (skipLeft || !isLetterOrDigit(chars[right])) {
      const at = skipLeft ? left : right;
      const name = nameOf(chars[at]);
      frames.push(
        frame(
          skipLeft ? text("L skips one", "L একটি বাদ দেয়") : text("R skips one", "R একটি বাদ দেয়"),
          text(
            `${name.en} is not a letter or a digit, so ${skipLeft ? "L moves right" : "R moves left"} without comparing anything.`,
            `${name.bn} অক্ষরও নয়, সংখ্যাও নয়। তাই কিছু না মিলিয়েই ${skipLeft ? "L এক ঘর ডানে" : "R এক ঘর বাঁয়ে"} সরে।`,
          ),
          panel({ active: [at] }),
        ),
      );
      if (skipLeft) left += 1;
      else right -= 1;
      continue;
    }
    const [a, b] = [chars[left].toLowerCase(), chars[right].toLowerCase()];
    if (a !== b) {
      frames.push(
        frame(
          text(`"${a}" and "${b}" differ`, `"${a}" আর "${b}" আলাদা`),
          text(
            "These two should mirror each other and they do not. One bad pair is enough, so the answer is false.",
            "এই দুটির একই হওয়ার কথা ছিল, কিন্তু হয়নি। একটি জোড়া না মিললেই যথেষ্ট, উত্তর false।",
          ),
          panel({ warn: [left, right] }),
          "error",
        ),
      );
      return frames;
    }
    frames.push(
      frame(
        text(`"${a}" matches "${b}"`, `"${a}" আর "${b}" মিলেছে`),
        text(
          chars[left] === chars[right]
            ? "Both sides hold the same character. This pair is settled, so both pointers step inward."
            : `After lowering the case, "${chars[left]}" and "${chars[right]}" are the same. This pair is settled, so both pointers step inward.`,
          chars[left] === chars[right]
            ? "দুই পাশে একই character। এই জোড়ার কাজ শেষ, দুটি pointer-ই এক ঘর ভেতরে ঢোকে।"
            : `ছোট হাতের করে নিলে "${chars[left]}" আর "${chars[right]}" একই। এই জোড়ার কাজ শেষ, দুটি pointer-ই এক ঘর ভেতরে ঢোকে।`,
        ),
        panel({ done: [left, right] }),
      ),
    );
    left += 1;
    right -= 1;
  }

  frames.push(
    frame(
      text("The pointers have met", "দুই pointer এক জায়গায়"),
      text(
        "No pair is left to compare, and none of them disagreed. The answer is true.",
        "মেলানোর মতো আর কোনো জোড়া নেই, আর একটিতেও অমিল পাওয়া যায়নি। উত্তর true।",
      ),
      [array(cells, { marks: { muted: range(0, last), done: range(0, last).filter((at) => isLetterOrDigit(chars[at])) } })],
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "I use two pointers, one at each end of the sentence. Each pointer skips anything that is not a letter or a digit. When both stand on a letter or digit, I compare the two in lowercase. A mismatch means `false`, and if the pointers meet without one, the answer is `true`. Every character is looked at a constant number of times, so it takes O(n) time, and because I never build a cleaned copy, the extra space is O(1).",
    "বাক্যের দুই মাথায় দুটি pointer রাখব। অক্ষর বা সংখ্যা নয় এমন কিছু সামনে পড়লে pointer সেটি পেরিয়ে যাবে। দুটি pointer-ই অক্ষর বা সংখ্যায় দাঁড়ালে ছোট হাতের করে মিলিয়ে দেখব। না মিললে `false`। কোনো অমিল ছাড়াই দুজনের দেখা হয়ে গেলে `true`। প্রতিটি character হাতে গোনা কয়েকবারের বেশি দেখা হয় না, তাই সময় O(n)। পরিষ্কার করা আলাদা কোনো copy বানাই না, তাই বাড়তি space O(1)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "Text that reads the same in both directions is a **palindrome**. Here you check a whole sentence, but only its letters and digits count. Spaces, commas and exclamation marks are treated as if they were not there.",
            "সামনে থেকে আর পেছন থেকে পড়লে একই থাকে, এমন লেখাকে বলে **palindrome**। এখানে যাচাই করতে হবে পুরো একটি বাক্য, তবে গোনায় ধরা হবে শুধু অক্ষর আর সংখ্যা। ফাঁকা জায়গা, কমা, বিস্ময়চিহ্ন এসব যেন নেই-ই।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Case does not matter.** `N` and `n` are the same letter for this check.",
              "**ছোট হাত, বড় হাত এক।** এখানে `N` আর `n` একই অক্ষর।",
            ),
            text(
              "**Digits do matter.** Alphanumeric means letters and digits, so `1a2` is not a palindrome.",
              "**সংখ্যাও গোনায় ধরবেন।** alphanumeric মানে অক্ষর ও সংখ্যা দুটিই। তাই `1a2` palindrome নয়।",
            ),
            text(
              "**O(1) extra space.** This is the real restriction. You may not store a cleaned or reversed copy of up to 200,000 characters.",
              "**বাড়তি space O(1)।** আসল বাধা এটিই। ২,০০,০০০ character পর্যন্ত লম্বা বাক্যের পরিষ্কার করা বা উল্টানো কোনো copy রাখা যাবে না।",
            ),
          ],
        },
        {
          type: "example",
          input: '"Never odd, or even!"',
          output: "true",
          text: text(
            "What counts is `neveroddoreven`, which is the same backwards. The space and the comma do not sit in mirrored places, so you cannot simply compare position `i` with position `n - 1 - i`.",
            "গোনায় ধরার মতো অংশটুকু হলো `neveroddoreven`, উল্টো দিক থেকেও একই। তবে ফাঁকা জায়গা আর কমা দুই পাশে সমান দূরত্বে নেই। তাই সরাসরি `i` আর `n - 1 - i` মেলালে হবে না।",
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
              title: text("Clean, reverse, compare", "পরিষ্কার করো, উল্টাও, মেলাও"),
              text: text(
                "The direct solution copies the letters and digits in lowercase, reverses the copy and compares the two. It is correct and O(n), but it needs O(n) memory. Name it, then ask what the copy is for.",
                "সোজা পথ হলো অক্ষর আর সংখ্যাগুলো ছোট হাতের করে আলাদা string-এ তোলা, সেটিকে উল্টানো, তারপর দুটি মেলানো। উত্তর ঠিক, সময়ও O(n), কিন্তু memory লাগে O(n)। এটি আগে বলে নিন, তারপর নিজেকে প্রশ্ন করুন: copy-টি আসলে কী কাজে লাগছে?",
              ),
            },
            {
              title: text("See which pairs are compared", "কোনটির সঙ্গে কোনটি মেলে, দেখুন"),
              text: text(
                "Comparing with the reverse only checks first against last, second against second last, and so on. You can read those pairs straight from the original sentence, from both ends.",
                "উল্টানো string-এর সঙ্গে মেলানো মানে প্রথমটি শেষটির সঙ্গে, দ্বিতীয়টি শেষের আগেরটির সঙ্গে মেলানো। এই জোড়াগুলো তো মূল বাক্যের দুই মাথা থেকেই সরাসরি পড়া যায়।",
              ),
            },
            {
              title: text("Skip instead of removing", "মুছবেন না, পেরিয়ে যান"),
              text: text(
                "Before each comparison, move the left pointer right until it stands on a letter or digit. Do the same from the other side. Keep `left < right` in these inner loops too, or a sentence made only of punctuation will run off the end.",
                "প্রতিবার মেলানোর আগে বাঁ দিকের pointer-কে ডানে সরাতে থাকুন, যতক্ষণ না সে অক্ষর বা সংখ্যায় পৌঁছায়। ডান দিকেরটিও একইভাবে বাঁয়ে সরান। ভেতরের এই loop দুটিতেও `left < right` শর্তটি রাখুন। নইলে শুধু যতিচিহ্ন দিয়ে লেখা বাক্যে pointer সীমানা পেরিয়ে যাবে।",
              ),
            },
            {
              title: text("Compare, then step inward", "মেলান, তারপর ভেতরে ঢুকুন"),
              text: text(
                "Different characters end the check with `false`. If they match, move both pointers one step. When they meet or cross, every pair has been checked. A single character left in the middle mirrors itself.",
                "দুটি আলাদা হলে সেখানেই `false`। মিললে দুটি pointer-ই এক ঘর করে এগোবে। দুজনের দেখা হলে বা একে অন্যকে পেরিয়ে গেলে বুঝবেন সব জোড়া দেখা শেষ। মাঝখানে একটি character একা থাকলে সে নিজেই নিজের জোড়া।",
              ),
            },
          ],
        },
        trace(
          text("Two pointers walking inward", "দুই দিক থেকে দুই pointer"),
          {
            active: text("being looked at now", "এখন দেখা হচ্ছে"),
            done: text("matching characters", "মিলে গেছে"),
            muted: text("already passed", "পার হয়ে এসেছি"),
            warn: text("a pair that does not match", "যে জোড়া মেলেনি"),
          },
          [
            { id: "palindrome", label: text("A palindrome", "Palindrome"), frames: record("No, on!") },
            { id: "digits", label: text("Digits count too", "সংখ্যাও গোনা হয়"), frames: record("a1, 2a") },
            { id: "punctuation", label: text("Only punctuation", "শুধু যতিচিহ্ন"), frames: record("?! .") },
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
              "**Nothing to compare:** an empty sentence, or one like `?!`, has no letters or digits. An empty text equals its reverse, so the answer is `true`.",
              "**মেলানোর মতো কিছু নেই:** বাক্য খালি হলে, বা `?!`-এর মতো হলে তাতে কোনো অক্ষর বা সংখ্যা থাকে না। খালি লেখা উল্টালেও খালি, তাই উত্তর `true`।",
            ),
            text(
              "**Case tricks with digits:** some solutions ignore case by accepting codes that differ by 32. The digit `0` is 48 and `P` is 80, so `0P` would wrongly pass. Convert to lowercase and compare for equality.",
              "**case মেলানোর চালাকি:** কেউ কেউ দুটি character-এর code-এর তফাত 32 হলেই মিলেছে ধরে নেন। কিন্তু `0`-এর code 48 আর `P`-এর 80, ফলে `0P`-ও ভুল করে পাস করে যায়। ছোট হাতের করে নিয়ে সরাসরি সমান কি না দেখুন।",
            ),
            text(
              "**Characters outside ASCII:** in C++, `char` may be signed, so such a byte can be negative. Passing such a value to `std::isalnum` is undefined behavior. Convert it to `unsigned char` first.",
              "**ASCII-র বাইরের character:** C++-এ `char` signed হতে পারে, তখন এমন byte-এর মান ঋণাত্মক হয়ে যায়। এমন মান `std::isalnum`-কে দিলে undefined behavior। আগে `unsigned char` বানিয়ে নিন।",
            ),
            text(
              "**Other scripts:** `std::isalnum` looks at one byte at a time, and by default it knows only English letters and digits. Letters such as é or ক would be skipped as if they were punctuation. For real multilingual text you need a Unicode library.",
              "**অন্য ভাষার লেখা:** `std::isalnum` একবারে একটি byte দেখে, আর এমনিতে চেনে শুধু ইংরেজি অক্ষর ও সংখ্যা। é বা ক-এর মতো অক্ষরকে সে যতিচিহ্নের মতোই বাদ দিয়ে যাবে। সত্যিকারের বহুভাষিক লেখার জন্য Unicode library দরকার।",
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
              approach: text("Two pointers", "Two pointers"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "There are loops inside a loop, but the pointers only move toward each other. Together they take at most n steps. A mismatch near the ends stops the check early.",
                "loop-এর ভেতরে loop আছে ঠিকই, কিন্তু pointer দুটি শুধু একে অন্যের দিকেই এগোয়। দুজন মিলে সর্বোচ্চ n ধাপ। শুরুর দিকেই অমিল পেলে আগেই থেমে যায়।",
              ),
              chosen: true,
            },
            {
              approach: text("Clean copy and its reverse", "পরিষ্কার copy আর তার উল্টো রূপ"),
              time: "O(n)",
              space: "O(n)",
              why: text(
                "Just as fast in Big-O terms and easier to read, but the copies break the O(1) space rule.",
                "Big-O-র হিসাবে সমান দ্রুত, পড়তেও সহজ। কিন্তু copy রাখতে হয় বলে O(1) space-এর শর্ত ভাঙে।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "To check a mirror property, read from both ends. You do not need a reversed copy.",
      "দুই পাশ একই কি না দেখতে হলে দুই মাথা থেকে পড়ুন। উল্টানো copy লাগে না।",
    ),
    text(
      "Skip unwanted characters while you read, and you do not have to remove them first.",
      "অদরকারি character পড়ার সময়ই পেরিয়ে যান, তাহলে আগে মুছে নেওয়ার ঝামেলা থাকে না।",
    ),
    text(
      "Inner loops that move a pointer need the same boundary check as the outer loop.",
      "ভেতরের যে loop pointer সরায়, তাতেও বাইরের loop-এর মতো সীমানার শর্ত লাগবে।",
    ),
    text(
      "In C++, convert a `char` to `unsigned char` before calling `std::isalnum` or `std::tolower`.",
      "C++-এ `std::isalnum` বা `std::tolower` call করার আগে `char`-কে `unsigned char` বানিয়ে নিন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <cctype>
#include <iostream>
#include <string>

// Taking unsigned char keeps the <cctype> calls valid for every byte.
bool isLetterOrDigit(unsigned char c) {
    return std::isalnum(c) != 0;
}

int toLower(unsigned char c) {
    return std::tolower(c);
}

bool isPalindrome(const std::string& sentence) {
    if (sentence.empty()) {
        return true;
    }

    std::size_t left = 0;
    std::size_t right = sentence.size() - 1;

    while (left < right) {
        if (!isLetterOrDigit(sentence[left])) {
            ++left;
        } else if (!isLetterOrDigit(sentence[right])) {
            --right;
        } else if (toLower(sentence[left]) != toLower(sentence[right])) {
            return false;
        } else {
            ++left;
            --right;
        }
    }
    return true;
}

int main() {
    std::cout << std::boolalpha;
    std::cout << isPalindrome("Never odd, or even!") << "\n";  // true
    return 0;
}
`,
    notes: [
      text(
        "One `if` chain replaces the two inner loops. Each round moves at least one pointer, and `left < right` is checked before every step.",
        "ভেতরের দুটি loop-এর বদলে এখানে একটি `if` chain। প্রতিবার অন্তত একটি pointer সরে, আর প্রতি ধাপের আগে `left < right` দেখা হয়।",
      ),
      text(
        "The empty sentence is handled first, because `size() - 1` on an unsigned zero wraps around to a huge number.",
        "খালি বাক্যের কাজ আগেই সেরে ফেলা হয়েছে। কারণ string-এর size unsigned। শূন্য থেকে এক বাদ দিলে `size() - 1` ঋণাত্মক না হয়ে বিশাল একটি সংখ্যা হয়ে যায়।",
      ),
      text(
        "The sentence is passed by `const` reference. Passing it by value would copy all 200,000 characters and use O(n) space.",
        "বাক্যটি নেওয়া হয়েছে `const` reference হিসেবে। value হিসেবে নিলে ২,০০,০০০ character-এর copy তৈরি হতো, অর্থাৎ O(n) space।",
      ),
    ],
  },
  references: cite("gfg-palindrome", "cppref-isalnum", "usaco-twopointers", "tih-string"),
};
