import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import type { FrameInput, Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, text, trace, vars } from "../builders";

type Meeting = readonly [start: number, end: number];
type Rule = (a: Meeting, b: Meeting) => number;

const earliestEnd: Rule = (a, b) => a[1] - b[1] || a[0] - b[0];
const earliestStart: Rule = (a, b) => a[0] - b[0];
const shortest: Rule = (a, b) => a[1] - a[0] - (b[1] - b[0]);

const nameOf = ([start, end]: Meeting) => `[${start}, ${end}]`;
const overlap = (a: Meeting, b: Meeting) => a[0] < b[1] && b[0] < a[1];

/** Goes through the meetings in the order of `rule` and keeps each one that fits. */
function accept(meetings: readonly Meeting[], rule: Rule): Meeting[] {
  const accepted: Meeting[] = [];
  for (const meeting of meetings.toSorted(rule)) {
    if (!accepted.some((other) => overlap(other, meeting))) accepted.push(meeting);
  }
  return accepted;
}

function timeline(
  meetings: readonly Meeting[],
  markOf: (meeting: Meeting) => Mark | undefined,
  options: { label?: LocalizedText; max?: number; marker?: { at: number; label: LocalizedText } } = {},
): PanelInput {
  return {
    kind: "intervals",
    min: 0,
    max: 10,
    items: meetings.map((meeting) => ({ start: meeting[0], end: meeting[1], label: nameOf(meeting), mark: markOf(meeting) })),
    ...options,
  };
}

/** The real algorithm: sort by end time and remember when the room becomes free. */
function record(meetings: readonly Meeting[]): FrameInput[] {
  const sorted = meetings.toSorted(earliestEnd);
  const max = Math.max(...meetings.map(([, end]) => end)) + 1;
  const marks = new Map<Meeting, Mark>();
  let freeFrom: number | undefined;
  let rejected = 0;
  const frames: FrameInput[] = [];

  const show = (title: LocalizedText, body: LocalizedText, tone?: FrameInput["tone"]) => {
    const marker =
      freeFrom === undefined ? undefined : { at: freeFrom, label: text(`free from ${freeFrom}`, `${freeFrom} থেকে খালি`) };
    frames.push(
      frame(
        title,
        body,
        [timeline(sorted, (meeting) => marks.get(meeting), { max, marker }), vars({ accepted: marks.size - rejected, rejected })],
        tone,
      ),
    );
    for (const [meeting, mark] of marks) {
      if (mark === "active") marks.set(meeting, "done");
      if (mark === "warn") marks.set(meeting, "muted");
    }
  };

  show(
    text("Sort by end time", "শেষের সময় ধরে সাজাই"),
    text(
      "From top to bottom, the meetings are now in the order in which they end. We decide them one by one.",
      "উপর থেকে নিচে, যে meeting আগে শেষ হয় সেটি আগে। এবার একটি একটি করে সিদ্ধান্ত নেব।",
    ),
  );
  for (const meeting of sorted) {
    const name = nameOf(meeting);
    if (freeFrom !== undefined && meeting[0] < freeFrom) {
      marks.set(meeting, "warn");
      rejected += 1;
      show(
        text(`Reject ${name}`, `${name} বাদ`),
        text(
          `It starts at ${meeting[0]}, but the room is busy until ${freeFrom}. The meeting we already kept ends no later, so it is the better one to keep.`,
          `এটি শুরু ${meeting[0]}-এ, কিন্তু room ${freeFrom} পর্যন্ত ব্যস্ত। যেটি রেখেছি সেটি এর পরে শেষ হয় না, তাই সেটিই রাখা ভালো।`,
        ),
      );
      continue;
    }
    const before = freeFrom;
    freeFrom = meeting[1];
    marks.set(meeting, "active");
    show(
      text(`Accept ${name}`, `${name} রাখি`),
      before === undefined
        ? text(
            `Of all meetings, this one ends first. It frees the room as early as possible, at ${freeFrom}.`,
            `সব meeting-এর মধ্যে এটিই সবার আগে শেষ হয়। তাই room-ও সবচেয়ে তাড়াতাড়ি খালি হয়, ${freeFrom}-এ।`,
          )
        : text(
            `It starts at ${meeting[0]} and the room is free from ${before}${meeting[0] === before ? ". Touching is allowed" : ""}, so it fits. The room is now busy until ${freeFrom}.`,
            `এটি শুরু ${meeting[0]}-এ, আর room খালি ${before} থেকে${meeting[0] === before ? "। গায়ে গায়ে লাগলে সমস্যা নেই" : ""}, তাই জায়গা হয়ে গেল। এখন room ব্যস্ত ${freeFrom} পর্যন্ত।`,
          ),
    );
  }
  show(
    text(`Return ${rejected}`, `${rejected} return করি`),
    text(
      `${marks.size - rejected} meetings are accepted and ${rejected} rejected. No other choice can accept more.`,
      `${marks.size - rejected}টি meeting রইল, বাদ গেল ${rejected}টি। অন্য কোনোভাবে এর চেয়ে বেশি রাখা যাবে না।`,
    ),
    "success",
  );
  return frames;
}

/** Follows a tempting but wrong rule, then draws what it should have kept. */
function recordWrongRule(meetings: readonly Meeting[], rule: Rule, first: LocalizedText, lesson: LocalizedText): FrameInput[] {
  const kept = accept(meetings, rule);
  const best = accept(meetings, earliestEnd);
  const lost = meetings.length - kept.length;
  const needed = meetings.length - best.length;
  const counts = (accepted: number) => vars({ accepted, rejected: meetings.length - accepted });
  return [
    frame(text(`Accept ${nameOf(kept[0])}`, `${nameOf(kept[0])} রাখি`), first, [
      timeline(meetings, (meeting) => (meeting === kept[0] ? "active" : undefined)),
      vars({ accepted: 1, rejected: 0 }),
    ]),
    frame(
      text(`${lost} meetings rejected`, `${lost}টি meeting বাদ`),
      text(
        `Both other meetings overlap ${nameOf(kept[0])}, so neither fits. This rule ends with ${lost} rejections.`,
        `বাকি দুটিই ${nameOf(kept[0])}-এর সঙ্গে ধাক্কা খায়, তাই কোনোটিরই জায়গা হয় না। এই নিয়মে বাদ গেল ${lost}টি।`,
      ),
      [timeline(meetings, (meeting) => (kept.includes(meeting) ? "done" : "warn")), counts(kept.length)],
      "error",
    ),
    frame(
      text(`Only ${needed} was necessary`, `${needed}টি বাদ দিলেই চলত`),
      lesson,
      [timeline(meetings, (meeting) => (best.includes(meeting) ? "done" : "muted")), counts(best.length)],
      "success",
    ),
  ];
}

/** Turns another best schedule into the greedy one, a meeting at a time. */
function recordSwaps(meetings: readonly Meeting[], other: readonly Meeting[]): FrameInput[] {
  const greedy = accept(meetings, earliestEnd);
  const schedule = [...other];
  const panels = (swapped: number): PanelInput[] => [
    timeline(greedy, (meeting) => (greedy.indexOf(meeting) <= swapped ? "done" : undefined), {
      label: text("What our rule picks", "আমাদের নিয়মে যা পাই"),
    }),
    timeline(schedule, (meeting) => (schedule.indexOf(meeting) === swapped ? "active" : schedule.indexOf(meeting) < swapped ? "done" : undefined), {
      label: text("Another best schedule", "আরেকটি সেরা schedule"),
    }),
  ];
  const frames = [
    frame(
      text("Two schedules", "দুটি schedule"),
      text(
        "Suppose somebody shows you a best schedule that differs from ours. We will change it into ours without losing a meeting.",
        "ধরুন কেউ একটি সেরা schedule দেখাল, যা আমাদেরটির মতো নয়। একটি meeting-ও না হারিয়ে সেটিকে আমাদেরটিতে বদলে ফেলব।",
      ),
      panels(-1),
    ),
  ];
  for (const [index, ours] of greedy.entries()) {
    const theirs = schedule[index];
    schedule[index] = ours;
    const following = schedule[index + 1];
    frames.push(
      frame(
        text(`Swap ${nameOf(theirs)} for ${nameOf(ours)}`, `${nameOf(theirs)}-এর জায়গায় ${nameOf(ours)}`),
        following
          ? text(
              `Ours ends at ${ours[1]}, theirs ended at ${theirs[1]}. The next meeting starts at ${following[0]}, so the swap cannot cause an overlap.`,
              `আমাদেরটি শেষ হয় ${ours[1]}-এ, ওদেরটি হতো ${theirs[1]}-এ। পরের meeting শুরু ${following[0]}-এ, তাই বদলালে কোনো ধাক্কা লাগে না।`,
            )
          : text(
              `The two schedules are now the same, and no meeting was lost on the way. So ours has the best size too.`,
              `দুটি schedule এখন হুবহু এক, পথে একটি meeting-ও হারায়নি। তার মানে আমাদেরটিও সেরা।`,
            ),
        panels(index),
        following ? undefined : "success",
      ),
    );
  }
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Rejecting as few as possible is the same as accepting as many as possible. Sort the meetings by **end time** and go through them once. Accept a meeting if it starts at or after the end of the last accepted one, otherwise reject it. This is correct because the meeting that ends first leaves the most room for the rest: in any best schedule you can replace its first meeting with that one and nothing overlaps. Sorting takes O(n log n), and the pass after it is O(n).",
    "সবচেয়ে কম বাদ দেওয়া আর সবচেয়ে বেশি রাখা একই কথা। meeting-গুলো **শেষের সময়** অনুযায়ী সাজিয়ে একবার ঘুরে আসুন। শেষ যেটি রেখেছেন, সেটি শেষ হওয়ার সময় বা তার পরে শুরু হলে নতুনটি রাখুন, না হলে বাদ দিন। এটি সঠিক, কারণ যে meeting সবার আগে শেষ হয়, সে বাকিদের জন্য সবচেয়ে বেশি সময় ছেড়ে দেয়। যেকোনো সেরা schedule-এর প্রথম meeting সরিয়ে তার জায়গায় এটিকে বসালেও কোনো ধাক্কা লাগে না। sort করতে O(n log n), তারপর একবার ঘুরতে O(n)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "There is one room and more requests than it can hold. You choose which meetings stay, and any two that stay must not overlap. The answer is a count, so you do not have to say which ones you rejected.",
            "room একটাই, কিন্তু অনুরোধ তার চেয়ে বেশি। কোন কোন meeting থাকবে তা আপনি ঠিক করবেন, তবে যেগুলো থাকবে, তাদের একটির সময় যেন আরেকটির ওপর না পড়ে। উত্তর শুধু একটি সংখ্যা। কোনগুলো বাদ দিলেন, তা বলতে হবে না।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Turn the question around.** Fewest rejected means most accepted. The second form is easier to think about.",
              "**প্রশ্নটি উল্টে নিন।** সবচেয়ে কম বাদ মানে সবচেয়ে বেশি রাখা। এভাবে ভাবলে সহজ হয়।",
            ),
            text(
              "**Only the number of meetings counts.** A long meeting is worth no more than a short one, so total booked time does not matter.",
              "**গোনা হবে শুধু কয়টি meeting।** লম্বা meeting-এর দাম ছোটটির চেয়ে বেশি নয়। room মোট কত সময় ব্যস্ত থাকল, তাতে কিছু যায় আসে না।",
            ),
            text(
              "**Touching is fine.** `[2, 3]` and `[3, 5]` can both stay. The test for “too early” is therefore `<` and not `<=`.",
              "**গায়ে গায়ে লাগলে সমস্যা নেই।** `[2, 3]` আর `[3, 5]` দুটোই থাকতে পারে। তাই “আগে শুরু হয়ে গেছে” পরীক্ষা হবে `<` দিয়ে, `<=` দিয়ে নয়।",
            ),
            text(
              "**Up to 100,000 requests.** You cannot try all combinations, and even comparing every pair means about 5 billion checks.",
              "**সর্বোচ্চ ১,০০,০০০ অনুরোধ।** সব রকম বাছাই চেষ্টা করা অসম্ভব। শুধু জোড়ায় জোড়ায় মেলাতে গেলেও লাগে প্রায় ৫০০ কোটি বার।",
            ),
          ],
        },
        {
          type: "example",
          input: "[[1, 4], [2, 3], [3, 5], [4, 6]]",
          output: "2",
          text: text(
            "Keep `[2, 3]` and `[3, 5]`, and reject the other two. There are other good choices, such as `[1, 4]` with `[4, 6]`, but no way to keep three.",
            "`[2, 3]` আর `[3, 5]` রাখুন, বাকি দুটি বাদ। ভালো উত্তর আরও আছে, যেমন `[1, 4]` আর `[4, 6]`। তবে তিনটি রাখার কোনো উপায় নেই।",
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
              title: text("Think of it as choosing one at a time", "একটি একটি করে বাছাই ভাবুন"),
              text: text(
                "A **greedy** solution picks the best-looking meeting, throws out everything that overlaps it, and repeats. It is fast, but it is right only if “best-looking” is defined well. So the real work is finding the rule.",
                "**greedy** সমাধান মানে এই মুহূর্তে যেটি সবচেয়ে ভালো মনে হয় সেটি নেওয়া, যাদের সঙ্গে সময়ের ধাক্কা লাগে তাদের বাদ দেওয়া, তারপর আবার একই কাজ। এটি দ্রুত, তবে “ভালো” বলতে কী বোঝায় তা ঠিক না হলে উত্তরও ভুল। তাই আসল কাজ সঠিক নিয়মটি খোঁজা।",
              ),
            },
            {
              title: text("Try the tempting rules and break them", "লোভনীয় নিয়মগুলো ভেঙে দেখুন"),
              text: text(
                "**Earliest start** fails when the first meeting is very long. **Shortest first** fails when a short meeting sits across the border of two others. The second and third tabs below show both. Picking the meeting with the fewest overlaps also has counterexamples, though they are larger.",
                "**যেটি আগে শুরু** সেটি নিলে ভুল হয়, যদি প্রথমটিই খুব লম্বা হয়। **সবচেয়ে ছোটটি আগে** নিলে ভুল হয়, যদি সেটি দুটি meeting-এর সীমানার ওপর বসে থাকে। নিচের দ্বিতীয় আর তৃতীয় tab-এ দুটোই দেখুন। যার সঙ্গে সবচেয়ে কম meeting-এর ধাক্কা, তাকে আগে নিলেও ভুলের উদাহরণ আছে, তবে সেগুলো একটু বড়।",
              ),
            },
            {
              title: text("Ask what a choice really costs", "একটি meeting নিলে আসলে কী হারান?"),
              text: text(
                "Once you accept the first meeting, the only thing the future cares about is **when the room is free again**. Its start and its length no longer matter. So take the meeting that ends earliest.",
                "প্রথম meeting-টি নেওয়ার পর সামনের জন্য জরুরি শুধু একটি কথা: **room আবার কখন খালি হবে**। সেটি কখন শুরু হয়েছিল বা কত লম্বা ছিল, তাতে আর কিছু যায় আসে না। তাই যেটি সবার আগে শেষ হয়, সেটিই নিন।",
              ),
            },
            {
              title: text("Make it one pass", "একবার ঘুরেই শেষ করুন"),
              text: text(
                "Sort by end time and remember one number, the end of the last accepted meeting. Comparing with that one is enough, because no meeting accepted before it ends later.",
                "শেষের সময় ধরে sort করুন, আর মনে রাখুন একটিই সংখ্যা: শেষ যেটি রেখেছেন, সেটি কখন শেষ হয়। শুধু তার সঙ্গে মেলালেই চলে, কারণ আগে রাখা কোনো meeting-ই তার পরে শেষ হয় না।",
              ),
            },
          ],
        },
        trace(
          text("Three rules on a timeline", "একই timeline-এ তিনটি নিয়ম"),
          {
            active: text("accepted in this step", "এই ধাপে রাখা হলো"),
            done: text("accepted", "রাখা হয়েছে"),
            warn: text("rejected, it overlaps", "বাদ, সময়ে ধাক্কা লাগে"),
            muted: text("rejected earlier, or not kept", "আগে বাদ গেছে, বা রাখা হয়নি"),
          },
          [
            {
              id: "sample",
              label: text("Earliest end", "যেটি আগে শেষ"),
              frames: record([
                [1, 4],
                [2, 3],
                [3, 5],
                [4, 6],
              ]),
            },
            {
              id: "by-start",
              label: text("Earliest start fails", "যেটি আগে শুরু: ভুল"),
              frames: recordWrongRule(
                [
                  [1, 9],
                  [2, 4],
                  [5, 7],
                ],
                earliestStart,
                text(
                  "The rule takes whatever starts first. That is the longest meeting of the day.",
                  "এই নিয়মে যেটি আগে শুরু সেটিই নেওয়া হয়। আর সেটিই এখানে সবচেয়ে লম্বা meeting।",
                ),
                text(
                  "Dropping the long meeting makes room for both short ones. An early start says nothing about when the room is free again.",
                  "লম্বাটি বাদ দিলে ছোট দুটিরই জায়গা হয়। কে আগে শুরু করল, তা দেখে বোঝা যায় না room কখন খালি হবে।",
                ),
              ),
            },
            {
              id: "by-length",
              label: text("Shortest first fails", "ছোটটি আগে: ভুল"),
              frames: recordWrongRule(
                [
                  [1, 5],
                  [4, 6],
                  [5, 9],
                ],
                shortest,
                text(
                  "The rule takes the shortest meeting. It lasts only 2 units, but it lies across the point where the others meet.",
                  "এই নিয়মে সবচেয়ে ছোট meeting আগে। এটি মাত্র 2 একক লম্বা, কিন্তু বসে আছে অন্য দুটির ঠিক সংযোগস্থলে।",
                ),
                text(
                  "The two longer meetings only touch, so both fit. A short meeting can still block two others.",
                  "লম্বা দুটি শুধু গায়ে গায়ে লেগে আছে, তাই দুটোই রাখা যায়। meeting ছোট হলেও সে একাই দুটিকে আটকে দিতে পারে।",
                ),
              ),
            },
          ],
        ),
        { type: "heading", text: text("Why the rule is always correct", "নিয়মটি কেন সবসময় সঠিক") },
        {
          type: "text",
          text: text(
            "Examples can disprove a rule but never prove one. The proof here is an **exchange argument**: take any best schedule and turn it into ours, step by step, without making it smaller.",
            "উদাহরণ দিয়ে নিয়ম ভুল প্রমাণ করা যায়, কিন্তু ঠিক প্রমাণ করা যায় না। এখানে প্রমাণটি হলো **exchange argument**: যেকোনো একটি সেরা schedule নিন, তারপর একটু একটু করে সেটিকে আমাদেরটিতে বদলে ফেলুন, একটি meeting-ও না কমিয়ে।",
          ),
        },
        {
          type: "list",
          ordered: true,
          items: [
            text(
              "Look at the first meeting of the best schedule. Ours ends no later, because we picked the earliest end of all. The rest of that schedule starts only once its first meeting is over, and by then ours is over too. Swapping the two is safe.",
              "সেরা schedule-এর প্রথম meeting-টি দেখুন। আমাদের প্রথমটি তার পরে শেষ হয় না, কারণ আমরা সবার আগে যেটি শেষ হয় সেটিই নিয়েছি। ওই schedule-এর বাকি সব meeting শুরু হয় তার প্রথমটি শেষ হলে, আর ততক্ষণে আমাদেরটিও শেষ। তাই দুটি অদলবদল করা নিরাপদ।",
            ),
            text(
              "Now both schedules begin the same way. Among the meetings that still fit, we again pick the earliest end, so the same swap works for the second meeting, the third, and so on.",
              "এখন দুটি schedule-এর শুরু একই। যেসব meeting এখনো রাখা যায়, তার মধ্যে আমরা আবারও সবার আগে যেটি শেষ হয় সেটিই নিই। তাই দ্বিতীয়, তৃতীয়, পরের প্রতিটির বেলায় একই অদলবদল চলে।",
            ),
            text(
              "Could the best schedule have one more meeting at the end? It would start after our last one ends, and then our pass would have accepted it. So both have the same size, and ours is a best schedule.",
              "সেরা schedule-এর শেষে কি একটি বাড়তি meeting থাকতে পারে? থাকলে সেটি শুরু হতো আমাদের শেষটির পরে, আর তখন আমরাও সেটি রেখে দিতাম। তাই দুটির আকার সমান, মানে আমাদেরটিও সেরা।",
            ),
          ],
        },
        trace(
          text("The exchange, drawn", "অদলবদলটি ছবিতে"),
          {
            active: text("just swapped in", "এইমাত্র বসানো হলো"),
            done: text("same in both schedules", "দুটি schedule-এই এক"),
          },
          [
            {
              id: "swaps",
              label: text("Swap by swap", "একটি একটি করে"),
              frames: recordSwaps(
                [
                  [1, 3],
                  [2, 5],
                  [4, 6],
                  [5, 8],
                  [6, 9],
                  [8, 10],
                ],
                [
                  [2, 5],
                  [5, 8],
                  [8, 10],
                ],
              ),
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
              "**No requests or one request:** nothing can overlap, so the answer is 0.",
              "**অনুরোধ নেই, বা একটিই:** ধাক্কা লাগার মতো কেউ নেই, উত্তর 0।",
            ),
            text(
              "**The same meeting twice:** `[1, 2]` and `[1, 2]` overlap completely. The second one starts before the first ends, so it is rejected.",
              "**একই meeting দুবার:** `[1, 2]` আর `[1, 2]` পুরোপুরি এক সময়ে। প্রথমটি শেষ হওয়ার আগেই দ্বিতীয়টির শুরু, তাই সেটি বাদ যায়।",
            ),
            text(
              "**Meetings of length zero:** ask if they can occur. `[5, 5]` fits right after `[3, 5]`, but if it is handled first, `[3, 5]` looks too early and is rejected. Breaking ties by start time fixes this.",
              "**শূন্য দৈর্ঘ্যের meeting:** এমন হতে পারে কি না, জিজ্ঞেস করে নিন। `[3, 5]`-এর ঠিক পরে `[5, 5]` রাখা যায়। কিন্তু `[5, 5]` আগে ধরলে `[3, 5]` বাদ পড়ে যায়, কারণ তার শুরু 5-এর আগে। শেষের সময় সমান হলে শুরুর সময় দিয়ে সাজালে এই ভুল হয় না।",
            ),
            text(
              "**Meetings with different value:** if each one had a priority or a price, this rule would fail. That version needs dynamic programming.",
              "**সব meeting-এর গুরুত্ব সমান না হলে:** প্রতিটির আলাদা priority বা দাম থাকলে এই নিয়ম আর খাটে না। তখন dynamic programming লাগে।",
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
              approach: text("Sort by end time, one pass", "শেষের সময় ধরে sort, তারপর একবার ঘোরা"),
              time: "O(n log n)",
              space: "O(n)",
              why: text(
                "Sorting dominates and the pass is O(n). The O(n) space is a copy of the input. If you may reorder the input itself, only the O(log n) stack of the sort remains.",
                "সময়ের প্রায় সবটাই sort-এ, ঘুরে আসা O(n)। O(n) space লাগে input-এর copy রাখতে। input-এর ক্রম বদলানো গেলে থাকে শুধু sort-এর O(log n) stack।",
              ),
              chosen: true,
            },
            {
              approach: text("Sort by start, keep the earlier end", "শুরুর সময় ধরে sort, ধাক্কায় আগে শেষটি রাখা"),
              time: "O(n log n)",
              space: "O(n)",
              why: text(
                "Also correct: when two meetings overlap, drop the one that ends later. It is the same idea in a different order. Sorting by start fails only when you never replace the earlier choice.",
                "এটিও সঠিক: দুটির সময়ে ধাক্কা লাগলে যেটি পরে শেষ হয় সেটি বাদ দিন। একই ধারণা, শুধু ক্রম আলাদা। শুরুর সময় ধরে সাজালে ভুল হয় তখনই, যখন আগের পছন্দটি আর বদলানো হয় না।",
              ),
            },
            {
              approach: text("DP over sorted meetings", "সাজানো meeting-এর ওপর DP"),
              time: "O(n²)",
              space: "O(n)",
              why: text(
                "For each meeting, find the best schedule that ends with it by checking all earlier ones. Binary search makes it O(n log n), and only this version can handle values.",
                "প্রতিটি meeting-কে শেষ ধরে সেরা schedule বের করতে আগের সবগুলো দেখা হয়। binary search দিলে O(n log n)-এ নামে। meeting-এর আলাদা দাম থাকলে এই পদ্ধতিই লাগবে।",
              ),
            },
            {
              approach: text("Try every subset", "সব রকম বাছাই চেষ্টা করা"),
              time: "O(2ⁿ · n)",
              space: "O(n)",
              why: text(
                "Each meeting is either in or out. Useful only for testing the fast version on small inputs.",
                "প্রতিটি meeting হয় থাকবে, নয় বাদ যাবে। ছোট input-এ দ্রুত সমাধানটি ঠিক কি না, শুধু তা যাচাই করতে কাজে লাগে।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "To fit in as many intervals as possible, sort by end, not by start or length.",
      "সবচেয়ে বেশি interval রাখতে চাইলে সাজাবেন শেষের সময় ধরে। শুরুর সময় বা দৈর্ঘ্য ধরে নয়।",
    ),
    text(
      "The meeting that ends first leaves the most time for the others. That one sentence is the core of the proof.",
      "যে আগে শেষ হয়, সে অন্যদের জন্য সবচেয়ে বেশি সময় রেখে যায়। পুরো প্রমাণের মূল কথা এটিই।",
    ),
    text(
      "Never trust a greedy rule because one example works. Look for a small counterexample, then for an exchange argument.",
      "একটি উদাহরণে মিলেছে বলেই greedy নিয়মে ভরসা করবেন না। আগে ছোট একটি ভুলের উদাহরণ খুঁজুন, না পেলে exchange argument দিয়ে প্রমাণ করুন।",
    ),
    text(
      "Ask whether touching intervals overlap. The whole answer to that is one character: `<` or `<=`.",
      "গায়ে গায়ে লাগা interval-কে overlap ধরা হবে কি না, জেনে নিন। code-এ পার্থক্য মাত্র এক অক্ষরের: `<` নাকি `<=`।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <algorithm>
#include <iostream>
#include <limits>
#include <vector>

struct Meeting {
    int start;
    int end;
};

// Taken by value, because sorting would change the caller's list.
int minRejected(std::vector<Meeting> meetings) {
    std::sort(meetings.begin(), meetings.end(), [](const Meeting& a, const Meeting& b) {
        if (a.end != b.end) return a.end < b.end;
        return a.start < b.start;  // matters only for meetings of length zero
    });

    int rejected = 0;
    int freeFrom = std::numeric_limits<int>::min();  // end of the last accepted meeting
    for (const Meeting& meeting : meetings) {
        if (meeting.start < freeFrom) {
            ++rejected;
        } else {
            freeFrom = meeting.end;
        }
    }
    return rejected;
}

int main() {
    std::cout << minRejected({{1, 4}, {2, 3}, {3, 5}, {4, 6}}) << "\n";  // 2
    return 0;
}
`,
    notes: [
      text(
        "`freeFrom` starts at the smallest possible `int`, so the first meeting always fits, even if times are negative.",
        "`freeFrom` শুরু হয় `int`-এর সবচেয়ে ছোট মান দিয়ে। তাই সময় ঋণাত্মক হলেও প্রথম meeting-টির জায়গা সবসময় হয়।",
      ),
      text(
        "The comparison must use `<`, never `<=`. `std::sort` requires that an element does not come before itself, and breaking this rule is undefined behavior.",
        "তুলনায় `<` লিখতে হবে, `<=` কখনোই নয়। `std::sort`-এর শর্ত হলো কোনো element নিজের আগে আসতে পারবে না। শর্তটি ভাঙলে undefined behavior।",
      ),
      text(
        "The code assumes that every meeting has `start <= end`. Check that first if the requests come from users.",
        "code ধরে নিয়েছে প্রতিটি meeting-এ `start <= end`। অনুরোধ সরাসরি ব্যবহারকারীর কাছ থেকে এলে আগে সেটি যাচাই করুন।",
      ),
    ],
  },
  references: cite("erickson-greedy", "mit-6046-lec1-intervals", "stanford-161-greedy", "gfg-intervals-remove", "wiki-activity"),
};
