import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, stack, text, trace } from "../builders";

const listEn = new Intl.ListFormat("en");
const daysEn = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;

/** Runs the monotonic stack. Every day gets a frame when it is pushed, and one when it is popped. */
function record(temperatures: number[]): FrameInput[] {
  const answers = temperatures.map(() => 0);
  const waiting: number[] = [];
  const answered: number[] = [];
  const frames: FrameInput[] = [];

  /** `today` is -1 after the last day, when nothing is being read any more. */
  const draw = (today: number): PanelInput[] => [
    array(temperatures, {
      label: text("Temperatures", "তাপমাত্রা"),
      view: "bars",
      marks: { window: waiting, done: answered, active: [today] },
      pointers: { today },
    }),
    stack(
      text("Waiting: day and temperature", "অপেক্ষায়: দিন ও তাপমাত্রা"),
      waiting.map((day) => `${day}: ${temperatures[day]}°`),
      { window: [...waiting.keys()], active: [waiting.indexOf(today)] },
    ),
    array(answers, { label: text("Answer so far", "এ পর্যন্ত উত্তর"), showIndex: false, marks: { done: answered } }),
  ];

  for (const [today, degrees] of temperatures.entries()) {
    let day = waiting.at(-1);
    while (day !== undefined && temperatures[day] < degrees) {
      waiting.pop();
      answers[day] = today - day;
      answered.push(day);
      frames.push(
        frame(
          text(`Day ${day} gets its answer`, `দিন ${day}-এর উত্তর মিলল`),
          text(
            `Today's ${degrees}° is warmer than the ${temperatures[day]}° of day ${day}. That day leaves the stack. It waited ${today} − ${day} = ${daysEn(today - day)}.`,
            `আজ ${degrees}°, দিন ${day}-এ ছিল ${temperatures[day]}°। আজ বেশি গরম, তাই দিন ${day} stack থেকে নেমে গেল। অপেক্ষা ${today} − ${day} = ${today - day} দিন।`,
          ),
          draw(today),
        ),
      );
      day = waiting.at(-1);
    }

    const top = waiting.at(-1);
    waiting.push(today);
    frames.push(
      frame(
        text(`Day ${today} starts to wait`, `দিন ${today} অপেক্ষায় বসল`),
        top === undefined
          ? text(
              `Nobody is waiting${today === 0 ? "" : " any more"}. Day ${today} with ${degrees}° goes onto the stack until a warmer day comes.`,
              `${today === 0 ? "এখনো কেউ অপেক্ষায় নেই" : "অপেক্ষায় আর কেউ নেই"}। দিন ${today}, ${degrees}°, stack-এ উঠল। আরও গরম দিন না আসা পর্যন্ত এখানেই থাকবে।`,
            )
          : temperatures[top] === degrees
            ? text(
                `Day ${top} also has ${degrees}°. Equal is not warmer, so day ${top} stays, and day ${today} waits on top of it.`,
                `দিন ${top}-এও ${degrees}°। সমান মানে তো বেশি নয়, তাই দিন ${top} রয়ে গেল, আর তার উপরে বসল দিন ${today}।`,
              )
            : text(
                `${degrees}° is not warmer than the ${temperatures[top]}° on top of the stack. Nobody can leave, so day ${today} waits on top.`,
                `stack-এর উপরে আছে ${temperatures[top]}°, আজ ${degrees}°, মানে তার চেয়ে গরম নয়। কেউ নামতে পারল না, দিন ${today}-ও উপরে বসল।`,
              ),
        draw(today),
      ),
    );
  }

  const left = waiting.map(String);
  frames.push(
    frame(
      text("The list ends", "list শেষ"),
      left.length === 1
        ? text(
            `Day ${left[0]} is still waiting, and no warmer day will come. Its answer stays 0.`,
            `দিন ${left[0]} এখনো অপেক্ষায়, কিন্তু এর চেয়ে গরম দিন আর আসবে না। তার উত্তর 0-ই থাকে।`,
          )
        : text(
            `Days ${listEn.format(left)} are still waiting, and no warmer day will come. Their answers stay 0.`,
            `দিন ${left.slice(0, -1).join(", ")} আর ${left.at(-1)} এখনো অপেক্ষায়, কিন্তু এদের চেয়ে গরম দিন আর আসবে না। তাদের উত্তর 0-ই থাকে।`,
          ),
      draw(-1),
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Walk through the days once and keep a stack of the days that are still waiting for a warmer one. When today is warmer than the day on top of the stack, that day has its answer: today's index minus its own. Pop it and check the next one, then push today. The temperatures on the stack never rise from bottom to top, so the first day that is not colder than today ends the check. Each day is pushed once and popped at most once, so the total is O(n) time, with O(n) space for the stack.",
    "দিনগুলো একবারই ঘুরে দেখব। যেসব দিন এখনো আরও গরম দিনের অপেক্ষায়, তাদের index রাখব একটি stack-এ। আজ যদি stack-এর উপরের দিনটির চেয়ে গরম হয়, তাহলে ওই দিনের উত্তর পাওয়া গেল: আজকের index থেকে তার index বাদ। তাকে pop করে পরেরটি দেখি, শেষে আজকের দিনটি push করি। stack-এ নিচ থেকে উপরে তাপমাত্রা কখনো বাড়ে না। তাই আজকের চেয়ে ঠান্ডা নয় এমন দিন পেলেই থামা যায়। প্রতিটি দিন একবার push আর বড়জোর একবার pop হয়, তাই মোট সময় O(n)। stack-এর জন্য space O(n)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "For every day you look into the future and ask: how many days until it gets warmer than today? You return a number of days, not a temperature.",
            "প্রতিটি দিন থেকে সামনে তাকিয়ে একটিই প্রশ্ন: আজকের চেয়ে গরম দিন আসতে আর কত দিন? return করতে হবে দিনের সংখ্যা, তাপমাত্রা নয়।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**The first warmer day counts, not the warmest one.** After 23 the answer is the day with 25, but after 20 it is already the day with 22.",
              "**সবচেয়ে গরম দিন নয়, প্রথম যেদিন বেশি গরম।** 23-এর জন্য সেটি 25-এর দিন, কিন্তু 20-এর জন্য 22-এর দিনটিই যথেষ্ট।",
            ),
            text(
              "**Warmer means strictly warmer.** A day with the same temperature does not count.",
              "**বেশি গরম মানে সত্যিই বেশি।** তাপমাত্রা সমান হলে চলবে না।",
            ),
            text(
              "**Some days never get an answer.** For those you return 0.",
              "**কিছু দিনের উত্তর মেলে না।** তাদের জন্য 0।",
            ),
            text(
              "**Up to 100,000 days.** If the temperatures keep falling, looking ahead from every day takes about 5 billion checks.",
              "**সর্বোচ্চ ১,০০,০০০ দিন।** তাপমাত্রা শুধু কমতেই থাকলে প্রতিটি দিন থেকে সামনে খুঁজতে প্রায় ৫০০ কোটি বার দেখতে হয়।",
            ),
          ],
        },
        {
          type: "example",
          input: "temperatures = [21, 23, 20, 19, 22, 25]",
          output: "[1, 4, 2, 1, 1, 0]",
          text: text(
            "Day 1 has 23°. Days 2, 3 and 4 are colder, and day 5 with 25° is the first warmer one, so the answer is 5 − 1 = 4.",
            "দিন 1-এ 23°। দিন 2, 3 আর 4 তার চেয়ে ঠান্ডা। প্রথম বেশি গরম দিন 5, সেদিন 25°। তাই উত্তর 5 − 1 = 4।",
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
              title: text("Look ahead from every day", "প্রতিটি দিন থেকে সামনে তাকান"),
              text: text(
                "Two nested loops solve it: for each day, walk forward until a warmer one appears. The slow part is that many days walk over the same cold days again and again.",
                "দুটি nested loop-এই উত্তর আসে: প্রতিটি দিন থেকে সামনে হাঁটুন, তার চেয়ে গরম দিন পেলে থামুন। সময় নষ্ট হয় এক জায়গায়: একই ঠান্ডা দিনগুলোর ওপর দিয়ে অনেকগুলো দিনকে বারবার হাঁটতে হয়।",
              ),
            },
            {
              title: text("Turn the question around", "প্রশ্নটি উল্টে দিন"),
              text: text(
                "Instead of asking when each day will find a warmer one, stand on today and ask: which earlier days were waiting for me? Now every day is examined at the moment its answer is known.",
                "“এই দিনটি কবে তার চেয়ে গরম দিন পাবে?” না ভেবে আজকের দিনে দাঁড়িয়ে ভাবুন: আগের কোন কোন দিন আমার অপেক্ষায় ছিল? এতে প্রতিটি দিনের উত্তর লেখা হয় ঠিক যখন উত্তরটি জানা যায়।",
              ),
            },
            {
              title: text("See why a stack fits", "stack কেন মানায়"),
              text: text(
                "Suppose an earlier day is waiting and a later, warmer day arrives. The earlier day is answered at once, so it is no longer waiting. That means the waiting days never get warmer from the oldest to the newest. The newest is the coldest, so it is the first to be answered. Last in, first out is a stack.",
                "ধরুন আগের একটি দিন অপেক্ষায় আছে, আর পরে তার চেয়ে গরম দিন এল। আগেরটি তখনই উত্তর পেয়ে চলে যায়। তার মানে যারা অপেক্ষায় থাকে, পুরোনো থেকে নতুনের দিকে গেলে তাদের তাপমাত্রা কখনো বাড়ে না। সবচেয়ে নতুনটিই সবচেয়ে ঠান্ডা, তাই উত্তরও আগে পায় সে। যে শেষে আসে সে আগে যায়, এটিই তো stack।",
              ),
            },
            {
              title: text("Pop while today is warmer, then push", "আজ বেশি গরম হলে pop করতে থাকুন, তারপর push"),
              text: text(
                "One warm day can answer many earlier days, so use a loop, not a single `if`. When the top is not colder than today, stop: everything below it is at least as warm. A stack kept in such an order is called a **monotonic stack**.",
                "একটি গরম দিন আগের অনেকগুলো দিনের উত্তর দিতে পারে, তাই একটি `if` নয়, loop লাগবে। উপরের দিনটি আজকের চেয়ে ঠান্ডা না হলে থামুন, কারণ নিচের সবগুলো অন্তত ততটাই গরম। এভাবে ক্রম ধরে রাখা stack-কে বলে **monotonic stack**।",
              ),
            },
          ],
        },
        trace(
          text("Days wait on the stack until a warmer one comes", "গরম দিন না আসা পর্যন্ত stack-এ অপেক্ষা"),
          {
            active: text("today", "আজকের দিন"),
            window: text("still waiting", "এখনো অপেক্ষায়"),
            done: text("answered", "উত্তর পেয়ে গেছে"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record([21, 23, 20, 19, 22, 25]) },
            { id: "equal", label: text("Equal temperatures", "সমান তাপমাত্রা"), frames: record([20, 20, 21]) },
            { id: "falling", label: text("Colder every day", "প্রতিদিন আরও ঠান্ডা"), frames: record([25, 22, 20, 17]) },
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
              "**Equal temperatures:** pop only when today is strictly warmer. With `<=` in the pop condition, `[20, 20, 21]` would give 1 for day 0 instead of 2.",
              "**সমান তাপমাত্রা:** আজ সত্যিই বেশি গরম হলে তবেই pop করুন। pop-এর শর্তে `<=` দিলে `[20, 20, 21]`-এ দিন 0-এর উত্তর 2-এর বদলে আসবে 1।",
            ),
            text(
              "**Days left on the stack at the end:** start with an answer array full of zeros, and there is nothing to clean up.",
              "**শেষে stack-এ যারা রয়ে যায়:** শুরুতেই উত্তরের array-টি 0 দিয়ে ভরে রাখুন। তাহলে শেষে আলাদা করে কিছু করতে হয় না।",
            ),
            text(
              "**Falling temperatures:** nothing is popped, and the stack grows to n entries. This is the worst case for memory.",
              "**তাপমাত্রা শুধু কমছে:** কিছুই pop হয় না, stack বড় হতে হতে n-এ পৌঁছায়। memory-র দিক থেকে এটিই worst case।",
            ),
            text(
              "**Storing temperatures instead of indices:** then you cannot compute the distance. Store the index, and look up the temperature when you need it.",
              "**index-এর বদলে তাপমাত্রা রাখা:** তখন কত দিন গেল, তা আর বের করা যায় না। stack-এ index রাখুন, তাপমাত্রা দরকারমতো array থেকে পড়ে নিন।",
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
            "The code has a loop inside a loop, so why is it not O(n²)? Count the stack operations instead of the loops. A day is pushed exactly once, and once popped it never returns. So there are n pushes and at most n pops in the whole run. One warm day may pop thousands of days, but those thousands were paid for by their own pushes. This way of counting is called **amortized analysis**.",
            "code-এ loop-এর ভেতরে loop, তবু O(n²) নয় কেন? loop না গুনে stack-এর কাজ গুনুন। প্রতিটি দিন ঠিক একবার push হয়, আর একবার pop হলে আর ফেরে না। তাহলে পুরো সময়ে push হয় n বার, pop বড়জোর n বার। একটি গরম দিন একাই হাজারটি দিন pop করতে পারে, কিন্তু তার জন্য আগে ওই হাজারটি push-ও হতে হয়েছে। এভাবে মোট খরচ গুনে হিসাব করাকে বলে **amortized analysis**।",
          ),
        },
        {
          type: "complexity",
          rows: [
            {
              approach: text("Monotonic stack", "Monotonic stack"),
              time: "O(n)",
              space: "O(n)",
              why: text(
                "At most 2n stack operations in total. The total is guaranteed even in the worst case, although a single day can take O(n). Space counts the stack, not the returned array.",
                "সব মিলিয়ে stack-এ হাত পড়ে বড়জোর 2n বার। একটি দিনে O(n) লেগে যেতে পারে, কিন্তু মোট হিসাবটি worst case-এও ঠিক থাকে। space-এ ধরা হয়েছে stack, যে array return করছি সেটি নয়।",
              ),
              chosen: true,
            },
            {
              approach: text("Go backwards and jump with known answers", "পেছন থেকে এসে জানা উত্তর ধরে লাফ"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "From right to left, the answers of later days let you skip colder stretches. You must also remember the warmest day so far. It needs no stack, but it is harder to explain.",
                "ডান থেকে বাঁয়ে গেলে পরের দিনগুলোর উত্তর জানা থাকে, তা দিয়ে ঠান্ডা অংশ লাফিয়ে পার হওয়া যায়। সঙ্গে মনে রাখতে হয় এ পর্যন্ত সবচেয়ে গরম কত। stack লাগে না, তবে বোঝানো কঠিন।",
              ),
            },
            {
              approach: text("Look ahead from every day", "প্রতিটি দিন থেকে সামনে খোঁজা"),
              time: "O(n²)",
              space: "O(1)",
              why: text(
                "Falling temperatures make every day walk to the end of the list: n(n − 1) / 2 checks.",
                "তাপমাত্রা কমতে থাকলে প্রতিটি দিনকে list-এর শেষ পর্যন্ত হাঁটতে হয়। মোট দেখতে হয় n(n − 1) / 2 বার।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "“Next greater element” questions usually mean a monotonic stack.",
      "“পরের বড় মানটি কোথায়” ধরনের প্রশ্ন দেখলেই monotonic stack-এর কথা ভাবুন।",
    ),
    text(
      "The stack holds the items that still need an answer, and the current item answers them.",
      "stack-এ থাকে যাদের উত্তর বাকি, আর এখনকার element-ই তাদের উত্তর দেয়।",
    ),
    text(
      "Store indices, because the answer is a distance.",
      "উত্তর হলো দূরত্ব, তাই stack-এ index রাখুন।",
    ),
    text(
      "A nested loop is not always O(n²). Here each item enters and leaves only once.",
      "loop-এর ভেতরে loop মানেই O(n²) নয়। এখানে প্রতিটি element একবারই ঢোকে, একবারই বের হয়।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <cstddef>
#include <iostream>
#include <vector>

// Returns, for every day, how many days pass until a warmer one, or 0 if none follows.
std::vector<int> daysUntilWarmer(const std::vector<int>& temperatures) {
    std::vector<int> days(temperatures.size(), 0);
    std::vector<std::size_t> waiting;  // Used as a stack of days without an answer yet.

    for (std::size_t today = 0; today < temperatures.size(); ++today) {
        while (!waiting.empty() && temperatures[waiting.back()] < temperatures[today]) {
            const std::size_t earlier = waiting.back();
            waiting.pop_back();
            days[earlier] = static_cast<int>(today - earlier);
        }
        waiting.push_back(today);
    }
    return days;  // Days that are still waiting keep their 0.
}

int main() {
    const std::vector<int> result = daysUntilWarmer({21, 23, 20, 19, 22, 25});
    std::cout << "[";
    for (std::size_t i = 0; i < result.size(); ++i) {
        std::cout << (i == 0 ? "" : ", ") << result[i];
    }
    std::cout << "]\n";  // [1, 4, 2, 1, 1, 0]
    return 0;
}
`,
    notes: [
      text(
        "A `std::vector` works as a stack with `push_back`, `back` and `pop_back`. `std::stack` would be just as correct.",
        "`push_back`, `back` আর `pop_back` দিয়ে `std::vector`-কেই stack হিসেবে চালানো যায়। `std::stack` দিলেও উত্তর একই।",
      ),
      text(
        "`waiting.empty()` is tested first. Calling `back()` on an empty vector is undefined behavior.",
        "আগে দেখা হয় `waiting.empty()`। খালি vector-এ `back()` ডাকলে undefined behavior হয়।",
      ),
      text(
        "`<` in the loop condition is the line that makes equal temperatures wait.",
        "loop-এর শর্তে `<` আছে বলেই সমান তাপমাত্রার দিনগুলো অপেক্ষায় থাকে।",
      ),
    ],
  },
  references: cite("gfg-next-greater", "gfg-daily-span", "erickson-amortized"),
};
