import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, map, range, text, trace, vars } from "../builders";

type Counted = readonly [term: string, count: number];

const timesEn = (count: number) => (count === 1 ? "once" : count === 2 ? "twice" : `${count} times`);

/** Counts the terms, then keeps the k strongest while looking at each distinct term once. */
function record(terms: string[], k: number): FrameInput[] {
  const counts = new Map<string, number>();
  /** Weakest first. A real heap promises only that the first one is the weakest. */
  let kept: Counted[] = [];
  const passed: string[] = [];

  const panels = (now?: { term: string; out?: string }) => [
    array(terms, { marks: { muted: counts.size > 0 ? range(0, terms.length - 1) : [] }, showIndex: false }),
    map(text("Term → count", "শব্দ → কতবার"), counts, { muted: passed, active: now ? [now.term] : [] }),
    {
      kind: "array" as const,
      label: text(`Heap, at most ${k}, weakest first`, `heap, সর্বোচ্চ ${k}টি, সবচেয়ে দুর্বলটি আগে`),
      showIndex: false,
      cells: kept.map(([term, count], index) => ({
        id: term,
        value: term,
        note: `×${count}`,
        mark: term === now?.term ? ("active" as const) : index === 0 && kept.length === k ? ("window" as const) : undefined,
      })),
    },
    vars({ k, "kept": kept.length }),
  ];

  const frames = [
    frame(
      text("Two jobs: count, then choose", "দুটি কাজ: গোনা, তারপর বাছাই"),
      text(
        `The list has ${terms.length} terms and we want the ${k} most frequent. First we need to know how often each one occurs.`,
        `list-এ ${terms.length}টি শব্দ আছে, আমরা চাই সবচেয়ে বেশিবার আসা ${k}টি। তাই আগে জানতে হবে কোনটি কতবার এসেছে।`,
      ),
      panels(),
    ),
  ];
  for (const term of terms) counts.set(term, (counts.get(term) ?? 0) + 1);
  frames.push(
    frame(
      text("One pass gives every count", "একবার ঘুরেই সব গোনা শেষ"),
      text(
        `${terms.length} terms shrink to ${counts.size} distinct ones. From here on we never look at the original list again.`,
        `${terms.length}টি শব্দের মধ্যে আলাদা শব্দ মাত্র ${counts.size}টি। এরপর আসল list-টি আর লাগবে না।`,
      ),
      panels(),
    ),
  );

  for (const [term, count] of counts) {
    const [weakest, weakestCount] = kept[0] ?? ["", 0];
    const keep = (others: Counted[]) => [...others, [term, count] as const].toSorted((a, b) => a[1] - b[1]);
    if (kept.length < k) {
      kept = keep(kept);
      frames.push(
        frame(
          text(`${term} goes in`, `${term} ঢুকল`),
          text(
            `${term} occurs ${timesEn(count)}. The heap has room for ${k}, so the first ${k} terms go in, whatever their count.`,
            `${term} এসেছে ${count} বার। heap-এ ${k}টির জায়গা আছে, তাই প্রথম ${k}টি শব্দ যতবারই আসুক, ঢুকে যায়।`,
          ),
          panels({ term }),
        ),
      );
    } else if (count > weakestCount) {
      kept = keep(kept.slice(1));
      frames.push(
        frame(
          text(`${term} replaces ${weakest}`, `${weakest}-এর জায়গায় ${term}`),
          text(
            `${term} occurs ${timesEn(count)}, more than ${weakest}, the weakest term in the heap (${timesEn(weakestCount)}). So ${weakest} leaves and ${term} goes in.`,
            `${term} এসেছে ${count} বার। heap-এর সবচেয়ে দুর্বল শব্দ ${weakest}, সে এসেছে ${weakestCount} বার। তাই ${weakest} বাদ, ঢুকল ${term}।`,
          ),
          panels({ term }),
        ),
      );
    } else {
      frames.push(
        frame(
          text(`${term} stays out`, `${term} ঢুকতে পারল না`),
          text(
            `${term} occurs ${timesEn(count)}. Even the weakest term in the heap, ${weakest}, occurs ${timesEn(weakestCount)}. With ${k} terms at least as frequent, we can forget ${term}.`,
            `${term} এসেছে ${count} বার। heap-এর সবচেয়ে দুর্বল শব্দ ${weakest}-ও এসেছে ${weakestCount} বার। অন্তত ${k}টি শব্দ এর চেয়ে পিছিয়ে নেই, তাই ${term} বাদ।`,
          ),
          panels({ term }),
        ),
      );
    }
    passed.push(term);
  }

  const result = kept.map(([term]) => term).reverse();
  frames.push(
    frame(
      text("Empty the heap", "heap খালি করি"),
      text(
        `Terms leave weakest first, so we reverse them. The answer is [${result.join(", ")}].`,
        `heap থেকে সবচেয়ে দুর্বলটি আগে বের হয়, তাই ক্রমটি উল্টে নিই। উত্তর [${result.join(", ")}]।`,
      ),
      panels(),
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "First count every term with a hash map. Then go through the distinct terms and keep only the best k in a min-heap, a structure that always has its smallest item on top. A new term only has to beat that smallest one. With n terms, d of them distinct, this takes O(n + d log k) time on average and O(d) space. Sorting all the counts would take O(n + d log d), which does more ordering than you need when k is small.",
    "প্রথমে hash map দিয়ে গুনে নিন কোন শব্দ কতবার এসেছে। তারপর আলাদা শব্দগুলো একবার ঘুরে দেখুন, আর সেরা k-টি রাখুন একটি min-heap-এ। min-heap-এর মাথায় সবসময় সবচেয়ে ছোটটি থাকে, তাই নতুন শব্দকে শুধু ওটিকেই হারাতে হয়। মোট শব্দ n আর আলাদা শব্দ d হলে গড়ে সময় লাগে O(n + d log k), space O(d)। সব গণনা sort করলে লাগত O(n + d log d)। k ছোট হলে এতটা সাজানোর দরকারই নেই।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "There are three different sizes here, and mixing them up is the usual reason for a wrong complexity. `n` is the length of the list, `d` is the number of distinct terms, and `k` is how many you must return.",
            "এখানে তিনটি আলাদা মাপ আছে। এগুলো গুলিয়ে ফেললেই complexity-র হিসাবে ভুল হয়। `n` হলো list-এর দৈর্ঘ্য, `d` হলো আলাদা শব্দের সংখ্যা, আর `k` হলো কয়টি শব্দ return করতে হবে।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**You need terms, not counts.** The counts are only the tool for choosing.",
              "**উত্তরে চাই শব্দ, গণনা নয়।** কোনটি কতবার এসেছে, তা লাগে শুধু বাছাই করতে।",
            ),
            text(
              "**k is much smaller than d.** This hint matters. Putting every distinct term in full order answers a bigger question than the one asked.",
              "**k-এর তুলনায় d অনেক বড়।** এই কথাটি একটি ইঙ্গিত। সব শব্দকে ক্রমে সাজালে যা জানতে চাওয়া হয়েছে, তার চেয়ে অনেক বেশি কাজ করা হয়।",
            ),
            text(
              "**Ties go either way.** If two terms compete for the last place with equal counts, both answers are correct. You do not need a rule for breaking ties.",
              "**সমান হলে যেকোনোটি চলবে।** শেষ জায়গাটির জন্য দুটি শব্দের গণনা সমান হলে যেটিই নিন, উত্তর ঠিক। বাড়তি কোনো নিয়ম লাগবে না।",
            ),
          ],
        },
        {
          type: "example",
          input: '["db", "api", "db", "git", "api", "db"], k = 2',
          output: '["db", "api"]',
          text: text(
            "The counts are db 3, api 2 and git 1, so n is 6, d is 3 and k is 2.",
            "গণনা হলো db 3, api 2, git 1। অর্থাৎ n হলো 6, d হলো 3, আর k হলো 2।",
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
              title: text("Count first", "আগে গুনুন"),
              text: text(
                "You cannot know which term wins until you have seen the whole list, so counting is unavoidable. A hash map from term to count does it in one pass.",
                "পুরো list না দেখে বলা যায় না কে এগিয়ে, তাই গোনা এড়ানোর উপায় নেই। শব্দ থেকে গণনার একটি hash map রাখলে একবার ঘুরেই কাজ শেষ।",
              ),
            },
            {
              title: text("Try the obvious second step", "এরপর সহজ পথটি ভাবুন"),
              text: text(
                "Sort the distinct terms by count and take the first k. That is correct and short. But it also decides who is 400,000th and who is 400,001st, and nobody asked.",
                "গণনা অনুযায়ী আলাদা শব্দগুলো sort করে প্রথম k-টি নিন। উত্তর ঠিক, code-ও ছোট। কিন্তু এতে কে ৪,০০,০০০তম আর কে ৪,০০,০০১তম, তা-ও ঠিক করা হয়ে যায়, যা কেউ জানতে চায়নি।",
              ),
            },
            {
              title: text("Keep only the current best k", "শুধু এখন পর্যন্ত সেরা k-টি রাখুন"),
              text: text(
                "Imagine a shortlist of k places. A new term only has to be compared with one other: the weakest on the list. If it cannot beat that one, k terms are already at least as good and it can be dropped for good.",
                "ভাবুন, একটি তালিকায় k-টি জায়গা আছে। নতুন শব্দকে মেলাতে হবে শুধু একজনের সঙ্গে: তালিকার সবচেয়ে দুর্বলটি। তাকে হারাতে না পারলে বোঝা গেল, অন্তত k-টি শব্দ এর চেয়ে খারাপ নয়। তাই একে নিশ্চিন্তে বাদ দেওয়া যায়।",
              ),
            },
            {
              title: text("Use a min-heap, although you want the largest", "সবচেয়ে বড়গুলো চাই, তবু min-heap"),
              text: text(
                "This feels backwards at first. The item you need to find quickly is the one to throw out, and that is the smallest. A min-heap shows it in O(1) and replaces it in O(log k). It gets this speed by not keeping the other items in sorted order.",
                "প্রথমে উল্টো মনে হতে পারে। কিন্তু যাকে চটজলদি খুঁজে পেতে হবে, সে হলো বাদ পড়ার পাত্র, অর্থাৎ সবচেয়ে ছোটটি। min-heap তাকে O(1)-এ দেখায়, আর O(log k)-তে বদলে দেয়। এত দ্রুত পারে, কারণ বাকিগুলোকে সে পুরোপুরি সাজিয়ে রাখে না।",
              ),
            },
          ],
        },
        trace(
          text("A shortlist of size k", "k জায়গার ছোট্ট তালিকা"),
          {
            active: text("the term being considered", "যে শব্দটি নিয়ে ভাবছি"),
            window: text("the weakest in a full heap, next to leave", "ভরা heap-এর সবচেয়ে দুর্বল, বাদ গেলে এটিই যাবে"),
            muted: text("already dealt with", "দেখা হয়ে গেছে"),
          },
          [
            {
              id: "sample",
              label: text("The sample", "প্রশ্নের উদাহরণ"),
              frames: record(["db", "api", "db", "git", "api", "db"], 2),
            },
            {
              id: "late-winners",
              label: text("The winners come late", "সেরারা আসে শেষে"),
              frames: record(["log", "git", "log", "api", "db", "api", "db", "db", "api", "db"], 2),
            },
          ],
        ),
        {
          type: "note",
          tone: "tip",
          title: text("When other methods win", "কখন অন্য উপায় ভালো"),
          text: text(
            "If k is close to d, just sort: log k is then almost log d. If you want strictly linear time, group the terms in buckets by count. No count can exceed n, so you read the buckets from the highest down. A heap has one more advantage: if the counts arrive one by one from a file or another service, it needs only k of them in memory during the selection.",
            "k যদি d-এর কাছাকাছি হয়, সোজা sort করুন। তখন log k আর log d প্রায় একই। একদম O(n) চাইলে গণনা অনুযায়ী শব্দগুলো আলাদা bucket-এ রাখুন। কোনো গণনাই n-এর বেশি হতে পারে না, তাই সবচেয়ে বড় bucket থেকে নিচে নামলেই হয়। heap-এর আরেকটি সুবিধা আছে: গণনাগুলো যদি file বা অন্য service থেকে একটি একটি করে আসে, বাছাইয়ের সময় memory-তে মাত্র k-টি রাখলেই চলে।",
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
              "**k larger than d:** the heap never fills, and you return all distinct terms. Do not pop k times without checking.",
              "**k যদি d-এর চেয়ে বড় হয়:** heap কখনো ভরে না, সব আলাদা শব্দই return হয়। না দেখে k বার pop করবেন না।",
            ),
            text(
              "**k is 0:** return an empty list at once. Otherwise you would ask an empty heap for its top, which is undefined behavior in C++.",
              "**k যদি 0 হয়:** শুরুতেই খালি list return করুন। না হলে খালি heap-এর top চাওয়া হবে, C++-এ যা undefined behavior।",
            ),
            text(
              "**“DB” and “db”:** to a hash map these are different terms. Ask whether case and spaces should be cleaned up before counting.",
              "**“DB” আর “db”:** hash map-এর কাছে এ দুটি আলাদা শব্দ। গোনার আগে ছোট-বড় হাতের অক্ষর বা ফাঁকা জায়গা ঠিক করে নিতে হবে কি না, জেনে নিন।",
            ),
            text(
              "**Every term is different:** then d equals n. The map holds a million entries, and this is where log k instead of log d helps most.",
              "**সব শব্দই আলাদা:** তখন d আর n সমান, map-এ দশ লাখ entry। log d-এর বদলে log k হওয়ার লাভ এখানেই সবচেয়ে বেশি।",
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
              approach: text("Count, then a min-heap of size k", "গুনে নিয়ে k আকারের min-heap"),
              time: "O(n + d log k) average",
              space: "O(d)",
              why: text(
                "Counting is n map updates, O(1) each on average. Each distinct term costs at most one heap replacement. The map holds d entries and the heap at most k more. With k = 10 a replacement takes about 3 levels, while sorting a million terms needs about 20 comparisons per term.",
                "গুনতে লাগে n বার map update, প্রতিটি গড়ে O(1)। এরপর প্রতিটি আলাদা শব্দের জন্য heap-এ বড়জোর একবার বদল। map-এ থাকে d-টি entry, heap-এ আরও k-টি। k = 10 হলে একবার বদলাতে প্রায় ৩ ধাপ নামতে হয়, আর দশ লাখ শব্দ sort করতে শব্দপ্রতি প্রায় ২০ বার তুলনা লাগে।",
              ),
              chosen: true,
            },
            {
              approach: text("Count, then sort everything", "গুনে নিয়ে সব sort"),
              time: "O(n + d log d) average",
              space: "O(d)",
              why: text(
                "The shortest code. It is perfectly fine when d is small.",
                "code সবচেয়ে ছোট। d ছোট হলে এটিই যথেষ্ট।",
              ),
            },
            {
              approach: text("Count, then buckets by count", "গুনে নিয়ে গণনা অনুযায়ী bucket"),
              time: "O(n) average",
              space: "O(n)",
              why: text(
                "It needs up to n + 1 buckets, most of them empty. Some articles list it as O(n log n), because they also sort terms that tie. Here ties need no order.",
                "সর্বোচ্চ n + 1টি bucket লাগে, যার বেশির ভাগই খালি থাকে। কোথাও কোথাও এর সময় O(n log n) লেখা থাকে, কারণ তারা সমান গণনার শব্দগুলোও sort করে। এখানে তার দরকার নেই।",
              ),
            },
            {
              approach: text("Count, then quickselect", "গুনে নিয়ে quickselect"),
              time: "O(n + d) average",
              space: "O(d)",
              why: text(
                "It splits the terms around a pivot until the top k are on one side. Bad pivots can make it O(d²), and the k terms come out unordered.",
                "একটি pivot ধরে শব্দগুলো ভাগ করতে থাকে, যতক্ষণ না সেরা k-টি এক পাশে চলে আসে। pivot বারবার খারাপ পড়লে O(d²) হতে পারে। আর k-টি শব্দ বের হয় এলোমেলো ক্রমে।",
              ),
            },
          ],
        },
        {
          type: "text",
          text: text(
            "One detail that strong candidates mention: hashing a string reads all of its characters. So the counting step is really proportional to the total number of characters, not just to `n`. For short search terms the difference is a small constant.",
            "ভালো প্রার্থীরা আরেকটি কথা বলেন: কোনো string-এর hash বের করতে তার সব অক্ষর পড়তে হয়। তাই গোনার সময়টি আসলে শুধু `n` নয়, মোট অক্ষরসংখ্যার ওপর নির্ভর করে। search term সাধারণত ছোট, তাই পার্থক্যটাও সামান্য।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "“Top k” with a small k is a strong hint for a heap of size k.",
      "প্রশ্নে “সেরা k-টি” থাকলে আর k ছোট হলে প্রথমেই k আকারের heap-এর কথা ভাবুন।",
    ),
    text(
      "To keep the largest k, use a min-heap: the item you must find fast is the one to remove.",
      "সবচেয়ে বড় k-টি রাখতে min-heap নিন, কারণ দ্রুত খুঁজে পেতে হয় যাকে বাদ দেবেন তাকে।",
    ),
    text(
      "Name n, d and k separately before you state the complexity.",
      "complexity বলার আগে n, d আর k কোনটি কী, আলাদা করে বলে নিন।",
    ),
    text(
      "Sorting is not wrong. It just does ordering work that nobody asked for.",
      "sort করা ভুল নয়, শুধু এমন সাজানোর কাজ করে যা কেউ চায়নি।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <algorithm>
#include <iostream>
#include <queue>
#include <string>
#include <unordered_map>
#include <vector>

struct Counted {
    int count;
    const std::string* term;  // points into the map, so no text is copied
};

// Puts the smallest count on top of the priority queue.
struct MoreFrequent {
    bool operator()(const Counted& a, const Counted& b) const { return a.count > b.count; }
};

// Returns the k most frequent terms, most frequent first. Ties are in no fixed order.
std::vector<std::string> topTerms(const std::vector<std::string>& terms, int k) {
    if (k <= 0) return {};

    std::unordered_map<std::string, int> counts;
    for (const std::string& term : terms) ++counts[term];

    std::priority_queue<Counted, std::vector<Counted>, MoreFrequent> best;
    for (const auto& [term, count] : counts) {
        if (static_cast<int>(best.size()) < k) {
            best.push({count, &term});
        } else if (count > best.top().count) {
            best.pop();
            best.push({count, &term});
        }
    }

    std::vector<std::string> result;
    while (!best.empty()) {
        result.push_back(*best.top().term);
        best.pop();
    }
    std::reverse(result.begin(), result.end());  // the heap gives the weakest first
    return result;
}

int main() {
    const std::vector<std::string> terms = {"db", "api", "db", "git", "api", "db"};
    for (const std::string& term : topTerms(terms, 2)) std::cout << term << "\n";  // db, api
    return 0;
}
`,
    notes: [
      text(
        "`std::priority_queue` keeps the largest item on top by default. `MoreFrequent` reverses the comparison, which turns it into a min-heap by count.",
        "`std::priority_queue`-এর মাথায় সাধারণত সবচেয়ে বড়টি থাকে। `MoreFrequent` তুলনাটি উল্টে দেয়, তাই গণনার হিসাবে এটি min-heap হয়ে যায়।",
      ),
      text(
        "The heap stores a pointer to each term instead of a copy. That is safe because the map does not change after counting.",
        "heap-এ শব্দের copy নয়, শুধু pointer রাখা হয়েছে। গোনা শেষ হওয়ার পর map আর বদলায় না, তাই এতে ঝুঁকি নেই।",
      ),
      text(
        "Comparing with `best.top()` before pushing means the heap never grows past k, and weak terms cost only one comparison.",
        "push করার আগে `best.top()`-এর সঙ্গে মিলিয়ে নেওয়ায় heap কখনো k-এর বড় হয় না। দুর্বল শব্দের পেছনে খরচ হয় মাত্র একটি তুলনা।",
      ),
    ],
  },
  references: cite("gfg-topk", "tih-heap", "wiki-quickselect", "algs4-hash"),
};
