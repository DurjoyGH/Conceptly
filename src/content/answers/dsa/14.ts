import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark } from "@/domain/visual";
import type { LocalizedText } from "@/domain/localized";
import { cite } from "../../sources";
import { array, frame, range, text, trace, type Marks } from "../builders";

type Window = [start: number, end: number];

const show = ([start, end]: Window) => `[${start}, ${end}]`;

/** Says why the current window joins the last result. `last` is that result before the change. */
function explainMerge(current: Window, last: Window): LocalizedText {
  const [start, end] = current;
  const merged: Window = [last[0], Math.max(last[1], end)];
  if (end <= last[1]) {
    return text(
      `${show(current)} lies completely inside ${show(last)}. The larger end is still ${last[1]}, so nothing changes.`,
      `${show(current)} পুরোটাই ${show(last)}-এর ভেতরে। বড় end এখনো ${last[1]}, তাই কিছুই বদলায় না।`,
    );
  }
  return start === last[1]
    ? text(
        `${show(current)} starts at ${start}, exactly where the last result ends. Touching counts, so they become ${show(merged)}.`,
        `${show(current)} শুরু ${start}-এ, শেষ ফলটিও ঠিক সেখানেই শেষ। ছুঁয়ে থাকলেও মেলাতে হবে, তাই হলো ${show(merged)}।`,
      )
    : text(
        `${show(current)} starts at ${start}, before the last result ends at ${last[1]}. They overlap, so the end grows to ${end}.`,
        `শেষ ফলটি চলে ${last[1]} পর্যন্ত, আর ${show(current)} শুরু তার আগেই, ${start}-এ। তাই দুটি মিলে যায়, end হয় ${end}।`,
      );
}

/** Runs sort and sweep. The bars are the input, the cells below them are the result so far. */
function record(input: Window[]): FrameInput[] {
  const sorted = [...input].sort((a, b) => a[0] - b[0]);
  const max = Math.max(...input.map(([, end]) => end)) + 1;
  const result: Window[] = [];
  /** Position in `sorted` where the last result began. */
  let openFrom = 0;

  const markOf = (index: number, current: number): Mark | undefined => {
    if (index === current) return "active";
    if (index < openFrom) return "done";
    return index < current ? "window" : undefined;
  };
  const panels = (windows: Window[], current: number, resultMarks: Marks = {}) => [
    {
      kind: "intervals" as const,
      label: text("Windows", "window-গুলো"),
      min: 0,
      max,
      items: windows.map(([start, end], index) => ({
        start,
        end,
        mark: markOf(index, current),
      })),
      ...(result.length > 0 && {
        marker: { at: result[result.length - 1][1], label: text("last end", "শেষ end") },
      }),
    },
    array(result.map(show), {
      label: text("Result", "ফলাফল"),
      marks: resultMarks,
      showIndex: false,
    }),
  ];

  const frames = [
    frame(
      text("Any order", "এলোমেলো ক্রম"),
      text(
        "In this order, a window could overlap with any other one. Sorting by start time removes that problem.",
        "এভাবে থাকলে যেকোনো window যেকোনোটির সঙ্গে মিলতে পারে। শুরুর সময় ধরে সাজালে এই ঝামেলা থাকে না।",
      ),
      panels(input, -1),
    ),
  ];
  for (const [index, current] of sorted.entries()) {
    const last = result.at(-1);
    let title: LocalizedText;
    let body: LocalizedText;
    if (last && current[0] <= last[1]) {
      title = text(`Merge ${show(current)}`, `${show(current)} মিলিয়ে নিই`);
      body = explainMerge(current, last);
      last[1] = Math.max(last[1], current[1]);
    } else {
      title = last
        ? text(`${show(current)} starts a new result`, `${show(current)} দিয়ে নতুন ফল`)
        : text(`${show(current)} opens the result`, `${show(current)} দিয়ে শুরু`);
      body = last
        ? text(
            `${show(current)} starts at ${current[0]}, after ${last[1]}. Later windows start no earlier than this, so ${show(last)} is final.`,
            `${show(current)} শুরু ${current[0]}-এ, ${last[1]}-এর পরে। এরপরের window-গুলো আরও আগে শুরু হবে না, তাই ${show(last)} চূড়ান্ত।`,
          )
        : text(
            "After sorting, the window that starts first has nothing to merge with yet. It becomes the first result.",
            "সাজানোর পর যেটি সবার আগে শুরু, তার সঙ্গে মেলানোর মতো এখনো কিছু নেই। সেটিই প্রথম ফল।",
          );
      openFrom = index;
      result.push([...current]);
    }
    const lastResult = result.length - 1;
    frames.push(frame(title, body, panels(sorted, index, { done: range(0, lastResult - 1), window: [lastResult] })));
  }
  openFrom = sorted.length;
  frames.push(
    frame(
      text("All windows are combined", "সব window মেলানো শেষ"),
      text(
        `${input.length} windows became ${result.length}. None of the results overlap or touch.`,
        `${input.length}টি window থেকে থাকল ${result.length}টি। এদের কোনোটি আর কোনোটিকে ছোঁয় না।`,
      ),
      panels(sorted, -1, { done: range(0, result.length - 1) }),
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Sort the windows by start time and go through them once, keeping the last window of the result. If the next window starts at or before the end of that last one, they belong together, so extend the end to the larger of the two. Otherwise the last one is finished and the next window begins a new result. The comparison must be `<=`, because windows that only touch count as overlapping here. Sorting costs O(n log n) and the pass is O(n).",
    "window-গুলো শুরুর সময় ধরে সাজিয়ে নিন, তারপর একবার ঘুরে আসুন। প্রতিবার শুধু ফলাফলের শেষ window-টির সঙ্গে মেলাবেন। পরের window যদি তার end-এর আগে বা ঠিক সেখানেই শুরু হয়, তাহলে দুটি মিলিয়ে দিন, end হবে দুটির মধ্যে বড়টি। তা না হলে শেষটি চূড়ান্ত, আর পরেরটি দিয়ে নতুন একটি শুরু। তুলনায় `<=` দিতে হবে, কারণ এখানে শুধু ছুঁয়ে থাকলেও মিলেছে ধরা হয়। সাজাতে O(n log n), ঘুরে আসতে O(n)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "Each window is a time range with a start and an end. Where ranges share any moment, replace them with one range that covers them all. The result should describe exactly the same maintenance time with as few windows as possible.",
            "প্রতিটি window মানে একটি সময়সীমা, কখন শুরু আর কখন শেষ। যেগুলোর মধ্যে কোনো সাধারণ মুহূর্ত আছে, সেগুলোর জায়গায় একটি বড় window বসাতে হবে। কখন কখন maintenance চলছে তা একই থাকবে, শুধু window-এর সংখ্যা হবে সবচেয়ে কম।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Any order.** Overlapping windows can be far apart in the list, so comparing neighbours in the input is not enough.",
              "**ক্রম এলোমেলো।** যে দুটি window মেলে, তারা list-এর দুই মাথায়ও থাকতে পারে। তাই শুধু পাশাপাশি দুটি মিলিয়ে দেখলে হবে না।",
            ),
            text(
              "**Touching counts.** `[1, 3]` and `[3, 4]` become `[1, 4]`. Not every problem says this, so it is worth asking when it is left open.",
              "**ছুঁয়ে থাকলেও মিলবে।** `[1, 3]` আর `[3, 4]` মিলে হয় `[1, 4]`। সব প্রশ্নে এটি বলা থাকে না, না থাকলে জিজ্ঞেস করে নিন।",
            ),
            text(
              "**Chains.** Three windows can form one result even if the first and the third never meet, as long as the second connects them.",
              "**শিকলের মতো জোড়া লাগে।** প্রথম আর তৃতীয় window একে অন্যকে না ছুঁলেও দ্বিতীয়টি মাঝখানে থেকে তিনটিকেই এক করে দিতে পারে।",
            ),
          ],
        },
        {
          type: "example",
          input: "windows = [[6, 9], [1, 3], [2, 5]]",
          output: "[[1, 5], [6, 9]]",
          text: text(
            "`[1, 3]` and `[2, 5]` share the time from 2 to 3. `[6, 9]` starts after 5, so it stays alone.",
            "`[1, 3]` আর `[2, 5]`-এ 2 থেকে 3 সময়টুকু মিলে যায়। `[6, 9]` শুরু হয় 5-এর পরে, তাই সে আলাদাই থাকে।",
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
              title: text("Compare everything with everything", "সবার সঙ্গে সবাইকে মেলানো"),
              text: text(
                "Compare each new window with every result found so far. One window can connect several results at once, so you also have to remove entries while you go. This works, but it is O(n²) and easy to get wrong.",
                "প্রতিটি নতুন window এ পর্যন্ত পাওয়া সব ফলের সঙ্গে মিলিয়ে দেখুন। একটি window একসঙ্গে কয়েকটি ফলকেও জুড়ে দিতে পারে, তখন পুরোনোগুলো মুছতেও হয়। কাজ হয়, তবে O(n²) লাগে, ভুলও হয় সহজেই।",
              ),
            },
            {
              title: text("Ask what makes it messy", "ঝামেলাটা কোথায়?"),
              text: text(
                "The trouble is that a match can be anywhere. If you process windows by start time, a new window can never begin before the ones you have already handled.",
                "মিল যেকোনো জায়গায় থাকতে পারে, মুশকিল সেখানেই। শুরুর সময় ধরে এগোলে নতুন window কখনো আগেরগুলোর চেয়ে আগে শুরু হবে না।",
              ),
            },
            {
              title: text("Only the last result matters", "শুধু শেষ ফলটি দেখলেই চলে"),
              text: text(
                "Suppose the next window starts after the last result ends. All windows after it start at least as late, so none of them can reach that result. It is final, and so is everything before it.",
                "ধরুন পরের window শুরু হলো শেষ ফলটির end-এর পরে। এর পরেরগুলোও শুরু হবে তখন বা আরও পরে। তাহলে ওই ফলটিকে আর কেউ ছুঁতে পারবে না। সেটি চূড়ান্ত, তার আগেরগুলোও।",
              ),
            },
            {
              title: text("Merge with the larger end", "মেলানোর সময় বড় end নিন"),
              text: text(
                "If the next window starts at or before the last end, keep the earlier start and take the larger end. The start needs no comparison, because sorting has already put the smaller one first.",
                "পরের window শেষ end-এর আগে বা ঠিক সেখানে শুরু হলে আগের start-টিই থাকবে, end হবে দুটির মধ্যে বড়টি। start মেলানোর দরকার নেই, সাজানোর কারণে ছোটটি আগে থেকেই সামনে।",
              ),
            },
          ],
        },
        trace(
          text("Sort, then sweep from left to right", "সাজিয়ে নিয়ে বাঁ থেকে ডানে যাওয়া"),
          {
            active: text("window being checked", "এখন যে window দেখছি"),
            window: text("part of the last result, may still grow", "শেষ ফলের অংশ, আরও বাড়তে পারে"),
            done: text("final", "চূড়ান্ত"),
          },
          [
            {
              id: "sample",
              label: text("The sample", "প্রশ্নের উদাহরণ"),
              frames: record([
                [6, 9],
                [1, 3],
                [2, 5],
              ]),
            },
            {
              id: "touch-inside-gap",
              label: text("Touching, inside, and a small gap", "ছোঁয়া, ভেতরে থাকা আর ছোট ফাঁক"),
              frames: record([
                [6, 12],
                [3, 4],
                [13, 14],
                [1, 3],
                [7, 9],
              ]),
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
              "**Touching windows:** a common overlap check uses `<`, which keeps `[1, 3]` and `[3, 4]` apart. This question needs `<=`.",
              "**ছুঁয়ে থাকা window:** অনেক জায়গায় overlap দেখতে `<` ব্যবহার করা হয়। তাতে `[1, 3]` আর `[3, 4]` আলাদা থেকে যায়। এখানে লাগবে `<=`।",
            ),
            text(
              "**One window inside another:** for `[6, 12]` and `[7, 9]`, copying the end of the later window would shrink the result to 9. Always take the maximum.",
              "**একটির ভেতরে আরেকটি:** `[6, 12]` আর `[7, 9]`-এ পরেরটির end বসিয়ে দিলে ফল ছোট হয়ে 9-এ নেমে যায়। তাই সবসময় বড় end-টি নিন।",
            ),
            text(
              "**Whole numbers with a gap:** `[1, 3]` and `[4, 5]` stay separate. No whole number lies between 3 and 4, but the windows share no endpoint.",
              "**পরপর পূর্ণসংখ্যা:** `[1, 3]` আর `[4, 5]` আলাদাই থাকবে। 3 আর 4-এর মাঝে কোনো পূর্ণসংখ্যা নেই ঠিকই, কিন্তু দুটির কোনো প্রান্ত এক নয়।",
            ),
            text(
              "**Empty list:** return an empty list. Code that puts the first window into the result before the loop crashes here.",
              "**খালি list:** খালি list-ই return করুন। loop-এর আগেই প্রথম window-টি ফলাফলে রাখতে গেলে code এখানে ভেঙে পড়বে।",
            ),
            text(
              "**A start after its end:** `[5, 2]` is invalid data. Reject it at the boundary. The merge itself assumes start ≤ end.",
              "**end-এর পরে start:** `[5, 2]` আসলে ভুল data। শুরুতেই যাচাই করে বাদ দিন। মেলানোর code ধরেই নেয় start ≤ end।",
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
              approach: text("Sort by start, then one pass", "start ধরে সাজিয়ে একবার ঘোরা"),
              time: "O(n log n)",
              space: "O(n)",
              why: text(
                "Sorting dominates, and the pass is O(n). If the input is already sorted, the pass alone is enough. The space is the result, plus a copy if you do not want to reorder the caller’s list.",
                "সময়ের প্রায় সবটাই যায় সাজাতে, ঘুরে আসা O(n)। input আগে থেকেই সাজানো থাকলে শুধু ঘুরে এলেই হয়। space লাগে ফলাফলের জন্য, আর মূল list-এর ক্রম বদলাতে না চাইলে একটি copy-র জন্য।",
              ),
              chosen: true,
            },
            {
              approach: text("Merge each window into an unsorted result", "না সাজিয়ে এক এক করে মেলানো"),
              time: "O(n²)",
              space: "O(n)",
              why: text(
                "Every new window is compared with all results so far. For 10,000 windows that is up to about 50 million comparisons.",
                "প্রতিটি নতুন window এ পর্যন্ত পাওয়া সব ফলের সঙ্গে মেলাতে হয়। ১০,০০০ window-তে সেটি প্রায় ৫ কোটি তুলনা পর্যন্ত যেতে পারে।",
              ),
            },
            {
              approach: text("Mark every time unit on a timeline", "timeline-এ প্রতিটি মুহূর্ত দাগানো"),
              time: "O(n + R)",
              space: "O(R)",
              why: text(
                "R is the length of the whole time range, which can be far larger than n. Mark only the starts and ends, then sweep once: filling in each window separately can take O(n · R). If you mark whole-number points and not the stretches between them, `[1, 3]` and `[4, 5]` join by mistake.",
                "R হলো পুরো সময়সীমার দৈর্ঘ্য, যা n-এর চেয়ে অনেক বড় হতে পারে। শুধু শুরু আর শেষে দাগ দিয়ে একবার ঘুরে আসুন, কারণ প্রতিটি window আলাদা করে ভরতে গেলে O(n · R) লেগে যেতে পারে। আর মাঝের সময়টুকু না দাগিয়ে শুধু পূর্ণসংখ্যাগুলো দাগালে `[1, 3]` আর `[4, 5]` ভুল করে জুড়ে যায়।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "For questions about ranges, try sorting by start first.",
      "সময়সীমা বা range নিয়ে প্রশ্ন এলে আগে start ধরে সাজিয়ে দেখুন।",
    ),
    text(
      "After sorting, a gap closes the last result for good, so one comparison per window is enough.",
      "সাজানো থাকলে একবার ফাঁক পেলেই আগের ফল চূড়ান্ত। তাই প্রতি window-তে একটি তুলনাই যথেষ্ট।",
    ),
    text(
      "Take the maximum of the two ends, because the later window may end earlier.",
      "end নেওয়ার সময় বড়টি নিন, কারণ পরে শুরু হওয়া window আগেও শেষ হতে পারে।",
    ),
    text(
      "Settle whether touching ranges overlap before you write the comparison.",
      "ছুঁয়ে থাকা range মিলবে কি না, তুলনাটি লেখার আগেই ঠিক করে নিন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <algorithm>
#include <cstddef>
#include <iostream>
#include <vector>

struct Window {
    int start;
    int end;
};

// Combines windows that overlap or touch. The result is sorted by start.
std::vector<Window> mergeWindows(std::vector<Window> windows) {
    std::sort(windows.begin(), windows.end(),
              [](const Window& a, const Window& b) { return a.start < b.start; });

    std::vector<Window> merged;
    for (const Window& window : windows) {
        if (!merged.empty() && window.start <= merged.back().end) {
            merged.back().end = std::max(merged.back().end, window.end);
        } else {
            merged.push_back(window);
        }
    }
    return merged;
}

int main() {
    const std::vector<Window> merged = mergeWindows({{6, 9}, {1, 3}, {2, 5}});

    std::cout << "[";
    for (std::size_t i = 0; i < merged.size(); ++i) {
        std::cout << (i == 0 ? "" : ", ") << "[" << merged[i].start << ", " << merged[i].end << "]";
    }
    std::cout << "]\n";  // [[1, 5], [6, 9]]
    return 0;
}
`,
    notes: [
      text(
        "The comparator must use `<`. With `<=`, two windows with the same start would each count as smaller than the other, and `std::sort` has undefined behavior for such a rule. The `<=` belongs only in the merge check.",
        "sort-এর তুলনায় `<` দিতে হবে। `<=` দিলে একই start-এর দুটি window একে অন্যের চেয়ে ছোট হয়ে যায়, আর এমন নিয়মে `std::sort`-এর আচরণ undefined। `<=` বসবে শুধু মেলানোর শর্তে।",
      ),
      text(
        "Windows with equal starts may come out of the sort in either order. That is fine, because the maximum end is the same both ways.",
        "একই start-এর window-গুলো sort-এর পর যেকোনো ক্রমে থাকতে পারে। তাতে সমস্যা নেই, দুভাবেই বড় end একই।",
      ),
      text(
        "Checking `merged.empty()` first covers both the first window and an empty input.",
        "আগে `merged.empty()` দেখা হয় বলে প্রথম window আর খালি input, দুটিই ঠিকমতো সামলানো যায়।",
      ),
    ],
  },
  references: cite("gfg-merge-intervals", "tih-interval", "cppref-sort"),
};
