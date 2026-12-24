import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, queue, stack, text, trace, vars, type Marks } from "../builders";

/** A small undirected graph. Neighbors are listed, and visited, in alphabetical order. */
const NEIGHBORS: Record<string, string[]> = {
  A: ["B", "C"],
  B: ["A", "D", "E"],
  C: ["A", "F"],
  D: ["B"],
  E: ["B", "F"],
  F: ["C", "E"],
};
const POSITIONS: Record<string, [x: number, y: number]> = {
  A: [50, 0],
  B: [22, 50],
  C: [82, 50],
  D: [0, 100],
  E: [44, 100],
  F: [82, 100],
};
const NODES = Object.keys(NEIGHBORS);
const EDGES = NODES.flatMap((from) => NEIGHBORS[from].filter((to) => from < to).map((to) => [from, to] as const));

interface GraphView {
  current?: string;
  waiting: readonly string[];
  finished: readonly string[];
  /** Child to parent, for every node discovered so far. */
  parents: ReadonlyMap<string, string>;
  /** Edges between a node and the source, once the node is discovered. */
  depth: ReadonlyMap<string, number>;
}

function graphPanel({ current, waiting, finished, parents, depth }: GraphView): PanelInput {
  const markOf = (node: string) => {
    if (node === current) return { mark: "active" as const };
    if (waiting.includes(node)) return { mark: "window" as const };
    return finished.includes(node) ? { mark: "done" as const } : {};
  };
  return {
    kind: "graph",
    nodes: NODES.map((node) => {
      const [x, y] = POSITIONS[node];
      const steps = depth.get(node);
      return { id: node.toLowerCase(), value: node, x, y, ...markOf(node), ...(steps !== undefined && { note: String(steps) }) };
    }),
    edges: EDGES.map(([from, to]) => ({
      from: from.toLowerCase(),
      to: to.toLowerCase(),
      ...((parents.get(to) === from || parents.get(from) === to) && { mark: "done" as const }),
    })),
  };
}

const joinEn = (items: readonly string[]) => items.join(" and ");
const joinBn = (items: readonly string[]) => items.join(" আর ");

function recordBfs(source: string): FrameInput[] {
  const waiting = [source];
  const visited: string[] = [];
  const parents = new Map<string, string>();
  const depth = new Map([[source, 0]]);
  const state = (current: string | undefined, added: readonly string[]) => {
    const marks: Marks = { active: added.map((node) => waiting.indexOf(node)) };
    return [
      graphPanel({ current, waiting, finished: visited, parents, depth }),
      queue(text("Queue: found, not visited yet", "Queue: পাওয়া গেছে, এখনো যাইনি"), waiting, marks),
      vars({ visited: visited.join(" ") || "–" }, current ? ["visited"] : []),
    ];
  };

  const frames = [
    frame(
      text(`Put ${source} in the queue`, `${source}-কে queue-তে রাখি`),
      text(
        `We start at ${source}. The small number in a node is how many edges the search used to reach it.`,
        `শুরু ${source} থেকে। node-এর ভেতরের ছোট সংখ্যাটি বলছে, এই খোঁজায় সেখানে পৌঁছাতে কয়টি edge লেগেছে।`,
      ),
      state(undefined, [source]),
    ),
  ];
  while (waiting.length > 0) {
    const node = waiting.shift() ?? source;
    const steps = depth.get(node) ?? 0;
    const added = NEIGHBORS[node].filter((neighbor) => !depth.has(neighbor));
    for (const neighbor of added) {
      depth.set(neighbor, steps + 1);
      parents.set(neighbor, node);
      waiting.push(neighbor);
    }
    visited.push(node);
    frames.push(
      frame(
        text(`Visit ${node}`, `${node}-এ যাই`),
        added.length === 0
          ? text(
              `${node} comes from the front of the queue. All its neighbors were already found, so nothing is added.`,
              `queue-র সামনে থেকে এল ${node}। এর সব neighbor আগেই পাওয়া গেছে, তাই নতুন কিছু যোগ হলো না।`,
            )
          : text(
              `${node} comes from the front of the queue. Its new ${added.length === 1 ? "neighbor" : "neighbors"} ${joinEn(added)} ${added.length === 1 ? "goes" : "go"} to the back, ${steps + 1} ${steps === 0 ? "edge" : "edges"} from ${source}.`,
              `queue-র সামনে থেকে এল ${node}। এর নতুন neighbor ${joinBn(added)} গেল একদম পেছনে, ${source} থেকে ${steps + 1} edge দূরে।`,
            ),
        state(node, added),
      ),
    );
  }
  frames.push(
    frame(
      text("Closest nodes first", "কাছের node আগে"),
      text(
        `The order is ${visited.join(", ")}: distance 0, then 1, then 2. So each number is the shortest distance from ${source}.`,
        `ক্রমটি হলো ${visited.join(", ")}: আগে দূরত্ব 0, তারপর 1, তারপর 2। তাই প্রতিটি সংখ্যাই ${source} থেকে সবচেয়ে কম দূরত্ব।`,
      ),
      state(undefined, []),
      "success",
    ),
  );
  return frames;
}

function recordDfs(source: string): FrameInput[] {
  const path: string[] = [];
  const visited: string[] = [];
  const parents = new Map<string, string>();
  const depth = new Map<string, number>();
  const frames: FrameInput[] = [];
  const state = (current?: string) => [
    graphPanel({ current, waiting: path, finished: visited, parents, depth }),
    stack(text("Call stack", "Call stack"), path, { active: current ? [path.indexOf(current)] : [] }),
    vars({ visited: visited.join(" ") }, current === visited.at(-1) ? ["visited"] : []),
  ];

  const visit = (node: string) => {
    depth.set(node, path.length);
    path.push(node);
    visited.push(node);
    const parent = parents.get(node);
    const steps = path.length - 1;
    frames.push(
      frame(
        text(`Visit ${node}`, `${node}-এ যাই`),
        parent === undefined
          ? text(
              `Start at ${node}. The stack holds the path we are on. We will follow the first unvisited neighbor each time.`,
              `শুরু ${node} থেকে। stack-এ থাকে আমরা এখন যে পথে আছি সেটি। প্রতিবার প্রথম যে neighbor-এ যাওয়া হয়নি, সেখানে যাব।`,
            )
          : text(
              `${node} is the first unvisited neighbor of ${parent}, so go there at once. The path is now ${steps} ${steps === 1 ? "edge" : "edges"} long.`,
              `${parent}-এর যে neighbor-এ এখনো যাইনি, তার প্রথমটি ${node}। তাই দেরি না করে সেখানেই যাই। পথ এখন ${steps} edge লম্বা।`,
            ),
        state(node),
      ),
    );
    for (const neighbor of NEIGHBORS[node]) {
      if (visited.includes(neighbor)) continue;
      parents.set(neighbor, node);
      visit(neighbor);
    }
    path.pop();
    if (parent !== undefined && visited.length < NODES.length) {
      frames.push(
        frame(
          text(`Dead end, back to ${parent}`, `পথ শেষ, ${parent}-এ ফিরি`),
          text(
            `${node} has no unvisited neighbor, so it leaves the stack. ${parent} is on top again and tries its next neighbor.`,
            `${node}-এর আর কোনো নতুন neighbor নেই, তাই সে stack থেকে বেরিয়ে গেল। আবার উপরে ${parent}, সে এবার পরের neighbor দেখবে।`,
          ),
          state(parent),
        ),
      );
    }
  };
  visit(source);

  const last = visited.at(-1) ?? source;
  frames.push(
    frame(
      text("One branch at a time", "একবারে একটি পথ"),
      text(
        `The order is ${visited.join(", ")}. DFS reached ${last} through ${depth.get(last)} edges, although ${source} and ${last} are neighbors. It finds a path, not the shortest one.`,
        `ক্রমটি হলো ${visited.join(", ")}। ${source} আর ${last} পাশাপাশি, তবু DFS ${last}-এ পৌঁছেছে ${depth.get(last)}টি edge ঘুরে। সে একটি পথ পায়, সবচেয়ে ছোটটি নয়।`,
      ),
      state(),
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Breadth-first search (BFS) visits nodes level by level: all neighbors first, then their neighbors. It uses a queue. Depth-first search (DFS) follows one path as far as it can, then backs up. It uses a stack, usually the call stack through recursion. Both take O(V + E) time with adjacency lists. BFS memory grows with the widest level, DFS memory with the longest path, and both also need a visited set. Use BFS for shortest paths in unweighted graphs and for the nearest match. Use DFS for cycles, topological order, backtracking and anything about whole subtrees.",
    "Breadth-first search (BFS) level ধরে এগোয়: আগে সব neighbor, তারপর তাদের neighbor। এতে লাগে queue। Depth-first search (DFS) একটি পথ ধরে যত দূর পারে যায়, তারপর ফিরে আসে। এতে লাগে stack, সাধারণত recursion-এর call stack। adjacency list থাকলে দুটিরই time O(V + E)। BFS-এর memory নির্ভর করে সবচেয়ে চওড়া level-এর ওপর, DFS-এর সবচেয়ে লম্বা পথের ওপর। দুটিতেই একটি visited set-ও লাগে। unweighted graph-এ shortest path বা সবচেয়ে কাছের কিছু খুঁজতে BFS নিন। cycle, topological order, backtracking আর পুরো subtree নিয়ে কাজে DFS নিন।",
  ),
  sections: [
    {
      id: "order",
      title: text("Traversal order on the same graph", "একই graph-এ দুজনের চলার ক্রম"),
      blocks: [
        {
          type: "text",
          text: text(
            "Watch when C is visited. It is a direct neighbor of the start node A. BFS reaches it third. DFS reaches it last, after going all the way around.",
            "C-তে কখন যাওয়া হয়, সেটি খেয়াল করুন। C হলো শুরুর node A-র একদম পাশের neighbor। BFS সেখানে যায় তিন নম্বরে। DFS যায় সবার শেষে, পুরোটা ঘুরে এসে।",
          ),
        },
        trace(
          text("BFS and DFS from A", "A থেকে BFS আর DFS"),
          {
            active: text("being visited, or just added", "এখন এখানে, বা এইমাত্র যোগ হলো"),
            window: text("in the queue, or on the current path", "queue-তে, বা এখনকার পথে"),
            done: text("visited, and the edges that were used", "যাওয়া হয়েছে, আর যে edge ধরে যাওয়া হলো"),
          },
          [
            { id: "bfs", label: text("BFS with a queue", "queue দিয়ে BFS"), frames: recordBfs("A") },
            { id: "dfs", label: text("DFS with a stack", "stack দিয়ে DFS"), frames: recordDfs("A") },
          ],
        ),
        {
          type: "text",
          text: text(
            "The exact order also depends on how each node lists its neighbors. Here they are alphabetical. Another order gives another valid BFS or DFS.",
            "ঠিক কোন ক্রমে যাওয়া হবে, তা প্রতিটি node-এর neighbor-গুলো কীভাবে সাজানো তার ওপরও নির্ভর করে। এখানে বর্ণক্রমে সাজানো। অন্যভাবে সাজালে অন্য একটি ক্রম হবে, সেটিও সঠিক BFS বা DFS।",
          ),
        },
      ],
    },
    {
      id: "structure",
      title: text("Queue or stack in code", "code-এ queue আর stack"),
      blocks: [
        {
          type: "code",
          language: "cpp",
          title: text("BFS with a queue, DFS with recursion", "queue দিয়ে BFS, recursion দিয়ে DFS"),
          code: `using Graph = std::vector<std::vector<int>>;  // adjacency lists

std::vector<int> bfsDistances(const Graph& graph, int source) {
    std::vector<int> distance(graph.size(), -1);  // -1 also means "not seen"
    std::queue<int> waiting;
    distance[source] = 0;
    waiting.push(source);
    while (!waiting.empty()) {
        const int node = waiting.front();
        waiting.pop();
        for (int next : graph[node]) {
            if (distance[next] != -1) continue;
            distance[next] = distance[node] + 1;  // mark when it enters the queue
            waiting.push(next);
        }
    }
    return distance;
}

void dfs(const Graph& graph, int node, std::vector<bool>& visited) {
    visited[node] = true;
    for (int next : graph[node]) {
        if (!visited[next]) dfs(graph, next, visited);
    }
}`,
        },
        {
          type: "list",
          items: [
            text(
              "**Always mark visited nodes.** A graph can contain cycles, and without marks the search may never end. A tree has no cycles, so there you only need to avoid going back to the parent.",
              "**যেখানে গেছেন, চিহ্ন দিয়ে রাখুন।** graph-এ cycle থাকতে পারে, চিহ্ন না থাকলে খোঁজা হয়তো কোনোদিন শেষই হবে না। tree-তে cycle নেই, সেখানে শুধু parent-এ ফিরে না গেলেই চলে।",
            ),
            text(
              "**In BFS, mark a node when it enters the queue.** If you mark it only when it leaves, several neighbors can add the same node, and the queue fills with copies.",
              "**BFS-এ node queue-তে ঢোকার সময়ই চিহ্ন দিন।** বের হওয়ার সময় দিলে কয়েকটি neighbor একই node বারবার যোগ করতে পারে, queue ভরে যায় একই জিনিসে।",
            ),
            text(
              "**Replacing the queue with a stack in this BFS is not enough.** It still visits every reachable node, but the order may not be a true DFS order. For that, an iterative DFS marks a node when it is popped.",
              "**এই BFS-এর queue বদলে stack বসালেই DFS হয়ে যায় না।** তাতেও যেসব node-এ পৌঁছানো যায়, সবগুলোতেই যাওয়া হয়, কিন্তু ক্রমটি আসল DFS-এর না-ও হতে পারে। iterative DFS-এ তাই চিহ্ন দিতে হয় node-টি pop হওয়ার সময়।",
            ),
          ],
        },
      ],
    },
    {
      id: "memory",
      title: text("Memory: width against depth", "Memory: চওড়া বনাম গভীর"),
      blocks: [
        {
          type: "text",
          text: text(
            "Both need O(V) for the visited marks in a general graph. The difference is in what waits: the BFS queue holds up to about a whole level, while the recursive DFS stack holds one path.",
            "সাধারণ graph-এ visited চিহ্ন রাখতে দুটিতেই O(V) লাগে। তফাত হলো অপেক্ষায় কী থাকে: BFS-এর queue-তে থাকতে পারে প্রায় পুরো একটি level, আর recursive DFS-এর stack-এ থাকে একটিমাত্র পথ।",
          ),
        },
        {
          type: "table",
          caption: text("Most nodes waiting at one time", "একসঙ্গে সবচেয়ে বেশি কতটি node অপেক্ষায় থাকে"),
          headers: [text("Shape", "আকৃতি"), text("BFS queue", "BFS queue"), text("DFS call stack", "DFS call stack")],
          rows: [
            [
              text("Binary tree with all 20 levels full, about 1 million nodes", "binary tree, 20টি level-ই ভরা, প্রায় ১০ লাখ node"),
              text("524,288, the whole last level", "524,288, শেষ level-এর সবাই"),
              text("20, one path from the root", "20, root থেকে একটি পথ"),
            ],
            [
              text("One long chain of 1 million nodes", "১০ লাখ node-এর একটি লম্বা শিকল"),
              text("1", "1"),
              text("1,000,000, likely a stack overflow", "1,000,000, stack overflow হওয়ারই কথা"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "So “DFS uses less memory” is true for wide, shallow graphs and false for long, thin ones. The worst case is O(V) for both. When the depth may be large, write DFS with your own stack. If that stack stores every neighbor and marks on pop, it can grow to O(E) entries.",
            "তাই “DFS-এ memory কম লাগে” কথাটি চওড়া আর অগভীর graph-এ ঠিক, লম্বা সরু graph-এ ভুল। worst case দুটিরই O(V)। গভীরতা বেশি হতে পারে মনে হলে নিজের stack দিয়ে DFS লিখুন। সেই stack-এ সব neighbor রেখে pop-এর সময় চিহ্ন দিলে তাতে O(E) পর্যন্ত জিনিস জমতে পারে।",
          ),
        },
      ],
    },
    {
      id: "choosing",
      title: text("Which problems suit each one", "কোন সমস্যায় কোনটি"),
      blocks: [
        {
          type: "table",
          caption: text("Pick by what the question asks", "প্রশ্ন কী চাইছে দেখে বাছুন"),
          headers: [text("Problem", "সমস্যা"), text("Use", "নিন"), text("Why", "কারণ")],
          rows: [
            [
              text("Fewest steps, unweighted shortest path", "সবচেয়ে কম ধাপ, unweighted shortest path"),
              text("BFS", "BFS"),
              text("The first time it reaches a node, it used the fewest edges", "প্রথমবার যখন কোনো node-এ পৌঁছায়, সবচেয়ে কম edge ধরেই পৌঁছায়"),
            ],
            [
              text("Nearest exit, level order, spreading from many sources", "সবচেয়ে কাছের exit, level order, একসঙ্গে অনেক জায়গা থেকে ছড়ানো"),
              text("BFS", "BFS"),
              text("It moves outward one distance at a time", "প্রতিবার ঠিক এক ধাপ করে বাইরের দিকে ছড়ায়"),
            ],
            [
              text("Cycle in a directed graph, topological order", "directed graph-এ cycle, topological order"),
              text("DFS", "DFS"),
              text("The path on the stack shows a cycle, and the finishing order reversed is a topological order", "stack-এ থাকা পথ দেখেই cycle ধরা যায়। আর শেষ হওয়ার ক্রম উল্টে দিলে topological order মেলে"),
            ],
            [
              text("Puzzles, permutations, tree height", "puzzle, permutation, tree-র height"),
              text("DFS", "DFS"),
              text("It finishes one choice or one subtree completely before the next", "একটি সিদ্ধান্ত বা একটি subtree পুরো শেষ করে তবেই পরেরটিতে যায়"),
            ],
            [
              text("Is it reachable? Connected components, flood fill", "পৌঁছানো যায় কি? Connected component, flood fill"),
              text("Either", "যেকোনোটি"),
              text("You may have to visit everything anyway, so order does not matter", "এমনিতেই হয়তো সবখানে যেতে হবে, তাই ক্রমে কিছু আসে যায় না"),
            ],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("Shortest means fewest edges", "shortest মানে সবচেয়ে কম edge"),
          text: text(
            "BFS gives the shortest path only when every edge costs the same. If one road takes 1 minute and another takes 30, fewer edges can still be slower. Use Dijkstra's algorithm there, as long as no weight is negative.",
            "সব edge-এর খরচ সমান হলে তবেই BFS shortest path দেয়। এক রাস্তায় 1 মিনিট আর আরেক রাস্তায় 30 মিনিট লাগলে কম edge-এর পথও ধীর হতে পারে। তখন Dijkstra-র algorithm নিন, যদি কোনো weight ঋণাত্মক না হয়।",
          ),
        },
        {
          type: "text",
          text: text(
            "These are habits, not strict rules. Topological order can also be found with a queue, by repeatedly removing nodes that nothing points to (Kahn's algorithm).",
            "এগুলো অভ্যাস, বাঁধাধরা নিয়ম নয়। যেমন topological order queue দিয়েও বের করা যায়: যে node-এর দিকে কোনো edge আসছে না, বারবার তাকে সরিয়ে নিতে হয় (Kahn's algorithm)।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "BFS uses a queue and goes level by level. DFS uses a stack and goes path by path.",
      "BFS queue নিয়ে level ধরে এগোয়। DFS stack নিয়ে একেকটি পথ ধরে এগোয়।",
    ),
    text(
      "Both take O(V + E) time with adjacency lists.",
      "adjacency list থাকলে দুটিরই time O(V + E)।",
    ),
    text(
      "BFS memory follows the width of the graph, DFS memory follows its depth.",
      "BFS-এর memory graph কতটা চওড়া তার ওপর, DFS-এর memory কতটা গভীর তার ওপর নির্ভর করে।",
    ),
    text(
      "Only BFS guarantees a shortest path, and only when all edges cost the same.",
      "দুটির মধ্যে shortest path-এর নিশ্চয়তা দেয় শুধু BFS, তাও যদি সব edge-এর খরচ সমান হয়।",
    ),
  ],
  references: cite("mit-lec9-bfs", "mit-lec10-dfs", "algs4-graph", "erickson-graphs", "tih-graph"),
};
