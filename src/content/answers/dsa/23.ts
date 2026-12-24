import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, queue, text, trace, vars } from "../builders";

type Cell = readonly [row: number, column: number];

const MAP = [
  [1, 1, 0, 0],
  [1, 0, 0, 1],
  [0, 1, 0, 1],
];
const SQUARE = [
  [1, 1],
  [1, 1],
];
const SIDES: Cell[] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const CORNERS: Cell[] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

const nameOf = ([row, column]: Cell) => `(${row}, ${column})`;
const keyOf = ([row, column]: Cell) => `${row},${column}`;

/** Land cells next to `from` in the given directions that are not marked yet. */
function newLand(grid: number[][], from: Cell, directions: Cell[], visited: Set<string>): Cell[] {
  return directions
    .map(([down, right]): Cell => [from[0] + down, from[1] + right])
    .filter((cell) => grid[cell[0]]?.[cell[1]] === 1 && !visited.has(keyOf(cell)));
}

function gridPanel(grid: number[][], markOf: (key: string) => Mark | undefined): PanelInput {
  return {
    kind: "grid",
    rowLabels: grid.map((_, row) => String(row)),
    columnLabels: grid[0].map((_, column) => String(column)),
    rows: grid.map((cells, row) =>
      cells.map((value, column) => ({ value: String(value), mark: value === 0 ? "muted" : markOf(keyOf([row, column])) })),
    ),
  };
}

/** Counts the islands with one breadth-first search per island. */
function record(grid: number[][]): FrameInput[] {
  const visited = new Set<string>();
  const waiting: Cell[] = [];
  let islands = 0;
  const panels = (current?: Cell) => {
    const inQueue = waiting.map(keyOf);
    return [
      gridPanel(grid, (key) => {
        if (current && key === keyOf(current)) return "active";
        if (inQueue.includes(key)) return "window";
        return visited.has(key) ? "done" : undefined;
      }),
      queue(text("Queue of cells to look around", "যেসব ঘরের চারপাশ দেখা বাকি"), waiting.map(keyOf), {
        window: waiting.map((_, index) => index),
      }),
      vars({ islands }),
    ];
  };

  const frames = [
    frame(
      text("Scan the map row by row", "এক এক row করে map দেখি"),
      text(
        "Water is skipped. Each land cell that is still unmarked will start a search that marks its whole island.",
        "পানির ঘর বাদ দিয়ে যাই। যে জমির ঘরে এখনো চিহ্ন নেই, সেখান থেকে খোঁজ শুরু করে পুরো দ্বীপটি চিহ্নিত করব।",
      ),
      panels(),
    ),
  ];
  for (const [row, cells] of grid.entries()) {
    for (const [column, value] of cells.entries()) {
      const start: Cell = [row, column];
      if (value === 0 || visited.has(keyOf(start))) continue;
      islands++;
      visited.add(keyOf(start));
      waiting.push(start);
      frames.push(
        frame(
          text(`Island ${islands} starts at ${nameOf(start)}`, `${nameOf(start)} থেকে দ্বীপ ${islands} শুরু`),
          text(
            `The scan reaches land that no earlier search marked, so this must be a new island. Mark ${nameOf(start)} and put it in the queue.`,
            `এমন একটি জমির ঘর পেলাম, যাতে আগের কোনো খোঁজ চিহ্ন দেয়নি। তার মানে এটি নতুন দ্বীপ। ${nameOf(start)}-কে চিহ্ন দিয়ে queue-তে রাখি।`,
          ),
          panels(),
        ),
      );
      for (let cell = waiting.shift(); cell; cell = waiting.shift()) {
        const found = newLand(grid, cell, SIDES, visited);
        const diagonal = newLand(grid, cell, CORNERS, visited).filter((corner) => !found.some((side) => keyOf(side) === keyOf(corner)));
        for (const next of found) {
          visited.add(keyOf(next));
          waiting.push(next);
        }
        const names = found.map(nameOf);
        const added =
          found.length > 0
            ? text(
                `${names.join(" and ")} ${found.length === 1 ? "is" : "are"} land next to it, so mark and queue ${found.length === 1 ? "it" : "them"}.`,
                `পাশেই জমি আছে ${names.join(" আর ")}-এ, তাই ${found.length === 1 ? "সেটিকে" : "দুটিকেই"} চিহ্ন দিয়ে queue-তে রাখি।`,
              )
            : text("It has no unmarked land beside it.", "এর পাশে চিহ্ন ছাড়া কোনো জমি নেই।");
        const corner =
          diagonal.length > 0
            ? text(
                ` ${nameOf(diagonal[0])} touches it only at a corner, so it does not belong to this island.`,
                ` ${nameOf(diagonal[0])} ছুঁয়ে আছে শুধু কোনাকুনি, তাই সেটি এই দ্বীপের অংশ নয়।`,
              )
            : text("", "");
        const complete =
          waiting.length === 0
            ? text(` The queue is empty: island ${islands} is complete.`, ` queue খালি, মানে দ্বীপ ${islands} পুরোটা দেখা শেষ।`)
            : text("", "");
        frames.push(
          frame(
            text(`Look around ${nameOf(cell)}`, `${nameOf(cell)}-এর চারপাশ দেখি`),
            text(`${added.en}${corner.en}${complete.en}`, `${added.bn}${corner.bn}${complete.bn}`),
            panels(cell),
          ),
        );
      }
    }
  }
  frames.push(
    frame(
      text(`${islands} islands`, `মোট ${islands}টি দ্বীপ`),
      text(
        `The scan started a search ${islands} times, once per island. Every land cell was queued exactly once.`,
        `পুরো map ঘুরে খোঁজ শুরু করতে হয়েছে ${islands} বার, প্রতি দ্বীপের জন্য একবার। প্রতিটি জমির ঘর queue-তে ঢুকেছে ঠিক একবার।`,
      ),
      panels(),
      "success",
    ),
  );
  return frames;
}

/** The same search with the mark placed too late: when a cell leaves the queue. */
function recordLateMark(grid: number[][]): FrameInput[] {
  const visited = new Set<string>();
  const waiting: Cell[] = [[0, 0]];
  const panels = (current?: Cell, twice?: string) => {
    const inQueue = waiting.map(keyOf);
    const at = (test: (key: string) => boolean) => inQueue.flatMap((key, index) => (test(key) ? [index] : []));
    return [
      gridPanel(grid, (key) => {
        if (key === twice) return "warn";
        if (current && key === keyOf(current)) return "active";
        if (visited.has(key)) return "done";
        return inQueue.includes(key) ? "window" : undefined;
      }),
      queue(text("Queue of cells to look around", "যেসব ঘরের চারপাশ দেখা বাকি"), inQueue, {
        window: at((key) => key !== twice),
        warn: at((key) => key === twice),
      }),
    ];
  };

  const frames = [
    frame(
      text("Queue the first cell without marking it", "চিহ্ন না দিয়েই প্রথম ঘরটি queue-তে রাখি"),
      text(
        "This version marks a cell only when it leaves the queue. Watch what happens to (1, 1), which has two neighbors.",
        "এখানে queue থেকে বের হওয়ার পর ঘরে চিহ্ন দেওয়া হয়, তার আগে নয়। (1, 1)-এর দিকে নজর রাখুন, তার পাশে দুটি ঘর আছে।",
      ),
      panels(),
    ),
  ];
  for (let cell = waiting.shift(); cell; cell = waiting.shift()) {
    const name = nameOf(cell);
    if (visited.has(keyOf(cell))) {
      frames.push(
        frame(
          text(`${name} comes out a second time`, `${name} আবার বের হলো`),
          text(
            "It is already marked, so this turn is wasted. Mark cells when they enter the queue, and no cell can be queued twice.",
            "এতে আগেই চিহ্ন আছে, তাই এবারের কাজটি পুরোই অপচয়। queue-তে ঢোকানোর সময়ই চিহ্ন দিলে কোনো ঘর দুবার ঢুকতে পারে না।",
          ),
          panels(cell, keyOf(cell)),
          "error",
        ),
      );
      continue;
    }
    visited.add(keyOf(cell));
    const found = newLand(grid, cell, SIDES, visited);
    const repeated = found.map(keyOf).find((key) => waiting.some((other) => keyOf(other) === key));
    waiting.push(...found);
    const names = found.map(nameOf);
    const [title, body] = repeated
      ? [
          text(`${names[0]} is queued twice`, `${names[0]} দুবার ঢুকে গেল`),
          text(
            `Seen from ${name}, ${names[0]} still has no mark, so it is added again although it is already waiting.`,
            `${name} থেকে দেখলে ${names[0]}-এ এখনো চিহ্ন নেই। তাই আগে থেকেই queue-তে থাকা সত্ত্বেও সেটি আবার ঢুকল।`,
          ),
        ]
      : [
          text(`Mark ${name} now`, `এখন ${name}-কে চিহ্ন দিই`),
          found.length > 0
            ? text(
                `${name} has left the queue, so it gets its mark. ${names.join(" and ")} ${found.length === 1 ? "joins" : "join"} the queue unmarked.`,
                `${name} queue থেকে বের হলো, তাই চিহ্ন পেল। ${names.join(" আর ")} queue-তে ঢুকল চিহ্ন ছাড়াই।`,
              )
            : text(
                `${name} gets its mark and adds nothing. But one more copy of it is still waiting in the queue.`,
                `${name} চিহ্ন পেল, নতুন কিছু যোগ হলো না। কিন্তু তার আরেকটি কপি এখনো queue-তে বসে আছে।`,
              ),
        ];
    frames.push(frame(title, body, panels(cell, repeated), repeated ? "error" : undefined));
  }
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Scan the grid cell by cell. When you meet land that is not marked yet, you have found a new island: add one to the count and mark everything connected to it with a breadth-first search. Each cell is handled once, so the time is O(R · C) for R rows and C columns. My version does not change the input. It keeps a separate grid of marks, so the extra memory is O(R · C), about 90,000 marks plus the queue for a 300 × 300 map.",
    "grid-এর ঘরগুলো একটি একটি করে দেখুন। চিহ্ন ছাড়া কোনো জমি পেলেই বুঝবেন নতুন দ্বীপ পাওয়া গেছে। গণনা এক বাড়ান, আর breadth-first search দিয়ে তার সঙ্গে জোড়া সব জমিতে চিহ্ন দিন। প্রতিটি ঘরের কাজ একবারই হয়, তাই R row আর C column-এর grid-এ সময় O(R · C)। আমার সমাধান input বদলায় না। চিহ্ন রাখে আলাদা একটি grid-এ, তাই বাড়তি memory O(R · C): 300 × 300 map-এর জন্য ৯০,০০০টি চিহ্ন, সঙ্গে একটি queue।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "An island is a group of land cells where you can walk from any cell to any other by stepping up, down, left or right without touching water. You only need how many groups there are, not their size or shape.",
            "দ্বীপ মানে এমন একগুচ্ছ জমির ঘর, যার এক ঘর থেকে অন্য ঘরে পানি না ছুঁয়ে হেঁটে যাওয়া যায়। হাঁটা যায় শুধু উপরে, নিচে, বাঁয়ে আর ডানে। এমন গুচ্ছ কয়টি আছে, সেটুকুই জানতে হবে। কোনটি কত বড় বা দেখতে কেমন, তা দরকার নেই।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Four directions, not eight.** Two land cells that meet only at a corner are different islands. Some versions of this problem count diagonals too, so confirm it before you code.",
              "**চার দিক, আট দিক নয়।** দুটি জমি শুধু কোনায় কোনায় ছুঁয়ে থাকলে সেগুলো আলাদা দ্বীপ। এই প্রশ্নেরই কোনো কোনো সংস্করণে কোনাকুনিও ধরা হয়, তাই code লেখার আগে জেনে নিন।",
            ),
            text(
              "**A grid is a graph in disguise.** Each land cell is a node, and neighboring land cells are joined by an edge. An island is what graph theory calls a connected component.",
              "**grid আসলে একটি graph।** প্রতিটি জমির ঘর একটি node, আর পাশাপাশি দুটি জমির মাঝে একটি edge। graph-এর ভাষায় একেকটি দ্বীপ হলো একেকটি connected component।",
            ),
            text(
              "**Up to 90,000 cells.** One pass over the grid is cheap. What can break is recursion depth, because one island may cover the entire map.",
              "**সর্বোচ্চ ৯০,০০০ ঘর।** পুরো grid একবার ঘোরা কোনো ব্যাপার নয়। ঝামেলা হতে পারে recursion-এর গভীরতায়, কারণ একটি দ্বীপই পুরো map জুড়ে থাকতে পারে।",
            ),
          ],
        },
        {
          type: "example",
          input: "1 1 0 0\n1 0 0 1\n0 1 0 1",
          output: "3",
          text: text(
            "Three cells form the island at the top left and two form the one on the right. The cell in the bottom row at column 1 stands alone, because it touches the first island only at a corner.",
            "উপরে বাঁ দিকে তিনটি ঘর মিলে একটি দ্বীপ, ডান দিকে দুটি মিলে আরেকটি। নিচের row-এর column 1-এর ঘরটি একা। প্রথম দ্বীপকে সে ছুঁয়েছে শুধু কোনাকুনি, তাই এটি আলাদা দ্বীপ।",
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
              title: text("Count each island once", "প্রতিটি দ্বীপ একবারই গুনুন"),
              text: text(
                "Counting land cells is easy. The hard part is knowing that two cells belong to the same island. So choose one cell to speak for each island: the first one your scan reaches.",
                "জমির ঘর গোনা সহজ। কঠিন হলো বোঝা, দুটি ঘর একই দ্বীপের কি না। তাই প্রতি দ্বীপের হয়ে একটি ঘরকেই ধরুন: ঘুরতে ঘুরতে যেটি সবার আগে সামনে আসে।",
              ),
            },
            {
              title: text("Mark the rest of that island", "ওই দ্বীপের বাকি ঘরে চিহ্ন দিন"),
              text: text(
                "From that first cell, visit every land cell you can reach and mark it. When the scan meets those cells later, the mark says they are already counted. This is called flood fill.",
                "প্রথম ঘরটি থেকে যত জমিতে পৌঁছানো যায়, সবগুলোতে চিহ্ন দিন। পরে ওই ঘরগুলো সামনে এলে চিহ্ন দেখেই বুঝবেন, এগুলো আগেই গোনা হয়েছে। এই কাজকে বলে flood fill।",
              ),
            },
            {
              title: text("Use a queue, not recursion", "recursion নয়, queue নিন"),
              text: text(
                "A recursive depth-first search is shorter to write. But on an all-land 300 × 300 map it can go 90,000 calls deep before it returns once, which may overflow the call stack. A queue keeps the waiting cells in ordinary memory.",
                "recursion দিয়ে depth-first search লিখলে code ছোট হয়। কিন্তু 300 × 300 map-এর পুরোটাই জমি হলে একবারও return করার আগে ৯০,০০০ call জমতে পারে, আর তাতে call stack উপচে পড়ার ভয় আছে। queue ব্যবহার করলে অপেক্ষায় থাকা ঘরগুলো সাধারণ memory-তেই থাকে।",
              ),
            },
            {
              title: text("Mark a cell when it enters the queue", "queue-তে ঢোকানোর সময়ই চিহ্ন দিন"),
              text: text(
                "If you wait until it leaves, another neighbor can add the same cell again. The second tab below shows it on a 2 × 2 map.",
                "বের হওয়া পর্যন্ত অপেক্ষা করলে অন্য কোনো পাশের ঘর থেকে একই ঘর আবার ঢুকে পড়তে পারে। নিচের দ্বিতীয় tab-এ 2 × 2 map দিয়ে ব্যাপারটি দেখানো আছে।",
              ),
            },
          ],
        },
        trace(
          text("One search per island", "প্রতি দ্বীপে একবার খোঁজ"),
          {
            active: text("looking around this cell", "এই ঘরের চারপাশ দেখা হচ্ছে"),
            window: text("waiting in the queue", "queue-তে অপেক্ষায়"),
            done: text("finished", "কাজ শেষ"),
            muted: text("water", "পানি"),
            warn: text("in the queue twice", "queue-তে দুবার"),
          },
          [
            { id: "three-islands", label: text("Three islands", "তিনটি দ্বীপ"), frames: record(MAP) },
            { id: "marked-too-late", label: text("Marking too late", "দেরিতে চিহ্ন দিলে"), frames: recordLateMark(SQUARE) },
          ],
        ),
        {
          type: "note",
          tone: "tip",
          title: text("Does it change the input?", "input কি বদলায়?"),
          text: text(
            "This solution does not. The grid is only read, and the marks live in their own R × C grid. The common alternative writes 0 over each land cell it visits. That saves the grid of marks, but the caller's map is all water afterwards. Do that only if the caller agrees. Copying the map first would cost the same memory you wanted to save.",
            "এই সমাধানে বদলায় না। grid শুধু পড়া হয়, চিহ্নগুলো থাকে আলাদা একটি R × C grid-এ। আরেকটি চেনা উপায় হলো, দেখা হয়ে গেলে জমির ঘরে 0 লিখে দেওয়া। তাতে চিহ্নের grid লাগে না, কিন্তু কাজ শেষে যিনি map দিয়েছিলেন তিনি ফেরত পান শুধু পানি। তিনি রাজি থাকলে তবেই এটি করুন। আগে map copy করে নিলে তো যে memory বাঁচাতে চেয়েছিলেন, সেটিই খরচ হয়ে গেল।",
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
              "**No rows, or rows with no cells:** return 0 before reading the first row's length.",
              "**কোনো row নেই, বা row আছে কিন্তু ঘর নেই:** প্রথম row-এর দৈর্ঘ্য পড়ার আগেই 0 return করুন।",
            ),
            text(
              "**All land:** one island, and the largest possible search. This is the input that breaks recursion.",
              "**পুরোটাই জমি:** দ্বীপ একটি, আর খোঁজটি যত বড় হওয়া সম্ভব তত বড়। recursion ভেঙে পড়ে এই input-এই।",
            ),
            text(
              "**A checkerboard:** no two land cells share a side, so every land cell is an island. A 300 × 300 board gives 45,000.",
              "**দাবার ছকের মতো map:** কোনো দুটি জমি পাশাপাশি নেই, তাই প্রতিটি জমিই একটি দ্বীপ। 300 × 300 হলে মোট ৪৫,০০০টি।",
            ),
            text(
              "**Cells on the border:** check that a neighbor is inside the grid before you read it. Otherwise you read memory that is not yours.",
              "**কিনারার ঘর:** পাশের ঘরটি grid-এর ভেতরে কি না, পড়ার আগে দেখে নিন। না হলে memory-র এমন জায়গা পড়বেন, যা আপনার নয়।",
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
              approach: text("BFS with a separate grid of marks", "আলাদা চিহ্নের grid নিয়ে BFS"),
              time: "O(R · C)",
              space: "O(R · C)",
              why: text(
                "Each cell is scanned once, and each land cell enters the queue once and checks four neighbors. The marks take R · C entries. On an all-land 300 × 300 map the queue never holds more than 300 cells. Islands with many branches can need more, so the safe bound is R · C.",
                "প্রতিটি ঘর একবার দেখা হয়। প্রতিটি জমি queue-তে একবার ঢোকে আর চারটি পাশের ঘর দেখে। চিহ্নের জন্য লাগে R · C ঘর। 300 × 300 map-এর পুরোটাই জমি হলে queue-তে একসঙ্গে ৩০০টির বেশি ঘর জমে না। তবে দ্বীপের অনেক শাখা থাকলে আরও বেশি জমতে পারে, তাই নিরাপদ সীমা R · C।",
              ),
              chosen: true,
            },
            {
              approach: text("Recursive DFS", "Recursive DFS"),
              time: "O(R · C)",
              space: "O(R · C) call stack",
              why: text(
                "The same work, but the waiting cells sit on the call stack, up to 90,000 calls deep. An explicit stack in place of recursion removes that risk.",
                "কাজ একই, তবে অপেক্ষার ঘরগুলো জমে call stack-এ, গভীরতা ৯০,০০০ পর্যন্ত হতে পারে। recursion-এর বদলে নিজের একটি stack রাখলে এই ঝুঁকি থাকে না।",
              ),
            },
            {
              approach: text("BFS that overwrites the input", "input-এর ওপর লিখে BFS"),
              time: "O(R · C)",
              space: "O(R · C) worst case",
              why: text(
                "There are no separate marks, only the queue. The input is destroyed.",
                "আলাদা চিহ্ন লাগে না, থাকে শুধু queue। কিন্তু input নষ্ট হয়ে যায়।",
              ),
            },
            {
              approach: text("Union-find", "Union-find"),
              time: "O(R · C · α)",
              space: "O(R · C)",
              why: text(
                "It joins neighboring cells into sets. α grows so slowly that it stays below 5 in practice. It is more code, and worth it when land appears over time and you need the count after each change.",
                "পাশাপাশি ঘরগুলোকে একই set-এ জোড়া দেয়। α এত ধীরে বাড়ে যে বাস্তবে 5-এর নিচেই থাকে। code বেশি লাগে। তবে জমি যদি সময়ের সঙ্গে বাড়ে আর প্রতিবার নতুন গণনা চাই, তখন এটি কাজে দেয়।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Treat a grid as a graph, and “count the groups” becomes “count connected components”.",
      "grid-কে graph হিসেবে দেখুন। তাহলে “কয়টি গুচ্ছ আছে” প্রশ্নটি হয়ে যায় “কয়টি connected component আছে”।",
    ),
    text(
      "The number of islands is the number of times the scan has to start a new search.",
      "ঘুরতে গিয়ে যতবার নতুন করে খোঁজ শুরু করতে হয়, দ্বীপ ঠিক ততটিই।",
    ),
    text(
      "Mark a cell when you add it to the queue, not when you take it out.",
      "ঘরে চিহ্ন দিন queue-তে ঢোকানোর সময়, বের করার সময় নয়।",
    ),
    text(
      "Always say whether you change the caller's data and what it costs not to.",
      "অন্যের দেওয়া data বদলাচ্ছেন কি না, আর না বদলাতে কত memory লাগছে, সবসময় বলে দিন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using Grid = std::vector<std::vector<int>>;
using Marks = std::vector<std::vector<bool>>;

// Marks every land cell that can be reached from the given one.
void markIsland(const Grid& grid, int startRow, int startCol, Marks& visited) {
    const int rows = static_cast<int>(grid.size());
    const int cols = static_cast<int>(grid[0].size());
    const std::vector<std::pair<int, int>> steps = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};

    std::queue<std::pair<int, int>> waiting;
    visited[startRow][startCol] = true;
    waiting.push({startRow, startCol});

    while (!waiting.empty()) {
        const auto [row, col] = waiting.front();
        waiting.pop();

        for (const auto& [down, right] : steps) {
            const int r = row + down;
            const int c = col + right;
            const bool inside = r >= 0 && r < rows && c >= 0 && c < cols;
            if (inside && grid[r][c] == 1 && !visited[r][c]) {
                visited[r][c] = true;  // mark now, so nobody queues it again
                waiting.push({r, c});
            }
        }
    }
}

// Counts groups of 1s connected up, down, left or right. The grid is not changed.
int countIslands(const Grid& grid) {
    if (grid.empty() || grid[0].empty()) return 0;

    const int rows = static_cast<int>(grid.size());
    const int cols = static_cast<int>(grid[0].size());
    Marks visited(rows, std::vector<bool>(cols, false));
    int islands = 0;

    for (int row = 0; row < rows; ++row) {
        for (int col = 0; col < cols; ++col) {
            if (grid[row][col] == 1 && !visited[row][col]) {
                ++islands;
                markIsland(grid, row, col, visited);
            }
        }
    }
    return islands;
}

int main() {
    const Grid grid = {
        {1, 1, 0, 0},
        {1, 0, 0, 1},
        {0, 1, 0, 1},
    };
    std::cout << countIslands(grid) << "\n";  // 3
    return 0;
}
`,
    notes: [
      text(
        "The grid is passed as `const Grid&`. That avoids a copy, and the compiler refuses any attempt to change it.",
        "grid নেওয়া হয়েছে `const Grid&` হিসেবে। এতে copy হয় না, আর ভুল করে বদলাতে গেলে compiler-ই আটকে দেয়।",
      ),
      text(
        "`std::vector<bool>` usually stores one bit per mark, so 90,000 marks need about 11 KB.",
        "`std::vector<bool>` সাধারণত প্রতিটি চিহ্ন এক bit-এ রাখে। তাই ৯০,০০০ চিহ্নের জন্য লাগে মোটামুটি 11 KB।",
      ),
      text(
        "`inside` is tested before `grid[r][c]` is read. C++ evaluates `&&` from left to right and stops at the first false part.",
        "`grid[r][c]` পড়ার আগে `inside` দেখা হয়। C++ `&&`-এর শর্তগুলো বাঁ থেকে ডানে দেখে, আর প্রথম false পেলেই থেমে যায়।",
      ),
    ],
  },
  references: cite("gfg-islands", "usaco-floodfill", "erickson-graphs"),
};
