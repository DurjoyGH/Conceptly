import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import type { FrameInput, Mark } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, queue, text, trace, vars } from "../builders";

const EMPTY = 0;
const HEALTHY = 1;
const INFECTED = 2;
const DIRECTIONS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const;

type Cell = readonly [row: number, column: number];

const nameOf = ([row, column]: Cell) => `(${row},${column})`;
const namesEn = (list: readonly Cell[]) => new Intl.ListFormat("en").format(list.map(nameOf));
const namesBn = (list: readonly Cell[]) =>
  [list.slice(0, -1).map(nameOf).join(", "), ...list.slice(-1).map(nameOf)].filter((part) => part !== "").join(" আর ");

/** Runs the multi-source BFS and records the grid once per minute. */
function record(input: readonly (readonly number[])[]): FrameInput[] {
  const grid = input.map((row) => [...row]);
  const cellsWith = (state: number): Cell[] =>
    grid.flatMap((row, r) => row.flatMap((value, c): Cell[] => (value === state ? [[r, c]] : [])));
  let wave = cellsWith(INFECTED);
  let minutes = 0;
  const frames: FrameInput[] = [];

  const show = (title: LocalizedText, body: LocalizedText, tone?: FrameInput["tone"]) => {
    const markOf = (value: number, name: string): Mark | undefined => {
      if (value === EMPTY) return "muted";
      if (value === HEALTHY) return tone === "error" ? "warn" : undefined;
      return wave.some((cell) => nameOf(cell) === name) && tone === undefined ? "active" : "done";
    };
    frames.push(
      frame(
        title,
        body,
        [
          vars({ minutes, healthy: cellsWith(HEALTHY).length }, tone === undefined && minutes > 0 ? ["minutes", "healthy"] : []),
          {
            kind: "grid",
            rows: grid.map((row, r) => row.map((value, c) => ({ value: String(value), mark: markOf(value, nameOf([r, c])) }))),
            rowLabels: grid.map((_, r) => String(r)),
            columnLabels: grid[0].map((_, c) => String(c)),
          },
          queue(text("Queue: (row, column)", "Queue: (row, column)"), wave.map(nameOf)),
        ],
        tone,
      ),
    );
  };

  show(
    text("Minute 0", "মিনিট 0"),
    wave.length === 1
      ? text(
          `The infected server ${namesEn(wave)} goes into the queue. We also count the healthy ones: ${cellsWith(HEALTHY).length}.`,
          `আক্রান্ত server ${namesBn(wave)} queue-তে ঢুকল। সুস্থ server-ও গুনে রাখলাম: ${cellsWith(HEALTHY).length}টি।`,
        )
      : text(
          `The ${wave.length} infected servers go into the queue together, because they all start spreading at the same time. Healthy servers: ${cellsWith(HEALTHY).length}.`,
          `আক্রান্ত ${wave.length}টি server একসঙ্গে queue-তে ঢুকল, কারণ সবাই একই সময়ে ছড়ানো শুরু করে। সুস্থ আছে ${cellsWith(HEALTHY).length}টি।`,
        ),
  );
  while (wave.length > 0 && cellsWith(HEALTHY).length > 0) {
    const next: Cell[] = [];
    for (const [row, column] of wave) {
      for (const [down, right] of DIRECTIONS) {
        if (grid[row + down]?.[column + right] !== HEALTHY) continue;
        grid[row + down][column + right] = INFECTED;
        next.push([row + down, column + right]);
      }
    }
    const from = wave;
    wave = next;
    if (next.length === 0) break;
    minutes += 1;
    const left = cellsWith(HEALTHY).length;
    let remark = text(`Healthy servers left: ${left}.`, `সুস্থ আছে আর ${left}টি।`);
    if (minutes === 1) {
      remark = text(
        "The queue now holds only the servers that fell in this minute.",
        "queue-তে এখন শুধু এই মিনিটে আক্রান্ত হওয়া server-ই আছে।",
      );
    } else if (left === 0) {
      remark = text(
        next.length === 1 ? "That was the last healthy one." : "Those were the last healthy ones.",
        "সুস্থ আর কেউ রইল না।",
      );
    }
    show(
      text(`Minute ${minutes}`, `মিনিট ${minutes}`),
      text(
        `${namesEn(from)} ${from.length === 1 ? "leaves" : "leave"} the queue and ${from.length === 1 ? "infects" : "infect"} ${namesEn(next)}. ${remark.en}`,
        `${namesBn(from)} queue থেকে বের হয়ে ${namesBn(next)}-কে আক্রান্ত করল। ${remark.bn}`,
      ),
    );
  }
  const left = cellsWith(HEALTHY);
  if (left.length === 0) {
    show(
      text(`Return ${minutes}`, `${minutes} return করি`),
      text(
        `No healthy server is left, so we stop at once. ${wave.length === 1 ? "One server is" : `${wave.length} servers are`} still in the queue, but processing ${wave.length === 1 ? "it" : "them"} would only add a minute that infects nobody.`,
        `সুস্থ কেউ আর নেই, তাই এখানেই থামি। queue-তে এখনো ${wave.length}টি server আছে। ${wave.length === 1 ? "সেটি" : "সেগুলো"} ধরতে গেলে শুধু একটি বাড়তি মিনিট গোনা হতো, নতুন কেউ আক্রান্ত হতো না।`,
      ),
      "success",
    );
  } else {
    show(
      text("Return -1", "-1 return করি"),
      text(
        `The queue is empty but ${left.length} healthy ${left.length === 1 ? "server remains" : "servers remain"}. No path of servers leads there, so the infection can never arrive.`,
        `queue খালি, অথচ ${left.length}টি server এখনো সুস্থ। আক্রান্ত কোনো server থেকে ওখানে যাওয়ার পথ নেই, তাই সংক্রমণ কখনো পৌঁছাবে না।`,
      ),
      "error",
    );
  }
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Use breadth-first search (BFS) that starts from every infected server at once. Put them all in a queue and count the healthy servers. Each round of the search is one minute: take out everything that is in the queue now, infect the healthy neighbors, and put those in the queue for the next round. Stop as soon as the healthy count is 0 and return the number of rounds. If the queue runs empty first, some server can never be reached, so return -1. Each cell enters the queue at most once, so time and space are O(R · C) for a grid of R rows and C columns.",
    "সব আক্রান্ত server থেকে একসঙ্গে breadth-first search (BFS) শুরু করুন। প্রথমে সবগুলোকে queue-তে রাখুন, আর সুস্থ server কয়টি তা গুনে নিন। search-এর এক একটি round মানে এক মিনিট: এই মুহূর্তে queue-তে যারা আছে তাদের বের করুন, তাদের সুস্থ প্রতিবেশীদের আক্রান্ত করুন, আর পরের round-এর জন্য queue-তে রাখুন। সুস্থ server-এর সংখ্যা 0 হওয়া মাত্র থেমে round-এর সংখ্যা return করুন। তার আগেই queue খালি হয়ে গেলে কোনো server-এ পৌঁছানো সম্ভব নয়, তাই -1। প্রতিটি ঘর বড়জোর একবার queue-তে ঢোকে। তাই R row আর C column-এর grid-এ time ও space দুটোই O(R · C)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "The infection moves one step per minute. So a healthy server falls after as many minutes as there are steps to its **nearest** infected server, walking only over servers. The answer is the largest of these distances, because the last server to fall decides when it ends.",
            "সংক্রমণ মিনিটে এক ঘর করে এগোয়। তাই একটি সুস্থ server আক্রান্ত হতে তত মিনিটই লাগে, যত ঘর দূরে তার **সবচেয়ে কাছের** আক্রান্ত server। পথটা যেতে হবে শুধু server-এর ওপর দিয়ে। এই দূরত্বগুলোর মধ্যে সবচেয়ে বড়টিই উত্তর, কারণ সবার শেষে যে আক্রান্ত হয়, সে-ই ঠিক করে কখন শেষ হবে।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Everyone spreads at the same time.** With several infected servers at the start, you cannot handle them one after another.",
              "**সবাই একই সময়ে ছড়ায়।** শুরুতে একাধিক আক্রান্ত server থাকলে একটি শেষ করে আরেকটি ধরা যাবে না।",
            ),
            text(
              "**Newly infected servers wait a minute.** A server that falls in minute 3 starts spreading in minute 4, not in the same minute.",
              "**নতুন আক্রান্ত server এক মিনিট অপেক্ষা করে।** যে server মিনিট 3-এ আক্রান্ত হলো, সে ছড়াবে মিনিট 4-এ, ওই একই মিনিটে নয়।",
            ),
            text(
              "**Only four directions.** Diagonal neighbors do not count, and empty slots block the way.",
              "**দিক মাত্র চারটি।** কোনাকুনি ঘর প্রতিবেশী নয়, আর খালি ঘর পথ আটকে দেয়।",
            ),
            text(
              "**Two special answers.** Return -1 if a healthy server can never be reached, and 0 if there was no healthy server to begin with.",
              "**দুটি বিশেষ উত্তর।** কোনো সুস্থ server-এ কখনো পৌঁছানো না গেলে -1। আর শুরু থেকেই সুস্থ server না থাকলে 0।",
            ),
          ],
        },
        {
          type: "example",
          input: "[[1, 0, 2],\n [1, 1, 1],\n [0, 1, 1]]",
          output: "4",
          text: text(
            "The top left server is only two cells from the infected one, but the empty slot between them blocks that way. The infection has to go around through the middle row, which takes 4 minutes.",
            "উপরের বাঁ কোনার server-টি আক্রান্তটির মাত্র দুই ঘর দূরে, কিন্তু মাঝের খালি ঘরটি পথ আটকে রেখেছে। সংক্রমণকে তাই মাঝের row দিয়ে ঘুরে আসতে হয়, আর তাতে লাগে 4 মিনিট।",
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
              title: text("Simulate it as described", "প্রশ্নে যেমন বলা, সেভাবেই চালান"),
              text: text(
                "Every minute, scan the whole grid and infect the neighbors of every infected server. This works if you keep new infections apart until the minute ends. But a long winding path can need about R · C / 2 minutes, and each one scans R · C cells.",
                "প্রতি মিনিটে পুরো grid ঘুরে প্রতিটি আক্রান্ত server-এর প্রতিবেশীদের আক্রান্ত করুন। মিনিট শেষ না হওয়া পর্যন্ত নতুনদের আলাদা রাখলে উত্তর ঠিকই আসবে। কিন্তু পথ আঁকাবাঁকা আর লম্বা হলে প্রায় R · C / 2 মিনিট লাগতে পারে, আর প্রতি মিনিটেই দেখতে হয় R · C ঘর।",
              ),
            },
            {
              title: text("Notice who does the work", "আসলে কাজ করছে কারা?"),
              text: text(
                "A server that fell long ago has already infected all its neighbors. Only the ones that fell in the **last** minute can still infect someone. Remember just those and you never need to scan again.",
                "অনেক আগে যে আক্রান্ত হয়েছে, তার প্রতিবেশীরা আগেই আক্রান্ত। নতুন কাউকে ধরতে পারে শুধু **গত মিনিটে** আক্রান্ত হওয়া server-গুলো। শুধু ওদের মনে রাখলেই আর পুরো grid ঘুরতে হয় না।",
              ),
            },
            {
              title: text("Recognize BFS", "এটিই BFS"),
              text: text(
                "Processing things in waves, nearest first, is exactly what BFS does with a queue. It reaches every cell by a shortest path. Depth-first search does not: it may arrive by a long detour first and has to correct itself later.",
                "কাছেরগুলো আগে, দূরেরগুলো পরে, এভাবে ঢেউয়ের মতো এগোনোই BFS, আর তার হাতিয়ার queue। এতে প্রতিটি ঘরে সবচেয়ে ছোট পথেই পৌঁছানো যায়। depth-first search-এ সেই নিশ্চয়তা নেই। সে আগে লম্বা পথ ঘুরে পৌঁছাতে পারে, পরে আবার সময় শুধরে নিতে হয়।",
              ),
            },
            {
              title: text("Start from all sources together", "সব উৎস থেকে একসঙ্গে শুরু করুন"),
              text: text(
                "Put every infected server in the queue before the first round. Imagine one hidden server connected to all of them: an ordinary BFS from it would have exactly this queue after its first step. So each cell is reached from its nearest source, with no extra work.",
                "প্রথম round-এর আগেই সব আক্রান্ত server queue-তে রাখুন। ভাবুন, একটি অদৃশ্য server এদের সবার সঙ্গে যুক্ত। সেখান থেকে সাধারণ BFS চালালে প্রথম ধাপের পর queue ঠিক এমনই দেখাত। তাই প্রতিটি ঘরে পৌঁছায় তার সবচেয়ে কাছের উৎসটিই, বাড়তি কিছু করতে হয় না।",
              ),
            },
            {
              title: text("Count rounds, and count the healthy", "round গুনুন, সুস্থ server-ও গুনুন"),
              text: text(
                "At the start of a round, note the queue's size and take out exactly that many. That is one minute. Lower the healthy count with each infection. When it reaches 0 you know you are done, and if it never does you know the answer is -1.",
                "round-এর শুরুতে queue-তে কয়টি আছে দেখে নিন, ঠিক ততগুলোই বের করুন। এটাই এক মিনিট। কেউ আক্রান্ত হলে সুস্থের সংখ্যা এক কমান। সংখ্যাটি 0 হলে কাজ শেষ, আর কখনো 0 না হলে উত্তর -1।",
              ),
            },
          ],
        },
        trace(
          text("The infection, minute by minute", "মিনিট ধরে ধরে সংক্রমণ"),
          {
            active: text("infected most recently, now in the queue", "সবশেষে আক্রান্ত, এখন queue-তে"),
            done: text("infected earlier", "আগে আক্রান্ত"),
            muted: text("empty slot", "খালি ঘর"),
            warn: text("healthy, never reached", "সুস্থ, কখনো পৌঁছানো যায়নি"),
          },
          [
            {
              id: "sample",
              label: text("The sample", "প্রশ্নের উদাহরণ"),
              frames: record([
                [1, 0, 2],
                [1, 1, 1],
                [0, 1, 1],
              ]),
            },
            {
              id: "several",
              label: text("Several at the start", "শুরুতেই একাধিক"),
              frames: record([
                [2, 1, 1, 1, 0],
                [0, 1, 0, 1, 1],
                [1, 1, 1, 0, 2],
              ]),
            },
            {
              id: "unreachable",
              label: text("Never reached", "পৌঁছানো যায় না"),
              frames: record([
                [2, 1, 0, 1],
                [1, 0, 1, 1],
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
              "**No healthy servers:** `[[0, 2]]` and `[[0]]` both return 0. Nothing is left to infect, so no time passes. This holds even when there are no infected servers either.",
              "**সুস্থ server নেই:** `[[0, 2]]` আর `[[0]]` দুটোতেই উত্তর 0। আক্রান্ত হওয়ার মতো কেউ নেই, তাই সময়ও লাগে না। আক্রান্ত server একটিও না থাকলেও একই কথা।",
            ),
            text(
              "**Healthy but no infected:** `[[1, 1]]` returns -1. The queue is empty from the start, so the same final check covers it.",
              "**সুস্থ আছে, আক্রান্ত নেই:** `[[1, 1]]`-এর উত্তর -1। queue শুরু থেকেই খালি, তাই শেষের একই পরীক্ষাতেই এটি ধরা পড়ে।",
            ),
            text(
              "**One minute too many:** after the last infection the queue is not empty. A loop that only checks the queue runs once more and returns 5 for the sample. Checking the healthy count as well prevents this.",
              "**এক মিনিট বেশি গোনা:** শেষ server আক্রান্ত হওয়ার পরও queue খালি থাকে না। loop যদি শুধু queue দেখে, তাহলে আরও একবার ঘুরবে, উদাহরণে উত্তর আসবে 5। সুস্থের সংখ্যাও দেখলে এই ভুল হয় না।",
            ),
            text(
              "**Mark on entry:** set a cell to 2 when you put it in the queue, not when you take it out. Otherwise two neighbors can both add it, and the healthy count drops twice for one server.",
              "**queue-তে ঢোকানোর সময়ই চিহ্ন দিন:** ঘরটির মান তখনই 2 করুন, বের করার সময় নয়। দেরি করলে দুই প্রতিবেশী একই ঘর দুবার queue-তে ঢোকাতে পারে, আর একটি server-এর জন্য সুস্থের সংখ্যা দুবার কমে যাবে।",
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
            "R is the number of rows and C the number of columns.",
            "R হলো row-এর সংখ্যা, C হলো column-এর সংখ্যা।",
          ),
        },
        {
          type: "complexity",
          rows: [
            {
              approach: text("BFS from all infected servers", "সব আক্রান্ত server থেকে একসঙ্গে BFS"),
              time: "O(R · C)",
              space: "O(R · C)",
              why: text(
                "Each cell enters the queue at most once and looks at 4 neighbors. If every server is infected at the start, the queue holds the whole grid.",
                "প্রতিটি ঘর বড়জোর একবার queue-তে ঢোকে, আর দেখে ৪টি প্রতিবেশী। শুরুতেই সব server আক্রান্ত হলে পুরো grid-ই queue-তে থাকে।",
              ),
              chosen: true,
            },
            {
              approach: text("A separate BFS from each infected server", "প্রতিটি আক্রান্ত server থেকে আলাদা BFS"),
              time: "O(s · R · C)",
              space: "O(R · C)",
              why: text(
                "s is the number of infected servers at the start. You keep the smallest distance for each cell, and most of the work is repeated.",
                "s হলো শুরুতে আক্রান্ত server-এর সংখ্যা। প্রতিটি ঘরের সবচেয়ে ছোট দূরত্বটি রাখতে হয়, আর বেশির ভাগ কাজই হয় বারবার।",
              ),
            },
            {
              approach: text("Scan the grid every minute", "প্রতি মিনিটে পুরো grid দেখা"),
              time: "O((R · C)²)",
              space: "O(1)",
              why: text(
                "The worst case is a snake-shaped path. O(1) space needs a trick, such as writing the minute of infection into the cells of the input.",
                "সবচেয়ে খারাপ হয় সাপের মতো আঁকাবাঁকা পথে। O(1) space পেতে একটি কৌশল লাগে, যেমন কে কোন মিনিটে আক্রান্ত হলো তা input grid-এই লিখে রাখা।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "“Spreads one step at a time” means shortest distance in steps, and that means BFS.",
      "“প্রতি ধাপে এক ঘর ছড়ায়” মানে ধাপ গুনে সবচেয়ে ছোট দূরত্ব, আর তার মানে BFS।",
    ),
    text(
      "For several starting points, put them all in the queue first. The cost stays that of one BFS.",
      "শুরুর জায়গা একাধিক হলে সবগুলোকে আগে queue-তে রাখুন। খরচ একটি BFS-এর সমানই থাকে।",
    ),
    text(
      "One full pass over the current queue is one minute.",
      "এই মুহূর্তের queue পুরোটা একবার শেষ করা মানে এক মিনিট।",
    ),
    text(
      "A count of what is left tells you both when to stop and whether to return -1.",
      "কয়টি বাকি আছে, সেই সংখ্যাই বলে দেয় কখন থামবেন আর কখন -1 return করবেন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <array>
#include <cstddef>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

enum Slot { kEmpty = 0, kHealthy = 1, kInfected = 2 };

// The grid is taken by value, because the search marks infected servers in it.
int minutesUntilAllInfected(std::vector<std::vector<int>> grid) {
    const int rows = static_cast<int>(grid.size());
    const int columns = rows == 0 ? 0 : static_cast<int>(grid[0].size());

    std::queue<std::pair<int, int>> spreading;  // infected in the previous minute
    int healthy = 0;
    for (int row = 0; row < rows; ++row) {
        for (int column = 0; column < columns; ++column) {
            if (grid[row][column] == kInfected) spreading.push({row, column});
            if (grid[row][column] == kHealthy) ++healthy;
        }
    }

    const std::array<std::pair<int, int>, 4> directions = {{{-1, 0}, {1, 0}, {0, -1}, {0, 1}}};
    int minutes = 0;
    while (healthy > 0 && !spreading.empty()) {
        ++minutes;
        // Only the servers that are in the queue now can spread during this minute.
        for (std::size_t left = spreading.size(); left > 0; --left) {
            const auto [row, column] = spreading.front();
            spreading.pop();
            for (const auto& [down, right] : directions) {
                const int r = row + down;
                const int c = column + right;
                const bool inside = r >= 0 && r < rows && c >= 0 && c < columns;
                if (!inside || grid[r][c] != kHealthy) continue;
                grid[r][c] = kInfected;
                --healthy;
                spreading.push({r, c});
            }
        }
    }
    return healthy == 0 ? minutes : -1;
}

int main() {
    std::cout << minutesUntilAllInfected({{1, 0, 2}, {1, 1, 1}, {0, 1, 1}}) << "\n";  // 4
    return 0;
}
`,
    notes: [
      text(
        "`left` is set once, before the inner loop starts. The queue grows while we work, so reading its size again would mix this minute with the next.",
        "`left`-এর মান নেওয়া হয় একবারই, ভেতরের loop শুরুর আগে। কাজের মাঝেই queue বড় হতে থাকে। বারবার size পড়লে এই মিনিট আর পরের মিনিট মিশে যাবে।",
      ),
      text(
        "Copying the grid costs O(R · C) memory but leaves the caller's data alone. If changing the input is allowed, pass a reference instead.",
        "grid copy করতে O(R · C) memory লাগে, তবে যে function-টি ডেকেছে তার data অক্ষত থাকে। input বদলানোর অনুমতি থাকলে reference নিন।",
      ),
      text(
        "When some server is unreachable, `minutes` also counts a last round that infects nobody. That does no harm, because the function returns -1 then.",
        "কোনো server-এ পৌঁছানো না গেলে `minutes`-এ শেষের একটি ফাঁকা round-ও যোগ হয়। তাতে ক্ষতি নেই, কারণ তখন -1-ই return হয়।",
      ),
    ],
  },
  references: cite("mit-lec9-bfs", "gfg-rotten", "cpalgo-bfs", "tih-graph"),
};
