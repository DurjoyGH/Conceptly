import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { cells, frame, range, text, trace, vars } from "../builders";

const SIZE = 5;
const COLUMNS = range(0, SIZE - 1);

/** Draws one row per value of i and one column per value of j. Rows after `current` have not run yet. */
function triangle(current: number, offset: number): PanelInput {
  return {
    kind: "grid",
    label: text("Each cell is one possible run of the inner body", "প্রতিটি ঘর মানে ভেতরের কাজটি একবার চলার সুযোগ"),
    rowLabels: COLUMNS.map((i) => `i = ${i}`),
    columnLabels: COLUMNS.map((j) => `j = ${j}`),
    rows: COLUMNS.map((i) => {
      const skipped = i <= current ? range(0, i + offset - 1).filter((j) => j < SIZE) : [];
      const ran = i <= current ? range(i + offset, SIZE - 1) : [];
      return cells(
        COLUMNS.map((j) => (ran.includes(j) ? "✓" : "")),
        i === current ? { muted: skipped, active: ran } : { muted: skipped, done: ran },
      );
    }),
  };
}

function describePass(from: number, runs: number, total: number) {
  if (runs === 0) {
    return text(
      `The inner loop would start at ${from}, which is already past the end, so the body does not run. The total stays at ${total}.`,
      `ভেতরের loop শুরু হওয়ার কথা ${from} থেকে, কিন্তু array তার আগেই শেষ। তাই কাজটি একবারও চলে না, মোট ${total}-ই থাকে।`,
    );
  }
  if (runs === 1) {
    return text(
      `Only j = ${from} is left, so the body runs once. The total is now ${total}.`,
      `বাকি আছে শুধু j = ${from}, তাই কাজটি একবারই চলে। মোট এখন ${total}।`,
    );
  }
  return text(
    `j goes from ${from} to ${SIZE - 1}. That is n − ${from} = ${runs} runs, which brings the total to ${total}.`,
    `j যায় ${from} থেকে ${SIZE - 1} পর্যন্ত, মানে n − ${from} = ${runs} বার। সব মিলিয়ে হলো ${total}।`,
  );
}

/** Runs both loops and records one frame for each pass of the outer loop. */
function recordLoops(offset: 0 | 1): FrameInput[] {
  const start = offset === 0 ? "i" : "i + 1";
  let total = 0;
  const frames = [
    frame(
      text(`The inner loop starts at ${start}`, `ভেতরের loop শুরু হয় ${start} থেকে`),
      text(
        `Here n = ${SIZE}. Two full loops would fill all ${SIZE * SIZE} cells. Watch how many this version fills.`,
        `এখানে n = ${SIZE}। দুটি loop পুরো চললে ${SIZE * SIZE}টি ঘরই ভরে যেত। দেখুন, এই version-এ কয়টি ঘর ভরে।`,
      ),
      [triangle(-1, offset), vars({ "this row": "–", total })],
    ),
  ];
  for (const i of COLUMNS) {
    let runs = 0;
    for (let j = i + offset; j < SIZE; j += 1) runs += 1;
    total += runs;
    frames.push(
      frame(
        text(`i = ${i}: ${runs} ${runs === 1 ? "run" : "runs"}`, `i = ${i}: ${runs === 0 ? "একবারও চলে না" : `${runs} বার`}`),
        describePass(i + offset, runs, total),
        [triangle(i, offset), vars({ "this row": runs, total }, ["this row", "total"])],
      ),
    );
  }
  const formula = offset === 0 ? "n(n + 1) / 2" : "n(n − 1) / 2";
  frames.push(
    frame(
      text(`Total: ${formula} = ${total}`, `মোট ${formula} = ${total}`),
      offset === 0
        ? text(
            `The filled cells form a triangle: half of the ${SIZE * SIZE}-cell square plus half of the diagonal. Half of n² still grows like n².`,
            `ভরা ঘরগুলো মিলে একটি ত্রিভুজ: ${SIZE * SIZE} ঘরের অর্ধেক, সঙ্গে কোনাকুনি ঘরগুলোর অর্ধেক। n²-এর অর্ধেকও n²-এর মতোই বাড়ে।`,
          )
        : text(
            "Only the diagonal is gone, which is n cells. The total is still about half of n², so the growth does not change.",
            "বাদ গেছে শুধু কোনাকুনি থাকা nটি ঘর। মোট এখনো n²-এর প্রায় অর্ধেক, তাই বৃদ্ধির হার একই থাকে।",
          ),
      [triangle(SIZE, offset), vars({ "this row": "–", total }, ["total"])],
      "success",
    ),
  );
  return frames;
}

/** Adds an upside-down copy of the triangle, so every row becomes equally long. */
function recordPairing(): FrameInput[] {
  const total = (SIZE * (SIZE + 1)) / 2;
  const own = (i: number) => SIZE - i;
  const panel = (rowsWithCopy: number): PanelInput => ({
    kind: "grid",
    label: text("The real runs and a copy of them", "আসল হিসাব আর তার একটি copy"),
    rowLabels: COLUMNS.map((i) => `i = ${i}`),
    rows: COLUMNS.map((i) => {
      const width = own(i) + (i < rowsWithCopy ? i + 1 : 0);
      return cells(
        range(1, width).map(() => ""),
        { done: range(0, own(i) - 1), window: range(own(i), width - 1) },
      );
    }),
  });
  return [
    frame(
      text("Rows of different lengths", "একেক row একেক রকম লম্বা"),
      text(
        "Push the counted cells to the left. The rows have 5, 4, 3, 2 and 1 cells. Adding them one by one works, but there is a shortcut.",
        "গোনা ঘরগুলো বাঁয়ে সরিয়ে আনলাম। row-গুলোতে আছে 5, 4, 3, 2 আর 1টি ঘর। একটি একটি করে যোগ করা যায়, তবে সহজ একটি উপায় আছে।",
      ),
      [panel(0), vars({ cells: total })],
    ),
    frame(
      text("Add the same rows upside down", "একই row-গুলো উল্টো করে বসাই"),
      text(
        "Put 1 extra cell next to the row of 5, and 2 next to the row of 4. Both rows now have 6 cells, which is n + 1.",
        "5 ঘরের row-এর পাশে 1টি, 4 ঘরের row-এর পাশে 2টি ঘর বসালাম। দুটি row-ই এখন 6 ঘরের, অর্থাৎ n + 1।",
      ),
      [panel(2), vars({ cells: total + 3 }, ["cells"])],
    ),
    frame(
      text("A full rectangle", "এবার পুরো একটি আয়তক্ষেত্র"),
      text(
        `Now n = ${SIZE} rows have n + 1 = ${SIZE + 1} cells each, ${SIZE * (SIZE + 1)} in total. Half of them are the copy, so the real count is n(n + 1) / 2 = ${total}.`,
        `এখন n = ${SIZE}টি row, প্রতিটিতে n + 1 = ${SIZE + 1}টি ঘর, মোট ${SIZE * (SIZE + 1)}টি। এর অর্ধেক হলো copy, তাই আসল সংখ্যা n(n + 1) / 2 = ${total}।`,
      ),
      [panel(SIZE), vars({ cells: SIZE * (SIZE + 1) }, ["cells"])],
      "success",
    ),
  ];
}

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "The time is Θ(n²), usually written O(n²), as long as the inner body does constant work and the loops do not stop early. The inner loop runs n times, then n − 1, and so on down to 1, so the body runs n(n + 1) / 2 times. That is n²/2 + n/2, and dropping the constant and the smaller term leaves n². The extra space is O(1), because the function only keeps a few variables such as `i` and `j`. If it stores something for every pair, the space becomes O(n²) too.",
    "ভেতরের কাজটি যদি constant সময়ের হয় আর loop মাঝপথে না থামে, তাহলে time Θ(n²), সাধারণত যা O(n²) লেখা হয়। ভেতরের loop প্রথমে চলে n বার, তারপর n − 1 বার, এভাবে কমতে কমতে 1 বার। সব মিলিয়ে n(n + 1) / 2 বার, মানে n²/2 + n/2। constant আর ছোট term বাদ দিলে থাকে n²। বাড়তি space O(1), কারণ `i` আর `j`-এর মতো অল্প কয়েকটি variable ছাড়া কিছুই রাখতে হয় না। তবে প্রতিটি জোড়ার জন্য কিছু জমা রাখলে space-ও O(n²) হয়ে যাবে।",
  ),
  sections: [
    {
      id: "count",
      title: text("Count how often the inner body runs", "ভেতরের কাজটি কতবার চলে, গুনে দেখি"),
      blocks: [
        {
          type: "code",
          language: "cpp",
          title: text("The shape of the function", "function-টির কাঠামো"),
          code: `long long sumOfRangeMaximums(const std::vector<int>& nums) {
    long long total = 0;
    for (std::size_t i = 0; i < nums.size(); ++i) {
        int largest = nums[i];
        for (std::size_t j = i; j < nums.size(); ++j) {  // starts at i, not at 0
            largest = std::max(largest, nums[j]);        // constant work
            total += largest;
        }
    }
    return total;
}`,
        },
        {
          type: "text",
          text: text(
            "Do not multiply the loops by habit. The inner loop has a different length each time, so ask how long it is for one fixed `i`. It covers `i` up to n − 1, which is n − i runs. Then add that up over every `i`.",
            "অভ্যাসবশে দুটি loop গুণ করে ফেলবেন না। ভেতরের loop প্রতিবার আলাদা দৈর্ঘ্যের। তাই আগে একটি নির্দিষ্ট `i` ধরে দেখুন সেটি কতবার চলে। `i` থেকে n − 1 পর্যন্ত, মানে n − i বার। এরপর সব `i`-এর জন্য এগুলো যোগ করুন।",
          ),
        },
        trace(
          text("The runs form a triangle", "হিসাবটি একটি ত্রিভুজ হয়ে দাঁড়ায়"),
          {
            active: text("runs in this pass", "এই দফায় চলল"),
            done: text("counted runs", "গোনা হয়ে গেছে"),
            muted: text("skipped by the inner loop", "ভেতরের loop বাদ দিয়েছে"),
            window: text("the copy", "বাড়তি copy"),
          },
          [
            { id: "from-i", label: text("Start at i", "i থেকে শুরু"), frames: recordLoops(0) },
            { id: "from-next", label: text("Start at i + 1", "i + 1 থেকে শুরু"), frames: recordLoops(1) },
            { id: "formula", label: text("Where the formula comes from", "সূত্রটি যেভাবে আসে"), frames: recordPairing() },
          ],
        ),
      ],
    },
    {
      id: "derive",
      title: text("From the count to O(n²)", "গোনা থেকে O(n²)"),
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: text("Write the sum", "যোগফলটি লিখুন"),
              text: text(
                "n + (n − 1) + … + 2 + 1 = n(n + 1) / 2. For n = 1,000 that is 500,500 runs, compared with 1,000,000 for two full loops.",
                "n + (n − 1) + … + 2 + 1 = n(n + 1) / 2। n = 1,000 হলে 500,500 বার, যেখানে দুটি loop পুরো চললে হতো 1,000,000 বার।",
              ),
            },
            {
              title: text("Keep the term that grows fastest", "যে term সবচেয়ে দ্রুত বাড়ে, সেটি রাখুন"),
              text: text(
                "Expand it to n²/2 + n/2. Drop n/2 because n² outgrows it, and drop the factor 1/2 because it does not change the scaling. Double n and the work is still about four times larger.",
                "ভেঙে লিখলে হয় n²/2 + n/2। n²-এর তুলনায় n/2 খুব ধীরে বাড়ে, তাই সেটি বাদ। সামনের 1/2-ও বাদ, কারণ তাতে বৃদ্ধির হার বদলায় না। n দ্বিগুণ করলে কাজ তখনো প্রায় চার গুণই হয়।",
              ),
            },
            {
              title: text("Check it without the formula", "সূত্র ছাড়াই যাচাই করুন"),
              text: text(
                "The inner loop never runs more than n times, so the total is at most n². In the first n/2 passes it runs at least n/2 times, so the total is at least n²/4. The growth is squeezed between two multiples of n², which is what Θ(n²) means.",
                "ভেতরের loop কখনো n বারের বেশি চলে না, তাই মোট বড়জোর n²। আবার প্রথম n/2 দফায় এটি অন্তত n/2 বার করে চলে, তাই মোট কমপক্ষে n²/4। দুই পাশেই n²-এর গুণিতক, মাঝখানে আটকে আছে আসল হিসাব। Θ(n²) মানে ঠিক এটাই।",
              ),
            },
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("Half the work is not half the complexity", "কাজ অর্ধেক হলেও complexity অর্ধেক হয় না"),
          text: text(
            "Starting at `i` really does save about half the time. But there is no such class as O(n²/2). It is O(n²), and 100,000 elements still need about 5 billion runs.",
            "`i` থেকে শুরু করলে সময় সত্যিই প্রায় অর্ধেক বাঁচে। কিন্তু O(n²/2) বলে আলাদা কোনো class নেই, এটি O(n²)-ই। ১,০০,০০০ element হলে এখনো প্রায় ৫০০ কোটি বার চলতে হবে।",
          ),
        },
      ],
    },
    {
      id: "space",
      title: text("Space complexity", "Space complexity"),
      blocks: [
        {
          type: "text",
          text: text(
            "Ask what is alive in memory at the same moment, not how much work was done. The function keeps `i`, `j` and a couple of numbers, and reuses them on every pass. That is **O(1) extra space**. The input array takes O(n), but it was there before the call, so we leave it out and say so.",
            "কত কাজ হলো তা নয়, একই মুহূর্তে memory-তে কী কী থাকছে সেটি দেখুন। এখানে আছে `i`, `j` আর দু-একটি সংখ্যা, প্রতি দফায় সেগুলোই আবার ব্যবহার হয়। তাই **বাড়তি space O(1)**। input array নিজে O(n) জায়গা নেয়, তবে সেটি call-এর আগে থেকেই ছিল। তাই সেটি ধরছি না, আর কথাটি মুখে বলেও দিন।",
          ),
        },
      ],
    },
    {
      id: "variations",
      title: text("When the answer changes", "কখন উত্তর বদলে যায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "Two nested loops do not always mean O(n²). Interviewers like to change one line and ask again.",
            "দুটি loop একটির ভেতরে আরেকটি থাকলেই O(n²) হয় না। interviewer প্রায়ই একটি লাইন বদলে আবার জিজ্ঞেস করেন।",
          ),
        },
        {
          type: "complexity",
          rows: [
            {
              approach: text("Inner loop starts at i + 1", "ভেতরের loop শুরু i + 1 থেকে"),
              time: "Θ(n²)",
              space: "O(1)",
              why: text(
                "This visits each pair of different elements once: n(n − 1) / 2 runs. Only the diagonal is missing.",
                "আলাদা দুটি element-এর প্রতিটি জোড়া একবার করে আসে: n(n − 1) / 2 বার। শুধু কোনাকুনি ঘরগুলো বাদ যায়।",
              ),
            },
            {
              approach: text("The body scans from i to j", "ভেতরের কাজটি i থেকে j পর্যন্ত আবার ঘোরে"),
              time: "Θ(n³)",
              space: "O(1)",
              why: text(
                "The body is no longer constant. Summing every subarray from scratch is the usual example. Building a copy of each subarray costs the same time and also O(n) space.",
                "ভেতরের কাজ আর constant থাকে না। প্রতিটি subarray-র যোগফল গোড়া থেকে বের করা এর পরিচিত উদাহরণ। প্রতিটি subarray copy করলেও সময় একই, সঙ্গে O(n) space লাগে।",
              ),
            },
            {
              approach: text("Every pair is stored", "প্রতিটি জোড়া জমা রাখা হয়"),
              time: "Θ(n²)",
              space: "O(n²)",
              why: text(
                "The result itself holds about n²/2 items. If you do not count the output, say that clearly.",
                "result-এই থাকে প্রায় n²/2টি জিনিস। output না ধরে হিসাব করলে সেটি পরিষ্কার করে বলুন।",
              ),
            },
            {
              approach: text("The inner variable doubles", "ভেতরের variable প্রতিবার দ্বিগুণ হয়"),
              time: "Θ(n)",
              space: "O(1)",
              why: text(
                "Take `i` from 1 to n and `j = i, 2i, 4i, …` up to n. All `i` run once, half run a second time, a quarter a third time. n + n/2 + n/4 + … is less than 2n, not n log n.",
                "ধরুন `i` যায় 1 থেকে n পর্যন্ত, আর `j = i, 2i, 4i, …` এভাবে n পর্যন্ত। সব `i` একবার চলে, অর্ধেক চলে দ্বিতীয়বার, চার ভাগের এক ভাগ তৃতীয়বার। n + n/2 + n/4 + … যোগ করলে 2n-এর কম হয়, n log n নয়।",
              ),
            },
            {
              approach: text("The inner pointer never moves back", "ভেতরের pointer কখনো পেছনে ফেরে না"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "In a sliding window, `j` continues from where it stopped instead of resetting to `i`. It moves at most n times over the whole run.",
                "sliding window-তে `j` আবার `i`-তে ফেরে না, যেখানে থেমেছিল সেখান থেকেই এগোয়। পুরো সময়ে এটি বড়জোর n বার সরে।",
              ),
            },
          ],
        },
        {
          type: "text",
          text: text(
            "An early `return` or `break` can also make the best case faster. The worst case stays Θ(n²) if some input never triggers it.",
            "আগেভাগে `return` বা `break` থাকলে best case আরও দ্রুত হতে পারে। কিন্তু এমন input যদি থাকে যেখানে সেটি কখনোই ঘটে না, তাহলে worst case Θ(n²)-ই থাকবে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "When the inner loop depends on the outer one, fix `i`, count the inner runs, then add over all `i`.",
      "ভেতরের loop বাইরেরটির ওপর নির্ভর করলে আগে একটি `i` ধরে গুনুন, তারপর সব `i`-এর হিসাব যোগ করুন।",
    ),
    text(
      "n + (n − 1) + … + 1 = n(n + 1) / 2, which grows like n².",
      "n + (n − 1) + … + 1 = n(n + 1) / 2, আর এটি n²-এর মতোই বাড়ে।",
    ),
    text(
      "Time counts all the work. Space counts only what is held at the same moment, here O(1).",
      "time মানে মোট কাজ। space মানে একই মুহূর্তে যা ধরে রাখতে হয়, এখানে O(1)।",
    ),
    text(
      "Look at the inner body and at how the inner variable moves before you say O(n²).",
      "O(n²) বলার আগে দেখে নিন ভেতরে কী কাজ হচ্ছে, আর ভেতরের variable কীভাবে এগোচ্ছে।",
    ),
  ],
  references: cite("usaco-timecomp", "algs4-analysis", "mit-lec3-sorting", "usaco-twopointers"),
};
