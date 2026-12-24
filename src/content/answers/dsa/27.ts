import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import type { LocalizedText } from "@/domain/localized";
import { cite } from "../../sources";
import { array, frame, map, range, stack, text, trace, vars } from "../builders";

const show = (count: number) => (count === Infinity ? "∞" : String(count));
const coinsEn = (count: number) => (count === 1 ? "1 coin" : `${count} coins`);

/** Fills the table from 0 up to the amount and records which last coins were tried for each one. */
function record(coins: number[], amount: number): FrameInput[] {
  const best = [0];
  const tableLabel = text("Fewest coins for each amount", "কোন amount-এ সবচেয়ে কম কয়টি coin লাগে");
  const triedLabel = text("Last coin → coins in total", "শেষ coin → মোট কয়টি");
  const table = () => range(0, amount).map((a) => (a < best.length ? show(best[a]) : "?"));
  const unknown = () => range(best.length, amount);

  const frames = [
    frame(
      text("Amount 0 needs no coins", "amount 0-তে কোনো coin লাগে না"),
      text(
        "The index is the amount, and the cell holds the fewest coins for it. We know the first cell and will fill the rest from left to right.",
        "index হলো amount, আর ঘরের ভেতরে আছে তাতে সবচেয়ে কম কয়টি coin লাগে। প্রথম ঘরটি জানা, বাকিগুলো বাঁ থেকে ডানে ভরব।",
      ),
      [array(table(), { label: tableLabel, marks: { muted: unknown(), done: [0] } }), map(triedLabel, coins.map((coin) => [String(coin), "–"] as const))],
    ),
  ];

  for (let a = 1; a <= amount; a++) {
    const totals = coins.map((coin) => (coin <= a ? best[a - coin] + 1 : Infinity));
    const fewest = Math.min(...totals);
    best.push(fewest);
    const winners = coins.filter((_, index) => fewest !== Infinity && totals[index] === fewest);
    const isLast = a === amount;
    const tried = coins.map((coin): readonly [string, string | LocalizedText] => [
      String(coin),
      coin > a ? text("too big", "বেশি বড়") : best[a - coin] === Infinity ? "1 + ∞" : `1 + ${best[a - coin]} = ${best[a - coin] + 1}`,
    ]);
    const panels = [
      array(table(), {
        label: tableLabel,
        marks: { muted: unknown(), window: coins.filter((coin) => coin <= a).map((coin) => a - coin), active: [a] },
        pointers: { a },
      }),
      map(triedLabel, tried, { active: winners.map(String) }),
    ];

    if (fewest === Infinity) {
      const body = coins.every((coin) => coin > a)
        ? text(
            `Every coin is larger than ${a}, so there is no last coin to choose. We write ∞, which means “cannot be made”.`,
            `সব coin-ই ${a}-এর চেয়ে বড়, তাই শেষ coin হিসেবে কোনোটিই নেওয়া যায় না। ∞ লিখে রাখি, মানে “বানানো যায় না”।`,
          )
        : text(
            `The coins that fit leave an amount that cannot be made either, so ${a} cannot be made.`,
            `যে coin বসানো যায়, সেটি নিলে যা বাকি থাকে তা-ও বানানো যায় না। তাই ${a}-ও বানানো যায় না।`,
          );
      const end = isLast
        ? text(" This is the amount we were asked for, so return -1.", " এই amount-টিই চাওয়া হয়েছিল, তাই -1 return করি।")
        : text("", "");
      frames.push(
        frame(
          text(`Amount ${a} cannot be made`, `amount ${a} বানানো যায় না`),
          text(body.en + end.en, body.bn + end.bn),
          panels,
        ),
      );
      continue;
    }

    const [coin] = winners;
    const rest = a - coin;
    const choice =
      winners.length === 1
        ? text(`Coin ${coin} is the best last coin.`, `শেষ coin হিসেবে ${coin}-ই সবচেয়ে ভালো।`)
        : text(
            `Coins ${winners.join(" and ")} are equally good as the last coin.`,
            `শেষ coin হিসেবে ${winners.join(" আর ")} সমান ভালো।`,
          );
    const reason =
      rest === 0
        ? text(`It pays ${a} exactly, so one coin is enough.`, `এটি একাই ${a} মিটিয়ে দেয়, তাই একটি coin-ই যথেষ্ট।`)
        : text(
            `Coin ${coin} leaves amount ${rest}, and the table says that takes ${coinsEn(best[rest])}. So the total is 1 + ${best[rest]} = ${fewest}.`,
            `${coin} নিলে বাকি থাকে amount ${rest}। table বলছে, তাতে লাগে ${best[rest]}টি। তাই মোট 1 + ${best[rest]} = ${fewest}টি।`,
          );
    frames.push(
      frame(
        text(`Amount ${a} needs ${coinsEn(fewest)}`, `amount ${a}-এ লাগে ${fewest}টি`),
        text(`${choice.en} ${reason.en}`, `${choice.bn} ${reason.bn}`),
        panels,
        isLast ? "success" : undefined,
      ),
    );
  }
  return frames;
}

/** Takes the largest coin that fits, again and again. */
function recordGreedy(coins: number[], amount: number, fewest: number): FrameInput[] {
  const largestFirst = coins.toSorted((a, b) => b - a);
  const taken: number[] = [];
  let left = amount;
  const panels = () => [
    stack(text("Coins taken", "নেওয়া coin"), taken, taken.length > 0 ? { active: [taken.length - 1] } : {}),
    vars({ left, taken: taken.length }, taken.length > 0 ? ["left", "taken"] : []),
  ];
  const frames = [
    frame(
      text("Always take the largest coin", "সবসময় সবচেয়ে বড় coin-টি নিই"),
      text(
        `This is how most people pay ${amount}: the largest coin that fits, then the next. With coins ${coins.join(", ")} it goes wrong.`,
        `হাতে হাতে ${amount} মেটাতে গেলে সবাই এভাবেই ভাবে: যত বড় coin আঁটে, আগে সেটি। কিন্তু coin ${coins.join(", ")} হলে এতে ভুল হয়।`,
      ),
      panels(),
    ),
  ];
  for (let coin = largestFirst.find((c) => c <= left); coin; coin = largestFirst.find((c) => c <= left)) {
    const before = left;
    taken.push(coin);
    left -= coin;
    frames.push(
      frame(
        text(`Take ${coin}`, `${coin} নিই`),
        text(
          `${coin} is the largest coin that fits into ${before}. Now ${left} ${left === 0 ? "is left, so we stop" : "is left"}.`,
          `${before}-এ আঁটে এমন সবচেয়ে বড় coin হলো ${coin}। এবার বাকি ${left}${left === 0 ? ", তাই এখানেই শেষ" : ""}।`,
        ),
        panels(),
      ),
    );
  }
  frames.push(
    frame(
      text(`${taken.length} coins, but ${fewest} are enough`, `লাগল ${taken.length}টি, অথচ ${fewest}টিতেই হয়`),
      text(
        "Taking 5 first left 3, and 3 can only be paid with three 1s. Two 4s make 8 with two coins, but greedy never looks back.",
        "আগে 5 নেওয়ায় বাকি রইল 3, আর তা মেটাতে লাগে তিনটি 1। অথচ দুটি 4 নিলেই 8 হয়ে যেত। greedy একবার নিয়ে ফেললে আর ফিরে দেখে না।",
      ),
      panels(),
      "error",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Solve it for every amount from 0 upwards. If the last coin is `c`, the rest of the amount, `a - c`, must also be paid with as few coins as possible. So the best answer for `a` is 1 plus the smallest of the answers for `a - c`, over all coins `c` that fit. That is dynamic programming, with O(n · amount) time for n coins and O(amount) space. Always taking the largest coin is faster, but it can give a wrong answer.",
    "0 থেকে শুরু করে প্রতিটি amount-এর উত্তর বের করুন। শেষ coin যদি `c` হয়, বাকি `a - c`-ও সবচেয়ে কম coin দিয়েই মেটাতে হবে। তাই যত coin `c` আঁটে, তাদের `a - c`-এর উত্তরগুলোর মধ্যে সবচেয়ে ছোটটি নিন, তার সঙ্গে 1 যোগ করলেই `a`-এর উত্তর। এটিই dynamic programming। coin n রকম হলে সময় O(n · amount), space O(amount)। সবসময় বড় coin আগে নিলে কাজ দ্রুত হয়, কিন্তু উত্তর ভুল হতে পারে।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You have an unlimited supply of a few coin values and must reach an exact amount. Among all the ways to do it, you want the one with the fewest coins. You return only that number, not the coins.",
            "কয়েক রকম coin আছে, প্রতিটি যত খুশি নেওয়া যায়। সেগুলো দিয়ে ঠিক একটি amount মেলাতে হবে। যত উপায়ে মেলানো যায়, তার মধ্যে যেটিতে coin সবচেয়ে কম লাগে, সেটি চাই। return করবেন শুধু সংখ্যাটি, কোন কোন coin তা নয়।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Exact means exact.** With coins 4 and 5 you cannot pay 7. That is a normal result, and the answer is -1.",
              "**ঠিক ওই amount-ই মেলাতে হবে।** coin 4 আর 5 হলে 7 মেলানো যায় না। এমন হতেই পারে, তখন উত্তর -1।",
            ),
            text(
              "**Coins can be reused.** So the question is never “is this coin still available?”, only “is it small enough?”.",
              "**একই coin বারবার নেওয়া যায়।** তাই “coin-টি আর আছে কি?” ভাবতে হয় না, শুধু দেখতে হয় “এটি আঁটে কি?”।",
            ),
            text(
              "**The amount is at most 10,000.** This is small enough to keep one number for every amount. That is the hint for the solution.",
              "**amount সর্বোচ্চ 10,000।** এত ছোট যে প্রতিটি amount-এর জন্য একটি করে সংখ্যা রেখে দেওয়া যায়। সমাধানের ইঙ্গিত এখানেই।",
            ),
          ],
        },
        {
          type: "example",
          input: "coins = [1, 4, 5], amount = 8",
          output: "2",
          text: text(
            "4 + 4 uses two coins. The tempting start with 5 ends in 5 + 1 + 1 + 1, which is four coins.",
            "4 + 4 নিলে দুটি coin-এই হয়ে যায়। লোভে পড়ে আগে 5 নিলে শেষমেশ হয় 5 + 1 + 1 + 1, মানে চারটি coin।",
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
              title: text("Doubt the greedy idea", "greedy ভাবনাটিকে সন্দেহ করুন"),
              text: text(
                "Taking the largest coin first works for many real currencies, so it feels right. Look for a counterexample before you trust it. The sample is one, and the third tab below plays it.",
                "বাস্তবের অনেক মুদ্রায় বড় coin আগে নিলে ঠিকই কাজ হয়, তাই ভাবনাটি স্বাভাবিক লাগে। ভরসা করার আগে এমন একটি উদাহরণ খুঁজুন, যেখানে এটি ভুল করে। প্রশ্নের উদাহরণটিই তেমন, নিচের তৃতীয় tab-এ সেটি চালিয়ে দেখানো আছে।",
              ),
            },
            {
              title: text("Ask about the last coin", "শেষ coin-টি নিয়ে ভাবুন"),
              text: text(
                "Whatever the best payment for 8 is, it has some last coin: 1, 4 or 5. Take it away and you have a payment for 7, 4 or 3. That smaller payment must be the best one too. If it were not, you could improve it, and the payment for 8 with it.",
                "8 মেলানোর সেরা উপায় যেটিই হোক, তাতে শেষ একটি coin আছে: 1, 4 বা 5। সেটি তুলে নিলে থাকে 7, 4 বা 3 মেলানোর একটি উপায়। এই ছোট অংশটিও সেরা হতেই হবে। না হলে সেটিকে আরও ভালো করা যেত, আর তাতে 8-এর উত্তরও ভালো হয়ে যেত।",
              ),
            },
            {
              title: text("Notice the repeated questions", "একই প্রশ্ন বারবার আসছে, খেয়াল করুন"),
              text: text(
                "Written as plain recursion, amount 3 is worked out again and again: from 8 by way of 5, from 7 by way of 4, and so on. There are only amount + 1 different questions, so answer each once and store the result.",
                "সরাসরি recursion লিখলে amount 3-এর হিসাব হয় বারবার: 8 থেকে 5 নিয়ে একবার, 7 থেকে 4 নিয়ে আরেকবার, এভাবে চলতেই থাকে। অথচ আলাদা প্রশ্ন আছে মাত্র amount + 1টি। তাই প্রতিটির উত্তর একবার বের করে রেখে দিন।",
              ),
            },
            {
              title: text("Fill the table from small to large", "ছোট থেকে বড় দিকে table ভরুন"),
              text: text(
                "Every answer depends only on smaller amounts. Going up from 0 means the values you need are always ready, and no recursion is needed.",
                "প্রতিটি উত্তর নির্ভর করে শুধু তার চেয়ে ছোট amount-এর ওপর। তাই 0 থেকে উপরে উঠলে দরকারি মান সবসময় তৈরি পাবেন, recursion-ও লাগবে না।",
              ),
            },
          ],
        },
        trace(
          text("Building up from amount 0", "amount 0 থেকে একটু একটু করে"),
          {
            active: text("being worked out now, and what it uses", "এখন যেটির হিসাব চলছে, আর যেটি বেছে নেওয়া হলো"),
            window: text("smaller amounts we look up", "যেসব ছোট amount দেখে নিচ্ছি"),
            muted: text("not worked out yet", "এখনো হিসাব হয়নি"),
            done: text("known from the start", "শুরু থেকেই জানা"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record([1, 4, 5], 8) },
            { id: "impossible", label: text("Coins 2 and 5, amount 3", "coin 2 আর 5, amount 3"), frames: record([2, 5], 3) },
            { id: "greedy", label: text("Greedy fails", "greedy কোথায় হারে"), frames: recordGreedy([1, 4, 5], 8, 2) },
          ],
        ),
        {
          type: "note",
          tone: "warning",
          title: text("Greedy can fail with real money too", "আসল টাকাপয়সাতেও greedy ভুল করতে পারে"),
          text: text(
            "India once had coins of 5, 10, 20 and 25 paise. For 40 paise, greedy pays 25 + 10 + 5, while 20 + 20 is enough. Greedy is safe only for coin sets where it has been proven, such as 1, 5, 10, 25. The question gives you any list, so you cannot rely on it.",
            "ভারতে একসময় ৫, ১০, ২০ আর ২৫ পয়সার coin ছিল। ৪০ পয়সা দিতে greedy নেয় ২৫ + ১০ + ৫, অথচ ২০ + ২০ দিলেই হয়। greedy নিরাপদ শুধু সেসব coin-এ, যেখানে এটি ঠিক বলে প্রমাণ আছে, যেমন 1, 5, 10, 25। এখানে coin-এর list যেকোনো কিছু হতে পারে, তাই এর ওপর ভরসা করা যায় না।",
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
              "**Amount 0:** the answer is 0, not -1. Paying nothing takes no coins, even when the coin list is empty.",
              "**amount 0:** উত্তর 0, -1 নয়। 0 মেটাতে একটিও coin লাগে না, coin-এর list খালি হলেও না।",
            ),
            text(
              "**Marking “cannot be made”:** if you use `INT_MAX` for it and then add 1, the number overflows. Use `amount + 1` instead. No real answer can be that large, because every coin is worth at least 1.",
              "**“বানানো যায় না” বোঝাতে:** এর জন্য `INT_MAX` রেখে তাতে 1 যোগ করলে overflow হয়। তার বদলে `amount + 1` রাখুন। প্রতিটি coin-এর মান অন্তত 1, তাই আসল উত্তর কখনো এত বড় হতে পারে না।",
            ),
            text(
              "**A coin larger than the amount:** skip it, or `a - c` becomes a negative index.",
              "**amount-এর চেয়ে বড় coin:** বাদ দিন, না হলে `a - c` ঋণাত্মক index হয়ে যাবে।",
            ),
            text(
              "**A coin of 0 or less:** it makes no sense as money, and a negative one would read past the end of the table. Ignore it or reject the input.",
              "**0 বা ঋণাত্মক মানের coin:** টাকার হিসাবে এর কোনো মানে নেই। ঋণাত্মক হলে তো table-এর সীমার বাইরে পড়া হবে। হয় এড়িয়ে যান, নয় input-ই ফিরিয়ে দিন।",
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
              approach: text("Table from 0 up to the amount", "0 থেকে amount পর্যন্ত table"),
              time: "O(n · amount)",
              space: "O(amount)",
              why: text(
                "For each amount you try each of the n coins once. With 10 coins and amount 10,000 that is 100,000 steps. The table holds amount + 1 numbers.",
                "প্রতিটি amount-এর জন্য n-টি coin একবার করে দেখা হয়। 10 রকম coin আর amount 10,000 হলে মোট ১,০০,০০০ ধাপ। table-এ থাকে amount + 1টি সংখ্যা।",
              ),
              chosen: true,
            },
            {
              approach: text("Recursion with stored results", "উত্তর জমা রেখে recursion"),
              time: "O(n · amount)",
              space: "O(amount) plus call stack",
              why: text(
                "The same idea from the top down. It skips amounts it never needs. But with a coin of 1 the calls can nest 10,000 deep, which is risky in some languages.",
                "একই ভাবনা, শুধু উপর থেকে নিচে। যে amount কখনো লাগে না, তার হিসাব করে না। তবে 1-এর coin থাকলে call একটির ভেতরে আরেকটি করে ১০,০০০ পর্যন্ত যেতে পারে, কিছু ভাষায় যা ঝুঁকির।",
              ),
            },
            {
              approach: text("Recursion without storing", "কিছু জমা না রেখে recursion"),
              time: "exponential",
              space: "O(amount) call stack",
              why: text(
                "It solves the same small amounts over and over.",
                "একই ছোট amount-এর হিসাব বারবার করে।",
              ),
            },
            {
              approach: text("Greedy, largest coin first", "Greedy, বড় coin আগে"),
              time: "O(n log n)",
              space: "O(1)",
              why: text(
                "Sort the coins, then use division for each one. Very fast, but wrong for general coin lists.",
                "coin-গুলো sort করে প্রতিটির জন্য একবার ভাগ করলেই চলে। খুব দ্রুত, কিন্তু যেকোনো coin-এর list-এ ঠিক উত্তর দেয় না।",
              ),
            },
          ],
        },
        {
          type: "text",
          text: text(
            "O(n · amount) looks polynomial, but it depends on the **value** of the amount, not on how many digits it has. Add one zero to the amount and the input grows by one digit while the work grows ten times. This is called **pseudo-polynomial** time. It is fine for 10,000 and hopeless for 10¹⁵.",
            "O(n · amount) দেখতে polynomial মনে হয়। কিন্তু এটি নির্ভর করে amount-এর **মানের** ওপর, তাতে কয়টি অঙ্ক আছে তার ওপর নয়। amount-এর শেষে একটি শূন্য বসালে input বাড়ে এক অঙ্ক, অথচ কাজ বাড়ে দশ গুণ। একে বলে **pseudo-polynomial** time। 10,000-এর জন্য কোনো সমস্যা নেই, কিন্তু 10¹⁵ হলে আর চলবে না।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "To link a big answer to smaller ones, ask what the last step of the best solution was.",
      "বড় উত্তরকে ছোট উত্তরের সঙ্গে জুড়তে চাইলে ভাবুন, সেরা সমাধানের শেষ ধাপটি কী ছিল।",
    ),
    text(
      "Try to break a greedy idea with a small example before you code it.",
      "greedy কোনো ভাবনা মাথায় এলে code লেখার আগে ছোট উদাহরণ দিয়ে সেটি ভাঙার চেষ্টা করুন।",
    ),
    text(
      "Give “impossible” its own safe value, so that adding 1 to it does no harm.",
      "“সম্ভব নয়” বোঝাতে এমন একটি মান রাখুন, যাতে 1 যোগ করলেও বিপদ হয় না।",
    ),
    text(
      "O(n · amount) is pseudo-polynomial: it grows with the size of the number, not with its length.",
      "O(n · amount) হলো pseudo-polynomial: সংখ্যাটি কত অঙ্কের তা নয়, সংখ্যাটি কত বড় তার সঙ্গে কাজ বাড়ে।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <algorithm>
#include <iostream>
#include <vector>

// Returns the fewest coins that add up to amount, or -1 if no combination does.
int fewestCoins(const std::vector<int>& coins, int amount) {
    if (amount < 0) return -1;

    // More coins than any real answer can use, since every coin is worth at least 1.
    const int unreachable = amount + 1;
    std::vector<int> best(amount + 1, unreachable);
    best[0] = 0;

    for (int a = 1; a <= amount; ++a) {
        for (const int coin : coins) {
            if (coin <= 0 || coin > a) continue;
            // Pay "coin" last, on top of the best way to pay the rest.
            best[a] = std::min(best[a], best[a - coin] + 1);
        }
    }
    return best[amount] == unreachable ? -1 : best[amount];
}

int main() {
    std::cout << fewestCoins({1, 4, 5}, 8) << "\n";  // 2
    return 0;
}
`,
    notes: [
      text(
        "An amount that cannot be made keeps the value `unreachable`. Adding 1 to it gives a larger number, so `std::min` never picks it over `unreachable`.",
        "যে amount বানানো যায় না, তার ঘরে `unreachable`-ই থেকে যায়। তাতে 1 যোগ হলে মানটি আরও বড় হয়, তাই `std::min` কখনো `unreachable`-এর বদলে সেটিকে নেয় না।",
      ),
      text(
        "The order of the coins does not matter, and a repeated coin only wastes a few steps.",
        "coin কোন ক্রমে আছে তাতে কিছু যায় আসে না। একই coin দুবার থাকলেও শুধু কয়েকটি ধাপ বেশি লাগে।",
      ),
      text(
        "To return the coins themselves, also store which coin gave the best value for each amount. Then walk back from `amount` to 0.",
        "কোন কোন coin লাগল তা-ও জানতে চাইলে প্রতিটি amount-এ কোন coin থেকে সেরা মানটি এল, সেটি রেখে দিন। তারপর `amount` থেকে 0 পর্যন্ত ফিরে আসুন।",
      ),
    ],
  },
  references: cite("gfg-coin", "wiki-coin", "berkeley-170-dp", "mit-lec18-dp4"),
};
