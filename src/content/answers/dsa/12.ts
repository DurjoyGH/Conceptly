import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, queue, range, text, trace, vars, type Marks } from "../builders";

const valuesEn = (count: number) => (count === 1 ? "1 value" : `${count} values`);

/** Runs the sliding window. `missed` names a shorter run that it fails to find, for the negative example. */
function recordWindow(bytes: number[], threshold: number, missed?: { from: number; to: number }): FrameInput[] {
  let left = 0;
  let sum = 0;
  let best = 0;
  let bestFrom = 0;
  const panels = (marks: Marks, right: number, changed: string[]) => [
    array(bytes, { label: "bytes", marks, pointers: right < 0 ? {} : { left, right } }),
    vars({ threshold, sum, best: best === 0 ? "–" : best }, changed),
  ];
  const frames = [
    frame(
      text("Start with nothing", "শুরুতে কিছুই নেই"),
      text(
        `We want the shortest run whose sum is at least ${threshold}. \`right\` adds values, \`left\` removes them.`,
        `যোগফল অন্তত ${threshold}, এমন সবচেয়ে ছোট টানা অংশ চাই। \`right\` মান যোগ করে, \`left\` বাদ দেয়।`,
      ),
      panels({}, -1, []),
    ),
  ];
  for (const [right, value] of bytes.entries()) {
    sum += value;
    const reached = sum >= threshold;
    frames.push(
      frame(
        text(`Add ${value}`, `${value} যোগ করি`),
        reached
          ? text(
              `The sum becomes ${sum}, which reaches ${threshold}. Now try to make the window shorter.`,
              `যোগফল এখন ${sum}। ${threshold} ছোঁয়া হয়ে গেছে, এবার window ছোট করার চেষ্টা।`,
            )
          : text(
              `The sum becomes ${sum}, still below ${threshold}. The window has to grow.`,
              `যোগফল এখন ${sum}, ${threshold}-এর কম। window আরও বড় করতে হবে।`,
            ),
        panels({ muted: range(0, left - 1), window: range(left, right - 1), active: [right] }, right, ["sum"]),
      ),
    );
    while (left <= right && sum >= threshold) {
      const length = right - left + 1;
      const improved = best === 0 || length < best;
      if (improved) {
        best = length;
        bestFrom = left;
      }
      const dropped = bytes[left];
      const before = sum;
      sum -= dropped;
      left++;
      const stop = sum < threshold;
      frames.push(
        frame(
          text(`Record ${length}, then drop ${dropped}`, `${length} লিখে রেখে ${dropped} বাদ দিই`),
          text(
            `${before} was reached with ${valuesEn(length)}${improved ? ", the best so far" : `, no better than ${best}`}. Without ${dropped} the sum is ${sum}, ${stop ? "too small, so we stop shrinking" : "still enough, so we shrink again"}.`,
            `${length}টি মান মিলে যোগফল ${before}${improved ? ", এখন পর্যন্ত সবচেয়ে ছোট" : `, তবে ${best}-এর চেয়ে ভালো নয়`}। ${dropped} বাদ দিলে থাকে ${sum}, ${stop ? "যা যথেষ্ট নয়, তাই আর ছোট করি না" : "এখনো যথেষ্ট, তাই আরও ছোট করি"}।`,
          ),
          panels(
            { muted: range(0, left - 1), window: range(left, right) },
            right,
            improved ? ["sum", "best"] : ["sum"],
          ),
        ),
      );
    }
  }
  if (missed) {
    const run = bytes.slice(missed.from, missed.to + 1);
    frames.push(
      frame(
        text(`It returns ${best}, which is wrong`, `উত্তর দেয় ${best}, যা ভুল`),
        text(
          `${run.join(" + ")} = ${run.reduce((total, value) => total + value, 0)} needs only ${valuesEn(run.length)}. Shrinking stopped too early, because dropping ${bytes[missed.from - 1]} would have raised the sum again.`,
          `${run.join(" + ")} = ${run.reduce((total, value) => total + value, 0)}, লাগে মাত্র ${run.length}টি মান। আগেই থেমে গেছি, অথচ ${bytes[missed.from - 1]} বাদ দিলে যোগফল আবার বাড়ত।`,
        ),
        panels({ warn: range(missed.from, missed.to) }, -1, []),
        "error",
      ),
    );
  } else {
    frames.push(
      frame(
        text(`The answer is ${best}`, `উত্তর ${best}`),
        text(
          `The input is finished. The shortest run found has ${valuesEn(best)}.`,
          `সব মান দেখা শেষ। সবচেয়ে ছোট যে অংশ পাওয়া গেছে, তাতে আছে ${best}টি মান।`,
        ),
        panels({ done: range(bestFrom, bestFrom + best - 1) }, -1, []),
        "success",
      ),
    );
  }
  return frames;
}

/** Runs the version that also works with negative values: prefix sums and a deque of start positions. */
function recordDeque(bytes: number[], threshold: number): FrameInput[] {
  const prefix = [0];
  for (const value of bytes) prefix.push(prefix[prefix.length - 1] + value);
  const starts: number[] = [];
  let best = 0;
  const panels = (end: number, run: number[], changed: string[] = []) => [
    array(bytes, { label: "bytes", marks: { done: run } }),
    array(prefix, { label: "prefix", marks: { window: [...starts], active: [end] }, pointers: { end } }),
    queue(text("Start candidates (index in prefix)", "সম্ভাব্য শুরু (prefix-এর index)"), starts),
    vars({ threshold, best: best === 0 ? "–" : best }, changed),
  ];

  starts.push(0);
  const frames = [
    frame(
      text("Work on prefix sums", "এবার prefix sum নিয়ে কাজ"),
      text(
        "`prefix[i]` is the sum of the first i values. A run is a pair `start` < `end`, and its sum is `prefix[end] - prefix[start]`.",
        "`prefix[i]` মানে প্রথম i-টি মানের যোগফল। প্রতিটি টানা অংশ আসলে একটি জোড়া, `start` < `end`, আর তার যোগফল `prefix[end] - prefix[start]`।",
      ),
      panels(0, []),
    ),
  ];
  for (let end = 1; end < prefix.length; end++) {
    while (starts.length > 0 && prefix[end] - prefix[starts[0]] >= threshold) {
      const start = starts.shift() ?? 0;
      const length = end - start;
      best = best === 0 ? length : Math.min(best, length);
      frames.push(
        frame(
          text(`Start ${start} reaches the threshold`, `start ${start} থেকে threshold ছোঁয়া গেল`),
          text(
            `${prefix[end]} − ${prefix[start]} = ${prefix[end] - prefix[start]}, so length ${length} works. Start ${start} is finished, because any later end only makes it longer.`,
            `${prefix[end]} − ${prefix[start]} = ${prefix[end] - prefix[start]}, তাই দৈর্ঘ্য ${length} চলে। start ${start}-এর কাজ শেষ, কারণ এরপরের যেকোনো end-এ অংশটি শুধু লম্বাই হবে।`,
          ),
          panels(end, range(start, end - 1), ["best"]),
        ),
      );
    }
    const removed: number[] = [];
    while (starts.length > 0 && prefix[starts[starts.length - 1]] >= prefix[end]) {
      removed.push(starts.pop() ?? 0);
    }
    starts.push(end);
    const last = end === prefix.length - 1;
    const worse = removed[0];
    frames.push(
      frame(
        last ? text(`The answer is ${best}`, `উত্তর ${best}`) : text(`Add start ${end}`, `start ${end} যোগ করি`),
        last
          ? text(
              `No other candidate reaches ${threshold} with this end, and there are no more ends. The shortest run has ${valuesEn(best)}.`,
              `এই end-এ আর কোনো start থেকে ${threshold} হয় না, আর end-ও শেষ। সবচেয়ে ছোট অংশে আছে ${best}টি মান।`,
            )
          : worse === undefined
            ? text(
                `From the front, ${prefix[end]} − ${prefix[starts[0]]} is only ${prefix[end] - prefix[starts[0]]}. So ${end} joins the back as a possible start.`,
                `সামনের start থেকে ${prefix[end]} − ${prefix[starts[0]]} মাত্র ${prefix[end] - prefix[starts[0]]}। তাই ${end}-কে সম্ভাব্য start হিসেবে পেছনে রাখি।`,
              )
            : text(
                `\`prefix[${worse}]\` = ${prefix[worse]} is not smaller than \`prefix[${end}]\` = ${prefix[end]}. Start ${end} is later and gives a larger sum, so ${worse} is removed for good.`,
                `\`prefix[${worse}]\` = ${prefix[worse]}, যা \`prefix[${end}]\` = ${prefix[end]}-এর চেয়ে ছোট নয়। start ${end} আরও পরে, যোগফলও বেশি দেয়। তাই ${worse}-কে একেবারে বাদ দিই।`,
              ),
        panels(end, []),
        last ? "success" : undefined,
      ),
    );
  }
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Because every count is positive, use a sliding window. Move the right end forward and add each value to a running sum. While the sum is at least the threshold, record the window length and drop values from the left. Each value enters and leaves once, so it takes O(n) time and O(1) space. If negative values are allowed, this approach breaks, because removing a value could then increase the sum. In that case use prefix sums with a monotonic deque of start positions, which is still O(n) time but needs O(n) space.",
    "সব মান ধনাত্মক, তাই sliding window-ই যথেষ্ট। ডান প্রান্ত এগিয়ে নিন আর মানগুলো যোগ করতে থাকুন। যোগফল threshold ছুঁলে দৈর্ঘ্যটি লিখে রাখুন, তারপর যতক্ষণ সম্ভব বাঁ দিক থেকে মান বাদ দিন। প্রতিটি মান একবার ঢোকে, একবার বেরোয়। তাই সময় O(n), space O(1)। ঋণাত্মক মান থাকলে এই পদ্ধতি আর চলে না, কারণ তখন একটি মান বাদ দিলে যোগফল উল্টো বেড়ে যেতে পারে। সেক্ষেত্রে prefix sum-এর সঙ্গে শুরুর অবস্থানগুলোর একটি monotonic deque রাখুন। সময় তখনও O(n), তবে space লাগে O(n)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You have one number per second and need the shortest unbroken stretch of seconds that served enough bytes in total. The result is a length, not a position.",
            "প্রতি সেকেন্ডের জন্য একটি করে সংখ্যা আছে। টানা সবচেয়ে কম কত সেকেন্ডে যথেষ্ট byte গেছে, সেটিই বের করতে হবে। উত্তর একটি দৈর্ঘ্য, কোথায় শুরু তা বলতে হবে না।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**At least, not exactly.** A run counts as soon as its total reaches the threshold. Going over is fine.",
              "**ঠিক সমান নয়, অন্তত সমান।** মোট threshold ছুঁলেই অংশটি চলে, বেশি হলেও ক্ষতি নেই।",
            ),
            text(
              "**No such run may exist.** If all values together stay below the threshold, return 0.",
              "**এমন অংশ না-ও থাকতে পারে।** সব মান যোগ করেও threshold না হলে 0 return করুন।",
            ),
            text(
              "**All counts are positive.** This is the key condition. A longer window always has a larger sum, and a shorter one a smaller sum.",
              "**সব মান ধনাত্মক।** আসল সূত্র এখানেই। window বড় করলে যোগফল বাড়বেই, ছোট করলে কমবেই।",
            ),
            text(
              "**Up to 100,000 values.** Checking every start and end means about 5 billion runs.",
              "**সর্বোচ্চ ১,০০,০০০ মান।** শুরু আর শেষের সব জোড়া দেখতে গেলে প্রায় ৫০০ কোটি অংশ।",
            ),
          ],
        },
        {
          type: "example",
          input: "bytes = [2, 1, 5, 2, 3, 2], threshold = 7",
          output: "2",
          text: text(
            "The run `[5, 2]` adds up to exactly 7. No single value reaches 7, so nothing shorter is possible.",
            "`[5, 2]`-এর যোগফল ঠিক 7। একা কোনো মানই 7 নয়, তাই এর চেয়ে ছোট উত্তর হয় না।",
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
              title: text("Fix a start and extend", "একটি শুরু ধরে বাড়িয়ে যাওয়া"),
              text: text(
                "From every start, add values until the total is large enough. That is O(n²), and neighbouring starts add up nearly the same values.",
                "প্রতিটি শুরু থেকে মান যোগ করতে থাকুন, যতক্ষণ না যথেষ্ট হয়। এতে O(n²) লাগে, আর পাশাপাশি দুটি শুরু প্রায় একই মানগুলো আবার যোগ করে।",
              ),
            },
            {
              title: text("Reuse the sum", "যোগফলটি আবার কাজে লাগান"),
              text: text(
                "Moving the start one step right only removes one value. Keep the sum of the current window, add on the right, and subtract on the left.",
                "শুরুটা এক ঘর ডানে সরালে শুধু একটি মান বাদ যায়। তাই window-এর যোগফল ধরে রাখুন, ডানে যোগ করুন, বাঁয়ে বিয়োগ করুন।",
              ),
            },
            {
              title: text("Shrink while the sum is enough", "যোগফল যথেষ্ট থাকলে ছোট করুন"),
              text: text(
                "When the window reaches the threshold, record its length and drop the leftmost value. You will not need that start again: with any later end, the run is longer than the one you just recorded.",
                "window threshold ছুঁলে দৈর্ঘ্য লিখে রেখে সবচেয়ে বাঁয়ের মানটি বাদ দিন। ওই শুরুটি আর লাগবে না, কারণ এর পরের যেকোনো শেষের সঙ্গে অংশটি আরও লম্বাই হবে।",
              ),
            },
            {
              title: text("Know why you may stop shrinking", "কখন থামা যায়, আর কেন"),
              text: text(
                "Once the sum falls below the threshold, dropping more positive values makes it even smaller. So no shorter window with this right end can work, and you move `right` on.",
                "যোগফল threshold-এর নিচে নামলে আরও ধনাত্মক মান বাদ দিয়ে লাভ নেই, যোগফল আরও কমবে। তাই এই শেষ নিয়ে এর চেয়ে ছোট কোনো window সম্ভব নয়। এবার `right` এগিয়ে নিন।",
              ),
            },
          ],
        },
        trace(
          text("Grow on the right, shrink on the left", "ডানে বাড়াও, বাঁয়ে কমাও"),
          {
            active: text("value just added", "এইমাত্র যোগ করা মান"),
            window: text("current window", "এখনকার window"),
            muted: text("dropped", "বাদ দেওয়া"),
            done: text("shortest run", "সবচেয়ে ছোট অংশ"),
            warn: text("shorter run that was missed", "যে ছোট অংশটি চোখ এড়িয়ে গেছে"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: recordWindow([2, 1, 5, 2, 3, 2], 7) },
            {
              id: "negative-value",
              label: text("With a negative value", "একটি ঋণাত্মক মান থাকলে"),
              frames: recordWindow([4, -2, 3, 4], 7, { from: 2, to: 3 }),
            },
          ],
        ),
        {
          type: "heading",
          text: text("Does it still work with negative values?", "ঋণাত্মক মান থাকলেও কি চলবে?"),
        },
        {
          type: "text",
          text: text(
            "No. The rule “stop when the sum is too small” is only safe if removing a value can never raise the sum. With `[4, -2, 3, 4]` and threshold 7, the window stops at `[-2, 3, 4]` with sum 5. Dropping the −2 would give 7, but the loop never tries. Zeros are harmless, because removing a zero does not raise the sum either.",
            "না। “যোগফল কমে গেলে থামো” নিয়মটি তখনই নিরাপদ, যখন কোনো মান বাদ দিয়ে যোগফল বাড়ার উপায় নেই। `[4, -2, 3, 4]` আর threshold 7 ধরুন। window থামে `[-2, 3, 4]`-এ, যোগফল 5। −2 বাদ দিলেই 7 হতো, কিন্তু loop সে চেষ্টাই করে না। শূন্যে সমস্যা নেই, কারণ শূন্য বাদ দিলেও যোগফল বাড়ে না।",
          ),
        },
        {
          type: "text",
          text: text(
            "The version that handles any sign uses **prefix sums**: `prefix[i]` is the sum of the first i values. For each end, you want the latest start whose prefix is at least the threshold below `prefix[end]`. Keep possible starts in a double-ended queue and follow two rules.",
            "ধনাত্মক-ঋণাত্মক সব মান সামলাতে পারে এমন version-এ লাগে **prefix sum**: `prefix[i]` হলো প্রথম i-টি মানের যোগফল। প্রতিটি শেষের জন্য এমন সবচেয়ে কাছের শুরু চাই, যার prefix `prefix[end]`-এর চেয়ে অন্তত threshold পরিমাণ কম। সম্ভাব্য শুরুগুলো একটি deque-তে রাখুন, মানে যে queue-র দুই দিক থেকেই সরানো যায়। নিয়ম দুটি।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Front:** while the front start reaches the threshold, record the length and remove it. A later end could only make that run longer.",
              "**সামনে থেকে:** সামনের শুরু থেকে threshold হলে দৈর্ঘ্য লিখে রেখে তাকে সরান। এর পরের কোনো শেষে অংশটি ছোট হওয়ার উপায় নেই।",
            ),
            text(
              "**Back:** before adding a new start, remove every start at the back whose prefix is not smaller. The new one is later and gives an equal or larger sum, so the old one can never win.",
              "**পেছন থেকে:** নতুন শুরু রাখার আগে পেছনের যেসব শুরুর prefix তার চেয়ে ছোট নয়, সেগুলো সরান। নতুনটি আরও পরে, যোগফলও সমান বা বেশি দেয়। তাই পুরোনোটি আর কখনো জিততে পারবে না।",
            ),
          ],
        },
        trace(
          text("Prefix sums with a monotonic deque", "prefix sum আর monotonic deque"),
          {
            active: text("current end", "এখনকার শেষ"),
            window: text("start still in the deque", "deque-তে থাকা শুরু"),
            done: text("run that reaches the threshold", "threshold ছোঁয়া অংশ"),
          },
          [
            {
              id: "deque",
              label: text("The same negative example", "সেই ঋণাত্মক উদাহরণটিই"),
              frames: recordDeque([4, -2, 3, 4], 7),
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
              "**Nothing reaches the threshold:** `[1, 2]` with threshold 7 returns 0. Start `best` at an impossible length, such as n + 1, and turn it into 0 at the end.",
              "**threshold ছোঁয়াই যায় না:** `[1, 2]` আর threshold 7 হলে উত্তর 0। `best` শুরু করুন অসম্ভব একটি দৈর্ঘ্য দিয়ে, যেমন n + 1, শেষে সেটি থেকে গেলে 0 দিন।",
            ),
            text(
              "**One value is enough:** `[3, 9]` with threshold 7 returns 1. The shrinking loop must be able to empty the window.",
              "**একটি মানই যথেষ্ট:** `[3, 9]` আর threshold 7 হলে উত্তর 1। ছোট করার loop যেন window পুরো খালিও করতে পারে।",
            ),
            text(
              "**Zero or negative threshold:** an empty window already has a sum of 0, so the shrinking loop could run past `right`. Check `left <= right` as well.",
              "**threshold শূন্য বা ঋণাত্মক:** খালি window-এর যোগফলই 0, তাই ছোট করার loop `right` পার হয়ে যেতে পারে। সঙ্গে `left <= right`-ও দেখুন।",
            ),
            text(
              "**Large counts:** 100,000 values of 1,000,000 bytes add up to 10¹¹, far more than a 32-bit integer holds. Use a 64-bit sum.",
              "**বড় সংখ্যা:** ১,০০,০০০টি মানের প্রতিটি ১০ লাখ byte হলে মোট 10¹¹, যা 32-bit integer-এ আঁটে না। যোগফল 64-bit-এ রাখুন।",
            ),
            text(
              "**“At least” or “more than”:** some versions of this problem ask for a sum strictly greater than x. Only the comparison changes, but it changes the answer.",
              "**“অন্তত” নাকি “বেশি”:** এই সমস্যার কোনো কোনো রূপে যোগফল x-এর চেয়ে বেশি হতে হয়, সমান হলে চলে না। code-এ বদলায় শুধু তুলনার চিহ্ন, কিন্তু উত্তরও বদলে যায়।",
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
              approach: text("Sliding window", "Sliding window"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "The inner loop looks like O(n²), but `left` only moves forward. Over the whole run each value is added once and removed at most once. It needs values that are not negative.",
                "ভেতরের loop দেখে O(n²) মনে হয়, কিন্তু `left` শুধু সামনেই যায়। পুরো কাজে প্রতিটি মান একবার যোগ হয়, বড়জোর একবার বাদ যায়। শর্ত একটিই, মান ঋণাত্মক হওয়া চলবে না।",
              ),
              chosen: true,
            },
            {
              approach: text("Prefix sums with a deque", "Prefix sum ও deque"),
              time: "O(n)",
              space: "O(n)",
              why: text(
                "Works with any sign. Each start enters the deque once and leaves at most once.",
                "ধনাত্মক-ঋণাত্মক সব মানেই কাজ করে। প্রতিটি শুরু deque-তে একবার ঢোকে, বড়জোর একবার বেরোয়।",
              ),
            },
            {
              approach: text("Prefix sums with binary search", "Prefix sum ও binary search"),
              time: "O(n log n)",
              space: "O(n)",
              why: text(
                "For each start, search for the first prefix that is large enough. Binary search needs sorted prefixes, so this breaks with negative values as well.",
                "প্রতিটি শুরুর জন্য যথেষ্ট বড় প্রথম prefix-টি খুঁজতে হয়। binary search-এর জন্য prefix-গুলো সাজানো থাকা চাই, তাই ঋণাত্মক মানে এটিও চলে না।",
              ),
            },
            {
              approach: text("Every start and end", "সব শুরু ও শেষ"),
              time: "O(n²)",
              space: "O(1)",
              why: text(
                "Correct for any sign, because each start is tried on its own and nothing is thrown away. Too slow for 100,000 values.",
                "প্রতিটি শুরু আলাদা করে দেখা হয়, কিছুই আগেভাগে বাদ পড়ে না। তাই ঋণাত্মক মান থাকলেও উত্তর ঠিক আসে, তবে ১,০০,০০০ মানের জন্য খুব ধীর।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "A sum-based sliding window needs growing to never lower the sum and shrinking to never raise it.",
      "যোগফলের sliding window-তে শর্ত দুটি: বড় করলে যোগফল কমবে না, ছোট করলে বাড়বে না।",
    ),
    text(
      "For the shortest window, record inside the shrinking loop. For the longest, record after it.",
      "সবচেয়ে ছোট window চাইলে ছোট করার loop-এর ভেতরে দৈর্ঘ্য লিখুন, সবচেয়ে বড় চাইলে loop-এর পরে।",
    ),
    text(
      "With negative values, switch to prefix sums and a deque that keeps only the starts that can still win.",
      "ঋণাত্মক মান এলে prefix sum নিন, সঙ্গে এমন deque, যেখানে শুধু জেতার সুযোগ আছে এমন শুরুগুলোই থাকে।",
    ),
    text(
      "Two nested loops are still O(n) when the inner pointer never goes back.",
      "ভেতরের pointer কখনো না পেছালে দুটি loop থাকলেও সময় O(n)।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <algorithm>
#include <cstddef>
#include <deque>
#include <iostream>
#include <vector>

// Length of the shortest run whose sum is at least threshold, or 0.
// Requires values that are not negative.
int shortestRun(const std::vector<long long>& bytes, long long threshold) {
    const int n = static_cast<int>(bytes.size());
    int best = n + 1;  // longer than any real run
    int left = 0;
    long long sum = 0;

    for (int right = 0; right < n; ++right) {
        sum += bytes[right];
        while (left <= right && sum >= threshold) {
            best = std::min(best, right - left + 1);
            sum -= bytes[left];
            ++left;
        }
    }
    return best <= n ? best : 0;
}

// The same question when values may be negative.
int shortestRunAnySign(const std::vector<long long>& values, long long threshold) {
    const int n = static_cast<int>(values.size());
    std::vector<long long> prefix(static_cast<std::size_t>(n) + 1, 0);
    for (int i = 0; i < n; ++i) {
        prefix[i + 1] = prefix[i] + values[i];
    }

    int best = n + 1;
    std::deque<int> starts;  // indices whose prefix sums increase from front to back
    for (int end = 0; end <= n; ++end) {
        while (!starts.empty() && prefix[end] - prefix[starts.front()] >= threshold) {
            best = std::min(best, end - starts.front());
            starts.pop_front();
        }
        while (!starts.empty() && prefix[starts.back()] >= prefix[end]) {
            starts.pop_back();
        }
        starts.push_back(end);
    }
    return best <= n ? best : 0;
}

int main() {
    std::cout << shortestRun({2, 1, 5, 2, 3, 2}, 7) << "\n";   // 2
    std::cout << shortestRunAnySign({4, -2, 3, 4}, 7) << "\n";  // 2
    return 0;
}
`,
    notes: [
      text(
        "`shortestRun` answers the question as asked. `shortestRunAnySign` is the follow-up. In an interview, write the first and describe the second.",
        "প্রশ্নে যা চাওয়া হয়েছে, তার উত্তর `shortestRun`। `shortestRunAnySign` হলো follow-up। ইন্টারভিউতে প্রথমটি লিখুন, দ্বিতীয়টি মুখে বুঝিয়ে বলুন।",
      ),
      text(
        "The prefix sums are `long long`, and so is the running sum. Lengths stay in `int`, because there are at most 100,000 values.",
        "prefix sum আর চলতি যোগফল দুটিই `long long`। দৈর্ঘ্যের জন্য `int`-ই চলে, কারণ মান সর্বোচ্চ ১,০০,০০০টি।",
      ),
      text(
        "In the second function `end` starts at 0, so index 0 enters the deque like any other start and needs no special case.",
        "দ্বিতীয় function-এ `end` শুরু হয় 0 থেকে। তাই index 0-ও অন্য সব শুরুর মতোই deque-তে ঢোকে, আলাদা করে লিখতে হয় না।",
      ),
    ],
  },
  references: cite("gfg-min-subarray", "usaco-twopointers", "cpalgo-stackqueue-min", "usaco-prefix"),
};
