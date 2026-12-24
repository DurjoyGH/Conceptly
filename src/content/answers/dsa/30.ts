import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import type { FrameInput, Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, queue, text, trace } from "../builders";

type Pair = readonly [module: number, dependency: number];
type Point = readonly [x: number, y: number];

const nodeId = (module: number) => `m${module}`;
const modulesEn = (items: readonly number[]) =>
  `${items.length === 1 ? "Module" : "Modules"} ${new Intl.ListFormat("en").format(items.map(String))}`;
const listBn = (items: readonly number[]) =>
  [items.slice(0, -1).join(", "), items.at(-1)].filter((part) => part !== "").join(" আর ");

/** Runs Kahn's algorithm on modules placed at `points` and records every module that gets built. */
function record(points: readonly Point[], pairs: readonly Pair[]): FrameInput[] {
  const n = points.length;
  const dependents: number[][] = Array.from({ length: n }, () => []);
  const waiting: number[] = Array(n).fill(0);
  for (const [module, dependency] of pairs) {
    dependents[dependency].push(module);
    waiting[module] += 1;
  }
  const ready = waiting.flatMap((count, module) => (count === 0 ? [module] : []));
  const order: number[] = [];
  const frames: FrameInput[] = [];

  const graph = (current?: number, stuck: readonly number[] = []): PanelInput => {
    const markOf = (module: number): Mark | undefined => {
      if (module === current) return "active";
      if (order.includes(module)) return "done";
      if (stuck.includes(module)) return "warn";
      return ready.includes(module) ? "window" : undefined;
    };
    const arrows = new Map(pairs.map((pair) => [`${pair[1]}-${pair[0]}`, pair]));
    return {
      kind: "graph",
      label: text("Arrow: must be built before", "তীর মানে: আগে build হতে হবে"),
      directed: true,
      nodes: points.map(([x, y], module) => ({
        id: nodeId(module),
        value: String(module),
        x,
        y,
        mark: markOf(module),
        note: text(`needs ${waiting[module]}`, `বাকি ${waiting[module]}`),
      })),
      edges: Array.from(arrows.values(), ([module, dependency]) => {
        const copies = dependents[dependency].filter((other) => other === module).length;
        const mark: Mark | undefined =
          dependency === current ? "active" : order.includes(dependency) ? "muted" : stuck.includes(dependency) ? "warn" : undefined;
        return { from: nodeId(dependency), to: nodeId(module), mark, ...(copies > 1 && { label: `×${copies}` }) };
      }),
    };
  };
  const show = (title: LocalizedText, body: LocalizedText, drawing: PanelInput, tone?: FrameInput["tone"]) => {
    const built = order.map((_, index) => index);
    frames.push(
      frame(
        title,
        body,
        [
          drawing,
          queue(text("Ready to build", "এখনই build করা যায়"), ready),
          array(order, { label: text("Build order so far", "এ পর্যন্ত build-এর ক্রম"), marks: { done: built }, showIndex: false }),
        ],
        tone,
      ),
    );
  };

  show(
    text("Count what each module needs", "কার কয়টি dependency বাকি, গুনে নিই"),
    text(
      `Every module knows how many pairs it still waits for. ${modulesEn(ready)} ${ready.length === 1 ? "waits" : "wait"} for nothing, so ${ready.length === 1 ? "it goes" : "they go"} into the queue.`,
      `প্রতিটি module কয়টি dependency-র অপেক্ষায় আছে, তা গোনা হলো। module ${listBn(ready)} কারও অপেক্ষায় নেই, তাই শুরুতেই queue-তে।`,
    ),
    graph(),
  );
  while (ready.length > 0) {
    const built = ready[0];
    ready.shift();
    order.push(built);
    const released: number[] = [];
    for (const dependent of dependents[built]) {
      waiting[dependent] -= 1;
      if (waiting[dependent] === 0) {
        ready.push(dependent);
        released.push(dependent);
      }
    }
    const touched = [...new Set(dependents[built])];
    const blocked = touched.filter((dependent) => waiting[dependent] > 0);
    const repeated = touched.filter((dependent) => dependents[built].indexOf(dependent) !== dependents[built].lastIndexOf(dependent));
    const parts: LocalizedText[] = [];
    if (repeated.length > 0) {
      parts.push(text("The pair appears twice, so the count drops twice.", "জোড়াটি দুবার আছে, তাই সংখ্যাও কমল দুবার।"));
    }
    if (touched.length === 0) {
      parts.push(text(`Nothing depends on ${built}, so no count changes.`, `${built}-এর ওপর কেউ নির্ভর করে না, তাই কোনো সংখ্যা বদলায় না।`));
    }
    if (released.length > 0) {
      parts.push(
        text(
          `${modulesEn(released)} ${released.length === 1 ? "has" : "have"} nothing left to wait for, so ${released.length === 1 ? "it joins" : "they join"} the queue.`,
          `module ${listBn(released)}-এর কোনো dependency বাকি নেই, তাই queue-তে চলে এল।`,
        ),
      );
    }
    if (blocked.length > 0) {
      parts.push(
        text(
          `${modulesEn(blocked)} still ${blocked.length === 1 ? "needs" : "need"} something else, so ${blocked.length === 1 ? "it stays" : "they stay"} out for now.`,
          `module ${listBn(blocked)}-এর আরও dependency বাকি, তাই আপাতত বাইরেই থাকল।`,
        ),
      );
    }
    show(
      text(`Build ${built}`, `${built} build করি`),
      text(
        [`We take module ${built} from the front of the queue.`, ...parts.map((part) => part.en)].join(" "),
        [`queue-এর সামনে থেকে module ${built} নিলাম।`, ...parts.map((part) => part.bn)].join(" "),
      ),
      graph(built),
    );
  }
  const stuck = points.flatMap((_, module) => (order.includes(module) ? [] : [module]));
  if (stuck.length === 0) {
    show(
      text("Every module is built", "সব module build হয়ে গেছে"),
      text(
        `The queue is empty and the order holds all ${n} modules, so it is valid: [${order.join(", ")}].`,
        `queue খালি, আর ক্রমে ${n}টি module-ই আছে। তার মানে ক্রমটি সঠিক: [${order.join(", ")}]।`,
      ),
      graph(),
      "success",
    );
  } else {
    show(
      text("Stuck before the end", "মাঝপথে আটকে গেলাম"),
      text(
        `The queue is empty but only ${order.length} of ${n} modules ${order.length === 1 ? "is" : "are"} built. Each one left waits for another that is also left, so return an empty list.`,
        `queue খালি, অথচ ${n}টির মধ্যে build হয়েছে মাত্র ${order.length}টি। যারা বাকি, তারা প্রত্যেকে বাকি থাকা আরেকজনের অপেক্ষায়। তাই খালি list return করি।`,
      ),
      graph(undefined, stuck),
      "error",
    );
  }
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "This is topological sorting. Treat each pair `[a, b]` as an arrow from b to a, because b must be built first. Count how many dependencies each module still waits for, and put every module with a count of 0 in a queue. Take one out, add it to the order, and lower the count of every module that depends on it. When a count reaches 0, that module joins the queue. If the order holds all n modules at the end, return it. If not, there is a cycle and the answer is an empty list. The time is O(n + p) for n modules and p pairs.",
    "এটি topological sorting-এর সমস্যা। `[a, b]` জোড়াটিকে b থেকে a-র দিকে একটি তীর ভাবুন, কারণ b আগে build হতে হবে। প্রতিটি module কয়টি dependency-র অপেক্ষায় আছে গুনে নিন, আর যাদের সংখ্যা 0 তাদের queue-তে রাখুন। এবার একটি করে বের করে ক্রমে যোগ করুন, আর যারা তার ওপর নির্ভর করে তাদের সংখ্যা এক করে কমান। কারও সংখ্যা 0 হলেই সে queue-তে ঢুকবে। শেষে ক্রমে n-টি module-ই থাকলে সেটিই উত্তর। না থাকলে কোথাও cycle আছে, তাই খালি list। n-টি module আর p-টি জোড়ার জন্য সময় O(n + p)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You must line up all the modules so that each one comes after everything it depends on. The pairs tell you who has to come before whom, and nothing else about the order matters.",
            "সব module-কে এমনভাবে এক লাইনে সাজাতে হবে, যেন প্রত্যেকে তার সব dependency-র পরে আসে। কে কার আগে আসবে, জোড়াগুলো শুধু সেটুকু বলে দেয়। এর বাইরে ক্রম নিয়ে আর কোনো শর্ত নেই।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**The pair reads backwards.** In `[a, b]` the dependency is the second number. The arrow goes from b to a. Mix this up and every dependency lands after the module that needs it.",
              "**জোড়াটি উল্টো দিকে পড়তে হয়।** `[a, b]`-তে dependency হলো দ্বিতীয় সংখ্যাটি। তাই তীর যাবে b থেকে a-র দিকে। এখানে গুলিয়ে ফেললে প্রতিটি dependency গিয়ে পড়বে তার module-এর পরে।",
            ),
            text(
              "**Several answers can be right.** In the sample, 1 and 2 do not depend on each other, so either can come first.",
              "**সঠিক উত্তর একাধিক হতে পারে।** উদাহরণে 1 আর 2 একে অন্যের ওপর নির্ভর করে না। তাই যেকোনোটি আগে আসতে পারে।",
            ),
            text(
              "**Sometimes there is no answer.** If 1 needs 2 and 2 needs 1, neither can go first. Any such cycle, short or long, makes an order impossible.",
              "**কখনো কোনো উত্তরই থাকে না।** 1-এর লাগে 2, আবার 2-এর লাগে 1, তাহলে শুরু করবে কে? ছোট হোক বা বড়, এমন একটি cycle থাকলেই আর কোনো ক্রম সম্ভব নয়।",
            ),
            text(
              "**Modules without pairs still count.** They never show up in the list of pairs, but they must be in the result.",
              "**যে module কোনো জোড়ায় নেই, তাকেও চাই।** জোড়ার list-এ তার নাম আসবে না, কিন্তু উত্তরে থাকতেই হবে।",
            ),
          ],
        },
        {
          type: "example",
          input: "n = 4, pairs = [[1, 0], [2, 0], [3, 1], [3, 2]]",
          output: "[0, 1, 2, 3]",
          text: text(
            "Module 0 needs nothing, so it goes first. Modules 1 and 2 need only 0. Module 3 needs both of them, so it must be last.",
            "module 0-র কিছু লাগে না, তাই সে সবার আগে। 1 আর 2-এর লাগে শুধু 0। আর 3-এর লাগে ওই দুটিই, তাই সে থাকবে সবার শেষে।",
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
              title: text("Do it by hand first", "আগে হাতে করে দেখুন"),
              text: text(
                "Look for a module whose dependencies are all built, build it, and repeat. This is already correct. Written naively, though, every round scans all modules and all pairs again, which costs O(n · (n + p)).",
                "এমন একটি module খুঁজুন, যার সব dependency build হয়ে গেছে। সেটি build করুন, তারপর আবার খুঁজুন। এই পদ্ধতি একদম ঠিক। তবে সোজাসুজি লিখলে প্রতিবার সব module আর সব জোড়া নতুন করে দেখতে হয়, তাতে সময় যায় O(n · (n + p))।",
              ),
            },
            {
              title: text("Replace the search with a count", "বারবার না খুঁজে গুনে রাখুন"),
              text: text(
                "You do not need to know which dependencies are missing, only how many. Keep that number for each module. In graph terms it is the **in-degree**, the number of arrows pointing at the module.",
                "কোন কোন dependency বাকি, তা জানা জরুরি নয়। কয়টি বাকি, সেটুকু জানলেই চলে। তাই প্রতিটি module-এর জন্য সংখ্যাটি রেখে দিন। graph-এর ভাষায় এর নাম **in-degree**, মানে module-টির দিকে কয়টি তীর এসেছে।",
              ),
            },
            {
              title: text("Update only what changed", "যা বদলেছে, শুধু সেটুকুই ধরুন"),
              text: text(
                "Building a module affects only the modules that depend on it. Store that list for each module, and lower those counts by one. Every pair is then used exactly once.",
                "একটি module build হলে প্রভাব পড়ে শুধু তার ওপর যারা নির্ভর করে, তাদের ওপর। প্রতিটি module-এর জন্য সেই list রাখুন, আর build হলে ওদের সংখ্যা এক কমিয়ে দিন। তাহলে প্রতিটি জোড়া কাজে লাগে ঠিক একবার।",
              ),
            },
            {
              title: text("Keep the ready ones in a queue", "যারা তৈরি, তাদের queue-তে রাখুন"),
              text: text(
                "A module enters the queue at the moment its count reaches 0, so you never search for it. A stack would work too and give a different valid order. This method is known as **Kahn's algorithm**.",
                "সংখ্যা 0 হওয়া মাত্র module-টি queue-তে ঢুকে যায়, তাই তাকে আর খুঁজতে হয় না। queue-এর বদলে stack নিলেও চলে, তখন অন্য একটি সঠিক ক্রম পাবেন। এই পদ্ধতির নাম **Kahn's algorithm**।",
              ),
            },
            {
              title: text("Let the length reveal a cycle", "cycle ধরা পড়ে শেষের গুনতিতে"),
              text: text(
                "Each module in a cycle waits for another one in the same cycle, so none of their counts ever reach 0. In the other direction, if every leftover module waits for another leftover, following those arrows back must eventually repeat a module, and that is a cycle. So fewer than n modules in the order means exactly one thing: there is a cycle.",
                "cycle-এর প্রতিটি module ওই cycle-এরই আরেকজনের অপেক্ষায় থাকে, তাই কারও সংখ্যা কখনো 0 হয় না। উল্টো দিক থেকেও ভাবুন। যারা বাদ রয়ে গেল, তারা প্রত্যেকে অন্য কোনো বাদ পড়া module-এর অপেক্ষায়। সেই তীর ধরে পেছাতে থাকলে একসময় একই module-এ ফিরতেই হবে, আর সেটাই cycle। তাই ক্রমে n-টির কম module থাকা মানে একটাই: cycle আছে।",
              ),
            },
          ],
        },
        trace(
          text("Building one module at a time", "একটি একটি করে module build করা"),
          {
            active: text("being built, and the arrows it clears", "এখন build হচ্ছে, সঙ্গে তার তীরগুলো"),
            window: text("ready, waiting in the queue", "তৈরি, queue-তে আছে"),
            done: text("built", "build হয়ে গেছে"),
            muted: text("dependency already met", "এই dependency মিটে গেছে"),
            warn: text("can never be built", "কখনোই build হবে না"),
          },
          [
            {
              id: "sample",
              label: text("The sample", "প্রশ্নের উদাহরণ"),
              frames: record(
                [
                  [0, 50],
                  [50, 0],
                  [50, 100],
                  [100, 50],
                ],
                [
                  [1, 0],
                  [2, 0],
                  [3, 1],
                  [3, 2],
                ],
              ),
            },
            {
              id: "cycle",
              label: text("A cycle", "cycle থাকলে"),
              frames: record(
                [
                  [0, 0],
                  [50, 0],
                  [100, 50],
                  [50, 100],
                  [0, 100],
                ],
                [
                  [1, 0],
                  [2, 1],
                  [3, 2],
                  [1, 3],
                  [4, 3],
                ],
              ),
            },
            {
              id: "duplicate",
              label: text("A repeated pair", "একই জোড়া দুবার"),
              frames: record(
                [
                  [0, 0],
                  [50, 0],
                  [100, 0],
                  [50, 100],
                ],
                [
                  [1, 0],
                  [1, 0],
                  [2, 1],
                ],
              ),
            },
          ],
        ),
        {
          type: "note",
          tone: "tip",
          title: text("The same idea gives you parallel builds", "একসঙ্গে কয়টি build চালানো যায়?"),
          text: text(
            "Everything in the queue at one moment is independent of the rest of the queue. A real build system can hand all of it to different workers at once. Depth-first search can also produce an order in O(n + p), but it does not show these groups as directly.",
            "কোনো এক মুহূর্তে queue-তে যারা আছে, তারা কেউ কারও ওপর নির্ভর করে না। তাই আসল build system সেগুলো একসঙ্গে আলাদা worker-কে দিয়ে দিতে পারে। depth-first search দিয়েও O(n + p)-তে ক্রম পাওয়া যায়, তবে তাতে এই দলগুলো এত সরাসরি চোখে পড়ে না।",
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
              "**The same pair twice:** `[[1, 0], [1, 0]]` raises the count of 1 to 2 and lowers it twice, so it works. It breaks only if you drop duplicates in one place, for example by keeping dependents in a set, while still counting both.",
              "**একই জোড়া দুবার:** `[[1, 0], [1, 0]]` হলে 1-এর সংখ্যা হবে 2, কমবেও দুবার, তাই সমস্যা নেই। সমস্যা হয় এক জায়গায় duplicate বাদ দিয়ে অন্য জায়গায় দুটোই গুনলে। যেমন, নির্ভরশীলদের set-এ রাখলেন, কিন্তু সংখ্যা বাড়ালেন দুবার।",
            ),
            text(
              "**A module that depends on itself:** `[2, 2]` is a cycle of length one. Its count starts at 1 and only it could lower it, so the answer is empty.",
              "**নিজের ওপর নিজেই নির্ভরশীল:** `[2, 2]` এক module-এর cycle। এর সংখ্যা শুরুতেই 1, আর সেটি কমাতে পারত শুধু সে নিজে। তাই উত্তর খালি list।",
            ),
            text(
              "**Leftovers are not all in the cycle:** a module that only depends on a cycle is stuck too, like module 4 in the second example. Do not report every leftover as part of the cycle.",
              "**আটকে থাকা সবাই cycle-এর অংশ নয়:** যে module শুধু cycle-এর কারও ওপর নির্ভর করে, সেও আটকে যায়। দ্বিতীয় উদাহরণে module 4 ঠিক তা-ই। error দেখানোর সময় সবাইকে cycle-এর সদস্য বলবেন না।",
            ),
            text(
              "**No modules at all:** for `n = 0` the correct order is also an empty list, so the caller cannot tell it from “impossible”. In real code, return a separate success flag or an optional.",
              "**কোনো module-ই নেই:** `n = 0` হলে সঠিক ক্রমটিও খালি list। ফলে “সম্ভব নয়” আর “করার কিছু নেই” আলাদা করা যায় না। আসল code-এ optional বা আলাদা একটি flag return করা ভালো।",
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
              approach: text("Counts and a queue (Kahn)", "সংখ্যা গোনা ও queue (Kahn)"),
              time: "O(n + p)",
              space: "O(n + p)",
              why: text(
                "Each module enters the queue at most once and each pair is counted down at most once. At the limits that is about 7,000 steps. The lists of dependents hold all p pairs.",
                "প্রতিটি module বড়জোর একবার queue-তে ঢোকে, আর প্রতিটি জোড়ার জন্য সংখ্যা কমে বড়জোর একবার। প্রশ্নের সীমায় এটি মোটামুটি ৭,০০০ ধাপ। কে কার ওপর নির্ভর করে, সেই list-এ p-টি জোড়াই থাকে।",
              ),
              chosen: true,
            },
            {
              approach: text("Depth-first search", "Depth-first search"),
              time: "O(n + p)",
              space: "O(n + p)",
              why: text(
                "Finish all dependencies of a module, then add it. It needs three states per module to notice a cycle, and recursion can go n levels deep.",
                "একটি module-এর সব dependency শেষ করে তারপর তাকে যোগ করা হয়। cycle ধরতে প্রতিটি module-এর তিনটি অবস্থা মনে রাখতে হয়, আর recursion n স্তর পর্যন্ত গভীর হতে পারে।",
              ),
            },
            {
              approach: text("Scan again for every module", "প্রতিবার নতুন করে খোঁজা"),
              time: "O(n · (n + p))",
              space: "O(n)",
              why: text(
                "Up to n rounds, and each round checks all modules and pairs. At the limits that is about 14 million checks.",
                "সর্বোচ্চ n বার, আর প্রতিবার সব module ও সব জোড়া দেখা। প্রশ্নের সীমায় প্রায় ১ কোটি ৪০ লাখ বার মিলিয়ে দেখতে হয়।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "“This must come before that” is a directed graph, and a valid order is a topological order.",
      "“এটির আগে ওটি” ধরনের শর্ত মানেই directed graph। আর সঠিক ক্রম মানে topological order।",
    ),
    text(
      "Count the unmet dependencies. A module is ready the moment its count reaches 0.",
      "কয়টি dependency বাকি, গুনে রাখুন। সংখ্যা 0 হওয়া মাত্র module-টি তৈরি।",
    ),
    text(
      "If the final order is shorter than n, there is a cycle. No separate check is needed.",
      "শেষে ক্রমে n-টির কম module থাকলে cycle আছে। আলাদা করে খুঁজতে হয় না।",
    ),
    text(
      "Say the direction of the arrow out loud before coding: `[a, b]` means b comes first.",
      "code লেখার আগে তীরের দিকটি মুখে বলে নিন: `[a, b]` মানে b আগে।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <cstddef>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

// Each pair {a, b} means that module a depends on module b.
// Returns a valid build order, or an empty vector when the pairs contain a cycle.
std::vector<int> buildOrder(int n, const std::vector<std::pair<int, int>>& pairs) {
    std::vector<std::vector<int>> dependents(n);  // dependents[b]: modules that need b
    std::vector<int> waitingFor(n, 0);            // dependencies not built yet
    for (const auto& [module, dependency] : pairs) {
        dependents[dependency].push_back(module);
        ++waitingFor[module];
    }

    std::queue<int> ready;
    for (int module = 0; module < n; ++module) {
        if (waitingFor[module] == 0) ready.push(module);
    }

    std::vector<int> order;
    order.reserve(n);
    while (!ready.empty()) {
        const int built = ready.front();
        ready.pop();
        order.push_back(built);
        for (const int module : dependents[built]) {
            if (--waitingFor[module] == 0) ready.push(module);
        }
    }

    // Modules on a cycle, or behind one, never became ready.
    if (order.size() != static_cast<std::size_t>(n)) return {};
    return order;
}

int main() {
    const std::vector<int> order = buildOrder(4, {{1, 0}, {2, 0}, {3, 1}, {3, 2}});
    std::cout << "[";
    for (std::size_t i = 0; i < order.size(); ++i) {
        std::cout << (i == 0 ? "" : ", ") << order[i];
    }
    std::cout << "]\n";  // [0, 1, 2, 3]
    return 0;
}
`,
    notes: [
      text(
        "`dependents` keeps duplicate pairs on purpose. The count goes up and down the same number of times, so no set is needed.",
        "`dependents`-এ একই জোড়া দুবার থাকলেও ইচ্ছা করেই বাদ দেওয়া হয়নি। সংখ্যা যতবার বাড়ে ততবারই কমে, তাই set লাগে না।",
      ),
      text(
        "The code trusts that all numbers are between 0 and n − 1, as the question says. If the pairs come from a user's file, check that first, because a bad index would read outside the vectors.",
        "প্রশ্নে বলা আছে সব সংখ্যা 0 থেকে n − 1-এর মধ্যে, code সেটিই ধরে নিয়েছে। জোড়াগুলো বাইরের কোনো file থেকে এলে আগে যাচাই করুন, নইলে ভুল index-এ vector-এর বাইরে পড়া হবে।",
      ),
      text(
        "Swap `std::queue` for a min-heap to get the smallest valid order in dictionary order. The time becomes O(p + n log n).",
        "`std::queue`-এর জায়গায় min-heap দিলে সম্ভাব্য ক্রমগুলোর মধ্যে সবচেয়ে ছোটটি পাবেন, মানে প্রতি ধাপে সবচেয়ে ছোট নম্বরের তৈরি module। তখন সময় হবে O(p + n log n)।",
      ),
    ],
  },
  references: cite("wiki-topological", "gfg-toposort", "algs4-digraph", "cpalgo-toposort"),
};
