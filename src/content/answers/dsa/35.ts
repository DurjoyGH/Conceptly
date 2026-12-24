import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import type { LocalizedText } from "@/domain/localized";
import { cite } from "../../sources";
import { array, frame, map, range, text, trace, vars, type Marks } from "../builders";

const NEED = text("Still needed: character → count", "এখনো দরকার: character → কয়টি");

/** Says what reading one character did to the counters. `before` is its counter before the step. */
function explainRead(char: string, before: number | undefined, missing: number): LocalizedText {
  if (before === undefined) {
    return text(
      `“${char}” does not occur in t. It makes the window longer and helps nothing.`,
      `“${char}” t-তে নেই। window লম্বা হলো ঠিকই, কিন্তু কোনো কাজে লাগল না।`,
    );
  }
  if (before <= 0) {
    return text(
      `The window already had enough “${char}”. Its counter drops to ${before - 1}, which means a spare copy.`,
      `“${char}” আগেই যথেষ্ট ছিল। counter নেমে ${before - 1} হলো, মানে একটি বাড়তি copy আছে।`,
    );
  }
  return missing === 0
    ? text(
        `“${char}” was the last missing character. The window now contains all of t.`,
        `“${char}”-ই শেষ ঘাটতি ছিল। এখন window-তে t-এর সবকিছু আছে।`,
      )
    : text(
        `“${char}” was needed, so \`missing\` drops to ${missing}.`,
        `“${char}” দরকার ছিল, তাই \`missing\` কমে ${missing} হলো।`,
      );
}

/** Runs the algorithm. Each shrink is one frame that shows the smallest complete window. */
function record(s: string, t: string): FrameInput[] {
  const chars = [...s];
  const need = new Map<string, number>();
  for (const char of t) need.set(char, (need.get(char) ?? 0) + 1);
  let missing = t.length;
  let left = 0;
  let best = "";
  let bestFrom = 0;
  const panels = (marks: Marks, pointers: Record<string, number>, changed: string[], touched: string[] = []) => [
    array(chars, { label: "s", marks, pointers }),
    vars({ missing, best: best || "–" }, changed),
    map(NEED, need, { active: touched }),
  ];
  const frames = [
    frame(
      text("Count what t asks for", "t-তে কী কী লাগবে, গুনে রাখি"),
      text(
        `t is “${t}”, so ${t.length} characters are missing at the start. \`right\` collects them, \`left\` removes what is not needed.`,
        `t হলো “${t}”, তাই শুরুতে ${t.length}টি character বাকি। \`right\` সেগুলো জোগাড় করে, আর \`left\` অদরকারিগুলো ছাঁটে।`,
      ),
      panels({}, {}, []),
    ),
  ];

  for (const [right, char] of chars.entries()) {
    const before = need.get(char);
    if (before !== undefined) {
      need.set(char, before - 1);
      if (before > 0) missing--;
    }
    const helped = before !== undefined && before > 0;
    frames.push(
      frame(
        text(`Read “${char}”`, `“${char}” পড়ি`),
        explainRead(char, before, missing),
        panels(
          { muted: range(0, left - 1), window: range(left, right - 1), active: [right] },
          { left, right },
          helped ? ["missing"] : [],
          before === undefined ? [] : [char],
        ),
      ),
    );
    if (missing > 0) continue;

    let dropped = "";
    while ((need.get(chars[left]) ?? -1) < 0) {
      const spare = need.get(chars[left]);
      if (spare !== undefined) need.set(chars[left], spare + 1);
      dropped += chars[left];
      left++;
    }
    const current = s.slice(left, right + 1);
    const improved = best === "" || current.length < best.length;
    if (improved) {
      best = current;
      bestFrom = left;
    }
    const essential = chars[left];
    const trimmed =
      dropped === ""
        ? text("Nothing can be dropped.", "বাদ দেওয়ার মতো কিছু নেই।")
        : text(`We can drop “${dropped}” from the left.`, `বাঁ থেকে “${dropped}” বাদ দেওয়া যায়।`);
    frames.push(
      frame(
        dropped === ""
          ? text(`“${current}” cannot shrink`, `“${current}” আর ছোট হয় না`)
          : text(`Shrink to “${current}”`, `ছোট করে “${current}”`),
        text(
          `${trimmed.en} “${current}” has length ${current.length}${improved ? ", the best so far" : `, no better than ${best.length}`}. Its first character, “${essential}”, is essential. We drop it too and look for another.`,
          `${trimmed.bn} “${current}”-এর দৈর্ঘ্য ${current.length}${improved ? ", এখন পর্যন্ত সবচেয়ে ছোট" : `, ${best.length}-এর চেয়ে ভালো নয়`}। এর প্রথম character “${essential}” ছাড়া চলে না। সেটিও ফেলে দিয়ে আরেকটি খুঁজতে যাই।`,
        ),
        panels({ muted: range(0, left - 1), done: range(left, right) }, { left, right }, improved ? ["best"] : []),
      ),
    );
    need.set(essential, (need.get(essential) ?? 0) + 1);
    missing++;
    left++;
  }
  frames.push(
    frame(
      text(`The answer is “${best}”`, `উত্তর “${best}”`),
      text(
        `\`right\` has passed all ${s.length} characters. \`left\` moved ${left} times in total and never went back.`,
        `\`right\` ${s.length}টি character-ই পার হয়েছে। \`left\` সব মিলিয়ে সরেছে ${left} বার, একবারও পেছায়নি।`,
      ),
      panels({ done: range(bestFrom, bestFrom + best.length - 1) }, {}, []),
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Count how many of each character t needs, then slide a window over s. Extend the right end until nothing is missing. Then shrink from the left as long as the window stays complete, and remember the shortest one. A single number, the count of characters still missing, tells you whether the window is complete without comparing tables. Each end only moves forward, so the time is O(|s| + |t|). The extra space is one counter per possible character.",
    "t-তে কোন character কয়টি লাগবে, আগে গুনে নিন। তারপর s-এর ওপর একটি window চালান। যতক্ষণ কিছু কম আছে, ডান প্রান্ত বাড়ান। সব পেয়ে গেলে বাঁ দিক থেকে ছোট করুন, যতক্ষণ কিছুর ঘাটতি না হয়, আর সবচেয়ে ছোটটি মনে রাখুন। মোট কয়টি character এখনো বাকি, শুধু এই একটি সংখ্যা দেখেই বোঝা যায় window সম্পূর্ণ কি না, পুরো table মেলাতে হয় না। দুই প্রান্তই শুধু সামনে যায়, তাই সময় O(|s| + |t|)। বাড়তি space লাগে সম্ভাব্য প্রতিটি character-এর জন্য একটি counter।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You need the shortest stretch of s from which you could pick out all the letters of t. The letters may appear in any order, and other characters may sit between them.",
            "s-এর এমন সবচেয়ে ছোট টানা অংশ চাই, যেখান থেকে t-এর সবগুলো অক্ষর তুলে নেওয়া যায়। অক্ষরগুলো যেকোনো ক্রমে থাকতে পারে, মাঝখানে অন্য character থাকলেও অসুবিধা নেই।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Repeats count.** If t is `aab`, one a is not enough. You need two a’s and one b, so a plain set of characters is the wrong tool.",
              "**কয়বার আছে, সেটিও দেখতে হবে।** t যদি `aab` হয়, একটি a-তে চলবে না। লাগবে দুটি a আর একটি b। তাই শুধু character-এর set রাখলে ভুল হবে।",
            ),
            text(
              "**Contiguous part, returned as text.** You return the characters themselves, not just the length, so remember where the best window starts.",
              "**টানা অংশটিই return করতে হবে।** শুধু দৈর্ঘ্য নয়, লেখাটিও চাই। তাই সেরা window কোথায় শুরু, তা মনে রাখুন।",
            ),
            text(
              "**There may be no answer.** Then return an empty string.",
              "**উত্তর না-ও থাকতে পারে।** তখন খালি string return করুন।",
            ),
            text(
              "**Up to 100,000 characters in each string.** The target is linear time in |s| + |t|, where |s| means the length of s. Trying every start and end is out.",
              "**প্রতিটি string-এ সর্বোচ্চ ১,০০,০০০ character।** সময় চাই |s| + |t|-এর সমানুপাতে, যেখানে |s| মানে s-এর দৈর্ঘ্য। তাই শুরু আর শেষের সব জোড়া দেখা চলবে না।",
            ),
          ],
        },
        {
          type: "example",
          input: 's = "xaybzcab", t = "abc"',
          output: '"cab"',
          text: text(
            "`aybzc` also contains a, b and c, but it needs five characters. The last three characters of s do it in three, and no answer can be shorter than t.",
            "`aybzc`-তেও a, b, c আছে, তবে লাগে পাঁচটি character। s-এর শেষ তিনটিতেই কাজ হয়ে যায়। আর উত্তর কখনো t-এর চেয়ে ছোট হতে পারে না।",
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
              title: text("Try every start", "প্রতিটি শুরু থেকে চেষ্টা"),
              text: text(
                "From each index of s, extend until the window is complete. That is O(|s|²), and the next start counts almost the same characters again.",
                "s-এর প্রতিটি index থেকে window বাড়ান, যতক্ষণ না সব পাওয়া যায়। এতে O(|s|²) লাগে, আর পরের index থেকে প্রায় একই character আবার গুনতে হয়।",
              ),
            },
            {
              title: text("See how completeness behaves", "window সম্পূর্ণ হলে কী হয়, খেয়াল করুন"),
              text: text(
                "Adding a character never makes a complete window incomplete. Removing one never repairs an incomplete window. A property that moves in one direction like this is what a sliding window needs.",
                "সম্পূর্ণ window-তে আরও character যোগ করলে সেটি সম্পূর্ণই থাকে। অসম্পূর্ণ window থেকে কিছু বাদ দিলে সেটি কখনো সম্পূর্ণ হয় না। শর্তটি এভাবে একমুখী বলেই sliding window খাটে।",
              ),
            },
            {
              title: text("Grow until complete, then shrink", "সব পাওয়া পর্যন্ত বাড়ান, তারপর ছাঁটুন"),
              text: text(
                "Move `right` until nothing is missing. Then move `left` while the window stays complete. The window just before it breaks is the shortest one that ends at this `right`.",
                "কিছুই আর বাকি না থাকা পর্যন্ত `right` এগিয়ে নিন। তারপর window সম্পূর্ণ থাকা পর্যন্ত `left` সরান। ভেঙে যাওয়ার ঠিক আগের window-টিই এই `right`-এ শেষ হওয়া সবচেয়ে ছোট window।",
              ),
            },
            {
              title: text("Count needs, and let spares go negative", "দরকার গুনুন, বাড়তি হলে ঋণাত্মক হতে দিন"),
              text: text(
                "Keep `need[c]`: how many more of c the window requires. Reading c lowers it, dropping c raises it. A negative value means spare copies, which can be dropped safely.",
                "`need[c]`-তে রাখুন c আরও কয়টি লাগবে। c পড়লে এটি কমে, বাদ দিলে বাড়ে। ঋণাত্মক মানে বাড়তি copy আছে, সেগুলো নিশ্চিন্তে ফেলে দেওয়া যায়।",
              ),
            },
            {
              title: text("Track one number instead of a table", "পুরো table নয়, একটি সংখ্যা দেখুন"),
              text: text(
                "Comparing all counters at every step would cost extra work. Keep `missing`, the number of required characters not yet covered, repeats included. Lower it only when `need[c]` was above zero. The window is complete exactly when `missing` is 0.",
                "প্রতি ধাপে সব counter মেলাতে গেলে বাড়তি সময় যায়। তার বদলে `missing` রাখুন, মানে মোট আর কয়টি character বাকি, একই অক্ষর একাধিকবার লাগলে সেগুলোও ধরে। `need[c]` শূন্যের বেশি থাকলেই শুধু এটি কমান। `missing` 0 হলেই window সম্পূর্ণ।",
              ),
            },
          ],
        },
        trace(
          text("Collect on the right, trim on the left", "ডানে জোগাড়, বাঁয়ে ছাঁটাই"),
          {
            active: text("just read, and its counter", "এইমাত্র পড়া character ও তার counter"),
            window: text("current window", "এখনকার window"),
            done: text("complete and as short as possible", "সম্পূর্ণ, আর ছোট করা যায় না"),
            muted: text("dropped", "বাদ দেওয়া"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record("xaybzcab", "abc") },
            { id: "repeats", label: text("t needs two a’s", "t-তে দুটি a লাগে"), frames: record("abbaac", "aab") },
          ],
        ),
        {
          type: "heading",
          text: text("Why two nested loops are still linear", "loop-এর ভেতরে loop, তবু linear কেন"),
        },
        {
          type: "text",
          text: text(
            "One shrink can take many steps, so do not multiply the two loops. Count the total instead. `right` moves |s| times. Each move of `left` drops a character that `right` has already read, and no character is dropped twice, so `left` also moves at most |s| times over the whole run. That is at most 2|s| moves of constant cost, plus |t| to count the needs. Adding up all the work and spreading it over the steps is called **amortized analysis**.",
            "একবার ছাঁটতে অনেক ধাপ লাগতে পারে, তাই দুটি loop গুণ করে হিসাব করলে ভুল হবে। মোট কত ধাপ, সেটি গুনুন। `right` সরে |s| বার। `left` প্রতিবার এমন একটি character ফেলে, যা `right` আগেই পড়েছে, আর কোনোটিই দুবার ফেলা হয় না। তাই পুরো সময়ে সেটিও সরে বড়জোর |s| বার। মোট 2|s|-এর বেশি নড়াচড়া নয়, প্রতিটির খরচ নির্দিষ্ট। সঙ্গে t গুনতে |t|। এভাবে মোট কাজ যোগ করে ধাপগুলোর মধ্যে ভাগ করে দেখাকে বলে **amortized analysis**।",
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
              "**Not enough copies:** s = `ab`, t = `aa` has every letter of t but only one a. `missing` never reaches 0, so the result is empty.",
              "**যথেষ্ট copy নেই:** s = `ab`, t = `aa` হলে a আছে, কিন্তু একটিই। `missing` কখনো 0 হয় না, তাই ফল খালি।",
            ),
            text(
              "**t longer than s:** no window can be long enough. The same logic returns an empty string without a special check.",
              "**t যদি s-এর চেয়ে লম্বা হয়:** কোনো window-ই যথেষ্ট বড় হতে পারে না। আলাদা শর্ত ছাড়াই খালি string আসে।",
            ),
            text(
              "**Empty t:** nothing is missing from the start, so the shrinking loop could run past the window. Return an empty string before the loop.",
              "**খালি t:** শুরু থেকেই কিছু বাকি নেই, তাই ছাঁটার loop window পার হয়ে চলে যেতে পারে। loop-এর আগেই খালি string return করে দিন।",
            ),
            text(
              "**Several shortest windows:** the question does not say which one to return. Updating only on a strictly shorter window gives you the leftmost one.",
              "**একই মাপের একাধিক window:** কোনটি return করতে হবে, প্রশ্নে বলা নেই। আগেরটির চেয়ে সত্যিই ছোট হলে তবেই update করুন, তাহলে সবচেয়ে বাঁয়েরটি পাবেন।",
            ),
            text(
              "**Upper and lower case:** `A` and `a` are different characters here. Confirm that before you size the counter table.",
              "**বড় ও ছোট হাতের অক্ষর:** এখানে `A` আর `a` আলাদা character। counter-এর table কত বড় হবে, তা ঠিক করার আগে নিশ্চিত হয়ে নিন।",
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
            "k is the number of different characters that can occur, 256 when you work with bytes. The returned string is not counted as extra space.",
            "k হলো কত রকম character আসতে পারে, byte ধরে কাজ করলে 256। যে string return হয়, সেটি বাড়তি space-এ ধরা হয়নি।",
          ),
        },
        {
          type: "complexity",
          rows: [
            {
              approach: text("Sliding window with a missing count", "Sliding window ও missing-এর হিসাব"),
              time: "O(|s| + |t|)",
              space: "O(k)",
              why: text(
                "At most 2|s| pointer moves, each touching one counter. With an array of counters this is a worst-case bound, not an average.",
                "pointer সরে বড়জোর 2|s| বার, প্রতিবার একটি counter বদলায়। counter-গুলো array-তে থাকলে এটি worst case-এর হিসাব, গড় নয়।",
              ),
              chosen: true,
            },
            {
              approach: text("Sliding window, comparing all counters", "Sliding window, প্রতিবার সব counter মেলানো"),
              time: "O(k · |s| + |t|)",
              space: "O(k)",
              why: text(
                "The same moves, but every step checks the whole table. It is still linear for a fixed alphabet, with a constant that can be 256 times larger.",
                "একই নড়াচড়া, কিন্তু প্রতি ধাপে পুরো table দেখা হয়। k নির্দিষ্ট হলে এটিও linear, তবে ধাপপ্রতি কাজ 256 গুণ পর্যন্ত বেশি হতে পারে।",
              ),
            },
            {
              approach: text("Binary search on the window length", "window-এর দৈর্ঘ্যে binary search"),
              time: "O(|s| log |s| + |t|)",
              space: "O(k)",
              why: text(
                "If some window of length L is complete, a window of length L + 1 is too, as long as s is long enough. So the length can be searched, with one pass over s per guess.",
                "L দৈর্ঘ্যের কোনো window সম্পূর্ণ হলে L + 1 দৈর্ঘ্যেরও একটি পাওয়া যায়, যদি s ততটা লম্বা হয়। তাই দৈর্ঘ্যের ওপর binary search চলে, প্রতিটি অনুমানের জন্য s একবার ঘুরে দেখতে হয়।",
              ),
            },
            {
              approach: text("Extend from every start", "প্রতিটি শুরু থেকে বাড়ানো"),
              time: "O(|s|² + |t|)",
              space: "O(k)",
              why: text(
                "Even with the missing count, up to |s| starts each read up to |s| characters.",
                "missing গুনে রাখলেও |s|টি শুরুর প্রতিটি থেকে |s| পর্যন্ত character পড়তে হতে পারে।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "For the shortest valid window, grow until it is valid and shrink until it is about to break.",
      "শর্ত মানে এমন সবচেয়ে ছোট window চাইলে শর্ত পূরণ পর্যন্ত বাড়ান, তারপর ভাঙার আগ পর্যন্ত ছোট করুন।",
    ),
    text(
      "One counter for “how much is missing” replaces comparing whole frequency tables.",
      "“আর কত বাকি” এই একটি সংখ্যা রাখলে প্রতিবার পুরো গণনার table মেলাতে হয় না।",
    ),
    text(
      "Let the counters go negative, so that spare copies are easy to recognize.",
      "counter ঋণাত্মক হতে দিন, তাহলে কোনটি বাড়তি তা সহজেই চেনা যায়।",
    ),
    text(
      "Count total pointer moves, not loop depth, when you argue that a window is linear.",
      "window কেন linear, তা বোঝাতে কয়টি loop আছে তা নয়, pointer মোট কতবার সরে তা গুনুন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <array>
#include <cstddef>
#include <iostream>
#include <string>

// Shortest contiguous part of s that contains every character of t,
// repeats included. Returns "" when there is none.
std::string minimumWindow(const std::string& s, const std::string& t) {
    if (t.empty()) {
        return "";
    }
    // How many more of each byte the window needs. Negative means spare copies.
    std::array<int, 256> need{};
    for (const char c : t) {
        ++need[static_cast<unsigned char>(c)];
    }

    std::size_t missing = t.size();
    std::size_t left = 0;
    std::size_t bestStart = 0;
    std::size_t bestLength = s.size() + 1;  // longer than any real window

    for (std::size_t right = 0; right < s.size(); ++right) {
        int& added = need[static_cast<unsigned char>(s[right])];
        if (added > 0) {
            --missing;
        }
        --added;

        while (missing == 0) {
            const std::size_t length = right - left + 1;
            if (length < bestLength) {
                bestStart = left;
                bestLength = length;
            }
            int& dropped = need[static_cast<unsigned char>(s[left])];
            ++dropped;
            if (dropped > 0) {
                ++missing;  // that copy was essential
            }
            ++left;
        }
    }
    return bestLength > s.size() ? "" : s.substr(bestStart, bestLength);
}

int main() {
    std::cout << "\"" << minimumWindow("xaybzcab", "abc") << "\"\n";  // "cab"
    return 0;
}
`,
    notes: [
      text(
        "Characters that are not in t start at 0, so they only go negative and never change `missing`. No separate check is needed.",
        "যেসব character t-তে নেই, তাদের counter শুরু হয় 0 থেকে। তাই সেগুলো শুধু ঋণাত্মকই হয়, `missing` কখনো বদলায় না। আলাদা করে দেখতে হয় না।",
      ),
      text(
        "Only the start and the length are stored. Calling `substr` for every better window could copy O(|s|²) characters in total, so it runs once at the end.",
        "শুধু শুরু আর দৈর্ঘ্য রাখা হয়। প্রতিবার ভালো window পেলেই `substr` ডাকলে মোট O(|s|²) character copy হতে পারে। তাই সেটি শেষে একবারই চলে।",
      ),
      text(
        "The table has one slot per byte value, and the cast to `unsigned char` keeps the index between 0 and 255. For Unicode text, use a hash map keyed by code point.",
        "table-এ প্রতিটি byte মানের জন্য একটি ঘর। `unsigned char`-এ cast করলে index 0 থেকে 255-এর মধ্যেই থাকে। Unicode লেখার জন্য code point-কে key করে hash map নিন।",
      ),
    ],
  },
  references: cite("gfg-min-window", "erickson-amortized", "tih-array"),
};
