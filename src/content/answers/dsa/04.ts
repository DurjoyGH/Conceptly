import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, text, trace, vars } from "../builders";

/** Runs the single pass and records the lowest price and the best profit after each day. */
function record(prices: number[]): FrameInput[] {
  let lowestDay = 0;
  let best = 0;
  let bestDays: number[] = [];

  const frames = [
    frame(
      text("Day 0: nothing to sell yet", "দিন 0: বেচার কিছু নেই"),
      text(
        `The first price, ${prices[0]}, is the lowest so far. You cannot sell before you buy, so the best profit starts at 0.`,
        `প্রথম দাম ${prices[0]}, আপাতত এটিই সবচেয়ে কম। কেনার আগে তো বেচা যায় না, তাই এ পর্যন্ত সেরা লাভ, মানে best, শুরু হয় 0 দিয়ে।`,
      ),
      [
        array(prices, { view: "bars", marks: { window: [0] }, pointers: { today: 0 } }),
        vars({ lowest: prices[0], "profit today": "–", best }, ["lowest"]),
      ],
    ),
  ];

  for (const [day, price] of prices.entries()) {
    if (day === 0) continue;
    const lowest = prices[lowestDay];
    const profit = price - lowest;
    const marks = { muted: range(0, day - 1), window: [lowestDay], active: [day] };
    const pointers = { today: day };

    if (price < lowest) {
      lowestDay = day;
      frames.push(
        frame(
          text(`${price} is a new low`, `${price} এখন সবচেয়ে কম দাম`),
          text(
            `Selling today would lose money, so best stays ${best}. But any later sale is better off buying at ${price} than at ${lowest}.`,
            `আজ বেচলে লোকসান, তাই best ${best}-ই থাকে। তবে এর পরে যেদিনই বেচুন, ${lowest}-এর বদলে ${price}-এ কেনাটাই লাভের।`,
          ),
          [
            array(prices, { view: "bars", marks: { ...marks, active: [], window: [day] }, pointers }),
            vars({ lowest: price, "profit today": profit, best }, ["lowest"]),
          ],
        ),
      );
      continue;
    }
    const improved = profit > best;
    const previous = best;
    if (improved) {
      best = profit;
      bestDays = [lowestDay, day];
    }
    frames.push(
      frame(
        improved ? text(`Best profit is now ${best}`, `best এখন ${best}`) : text("No improvement", "আগেরটিই ভালো"),
        text(
          `The best buying price before today is ${lowest}. Selling at ${price} gives ${price} − ${lowest} = ${profit}, which ${improved ? `beats ${previous}` : `does not beat ${best}`}.`,
          `আজকের আগে সবচেয়ে কম দাম ছিল ${lowest}। ${price}-এ বেচলে থাকে ${price} − ${lowest} = ${profit}, ${improved ? `যা আগের ${previous}-এর চেয়ে বেশি` : `যা ${best}-এর চেয়ে বেশি নয়`}।`,
        ),
        [
          array(prices, { view: "bars", marks, pointers }),
          vars({ lowest, "profit today": profit, best }, improved ? ["profit today", "best"] : ["profit today"]),
        ],
      ),
    );
  }

  const [buy, sell] = bestDays;
  frames.push(
    frame(
      text(`The answer is ${best}`, `উত্তর ${best}`),
      best === 0
        ? text(
            "No day was higher than an earlier low, so every trade would lose money. Doing nothing earns 0.",
            "কোনো দিনের দামই আগের সবচেয়ে কম দামকে ছাড়াতে পারেনি। যখনই কেনাবেচা করুন, লোকসান। কিছু না করলে অন্তত 0।",
          )
        : text(
            `Buy on day ${buy} at ${prices[buy]} and sell on day ${sell} at ${prices[sell]}. One pass was enough, because every day was tried as the selling day.`,
            `দিন ${buy}-এ ${prices[buy]} দিয়ে কিনে দিন ${sell}-এ ${prices[sell]}-এ বেচুন। একবার ঘোরাই যথেষ্ট ছিল, কারণ প্রতিটি দিনকেই বেচার দিন ধরে দেখা হয়েছে।`,
          ),
      [
        array(prices, { view: "bars", marks: { muted: range(0, prices.length - 1), done: bestDays } }),
        vars({ lowest: prices[lowestDay], "profit today": "–", best }, ["best"]),
      ],
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "If I sell today, the best I can do is to have bought at the lowest price before today. So I walk through the days once and carry two numbers: the lowest price so far and the best profit so far. For each day I try selling at that price, update the best profit, and then update the lowest price. If prices only fall, the profit never rises above its starting value of 0. This takes O(n) time and O(1) extra space.",
    "ধরুন আজ বেচব। তাহলে সবচেয়ে বেশি লাভ হতো আজকের আগের সবচেয়ে কম দামে কিনলে। তাই দিনগুলো একবার ঘুরে আসব, সঙ্গে রাখব দুটি সংখ্যা: এ পর্যন্ত সবচেয়ে কম দাম আর এ পর্যন্ত সবচেয়ে বেশি লাভ। প্রতিদিন দেখব আজ বেচলে কত থাকে, সেই অনুযায়ী লাভ আপডেট করব, তারপর কম দামটি। দাম শুধু কমতে থাকলে লাভ শুরুর মান 0-তেই থেকে যায়। সময় O(n), বাড়তি space O(1)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You have one price per day, in order. Choose one day to buy and a **later** day to sell. Return the largest possible difference, not the days themselves.",
            "প্রতিদিনের দাম পরপর দেওয়া আছে। একদিন কিনবেন, তার **পরের** কোনো একদিন বেচবেন। সবচেয়ে বেশি কত লাভ হতে পারে, শুধু সেই সংখ্যাটি return করতে হবে। কোন দিন কেনা, কোন দিন বেচা, তা লাগবে না।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Order matters.** The highest price minus the lowest price is wrong when the highest comes first. For `[9, 1, 5]` the answer is 4, not 8.",
              "**আগে কেনা, পরে বেচা।** সবচেয়ে বেশি দাম থেকে সবচেয়ে কম দাম বাদ দিলেই হবে না, যদি বেশি দামটি আগে আসে। `[9, 1, 5]`-এর উত্তর 4, 8 নয়।",
            ),
            text(
              "**One purchase and one sale.** You do not add up several small gains.",
              "**একবার কেনা, একবার বেচা।** ছোট ছোট কয়েকটি লাভ যোগ করা যাবে না।",
            ),
            text(
              "**Zero is allowed.** You are never forced to trade, so the result cannot be negative.",
              "**উত্তর 0 হতে পারে।** কেনাবেচা করতেই হবে এমন কথা নেই, তাই উত্তর কখনো ঋণাত্মক হয় না।",
            ),
            text(
              "**A single pass over up to 100,000 days.** You may look at each price once, so whatever you need from the past must be carried along.",
              "**১,০০,০০০ দিন পর্যন্ত, একবারই ঘোরা যাবে।** প্রতিটি দাম একবারই দেখবেন। তাই আগের দিনগুলোর যেটুকু দরকার, তা সঙ্গে নিয়েই এগোতে হবে।",
            ),
          ],
        },
        {
          type: "example",
          input: "[8, 3, 6, 2, 9]",
          output: "7",
          text: text(
            "Buy at 2 and sell at 9. Buying at 3 and selling at 9 gives only 6.",
            "2-এ কিনে 9-এ বেচুন, লাভ 7। 3-এ কিনে 9-এ বেচলে থাকত মাত্র 6।",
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
              title: text("Try every pair first", "প্রথমে সব জোড়া ধরে ভাবুন"),
              text: text(
                "For each buying day, look at every later selling day and keep the largest difference. It is correct, but with 100,000 days there are about 5 billion pairs.",
                "প্রতিটি কেনার দিনের জন্য পরের সব দিনে বেচে দেখুন, সবচেয়ে বড় লাভটি রাখুন। উত্তর ঠিক আসবে, কিন্তু ১,০০,০০০ দিনে জোড়া হয় প্রায় ৫০০ কোটি।",
              ),
            },
            {
              title: text("Fix the selling day instead", "এবার বেচার দিনটি ধরে ভাবুন"),
              text: text(
                "Suppose you sell today. Among all earlier days, only one matters: the cheapest. The others can never give a better result for today, so you can forget them.",
                "ধরুন আজই বেচবেন। তাহলে আগের দিনগুলোর মধ্যে কাজে লাগে শুধু একটি, যেদিন দাম সবচেয়ে কম ছিল। বাকিগুলো দিয়ে আজ এর চেয়ে বেশি লাভ সম্ভব নয়, তাই সেগুলো ভুলে যেতে পারেন।",
              ),
            },
            {
              title: text("Carry the past in one number", "পুরো অতীত একটি সংখ্যায় রাখুন"),
              text: text(
                "The lowest price so far is easy to keep up to date: compare it with today's price. This pattern is called a **running minimum**. No array and no second loop are needed.",
                "এ পর্যন্ত সবচেয়ে কম দাম কত, তা ধরে রাখা সহজ: আজকের দামের সঙ্গে একবার মিলিয়ে নিলেই হয়। এই কৌশলের নাম **running minimum**। এতে আলাদা array বা দ্বিতীয় loop লাগে না।",
              ),
            },
            {
              title: text("Do two updates per day", "প্রতিদিন দুটি আপডেট"),
              text: text(
                "First, best profit = the larger of best profit and price − lowest. Then, lowest = the smaller of lowest and price. Each day has now been tried as the selling day with its best partner, so no better trade can exist.",
                "প্রথমে লাভ: আগের best আর আজকের দাম − lowest, যেটি বড়। তারপর lowest: আগের lowest আর আজকের দাম, যেটি ছোট। এভাবে প্রতিটি দিনকেই বেচার দিন ধরে তার সেরা কেনার দিনের সঙ্গে মেলানো হয়ে যায়। এর চেয়ে ভালো কেনাবেচা তাই আর বাকি থাকে না।",
              ),
            },
          ],
        },
        trace(
          text("Every day as the selling day", "প্রতিটি দিনকে বেচার দিন ধরে"),
          {
            active: text("today, or a value that changed", "আজকের দিন, বা যে মান বদলাল"),
            window: text("lowest price so far", "এ পর্যন্ত সবচেয়ে কম দাম"),
            done: text("the best trade", "সবচেয়ে লাভের কেনাবেচা"),
            muted: text("earlier days", "আগের দিন"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record([8, 3, 6, 2, 9]) },
            { id: "late-low", label: text("The lowest price comes too late", "সবচেয়ে কম দাম এল দেরিতে"), frames: record([4, 9, 1, 3]) },
            { id: "falling", label: text("Prices only fall", "দাম শুধু কমছে"), frames: record([9, 6, 4]) },
          ],
        ),
        {
          type: "note",
          tone: "tip",
          title: text("The same problem in another form", "একই সমস্যা, অন্য চেহারায়"),
          text: text(
            "Write down the change from each day to the next. For the sample that is −5, 3, −4, 7. The profit of a trade is the sum of the changes between its two days, so you are looking for the largest sum of neighboring numbers. That is the maximum subarray problem, which **Kadane's algorithm** solves, also in one pass.",
            "প্রতিদিন দাম আগের দিনের চেয়ে কত বাড়ল বা কমল, তা লিখে ফেলুন। উদাহরণটিতে তা −5, 3, −4, 7। কেনার দিন থেকে বেচার দিন পর্যন্ত এই পরিবর্তনগুলোর যোগফলই লাভ। অর্থাৎ খুঁজছেন পাশাপাশি থাকা কিছু সংখ্যার সবচেয়ে বড় যোগফল। এটিই maximum subarray সমস্যা, **Kadane's algorithm** যেটি একবার ঘুরেই সমাধান করে।",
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
              "**Falling or equal prices:** no sale makes a profit. Starting the best profit at 0, not at a very small number, gives the right result.",
              "**দাম কমছে বা একই আছে:** কোনোদিন বেচেই লাভ নেই। best শুরুতে খুব ছোট কোনো সংখ্যা না রেখে 0 রাখলে উত্তর ঠিক আসে।",
            ),
            text(
              "**No days or one day:** you cannot buy and then sell, so return 0. Reading `prices[0]` from an empty array is undefined behavior in C++.",
              "**একটিও দিন নেই, বা মাত্র একদিন:** কিনে পরে বেচার সুযোগই নেই, তাই 0 return করুন। C++-এ খালি array থেকে `prices[0]` পড়া undefined behavior।",
            ),
            text(
              "**A low price after the best sale:** in `[4, 9, 1, 3]` the lowest price ends as 1, but the answer is still 9 − 4 = 5. That is why the best profit is stored separately and not computed at the end.",
              "**সেরা বেচার পরে আরও কম দাম:** `[4, 9, 1, 3]`-এ শেষে সবচেয়ে কম দাম 1, তবু উত্তর 9 − 4 = 5। এ কারণেই লাভটি আলাদা করে রাখতে হয়, শেষে গিয়ে হিসাব করলে চলে না।",
            ),
            text(
              "**Buying and selling on the same day:** if you update the lowest price first, today's profit can become price − price = 0. That never beats the starting 0, so both orders of the two updates are correct.",
              "**একই দিনে কেনা ও বেচা:** lowest আগে আপডেট করলে আজকের লাভ হতে পারে দাম − দাম = 0। শুরুর 0-কে এটি ছাড়াতে পারে না, তাই আপডেট দুটি যেকোনো ক্রমে করলেই উত্তর ঠিক থাকে।",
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
              approach: text("Running minimum", "Running minimum"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "Each price is read once and costs one subtraction and two comparisons. Only two numbers are kept. You cannot do better than O(n), because a price you never read might be the one that matters.",
                "প্রতিটি দাম একবার পড়া হয়, লাগে একটি বিয়োগ আর দুটি তুলনা। মনে রাখতে হয় মাত্র দুটি সংখ্যা। O(n)-এর চেয়ে দ্রুত সম্ভব নয়, কারণ যে দামটি পড়লেন না, উত্তর হয়তো সেটির ওপরেই নির্ভর করছিল।",
              ),
              chosen: true,
            },
            {
              approach: text("Store the best later price for each day", "প্রতিদিনের জন্য পরের সবচেয়ে বেশি দাম রাখা"),
              time: "O(n)",
              space: "O(n)",
              why: text(
                "One pass from the right fills an array and a second pass uses it. It is correct, but it breaks the single-pass rule and spends memory for nothing.",
                "ডান দিক থেকে একবার ঘুরে একটি array ভরতে হয়, আরেকবার ঘুরে সেটি কাজে লাগাতে হয়। উত্তর ঠিক আসে, কিন্তু একবার ঘোরার শর্ত ভাঙে, memory-ও খরচ হয় অকারণে।",
              ),
            },
            {
              approach: text("Every pair of days", "দিনের সব জোড়া"),
              time: "O(n²)",
              space: "O(1)",
              why: text(
                "There are n(n − 1) / 2 pairs of a buying day and a later selling day.",
                "কেনার দিন আর তার পরের বেচার দিন মিলিয়ে জোড়া হয় n(n − 1) / 2টি।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Fix one end of the pair, then ask what the best other end would be.",
      "জোড়ার এক দিক ধরে নিন, তারপর ভাবুন অন্য দিকে কোনটি সবচেয়ে ভালো হতো।",
    ),
    text(
      "If only the smallest earlier value matters, keep that one number and drop the rest.",
      "আগের মানগুলোর মধ্যে শুধু সবচেয়ে ছোটটি কাজে লাগলে সেটিই রাখুন, বাকিগুলো দরকার নেই।",
    ),
    text(
      "Highest minus lowest is a trap when the order of days matters.",
      "দিনের ক্রম যেখানে জরুরি, সেখানে সবচেয়ে বেশি দাম থেকে সবচেয়ে কম দাম বাদ দেওয়া একটি ফাঁদ।",
    ),
    text(
      "Start the answer at 0 when doing nothing is a valid choice.",
      "কিছু না করাও যদি চলে, তাহলে উত্তর শুরু করুন 0 থেকে।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <algorithm>
#include <iostream>
#include <vector>

// Largest profit from one purchase and one later sale, or 0 if none is possible.
int maxProfit(const std::vector<int>& prices) {
    if (prices.empty()) {
        return 0;
    }

    int lowest = prices[0];
    int best = 0;
    for (int price : prices) {
        best = std::max(best, price - lowest);  // sell today
        lowest = std::min(lowest, price);       // or buy today, for a later sale
    }
    return best;
}

int main() {
    const std::vector<int> prices = {8, 3, 6, 2, 9};
    std::cout << maxProfit(prices) << "\n";  // 7
    return 0;
}
`,
    notes: [
      text(
        "The loop also visits the first day, where the profit is `price - lowest` = 0. That changes nothing and keeps the loop simple.",
        "loop প্রথম দিনটিও ঘোরে, তখন `price - lowest` হয় 0। এতে কিছুই বদলায় না, অথচ loop-টি সরল থাকে।",
      ),
      text(
        "Prices are never negative, so `price - lowest` always fits in an `int`. If the numbers could be negative, for example temperatures or balances, compute the difference in `long long`.",
        "দাম কখনো ঋণাত্মক হয় না, তাই `price - lowest` সবসময় `int`-এ আঁটে। সংখ্যাগুলো ঋণাত্মক হতে পারলে, যেমন তাপমাত্রা বা কোনো হিসাবের ব্যালেন্স, বিয়োগটি `long long`-এ করুন।",
      ),
      text(
        "To report the days as well, save the index whenever `lowest` or `best` changes.",
        "কোন দিন কেনা আর কোন দিন বেচা, তা-ও জানাতে হলে `lowest` বা `best` বদলানোর সময় index-টি রেখে দিন।",
      ),
    ],
  },
  references: cite("gfg-stock", "wiki-kadane"),
};
