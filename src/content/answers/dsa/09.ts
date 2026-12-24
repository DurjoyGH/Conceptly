import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, map, range, text, trace, vars } from "../builders";

const GROUPS = text("Letter counts → words", "অক্ষরের গণনা → শব্দ");

/** Writes the letter counts in alphabetical order, such as "a2 b1" for "aba". */
function countKey(word: string): string {
  const counts = new Map<string, number>();
  for (const letter of word) counts.set(letter, (counts.get(letter) ?? 0) + 1);
  return [...counts]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([letter, count]) => `${letter}${count}`)
    .join(" ");
}

/** Runs the grouping and records the key and the map after every word. */
function record(words: string[]): FrameInput[] {
  const groups = new Map<string, string[]>();
  const entries = () => [...groups].map(([key, members]) => [key, members.join(", ")] as const);
  const frames = [
    frame(
      text("No groups yet", "এখনো কোনো group নেই"),
      text(
        "Every word gets a key made from its letter counts. Words with the same key belong together.",
        "প্রতিটি শব্দের অক্ষর গুনে একটি key বানাব। যাদের key এক, তারা একই group-এ যাবে।",
      ),
      [array(words, { pointers: {} }), vars({ key: "–" }), map(GROUPS, [])],
    ),
  ];
  for (const [i, word] of words.entries()) {
    const key = countKey(word);
    const group = groups.get(key);
    const first = group?.[0];
    if (group) group.push(word);
    else groups.set(key, [word]);
    frames.push(
      frame(
        first === undefined
          ? text(`“${word}” opens a group`, `“${word}” নতুন group খোলে`)
          : text(`“${word}” joins “${first}”`, `“${word}” যায় “${first}”-এর group-এ`),
        first === undefined
          ? text(
              `The letters of “${word}” count up to ${key}. The map has no such key, so a new group starts here.`,
              `“${word}”-এর অক্ষর গুনে পাই ${key}। এই key map-এ নেই, তাই নতুন একটি group শুরু হলো।`,
            )
          : text(
              `“${word}” also gives ${key}. That key is in the map already, so one lookup finds the right group.`,
              `“${word}” থেকেও আসে ${key}। key-টি map-এ আগেই আছে, তাই একবার খুঁজেই ঠিক group পাওয়া গেল।`,
            ),
        [
          array(words, { marks: { muted: range(0, i - 1), active: [i] }, pointers: { i } }),
          vars({ key }, ["key"]),
          map(GROUPS, entries(), { active: [key] }),
        ],
      ),
    );
  }
  frames.push(
    frame(
      text("Every word is placed", "সব শব্দের জায়গা হয়ে গেছে"),
      text(
        `${words.length} words ended up in ${groups.size} groups. No two words were ever compared with each other directly.`,
        `${words.length}টি শব্দ ভাগ হলো ${groups.size}টি group-এ। একবারও কোনো শব্দকে সরাসরি অন্য শব্দের সঙ্গে মেলাতে হয়নি।`,
      ),
      [
        array(words, { marks: { muted: range(0, words.length - 1) }, pointers: {} }),
        vars({ key: "–" }),
        map(GROUPS, entries(), { done: [...groups.keys()] }),
      ],
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Give every word a key that is the same for all its anagrams, then let a hash map collect the words that share a key. The simplest key is the word with its letters sorted, which costs O(k log k) for a word of length k. Because the words use only 26 lowercase letters, you can count the letters instead and use the 26 counts as the key, which costs O(k). For n words that gives O(n · k) time on average, against O(n · k log k) with sorting.",
    "প্রতিটি শব্দের জন্য এমন একটি key বানান, যা তার সব anagram-এর বেলায় একই থাকে। তারপর একই key-এর শব্দগুলো hash map-এ এক জায়গায় জমা করুন। সবচেয়ে সহজ key হলো শব্দটির অক্ষরগুলো সাজিয়ে লেখা, k অক্ষরের শব্দে তাতে লাগে O(k log k)। তবে এখানে অক্ষর মাত্র ২৬টি, তাই না সাজিয়ে শুধু গুনলেই চলে। ২৬টি গণনাই তখন key, খরচ O(k)। n-টি শব্দের জন্য গড়ে সময় O(n · k), আর সাজিয়ে করলে O(n · k log k)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "Two words are anagrams when one can be rearranged into the other: the same letters, each used the same number of times. You have to split the whole list into groups, so that words land in the same group exactly when they are anagrams.",
            "একটি শব্দের অক্ষরগুলো এদিক-ওদিক করে যদি আরেকটি শব্দ বানানো যায়, তাহলে শব্দ দুটি anagram। মানে অক্ষরগুলো একই, আর কোনটি কয়বার আছে, সেটিও মেলে। পুরো list-টিকে এমনভাবে ভাগ করতে হবে, যাতে anagram হলে তবেই দুটি শব্দ এক group-এ পড়ে।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Counts matter, not just letters.** `aab` and `abb` use the same two letters, but they are not anagrams.",
              "**কোন অক্ষর আছে শুধু তা নয়, কয়বার আছে সেটিও দেখতে হবে।** `aab` আর `abb` দুটিতেই আছে a আর b, তবু এরা anagram নয়।",
            ),
            text(
              "**Any order is accepted.** You are free to return the groups in whatever order is convenient, but every word must appear, including one with no partner such as `dog`.",
              "**ক্রম যেকোনো হতে পারে।** group-গুলো যে ক্রমে সুবিধা, সেই ক্রমেই return করুন। তবে কোনো শব্দ বাদ দেওয়া যাবে না, `dog`-এর মতো একা শব্দও নয়।",
            ),
            text(
              "**Up to 10,000 words of 100 letters.** Comparing every pair means about 50 million comparisons, each reading up to 200 letters. You want to touch each word once.",
              "**সর্বোচ্চ ১০,০০০ শব্দ, প্রতিটিতে ১০০ অক্ষর পর্যন্ত।** জোড়ায় জোড়ায় মেলাতে গেলে প্রায় ৫ কোটি তুলনা, আর প্রতি তুলনায় ২০০ পর্যন্ত অক্ষর পড়তে হয়। তাই লক্ষ্য হলো প্রতিটি শব্দ একবারই ধরা।",
            ),
            text(
              "**Only lowercase letters.** The alphabet has a small fixed size, and that is what makes counting a better key than sorting.",
              "**শুধু ছোট হাতের অক্ষর।** মানে সম্ভাব্য অক্ষর মাত্র ২৬টি। এই কারণেই এখানে সাজানোর চেয়ে গোনা ভালো।",
            ),
          ],
        },
        {
          type: "example",
          input: 'words = ["arc", "stop", "car", "post", "dog"]',
          output: '[["arc", "car"], ["stop", "post"], ["dog"]]',
          text: text(
            "`arc` and `car` both contain one a, one c and one r. `stop` and `post` share o, p, s and t. Nothing matches `dog`, so it forms a group of its own.",
            "`arc` আর `car` দুটিতেই একটি করে a, c আর r। `stop` আর `post`-এ আছে o, p, s, t। `dog`-এর সঙ্গে কারও মিল নেই, তাই সে একাই একটি group।",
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
              title: text("Compare words with each other", "প্রথম চিন্তা: শব্দে শব্দে মেলানো"),
              text: text(
                "The direct solution takes a word and checks it against all the others. The same letters are read again and again, once for every partner. That is O(n² · k) work.",
                "সরাসরি সমাধান হলো একটি শব্দ ধরে বাকি সবগুলোর সঙ্গে মেলানো। এতে একই শব্দের অক্ষর বারবার পড়তে হয়, যতবার মেলাবেন ততবার। মোট কাজ O(n² · k)।",
              ),
            },
            {
              title: text("Ask what all anagrams have in common", "সব anagram-এ কোন জিনিসটি এক?"),
              text: text(
                "Rearranging letters changes their order and nothing else. If you compute something that ignores order, every member of a group gives the same result. Then you can group by that result instead of comparing words.",
                "অক্ষর এদিক-ওদিক করলে বদলায় শুধু ক্রম। তাহলে এমন কিছু হিসাব করুন, যা ক্রমের ধার ধারে না। একই group-এর সবাই তখন একই ফল দেবে। শব্দে শব্দে না মিলিয়ে এই ফল ধরেই ভাগ করা যায়।",
              ),
            },
            {
              title: text("First key: sort the letters", "প্রথম key: অক্ষর সাজিয়ে নেওয়া"),
              text: text(
                "`stop` and `post` both become `opst`. This is short to write and works for any alphabet. Sorting k letters costs O(k log k).",
                "`stop` আর `post` দুটিই সাজালে হয় `opst`। লিখতে সহজ, আর যেকোনো ভাষার অক্ষরেই চলে। k-টি অক্ষর সাজাতে লাগে O(k log k)।",
              ),
            },
            {
              title: text("Better key here: count the letters", "এখানে আরও ভালো key: অক্ষর গোনা"),
              text: text(
                "With 26 possible letters, one pass over the word fills 26 counters. Two words are anagrams exactly when all 26 counters match, so the counters themselves are the key. Building it costs O(k), plus a fixed 26 steps.",
                "অক্ষর যেহেতু ২৬টি, শব্দটি একবার পড়লেই ২৬টি counter ভরে যায়। দুটি শব্দের ২৬টি counter-ই মিলে গেলে তারা anagram, না মিললে নয়। তাই counter-গুলোই key। বানাতে লাগে O(k), সঙ্গে সবসময় ২৬ ধাপ।",
              ),
            },
            {
              title: text("Let a hash map find the group", "group খোঁজার কাজ hash map-এর"),
              text: text(
                "Map each key to the position of its group in the result. If the key is new, open an empty group. In both cases, add the word to the group the map points to.",
                "map-এ লিখে রাখুন কোন key-এর group ফলাফলের কত নম্বরে আছে। key নতুন হলে একটি খালি group খুলুন। তারপর নতুন হোক বা পুরোনো, map যে group দেখায় শব্দটি সেখানেই রাখুন।",
              ),
            },
          ],
        },
        trace(
          text("One key per word, one lookup per key", "প্রতি শব্দে একটি key, প্রতি key-তে একবার খোঁজা"),
          {
            active: text("the current word and its group", "এখনকার শব্দ ও তার group"),
            done: text("finished group", "তৈরি হয়ে যাওয়া group"),
            muted: text("already placed", "আগেই রাখা হয়েছে"),
          },
          [
            {
              id: "sample",
              label: text("The sample", "প্রশ্নের উদাহরণ"),
              frames: record(["arc", "stop", "car", "post", "dog"]),
            },
            {
              id: "same-letters",
              label: text("Same letters, different counts", "অক্ষর এক, গণনা আলাদা"),
              frames: record(["aab", "abb", "baa", "bab"]),
            },
          ],
        ),
        {
          type: "analogy",
          scene: "sorting-office",
          title: text("A post office sorting room", "ডাকঘরের চিঠি বাছাই"),
          text: text(
            "A clerk who sorts letters does not compare one envelope with another. They read the postcode and drop the envelope into the box for that code.",
            "ডাকঘরে যিনি চিঠি বাছাই করেন, তিনি এক খামের সঙ্গে আরেক খাম মেলান না। postcode পড়েন, আর সেই code-এর খোপে খামটি রেখে দেন।",
          ),
          pairs: [
            {
              real: text("The incoming letters", "আসা চিঠিগুলো"),
              concept: text("The list of words", "শব্দের list"),
              why: text("Each one is handled once, in any order.", "প্রতিটি একবারই হাতে নিতে হয়, ক্রম যা-ই হোক।"),
            },
            {
              real: text("A box labelled with a postcode", "postcode লেখা খোপ"),
              concept: text("A map entry for one key", "map-এ একটি key-এর ঘর"),
              why: text("The label alone tells you where an item goes.", "শুধু লেবেল দেখেই বোঝা যায় কোনটি কোথায় যাবে।"),
            },
            {
              real: text("The bundle for one delivery round", "এক এলাকার চিঠির বান্ডিল"),
              concept: text("One finished group", "তৈরি হওয়া একটি group"),
              why: text("Everything in it shares the same label.", "ভেতরের সবার লেবেল একই।"),
            },
          ],
          limit: text(
            "A postcode is already printed on the envelope. Here you have to compute the key from the word, and that computation is where the time goes.",
            "খামে postcode আগে থেকেই লেখা থাকে। এখানে key-টি শব্দ থেকে হিসাব করে বের করতে হয়, আর সময়ের আসল খরচ সেখানেই।",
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
              "**Counts glued together as text:** eleven a’s and one b would give `111`, and so would one a and eleven b’s. Use fixed-size slots or put a separator between the numbers.",
              "**গণনাগুলো পাশাপাশি জুড়ে লেখা:** এগারোটি a আর একটি b থেকে আসে `111`, আবার একটি a আর এগারোটি b থেকেও তা-ই। তাই প্রতিটি গণনার জন্য নির্দিষ্ট মাপের ঘর রাখুন, নয়তো মাঝে আলাদা করার চিহ্ন দিন।",
            ),
            text(
              "**The same word twice:** a word is an anagram of itself, so both copies go into the group. A set of words would lose one.",
              "**একই শব্দ দুবার:** শব্দ নিজেও নিজের anagram, তাই দুটি copy-ই group-এ থাকবে। শব্দগুলো set-এ রাখলে একটি হারিয়ে যেত।",
            ),
            text(
              "**Empty words:** all 26 counts are zero, which is a valid key. Every empty word lands in one group.",
              "**খালি শব্দ:** ২৬টি গণনাই শূন্য, আর সেটিও একটি বৈধ key। সব খালি শব্দ একই group-এ পড়ে।",
            ),
            text(
              "**Other alphabets:** capital letters or Bengali text would index outside the 26 slots. Ask about the character set. If it is large, use the sorted key or a map of counts.",
              "**অন্য অক্ষর:** বড় হাতের অক্ষর বা বাংলা লেখা এলে index ২৬ ঘরের বাইরে চলে যাবে। তাই কোন কোন অক্ষর আসতে পারে, আগে জেনে নিন। অনেক রকম অক্ষর হলে সাজানো key বা গণনার map ব্যবহার করুন।",
            ),
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("The prime number trick has a catch", "মৌলিক সংখ্যার কৌশলে একটি ফাঁক আছে"),
          text: text(
            "Some guides give each letter a prime number and multiply them. In exact arithmetic that key is unique. With 100 letters the product is far beyond 64 bits, and once it overflows, different words can share a key. Counts do not have this problem.",
            "কোথাও কোথাও দেখবেন, প্রতিটি অক্ষরকে একটি মৌলিক সংখ্যা দিয়ে সব গুণ করা হচ্ছে। হিসাব নিখুঁত হলে key-টি আলাদাই থাকে। কিন্তু ১০০ অক্ষরের গুণফল 64 bit-এ কোনোভাবেই আঁটে না। overflow হলে আলাদা শব্দেরও একই key চলে আসতে পারে। গণনার key-তে এই ঝামেলা নেই।",
          ),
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
            "Here n is the number of words and k is the length of the longest one. Space means what you need besides the returned groups, which hold all n words anyway.",
            "এখানে n হলো শব্দের সংখ্যা, আর k সবচেয়ে লম্বা শব্দের দৈর্ঘ্য। যে group-গুলো return হয়, তাতে সব শব্দ থাকবেই। তাই space বলতে তার বাইরে যেটুকু লাগে, শুধু সেটুকু ধরা হয়েছে।",
          ),
        },
        {
          type: "complexity",
          rows: [
            {
              approach: text("Letter counts as the key", "অক্ষরের গণনা দিয়ে key"),
              time: "O(n · k) average",
              space: "O(n)",
              why: text(
                "Each word is read once, and hashing its key always handles 26 counts. The map stores at most n such keys. If every key fell into one bucket, the lookups alone would cost O(n²).",
                "প্রতিটি শব্দ একবার পড়া হয়, আর key hash করতে সবসময় ২৬টি গণনাই দেখতে হয়। map-এ এমন key থাকে বড়জোর n-টি। সব key এক bucket-এ গিয়ে পড়লে শুধু খুঁজতেই লাগত O(n²)।",
              ),
              chosen: true,
            },
            {
              approach: text("Sorted letters as the key", "সাজানো অক্ষর দিয়ে key"),
              time: "O(n · k log k) average",
              space: "O(n · k)",
              why: text(
                "Sorting each word dominates. At k = 100, log₂ k is about 7. For words of five or six letters the difference is small, and this version is shorter to write.",
                "বেশির ভাগ সময় যায় প্রতিটি শব্দ সাজাতে। k = 100 হলে log₂ k প্রায় ৭। পাঁচ-ছয় অক্ষরের শব্দে তফাত সামান্যই, আর এই version-এর code-ও ছোট।",
              ),
            },
            {
              approach: text("Compare every pair of words", "সব জোড়া মিলিয়ে দেখা"),
              time: "O(n² · k)",
              space: "O(n)",
              why: text(
                "Every pair may need a full count of both words. You also remember which words already have a group.",
                "প্রতি জোড়ায় দুটি শব্দেরই সব অক্ষর গুনতে হতে পারে। কোন শব্দ আগেই group পেয়ে গেছে, সেটিও মনে রাখতে হয়।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "To group equal things, build a key that is identical for all of them and hash it.",
      "এক ধরনের জিনিস একসঙ্গে করতে হলে এমন key বানান, যা তাদের সবার বেলায় এক। তারপর hash map-এ রাখুন।",
    ),
    text(
      "Sorted letters are the general key. Letter counts are faster when the alphabet is small and fixed.",
      "সাজানো অক্ষরের key সব জায়গায় চলে। অক্ষর অল্প আর নির্দিষ্ট হলে গণনার key বেশি দ্রুত।",
    ),
    text(
      "A key must also keep different groups apart, so watch out for glued numbers and overflow.",
      "আলাদা group-এর key যেন কখনো এক না হয়। তাই সংখ্যা জুড়ে লেখা আর overflow, দুটি থেকেই সাবধান।",
    ),
    text(
      "Hashing a string reads the whole string, so the length of the key belongs in the complexity.",
      "string hash করতে পুরো string-ই পড়তে হয়। তাই complexity-র হিসাবে key-এর দৈর্ঘ্যও ধরুন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <cstddef>
#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>

// One byte per letter, holding how often it occurs. Equal for all anagrams.
std::string countKey(const std::string& word) {
    std::string key(26, '\0');
    for (const char letter : word) {
        ++key[letter - 'a'];
    }
    return key;
}

std::vector<std::vector<std::string>> groupAnagrams(const std::vector<std::string>& words) {
    std::vector<std::vector<std::string>> groups;
    std::unordered_map<std::string, std::size_t> groupOf;  // key -> position in groups

    for (const std::string& word : words) {
        const auto [entry, isNew] = groupOf.try_emplace(countKey(word), groups.size());
        if (isNew) {
            groups.emplace_back();
        }
        groups[entry->second].push_back(word);
    }
    return groups;
}

int main() {
    const std::vector<std::string> words = {"arc", "stop", "car", "post", "dog"};
    const auto groups = groupAnagrams(words);

    std::cout << "[";
    for (std::size_t g = 0; g < groups.size(); ++g) {
        std::cout << (g == 0 ? "[" : ", [");
        for (std::size_t w = 0; w < groups[g].size(); ++w) {
            std::cout << (w == 0 ? "\"" : ", \"") << groups[g][w] << "\"";
        }
        std::cout << "]";
    }
    std::cout << "]\n";  // [["arc", "car"], ["stop", "post"], ["dog"]]
    return 0;
}
`,
    notes: [
      text(
        "The 26 counts are packed into a `std::string` because the standard library can hash strings but has no ready-made hash for `std::array` or `std::vector<int>`.",
        "২৬টি গণনা একটি `std::string`-এ রাখা হয়েছে, কারণ standard library string hash করতে পারে, কিন্তু `std::array` বা `std::vector<int>`-এর জন্য তৈরি hash দেয় না।",
      ),
      text(
        "One byte per count is enough because a word has at most 100 letters. For words longer than 127 letters, use wider counters and write your own hash.",
        "শব্দে অক্ষর সর্বোচ্চ ১০০টি, তাই প্রতি গণনায় এক byte যথেষ্ট। ১২৭ অক্ষরের চেয়ে লম্বা শব্দ এলে বড় counter নিন, সঙ্গে নিজের hash লিখুন।",
      ),
      text(
        "`try_emplace` does the lookup and the insert in one step, and `isNew` tells you whether a group has to be created.",
        "`try_emplace` একই ধাপে খোঁজে, না পেলে জমাও রাখে। নতুন group খুলতে হবে কি না, তা জানায় `isNew`।",
      ),
      text(
        "The map stores positions, and the groups live in a vector. So they come out in the order they were first seen, not in the unspecified order of an `unordered_map`.",
        "map-এ আছে শুধু অবস্থান, group-গুলো থাকে vector-এ। তাই যে group আগে এসেছে সেটিই আগে থাকে। `unordered_map` ধরে ঘুরলে ক্রমের কোনো নিশ্চয়তা থাকত না।",
      ),
    ],
  },
  references: cite("gfg-anagram-group", "tih-string", "algs4-hash", "cppref-hash"),
};
