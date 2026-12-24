import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, cells, frame, range, text, trace, vars } from "../builders";

const COINS = [1, 3, 4];
const AMOUNT = 6;

function greedyCoins(amount: number): number[] {
  const taken: number[] = [];
  let left = amount;
  for (const coin of COINS.toReversed()) {
    for (; left >= coin; left -= coin) taken.push(coin);
  }
  return taken;
}

/** best[a] is the fewest coins that make a. The coin 1 guarantees that every amount can be made. */
function fewestCoins(amount: number): number[] {
  const best = [0];
  for (const a of range(1, amount)) {
    best[a] = 1 + Math.min(...COINS.filter((coin) => coin <= a).map((coin) => best[a - coin]));
  }
  return best;
}

function recordGreedy(): FrameInput[] {
  const taken = greedyCoins(AMOUNT);
  const left = (count: number) => AMOUNT - taken.slice(0, count).reduce((sum, coin) => sum + coin, 0);
  const panels = (count: number, active: number[]) => [
    array(taken.slice(0, count), { label: text("Coins taken", "যে coin নেওয়া হলো"), marks: { active }, showIndex: false }),
    vars({ left: left(count), coins: count }, count > 0 ? ["left", "coins"] : []),
  ];
  return [
    frame(
      text("Make 6 with coins 1, 3 and 4", "1, 3 আর 4 দিয়ে 6 বানাতে হবে"),
      text(
        "The rule looks only at the amount left: take the largest coin that fits. It never changes its mind.",
        "নিয়মটি শুধু বাকি পরিমাণ দেখে: যত বড় coin আঁটে, সেটিই নাও। একবার নিলে আর ফেরত নেই।",
      ),
      panels(0, []),
    ),
    ...taken.map((coin, index) =>
      frame(
        text(`Take ${coin}`, `${coin} নিই`),
        index === 0
          ? text(
              "4 is the largest coin that fits. It covers the most, but it leaves 2, and no single coin makes 2.",
              "সবচেয়ে বড় যে coin আঁটে, সেটি 4। অনেকটা মিটল ঠিকই, কিন্তু বাকি রইল 2, যা কোনো একটি coin দিয়ে হয় না।",
            )
          : left(index + 1) > 0
            ? text(
                "Neither 4 nor 3 fits into 2, so the rule is forced to take a 1.",
                "2-এর মধ্যে 4 বা 3 কোনোটিই আঁটে না, তাই বাধ্য হয়ে 1 নিতে হলো।",
              )
            : text(
                "One more 1 finishes it: 4 + 1 + 1, three coins. But 3 + 3 needs only two, so greedy is wrong here.",
                "আরেকটি 1 নিয়ে শেষ: 4 + 1 + 1, তিনটি coin। অথচ 3 + 3 নিলে লাগত দুটি। তাই এখানে greedy ভুল।",
              ),
        panels(index + 1, [index]),
        index === taken.length - 1 ? "error" : "normal",
      ),
    ),
  ];
}

const optionName = (amount: number, coin: number) => `coin ${coin}: 1 + best[${amount - coin}]`;

function recordTable(): FrameInput[] {
  const best = fewestCoins(AMOUNT);
  const label = text("Fewest coins for each amount", "প্রতিটি পরিমাণের জন্য সবচেয়ে কম coin");
  const upTo = (last: number) => best.map((count, amount) => (amount <= last ? count : ""));
  const frames = [
    frame(
      text("Amount 0 needs no coins", "0 বানাতে কোনো coin লাগে না"),
      text(
        "The index is the amount. We fill the array from left to right, so smaller amounts are always ready.",
        "index মানেই পরিমাণ। বাঁ থেকে ডানে ভরি, তাই ছোট পরিমাণগুলোর উত্তর আগেই তৈরি থাকে।",
      ),
      [array(upTo(0), { label, marks: { active: [0], muted: range(1, AMOUNT) } }), vars({ "best[0]": 0 })],
    ),
  ];
  for (const amount of range(1, AMOUNT)) {
    const usable = COINS.filter((coin) => coin <= amount);
    const winners = usable.filter((coin) => best[amount - coin] + 1 === best[amount]);
    const options = Object.fromEntries(
      usable.map((coin) => [optionName(amount, coin), best[amount - coin] + 1]),
    );
    const last = amount === AMOUNT;
    frames.push(
      frame(
        text(`Amount ${amount}`, `পরিমাণ ${amount}`),
        last
          ? text(
              "Ending with 4 costs 3 coins, ending with 3 costs only 2. Greedy never looked at that second choice. Its two coins are 3 and 3.",
              "শেষ coin 4 হলে লাগে 3টি, 3 হলে মাত্র 2টি। greedy এই দ্বিতীয় পথটি দেখেইনি। coin দুটি হলো 3 আর 3।",
            )
          : usable.length === 1
            ? text(
                `Only the coin 1 fits. It adds one coin to the answer for ${amount - 1}.`,
                `শুধু 1 আঁটে। তাই ${amount - 1}-এর উত্তরের সঙ্গে আরেকটি coin যোগ হয়।`,
              )
            : text(
                `Try each coin that fits as the last one, and look up the rest. Ending with ${winners.join(" or ")} is the cheapest: ${best[amount]} ${best[amount] === 1 ? "coin" : "coins"} in total.`,
                `যে coin-গুলো আঁটে, একে একে প্রতিটিকে শেষ coin ধরে বাকিটুকুর উত্তর দেখে নিই। সবচেয়ে কমে হয় ${winners.join(" বা ")} দিয়ে শেষ করলে: মোট ${best[amount]}টি coin।`,
              ),
        [
          array(upTo(amount), {
            label,
            marks: {
              muted: range(amount + 1, AMOUNT),
              window: usable.map((coin) => amount - coin),
              [last ? "done" : "active"]: [amount],
            },
          }),
          vars(options, winners.map((coin) => optionName(amount, coin))),
        ],
        last ? "success" : "normal",
      ),
    );
  }
  return frames;
}

/** Compares greedy with the true minimum for every amount up to 10. */
function recordSearch(): FrameInput[] {
  const limit = 10;
  const best = fewestCoins(limit).slice(1);
  const greedy = range(1, limit).map((amount) => greedyCoins(amount).length);
  const wrong = range(1, limit).filter((amount) => greedy[amount - 1] !== best[amount - 1]);
  const draw = (checked: number) => {
    const row = (counts: number[]) =>
      cells(
        counts.map((count, index) => (index < checked ? count : "")),
        {
          muted: range(checked, limit - 1),
          done: range(0, checked - 1),
          warn: wrong.filter((amount) => amount <= checked).map((amount) => amount - 1),
        },
      );
    return [
      {
        kind: "grid" as const,
        label: text("Number of coins used, by amount", "কোন পরিমাণে কয়টি coin লাগে"),
        rowLabels: [text("greedy", "greedy"), text("best", "সেরা")],
        columnLabels: range(1, limit).map(String),
        rows: [row(greedy), row(best)],
      },
    ];
  };
  const [first] = wrong;
  return [
    frame(
      text("Amounts 1 to 5 agree", "1 থেকে 5 পর্যন্ত মিলছে"),
      text(
        "Compute both answers for each small amount. Five matches in a row look convincing, but they prove nothing about 6.",
        "ছোট প্রতিটি পরিমাণের জন্য দুভাবেই উত্তর বের করি। পরপর পাঁচবার মিললে ভরসা জাগে, কিন্তু 6-এর ব্যাপারে তাতে কিছুই প্রমাণ হয় না।",
      ),
      draw(first - 1),
    ),
    frame(
      text("Amount 6 breaks the rule", "6-এ এসে নিয়ম ভাঙল"),
      text(
        "Greedy uses 3 coins and the best is 2. One counterexample is enough: this greedy rule is not safe for these coins.",
        "greedy নেয় 3টি, অথচ 2টিতেই হয়। একটি counterexample-ই যথেষ্ট: এই coin-গুলোর জন্য greedy নিরাপদ নয়।",
      ),
      draw(first),
      "error",
    ),
    frame(
      text("It is not a single unlucky amount", "এটি একমাত্র ব্যতিক্রমও নয়"),
      text(
        "Amount 10 fails too: 4 + 4 + 1 + 1 against 4 + 3 + 3. Between the failures greedy is right, which is how such a bug survives a few hand-made tests.",
        "10-এও ভুল: 4 + 4 + 1 + 1, অথচ 4 + 3 + 3 হলেই চলে। মাঝেরগুলোতে greedy ঠিক, আর এ কারণেই হাতে বানানো দু-চারটি test-এ এমন bug ধরা পড়ে না।",
      ),
      draw(limit),
      "error",
    ),
  ];
}

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "No. The largest-coin rule takes 4, then 1, then 1, which is three coins, while 3 + 3 needs only two. To decide in general, I first try to break the greedy rule by comparing it with brute force on small inputs. One counterexample ends the discussion. If I find none, I still need a reason, usually an exchange argument: any optimal solution can be changed to start with the greedy choice without getting worse. If I cannot prove that, but the problem splits into smaller problems that repeat, I use dynamic programming, which tries every choice and stores the results.",
    "না। সবচেয়ে বড় coin আগে নেওয়ার নিয়মে 4, তারপর 1, তারপর 1 আসে, মানে তিনটি coin। অথচ 3 + 3 নিলে লাগে দুটি। সাধারণভাবে ঠিক করতে হলে আগে নিয়মটি ভাঙার চেষ্টা করি: ছোট ছোট input-এ brute force-এর সঙ্গে মিলিয়ে দেখি। একটি counterexample পেলেই greedy বাদ। না পেলেও যুক্তি লাগবে, সাধারণত exchange argument: যেকোনো সেরা সমাধানকে বদলে greedy-র প্রথম পছন্দ দিয়ে শুরু করানো যায়, আর তাতে সমাধান খারাপ হয় না। সেটি প্রমাণ করতে না পারলে, আর সমস্যাটি যদি এমন ছোট সমস্যায় ভাঙে যেগুলো বারবার ফিরে আসে, dynamic programming নিই। সেটি সব পথ দেখে আর ফল জমা রাখে।",
  ),
  sections: [
    {
      id: "the-example",
      title: text("Coins 1, 3, 4 and the amount 6", "coin 1, 3, 4 আর পরিমাণ 6"),
      blocks: [
        {
          type: "text",
          text: text(
            "A **greedy** algorithm takes the choice that looks best right now and never goes back. Here that is the 4. The trouble is what it leaves behind: 2 is an expensive amount with these coins. **Dynamic programming** (DP) compares all possible last coins, using stored answers for smaller amounts.",
            "**Greedy** algorithm এই মুহূর্তে যেটি সবচেয়ে ভালো মনে হয় সেটিই নেয়, পরে আর ফিরে তাকায় না। এখানে সেটি 4। গোলমাল বাধে যা বাকি থাকে তা নিয়ে: এই coin-গুলো দিয়ে 2 বানানো খরচের ব্যাপার। **Dynamic programming** (DP) শেষ coin হিসেবে সবগুলোকেই যাচাই করে, আর ছোট পরিমাণের জমা রাখা উত্তর কাজে লাগায়।",
          ),
        },
        trace(
          text("Greedy, DP, and the search for a counterexample", "Greedy, DP, আর counterexample খোঁজা"),
          {
            active: text("chosen or filled in this step", "এই ধাপে নেওয়া বা ভরা হলো"),
            window: text("smaller amounts being compared", "যে ছোট পরিমাণগুলো মিলিয়ে দেখছি"),
            done: text("final answer, or a match", "চূড়ান্ত উত্তর, অথবা মিলেছে"),
            muted: text("not reached yet", "এখনো বাকি"),
            warn: text("greedy is not optimal", "greedy সেরা নয়"),
          },
          [
            { id: "greedy", label: text("Greedy on 6", "6-এ greedy"), frames: recordGreedy() },
            { id: "dp", label: text("DP on 6", "6-এ DP"), frames: recordTable() },
            { id: "search", label: text("Compare many amounts", "অনেক পরিমাণ মিলিয়ে দেখা"), frames: recordSearch() },
          ],
        ),
      ],
    },
    {
      id: "deciding",
      title: text("How to decide in general", "সাধারণভাবে কীভাবে ঠিক করবেন"),
      blocks: [
        {
          type: "text",
          text: text(
            "Greedy and DP both need **optimal substructure**: a best solution contains best solutions of its smaller parts. Greedy needs one thing more, the **greedy-choice property**: some optimal solution begins with the locally best choice. The whole question is whether you can show that second property.",
            "greedy আর DP, দুটিরই **optimal substructure** লাগে: সেরা সমাধানের ভেতরের ছোট অংশগুলোও নিজের নিজের জায়গায় সেরা। greedy-র লাগে আরও একটি জিনিস, **greedy-choice property**: অন্তত একটি সেরা সমাধান শুরু হয় ওই মুহূর্তের সেরা পছন্দটি দিয়ে। আসল প্রশ্ন হলো, এই দ্বিতীয় গুণটি আপনি দেখাতে পারেন কি না।",
          ),
        },
        {
          type: "visual",
          component: "flow",
          title: text("Greedy or DP?", "Greedy, নাকি DP?"),
          nodes: [
            {
              id: "rule",
              label: text("Greedy rule", "Greedy নিয়ম"),
              detail: text(
                "State the rule exactly: which choice, measured how, and what happens on a tie.",
                "নিয়মটি স্পষ্ট করে বলুন: কোন পছন্দ, কী দিয়ে মাপা, আর সমান হলে কী হবে।",
              ),
              col: 0,
              row: 0,
            },
            {
              id: "search",
              label: text("Try to break it", "ভাঙার চেষ্টা"),
              detail: text(
                "Compare with brute force on all small inputs. Small numbers are enough to expose most wrong rules.",
                "সব ছোট input-এ brute force-এর সঙ্গে মিলিয়ে দেখুন। বেশির ভাগ ভুল নিয়ম ছোট সংখ্যাতেই ধরা পড়ে।",
              ),
              col: 1,
              row: 0,
            },
            {
              id: "proof",
              label: text("Exchange argument", "Exchange argument"),
              detail: text(
                "Show that any optimal solution can take the greedy choice first without getting worse.",
                "দেখান যে যেকোনো সেরা সমাধানে greedy-র পছন্দটি আগে বসানো যায়, আর তাতে সমাধান খারাপ হয় না।",
              ),
              col: 2,
              row: 0,
            },
            {
              id: "greedy",
              label: text("Use greedy", "Greedy নিন"),
              detail: text(
                "Usually a sort plus one pass, with little memory.",
                "সাধারণত একবার sort আর একবার ঘুরলেই হয়, memory-ও কম লাগে।",
              ),
              col: 3,
              row: 0,
            },
            {
              id: "state",
              label: text("Smaller problems repeat?", "ছোট সমস্যা ফিরে আসে?"),
              detail: text(
                "Name what a smaller problem depends on, such as the amount left. If only a few such states exist, their answers can be stored.",
                "ছোট সমস্যাটি কিসের ওপর নির্ভর করে তা বলুন, যেমন বাকি পরিমাণ। এমন অবস্থা অল্প কয়েকটি হলে উত্তর জমা রাখা যায়।",
              ),
              col: 2,
              row: 1,
            },
            {
              id: "dp",
              label: text("Use DP", "DP নিন"),
              detail: text(
                "Try every choice in each state and store the best result.",
                "প্রতিটি অবস্থায় সব পছন্দ যাচাই করে সেরা ফলটি জমা রাখুন।",
              ),
              col: 3,
              row: 1,
            },
          ],
          edges: [
            { from: "rule", to: "search" },
            { from: "search", to: "proof", label: text("survives", "টিকল") },
            { from: "search", to: "state", label: text("breaks", "ভাঙল") },
            { from: "proof", to: "greedy", label: text("proved", "প্রমাণ হলো") },
            { from: "proof", to: "state", label: text("no proof", "প্রমাণ নেই") },
            { from: "state", to: "dp", label: text("yes", "হ্যাঁ") },
          ],
          scenarios: [
            {
              id: "coins",
              label: text("Coins 1, 3, 4", "Coin 1, 3, 4"),
              steps: [
                {
                  title: text("Rule: take the largest coin that fits", "নিয়ম: যত বড় coin আঁটে, সেটি নাও"),
                  text: text("It sounds natural, and it works for many real currencies.", "শুনতে স্বাভাবিক, আর অনেক দেশের মুদ্রায় কাজও করে।"),
                  nodes: ["rule"],
                },
                {
                  title: text("Search small amounts", "ছোট পরিমাণে খুঁজি"),
                  text: text(
                    "Brute force finds a better answer for 6 with two coins. The rule is broken, so there is nothing left to prove.",
                    "brute force 6-এর জন্য দুই coin-এর আরও ভালো উত্তর পেল। নিয়ম ভেঙে গেল, প্রমাণ করার আর কিছু নেই।",
                  ),
                  nodes: ["search"],
                  hops: [{ from: "rule", to: "search" }],
                  payload: "greedy 4+1+1, best 3+3",
                  tone: "error",
                },
                {
                  title: text("Look for repeating smaller problems", "ছোট সমস্যা ফিরে আসে কি না দেখি"),
                  text: text(
                    "After any coin, only the amount left matters. There are just 7 such amounts, 0 to 6, and different coin orders reach the same ones.",
                    "যে coin-ই নিই, এরপর শুধু বাকি পরিমাণটিই আসল। এমন পরিমাণ মোটে 7টি, 0 থেকে 6। ভিন্ন ভিন্ন ক্রমে coin নিয়েও একই পরিমাণে পৌঁছানো যায়।",
                  ),
                  nodes: ["state"],
                  hops: [{ from: "search", to: "state" }],
                },
                {
                  title: text("Use DP", "DP নিই"),
                  text: text(
                    "Each amount tries three coins, so the work is amount × coins.",
                    "প্রতিটি পরিমাণে তিনটি coin যাচাই হয়, তাই মোট কাজ পরিমাণ × coin-এর সংখ্যা।",
                  ),
                  nodes: ["dp"],
                  hops: [{ from: "state", to: "dp" }],
                  payload: "best[6] = 1 + min(best[5], best[3], best[2]) = 2",
                  tone: "success",
                },
              ],
            },
            {
              id: "meetings",
              label: text("Most meetings in one room", "এক ঘরে সবচেয়ে বেশি meeting"),
              steps: [
                {
                  title: text("Rule: take the meeting that ends first", "নিয়ম: যে meeting আগে শেষ, সেটি নাও"),
                  text: text(
                    "Then skip everything that overlaps it, and repeat.",
                    "এরপর তার সঙ্গে সময়ে ধাক্কা লাগে এমন সব বাদ দিয়ে আবার একই কাজ।",
                  ),
                  nodes: ["rule"],
                },
                {
                  title: text("The search finds nothing", "খুঁজে কিছু পাওয়া গেল না"),
                  text: text(
                    "Brute force agrees on every small input. That is encouraging, but it is not yet a proof.",
                    "সব ছোট input-এ brute force-এর সঙ্গে মিলে যায়। লক্ষণ ভালো, তবে এটি এখনো প্রমাণ নয়।",
                  ),
                  nodes: ["search"],
                  hops: [{ from: "rule", to: "search" }],
                },
                {
                  title: text("Exchange the first meeting", "প্রথম meeting-টি বদলে দেখি"),
                  text: text(
                    "Take any best schedule and replace its first meeting with the one that ends earliest. It ends no later, so nothing after it collides, and the count is the same.",
                    "যেকোনো সেরা schedule নিন, তার প্রথম meeting-এর জায়গায় সবার আগে শেষ হয় যেটি, সেটি বসান। এটি আগেরটির চেয়ে দেরিতে শেষ হয় না, তাই পরেরগুলোর সঙ্গে ধাক্কা লাগে না, সংখ্যাও একই থাকে।",
                  ),
                  nodes: ["proof"],
                  hops: [{ from: "search", to: "proof" }],
                },
                {
                  title: text("Greedy is safe", "Greedy নিরাপদ"),
                  text: text(
                    "The same argument applies to the meetings that remain, so sorting by end time and one pass is enough.",
                    "বাকি meeting-গুলোতেও একই যুক্তি খাটে। তাই শেষের সময় ধরে sort করে একবার ঘুরলেই চলে।",
                  ),
                  nodes: ["greedy"],
                  hops: [{ from: "proof", to: "greedy" }],
                  payload: "O(n log n)",
                  tone: "success",
                },
              ],
            },
          ],
        },
        {
          type: "list",
          items: [
            text(
              "**Why the exchange fails for coins 1, 3, 4.** Try to force a 4 into 3 + 3. The rest is 2, which needs 1 + 1, and the solution got worse. A failed exchange often points straight at a counterexample.",
              "**coin 1, 3, 4-এ exchange কেন খাটে না।** 3 + 3-এর মধ্যে জোর করে 4 ঢোকান। বাকি থাকে 2, যার জন্য লাগে 1 + 1, অর্থাৎ সমাধান খারাপ হলো। exchange যেখানে আটকায়, counterexample-ও প্রায়ই সেখানেই মেলে।",
            ),
            text(
              "**The same rule can be safe for other coins.** With 1, 5, 10 and 50, each coin divides the next one. Whenever smaller coins add up to at least one larger coin, some of them add up to exactly that coin and can be swapped for it, so the largest-coin rule is optimal.",
              "**অন্য coin হলে একই নিয়ম নিরাপদ হতে পারে।** 1, 5, 10 আর 50-এর বেলায় প্রতিটি coin দিয়ে পরেরটিকে ভাগ করা যায়। ছোট coin-গুলোর যোগফল বড় একটির সমান বা বেশি হলে তাদের কয়েকটি মিলে ঠিক সেই বড়টির সমান হয়। তখন সেগুলো বদলে বড়টি নেওয়া যায়, তাই বড় coin আগে নেওয়াই সেরা।",
            ),
            text(
              "**Small changes break greedy.** If each meeting has a value and you want the largest total, ending first is no longer enough, and you need DP.",
              "**শর্ত একটু বদলালেই greedy ভাঙে।** প্রতিটি meeting-এর যদি আলাদা মূল্য থাকে আর মোট মূল্য সবচেয়ে বেশি চান, তখন “আগে শেষ” নিয়মে আর হয় না, DP লাগে।",
            ),
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("Passing tests is not a proof", "test পাশ মানেই প্রমাণ নয়"),
          text: text(
            "In general, a search can only reject a rule. In an interview, say which of the two you have: “I found no counterexample” or “I can prove it”. If time is short and you have neither, DP is the safer choice, as long as its number of states fits the limits.",
            "সাধারণত ছোট input ঘেঁটে নিয়ম শুধু বাতিল করা যায়, প্রমাণ করা যায় না। ইন্টারভিউতে পরিষ্কার বলুন কোনটি আপনার হাতে আছে: “counterexample পাইনি”, নাকি “প্রমাণ করতে পারি”। সময় কম, অথচ কোনোটিই নেই? তাহলে DP-ই নিরাপদ, যদি তার অবস্থার সংখ্যা সীমার মধ্যে থাকে।",
          ),
        },
      ],
    },
    {
      id: "cost",
      title: text("What each choice costs", "কোনটিতে কত খরচ"),
      blocks: [
        {
          type: "complexity",
          rows: [
            {
              approach: text("DP over amounts", "পরিমাণ ধরে DP"),
              time: "O(A × k)",
              space: "O(A)",
              why: text(
                "For amount A and k coins, each amount tries every coin once. Correct for any set of coins. The time grows with the value of A, not with its number of digits.",
                "পরিমাণ A আর coin k-টি হলে প্রতিটি পরিমাণে সব coin একবার করে দেখা হয়। যেকোনো coin-এর জন্যই ঠিক। তবে সময় বাড়ে A-র মান অনুযায়ী, A কয় অঙ্কের তা দিয়ে নয়।",
              ),
              chosen: true,
            },
            {
              approach: text("Greedy, coins sorted", "Greedy, coin আগে থেকে সাজানো"),
              time: "O(k)",
              space: "O(1)",
              why: text(
                "Division tells how many of each coin to take. Very fast, but only correct for some sets of coins.",
                "প্রতিটি coin কয়টি নিতে হবে তা ভাগ করেই জানা যায়। খুব দ্রুত, তবে সব coin-এর জন্য ঠিক নয়।",
              ),
            },
            {
              approach: text("Brute force", "Brute force"),
              time: "O(k^A)",
              space: "O(A)",
              why: text(
                "Tries every sequence of coins and solves the same amounts again and again. Useful only as a checker for small inputs.",
                "coin-এর সব ক্রম ঘেঁটে দেখে, একই পরিমাণ বারবার হিসাব করে। শুধু ছোট input-এ মিলিয়ে দেখার কাজে লাগে।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "For {1, 3, 4} and 6, greedy gives 4 + 1 + 1 but the best is 3 + 3.",
      "{1, 3, 4} আর 6-এর বেলায় greedy দেয় 4 + 1 + 1, অথচ সেরা 3 + 3।",
    ),
    text(
      "First try to break a greedy rule on small inputs. One counterexample is enough to drop it.",
      "greedy নিয়ম পেলে আগে ছোট input-এ ভাঙার চেষ্টা করুন। বাতিল করতে একটি counterexample-ই যথেষ্ট।",
    ),
    text(
      "To trust it, show that any optimal solution can be changed to start with the greedy choice without getting worse.",
      "ভরসা করতে হলে দেখান, যেকোনো সেরা সমাধানকে খারাপ না করেই greedy-র পছন্দ দিয়ে শুরু করানো যায়।",
    ),
    text(
      "DP fits when choices affect the future but only a limited number of different states exist.",
      "এখনকার পছন্দ যদি পরের পথ বদলে দেয়, অথচ আলাদা অবস্থার সংখ্যা সীমিত থাকে, তখন DP মানায়।",
    ),
  ],
  references: cite("wiki-coin", "erickson-greedy", "stanford-161-greedy", "wiki-activity", "erickson-dp"),
};
