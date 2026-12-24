import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, text, trace } from "../builders";

const quote = (piece: string) => `“${piece}”`;
const quotedEn = (pieces: readonly string[]) => new Intl.ListFormat("en").format(pieces.map(quote));
const quotedBn = (pieces: readonly string[]) =>
  [pieces.slice(0, -1).map(quote).join(", "), ...pieces.slice(-1).map(quote)].filter((part) => part !== "").join(" আর ");

/** Fills `can` from left to right. Neighbouring positions where nothing fits share one frame. */
function record(letters: string, words: readonly string[]): FrameInput[] {
  const n = letters.length;
  const longest = Math.max(...words.map((word) => word.length));
  const can: (boolean | undefined)[] = [true, ...Array<undefined>(n).fill(undefined)];
  const lastWord = new Map<number, string>();
  const frames: FrameInput[] = [];

  const show = (
    title: LocalizedText,
    body: LocalizedText,
    now: { cells?: number[]; ends?: number[]; word?: string },
    tone?: FrameInput["tone"],
  ) => {
    const positions = [...can.keys()];
    frames.push(
      frame(
        title,
        body,
        [
          array(words, {
            label: text("Dictionary", "Dictionary"),
            showIndex: false,
            marks: { active: now.word ? [words.indexOf(now.word)] : [] },
          }),
          array([...letters], { label: text("Text", "Text"), marks: { active: now.cells ?? [] } }),
          array(
            can.map((value) => (value === undefined ? "" : value ? "T" : "F")),
            {
              label: text("can[i]: the first i letters can be split", "can[i]: প্রথম i-টি অক্ষর ভাগ করা যায়"),
              marks: {
                done: positions.filter((i) => can[i] === true),
                muted: positions.filter((i) => can[i] === false),
                active: now.ends ?? [],
              },
            },
          ),
        ],
        tone,
      ),
    );
  };

  show(
    text("Start with nothing", "শুরু শূন্য অক্ষর দিয়ে"),
    text(
      "can[0] is true, because zero letters need zero words. Every later T will grow out of this one.",
      "can[0] শুরুতেই true, কারণ শূন্য অক্ষরের জন্য কোনো শব্দই লাগে না। পরের সব T আসবে এটির ওপর ভর করে।",
    ),
    { ends: [0] },
  );

  let failed: { ends: number[]; pieces: string[] } = { ends: [], pieces: [] };
  const showFailed = () => {
    const { ends, pieces } = failed;
    if (ends.length === 0) return;
    const span = ends.length === 1 ? `${ends[0]}` : `${ends[0]}–${ends[ends.length - 1]}`;
    show(
      text(`can[${span}] = F`, `can[${span}] = F`),
      text(
        `Starting from an earlier T, the pieces to try are ${quotedEn(pieces)}. ${pieces.length === 2 ? "Neither" : "None of them"} is in the dictionary, so no split can end ${ends.length === 1 ? "here" : "at these positions"}.`,
        `আগের কোনো T থেকে শুরু করলে দেখার মতো টুকরো ${quotedBn(pieces)}। একটিও dictionary-তে নেই, তাই ${ends.length === 1 ? "এখানে" : "এসব position-এ"} কোনো ভাগ শেষ হতে পারে না।`,
      ),
      { cells: ends.map((end) => end - 1), ends },
    );
    failed = { ends: [], pieces: [] };
  };

  for (let end = 1; end <= n; end += 1) {
    const rejected: string[] = [];
    can[end] = false;
    for (let length = 1; length <= Math.min(longest, end); length += 1) {
      const start = end - length;
      if (!can[start]) continue;
      const piece = letters.slice(start, end);
      if (!words.includes(piece)) {
        rejected.push(piece);
        continue;
      }
      can[end] = undefined;
      showFailed();
      can[end] = true;
      lastWord.set(end, piece);
      const reason =
        start === 0
          ? text(
              `It starts at the very beginning, so the first ${end} letters can be split.`,
              `শব্দটি শুরু হয়েছে একদম প্রথম অক্ষর থেকে, তাই প্রথম ${end}টি অক্ষর ভাগ করা যায়।`,
            )
          : text(
              `The ${start} letters before it can be split too, because can[${start}] is T. So the first ${end} letters can be split.`,
              `can[${start}] = T, মানে এর আগের ${start}টি অক্ষরও ভাগ করা যায়। তাই প্রথম ${end}টি অক্ষর ভাগ করা গেল।`,
            );
      const missed =
        rejected.length === 0
          ? text("", "")
          : text(
              `${quotedEn(rejected)} ${rejected.length === 1 ? "is not in the dictionary" : "are not in the dictionary"}, but `,
              `${quotedBn(rejected)} dictionary-তে নেই, কিন্তু `,
            );
      show(
        text(`can[${end}] = T`, `can[${end}] = T`),
        text(
          `${missed.en}${quote(piece)} is${missed.en ? "" : " in the dictionary"}. ${reason.en}`,
          `${missed.bn}${quote(piece)} ${missed.bn ? "আছে" : "dictionary-তে আছে"}। ${reason.bn}`,
        ),
        { cells: range(start, end - 1), ends: [end], word: piece },
      );
      break;
    }
    if (!can[end]) {
      failed.ends.push(end);
      failed.pieces.push(...rejected);
    }
  }
  showFailed();

  if (can[n]) {
    const split: string[] = [];
    for (let end = n; end > 0; end -= split[0].length) split.unshift(lastWord.get(end) ?? "");
    show(
      text("Return true", "true return করি"),
      text(
        `The last box covers the whole text and it is T. Walking back through the words gives ${split.join(" + ")}.`,
        `শেষ ঘরটি পুরো text-এর জন্য, আর সেটি T। শব্দগুলো ধরে পেছনে হাঁটলে পাই ${split.join(" + ")}।`,
      ),
      { ends: [n] },
      "success",
    );
  } else {
    show(
      text("Return false", "false return করি"),
      text(
        `The last box is F. Part of the text can be split, but no split reaches the end, and the question asks for the entire string.`,
        `শেষ ঘরটি F। text-এর কিছু অংশ ভাগ করা যায় ঠিকই, কিন্তু কোনো ভাগ শেষ পর্যন্ত পৌঁছায় না। প্রশ্নে চাওয়া হয়েছে পুরো string।`,
      ),
      { ends: [n] },
      "error",
    );
  }
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Use dynamic programming over positions. Let `can[i]` mean that the first `i` letters can be split into dictionary words, with `can[0] = true`. For each position `i`, look back for a word that ends there and starts at a position that is already true. The answer is `can[n]`. Trying every split by brute force takes O(2ⁿ) time in the worst case. With a hash set and the longest word length L, this version takes O(n · L²) on average, and that includes the cost of hashing each piece.",
    "position ধরে ধরে dynamic programming করুন। `can[i]` মানে প্রথম `i`-টি অক্ষরকে dictionary-র শব্দে ভাগ করা যায়, আর শুরুতে `can[0] = true`। প্রতিটি position `i`-তে এসে পেছনে তাকান: এমন কোনো শব্দ কি এখানে শেষ হয়েছে, যার শুরুর position আগে থেকেই true? উত্তর থাকবে `can[n]`-এ। সব রকম ভাগ চেষ্টা করলে worst case-এ লাগে O(2ⁿ)। hash set আর সবচেয়ে লম্বা শব্দের দৈর্ঘ্য L কাজে লাগালে এখানে গড়ে লাগে O(n · L²), প্রতিটি টুকরো hash করার খরচ ধরেই।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You have to place cuts in the string so that every piece between two cuts is a dictionary word. No letter may be left over and no letter may be used twice. You only return true or false, not the words themselves.",
            "string-টির মাঝে মাঝে এমনভাবে দাগ কাটতে হবে, যেন দুই দাগের মাঝের প্রতিটি টুকরো dictionary-র একটি শব্দ হয়। কোনো অক্ষর বাদ পড়বে না, দুবারও ব্যবহার হবে না। return করবেন শুধু true বা false, শব্দগুলো দিতে হবে না।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Taking the first word you see can fail.** In the sample, “log” is a word, but after it you are left with “indatalog”, which cannot be split.",
              "**প্রথম যে শব্দ মেলে, সেটিই নিলে ভুল হতে পারে।** উদাহরণে “log” একটি শব্দ। কিন্তু সেটি নিলে পড়ে থাকে “indatalog”, যাকে আর ভাগ করা যায় না।",
            ),
            text(
              "**Taking the longest word can fail too.** With `[team, teams, send]`, the text “teamsend” needs the shorter “team”.",
              "**সবচেয়ে লম্বা শব্দ নিলেও ভুল হতে পারে।** `[team, teams, send]` দিয়ে “teamsend” ভাগ করতে গেলে ছোট শব্দ “team”-ই লাগবে।",
            ),
            text(
              "**Words can repeat.** You never have to remember which words were used, only how far you have come.",
              "**একই শব্দ বারবার নেওয়া যায়।** তাই কোন শব্দ নেওয়া হয়ে গেছে তা মনে রাখতে হয় না। কত দূর এলেন, সেটুকুই যথেষ্ট।",
            ),
            text(
              "**Up to 300 letters.** There are 299 gaps between letters, and each one is either cut or not. That makes 2²⁹⁹ possible splits, a number with 91 digits.",
              "**সর্বোচ্চ ৩০০ অক্ষর।** অক্ষরগুলোর মাঝে ফাঁক ২৯৯টি, আর প্রতিটিতে হয় দাগ কাটবেন, নয়তো কাটবেন না। মোট ভাগের সংখ্যা 2²⁹⁹, লিখতে গেলে ৯১ অঙ্কের একটি সংখ্যা।",
            ),
          ],
        },
        {
          type: "example",
          input: "\"logindatalog\", [\"log\", \"login\", \"data\"]",
          output: "true",
          text: text(
            "The split is login + data + log. The word “log” is a trap at the start and exactly right at the end.",
            "ভাগটি হলো login + data + log। খেয়াল করুন, “log” শুরুতে নিলে ফাঁদ, অথচ শেষে ঠিক এটিই লাগে।",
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
              title: text("Write the brute force as recursion", "brute force-টি recursion দিয়ে লিখুন"),
              text: text(
                "Try every prefix. If it is a word, ask the same question about the rest of the string. Return true if any choice works. This never misses an answer.",
                "শুরু থেকে প্রতিটি prefix নিয়ে দেখুন। সেটি শব্দ হলে বাকি string-এর জন্য আবার একই প্রশ্ন করুন। কোনো একটি পথে মিললেই true। এতে কোনো উত্তর বাদ পড়ে না।",
              ),
            },
            {
              title: text("See why it explodes", "কেন এটি এত ধীর হয়ে যায়"),
              text: text(
                "Take “aaaa…ab” with the words a, aa, aaa and so on. Every split of the a's gets tried, and each one fails at the b. The recursion asks about the same leftover string again and again, once for every way of getting there.",
                "ধরুন text হলো “aaaa…ab”, আর শব্দ a, aa, aaa ইত্যাদি। a-গুলোকে যতভাবে ভাগ করা যায়, সবই চেষ্টা হবে, আর প্রতিবার আটকাবে b-তে এসে। একই বাকি অংশে যত পথে পৌঁছানো যায়, তাকে নিয়ে ততবারই নতুন করে প্রশ্ন করা হয়।",
              ),
            },
            {
              title: text("Count the different questions", "আলাদা প্রশ্ন আসলে কয়টি?"),
              text: text(
                "What remains depends only on where you are, not on how you got there. A string of n letters has just n + 1 positions, so there are only n + 1 different questions. Answer each one once and store it. That is dynamic programming.",
                "সামনে কী বাকি আছে, তা নির্ভর করে আপনি কোথায় আছেন তার ওপর। কোন পথে এসেছেন, তাতে কিছু যায় আসে না। n-টি অক্ষরে position মাত্র n + 1-টি, তাই আলাদা প্রশ্নও n + 1-টি। প্রতিটির উত্তর একবার বের করে রেখে দিন। এটাই dynamic programming।",
              ),
            },
            {
              title: text("Define the table and its rule", "table-এর মানে আর নিয়ম ঠিক করুন"),
              text: text(
                "`can[i]` is true when some earlier `can[j]` is true and the letters from j to i form a word. Check `can[j]` first, since that is a single array read, and only then look up the piece in a hash set.",
                "`can[i]` তখনই true, যখন আগের কোনো `can[j]` true আর j থেকে i পর্যন্ত অক্ষরগুলো মিলে একটি শব্দ। আগে `can[j]` দেখুন, কারণ তাতে খরচ প্রায় নেই। সেটি true হলে তবেই টুকরোটি hash set-এ খুঁজুন।",
              ),
            },
            {
              title: text("Do not look back too far", "বেশি পেছনে তাকাবেন না"),
              text: text(
                "No word is longer than the longest word in the dictionary. If that is L letters, only the last L positions matter for each `i`. With words of up to 20 letters, that is at most 6,000 lookups instead of 45,150.",
                "dictionary-র সবচেয়ে লম্বা শব্দের চেয়ে বড় টুকরো কখনোই মিলবে না। সেটি L অক্ষরের হলে প্রতিটি `i`-র জন্য শুধু পেছনের L-টি position দেখলেই হয়। শব্দ সর্বোচ্চ ২০ অক্ষরের হলে ৪৫,১৫০ বারের জায়গায় বড়জোর ৬,০০০ বার খুঁজতে হয়।",
              ),
            },
          ],
        },
        trace(
          text("Filling can[] from left to right", "বাঁ থেকে ডানে can[] ভরা"),
          {
            active: text("the word or position in this step", "এই ধাপের শব্দ বা position"),
            done: text("T: a split can end here", "T: এখানে ভাগ শেষ হতে পারে"),
            muted: text("F: no split ends here", "F: এখানে কোনো ভাগ শেষ হয় না"),
          },
          [
            {
              id: "sample",
              label: text("The sample", "প্রশ্নের উদাহরণ"),
              frames: record("logindatalog", ["log", "login", "data"]),
            },
            {
              id: "longest-fails",
              label: text("Longest word is wrong", "লম্বা শব্দে ভুল"),
              frames: record("teamsend", ["team", "teams", "send"]),
            },
            {
              id: "no-split",
              label: text("No split exists", "ভাগ করা যায় না"),
              frames: record("datalogs", ["log", "login", "data"]),
            },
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
              "**Empty string:** the answer is true, because zero words cover zero letters. It follows from `can[0]`, but agree on it with the interviewer.",
              "**খালি string:** উত্তর true। অক্ষরই নেই, তাই কোনো শব্দও লাগে না। `can[0]` থেকে এটি নিজেই চলে আসে, তবু ইন্টারভিউয়ারের সঙ্গে মিলিয়ে নিন।",
            ),
            text(
              "**Empty dictionary:** any other string gives false. The longest length is then 0 and the inner loop never runs.",
              "**খালি dictionary:** string খালি না হলে উত্তর false। তখন সবচেয়ে লম্বা দৈর্ঘ্য 0, তাই ভেতরের loop চলেই না।",
            ),
            text(
              "**An empty word in the dictionary:** it would match everywhere without moving forward, and a naive recursion would never end. Starting pieces at length 1 ignores it.",
              "**dictionary-তে খালি শব্দ:** এটি সব জায়গায় মেলে, অথচ এক ঘরও এগোয় না। সাদামাটা recursion তখন আর শেষ হয় না। টুকরোর দৈর্ঘ্য 1 থেকে শুরু করলে এটি এমনিতেই বাদ পড়ে।",
            ),
            text(
              "**Only the end is missing:** “datalogs” splits up to “datalog” and then fails on the “s”. Return the last position, not whether any position was true.",
              "**শুধু শেষটুকু মেলে না:** “datalogs”-এ “datalog” পর্যন্ত ভাগ হয়, আটকায় “s”-এ। তাই return করবেন শেষ position-এর মান। মাঝের কোনোটি true ছিল কি না, তা নয়।",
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
            "n is the length of the string, m the number of words, L the length of the longest word, and D the total number of letters in the dictionary. Looking up a piece is not free: hashing k letters takes O(k) time.",
            "n হলো string-এর দৈর্ঘ্য, m শব্দের সংখ্যা, L সবচেয়ে লম্বা শব্দের দৈর্ঘ্য, আর D পুরো dictionary-র মোট অক্ষর। hash set-এ খোঁজা কিন্তু বিনা খরচে হয় না: k অক্ষরের একটি টুকরো hash করতেই O(k) সময় লাগে।",
          ),
        },
        {
          type: "complexity",
          rows: [
            {
              approach: text("DP with a hash set and length limit", "Hash set ও দৈর্ঘ্যের সীমাসহ DP"),
              time: "O(n · L² + D) average",
              space: "O(n + m)",
              why: text(
                "Each of the n positions tries at most L pieces, and hashing one costs up to L. D is for reading the dictionary into the set. The set can hold views of the words. If it copies them, space is O(n + D).",
                "n-টি position-এর প্রতিটিতে বড়জোর L-টি টুকরো, আর একটি hash করতে সর্বোচ্চ L। D লাগে dictionary-টি set-এ তুলতে। set-এ শব্দের copy না রেখে শুধু view রাখলে space এটুকুই, copy রাখলে O(n + D)।",
              ),
              chosen: true,
            },
            {
              approach: text("The same DP without the length limit", "একই DP, দৈর্ঘ্যের সীমা ছাড়া"),
              time: "O(n³ + D) average",
              space: "O(n + m)",
              why: text(
                "There are about n² / 2 pieces, and hashing them reads about n³ / 6 letters. For n = 300 that is 4.5 million letters, which is still fast. It is often called O(n²), but that counts lookups and not letters.",
                "টুকরো আছে প্রায় n² / 2টি, আর সেগুলো hash করতে পড়তে হয় প্রায় n³ / 6টি অক্ষর। n = 300 হলে তা ৪৫ লাখ, এটুকুও দ্রুতই হয়ে যায়। অনেকে একে O(n²) বলেন, তবে তখন গোনা হয় কতবার খোঁজা হলো, কত অক্ষর পড়া হলো তা নয়।",
              ),
            },
            {
              approach: text("DP with a trie", "Trie দিয়ে DP"),
              time: "O(n · L + D)",
              space: "O(n + D)",
              why: text(
                "A trie is a tree of letters. One walk of up to L letters finds every word that starts at a position, so nothing is hashed twice. It is the fastest, with more code to write.",
                "trie হলো অক্ষর দিয়ে বানানো একটি tree। এক position থেকে L অক্ষর পর্যন্ত একবার হাঁটলেই সেখানে শুরু হওয়া সব শব্দ পাওয়া যায়, একই অক্ষর বারবার hash করতে হয় না। সবচেয়ে দ্রুত, তবে code বেশি।",
              ),
            },
            {
              approach: text("Brute force recursion", "Brute force recursion"),
              time: "O(2ⁿ)",
              space: "O(n)",
              why: text(
                "In the worst case it tries all 2ⁿ⁻¹ ways to cut. Hashing does not change the bound, because most calls work on very short leftovers. Space is the recursion depth, if you pass positions and not copies of the string.",
                "worst case-এ দাগ কাটার 2ⁿ⁻¹ রকম উপায়ের সবই চেষ্টা হয়। hash করার খরচ ধরলেও হিসাবটি একই থাকে, কারণ বেশির ভাগ call-এই বাকি অংশ খুব ছোট। space লাগে recursion-এর গভীরতার জন্য, যদি string copy না করে শুধু position পাঠান।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "If the future depends only on your position, there are few different questions. Store their answers.",
      "সামনে কী হবে তা যদি শুধু বর্তমান position-এর ওপর নির্ভর করে, তাহলে আলাদা প্রশ্ন অল্প কয়টি। উত্তরগুলো জমা রাখুন।",
    ),
    text(
      "Neither the shortest nor the longest matching word is always the right one to take first.",
      "ছোট শব্দ আগে বা লম্বা শব্দ আগে, কোনো নিয়মই সবসময় ঠিক নয়।",
    ),
    text(
      "`can[i]` needs two things: a word that ends at `i`, and a true position where it starts.",
      "`can[i]` true হতে দুটি জিনিস লাগে: `i`-তে শেষ হওয়া একটি শব্দ, আর তার শুরুতে একটি true position।",
    ),
    text(
      "Hashing a string costs time in proportion to its length. Say so when you give the complexity.",
      "string যত লম্বা, hash করতে তত সময়। complexity বলার সময় এই খরচও ধরুন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <algorithm>
#include <cstddef>
#include <iostream>
#include <string>
#include <string_view>
#include <unordered_set>
#include <vector>

bool canSplit(const std::string& letters, const std::vector<std::string>& dictionary) {
    const std::unordered_set<std::string_view> words(dictionary.begin(), dictionary.end());
    std::size_t longest = 0;
    for (const std::string& word : dictionary) longest = std::max(longest, word.size());

    const std::string_view text = letters;
    // can[i]: the first i letters can be split into words.
    std::vector<bool> can(text.size() + 1, false);
    can[0] = true;

    for (std::size_t end = 1; end <= text.size(); ++end) {
        const std::size_t farthest = std::min(longest, end);
        for (std::size_t length = 1; length <= farthest; ++length) {
            const std::size_t start = end - length;
            if (can[start] && words.count(text.substr(start, length)) > 0) {
                can[end] = true;
                break;  // one way to reach this position is enough
            }
        }
    }
    return can[text.size()];
}

int main() {
    const std::vector<std::string> dictionary = {"log", "login", "data"};
    std::cout << std::boolalpha << canSplit("logindatalog", dictionary) << "\n";  // true
    return 0;
}
`,
    notes: [
      text(
        "`std::string_view` is a pointer and a length. Taking a piece of the text copies no letters. A `std::string` piece would allocate memory for many of the lookups.",
        "`std::string_view` আসলে একটি pointer আর একটি দৈর্ঘ্য। তাই টুকরো নিতে কোনো অক্ষর copy হয় না। `std::string` দিয়ে টুকরো নিলে অনেক বার নতুন memory নিতে হতো।",
      ),
      text(
        "The views in `words` point into `dictionary`, so the dictionary must outlive the set. Here it does, because both are used only inside this call.",
        "`words`-এর view-গুলো `dictionary`-র ভেতরের memory দেখায়, তাই set যতক্ষণ আছে dictionary-কেও ততক্ষণ থাকতে হবে। এখানে set-টি শুধু এই function-এর ভেতরেই বাঁচে, তাই সমস্যা নেই।",
      ),
      text(
        "To return the words as well, store for each true position the length of the word that ended there, then walk back from the end.",
        "শব্দগুলোও return করতে চাইলে প্রতিটি true position-এ লিখে রাখুন, সেখানে শেষ হওয়া শব্দটি কত লম্বা। তারপর শেষ থেকে পেছনে হাঁটলেই শব্দগুলো পাওয়া যায়।",
      ),
    ],
  },
  references: cite("erickson-dp", "gfg-wordbreak", "algs4-hash"),
};
