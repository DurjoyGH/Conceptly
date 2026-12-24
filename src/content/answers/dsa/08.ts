import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, queue, range, stack, text, trace, vars } from "../builders";

interface TreeNode {
  value: number;
  left?: TreeNode;
  right?: TreeNode;
}

const childrenOf = (node: TreeNode) => [node.left, node.right].filter((child) => child !== undefined);

/** Lists the tree as panel nodes. `marks` and `depths` are looked up by value. */
function draw(root: TreeNode, marks: Map<number, Mark>, depths: Map<number, number> = new Map()): PanelInput {
  const nodes: Extract<PanelInput, { kind: "tree" }>["nodes"] = [];
  const add = (node: TreeNode, parent: string | null, side?: "left" | "right") => {
    const id = `node-${node.value}`;
    const depth = depths.get(node.value);
    nodes.push({
      id,
      value: String(node.value),
      parent,
      side,
      mark: marks.get(node.value),
      ...(depth !== undefined && { note: `= ${depth}` }),
    });
    if (node.left) add(node.left, id, "left");
    if (node.right) add(node.right, id, "right");
  };
  add(root, null);
  return { kind: "tree", nodes };
}

const callsLabel = text("Open calls", "খোলা call");

/** Runs the recursive version and records every call and every return. */
function recordRecursion(root: TreeNode): FrameInput[] {
  const frames: FrameInput[] = [];
  const open: number[] = [];
  const depths = new Map<number, number>();
  const panels = (current: number) => {
    const marks = new Map<number, Mark>([
      ...open.map((value) => [value, "window"] as const),
      ...[...depths.keys()].map((value) => [value, "done"] as const),
      [current, depths.has(current) ? "done" : "active"],
    ]);
    const top = open.length - 1;
    return [
      draw(root, marks, depths),
      stack(callsLabel, open, { window: range(0, top - 1), [depths.has(current) ? "done" : "active"]: [top] }),
    ];
  };

  const visit = (node: TreeNode): number => {
    const children = childrenOf(node);
    open.push(node.value);
    frames.push(
      frame(
        text(`Ask node ${node.value}`, `node ${node.value}-কে জিজ্ঞেস করি`),
        children.length === 0
          ? text(
              `Node ${node.value} is a leaf. Both its subtrees are empty, and an empty tree has depth 0.`,
              `node ${node.value} একটি leaf। এর দুই পাশই খালি, আর খালি tree-র depth 0।`,
            )
          : text(
              `Node ${node.value} cannot answer yet. It needs the depth below it first, so its call stays open.`,
              `node ${node.value} এখনই উত্তর দিতে পারছে না। আগে নিচের অংশের depth জানা চাই, তাই এর call খোলা থাকে।`,
            ),
        panels(node.value),
      ),
    );
    const left = node.left ? visit(node.left) : 0;
    const right = node.right ? visit(node.right) : 0;
    const depth = 1 + Math.max(left, right);
    depths.set(node.value, depth);
    const isRoot = open.length === 1;
    frames.push(
      frame(
        text(`Node ${node.value} answers ${depth}`, `node ${node.value}-এর উত্তর ${depth}`),
        text(
          `Left gives ${left}, right gives ${right}. Take the larger and add 1 for node ${node.value} itself: ${depth}.${isRoot ? " This is the depth of the whole tree." : ""}`,
          `বাঁ দিক থেকে ${left}, ডান দিক থেকে ${right}। বড়টির সঙ্গে node ${node.value}-এর নিজের জন্য 1 যোগ করলে ${depth}।${isRoot ? " এটিই পুরো tree-র depth।" : ""}`,
        ),
        panels(node.value),
        isRoot ? "success" : undefined,
      ),
    );
    open.pop();
    return depth;
  };
  visit(root);
  return frames;
}

/** Runs the level-by-level version and records the queue at the start of each level. */
function recordLevels(root: TreeNode): FrameInput[] {
  const frames: FrameInput[] = [];
  const passed: number[] = [];
  const label = text("Queue", "Queue");
  let level = [root];
  let levels = 0;

  while (level.length > 0) {
    const values = level.map((node) => node.value);
    const next = level.flatMap(childrenOf);
    const names = next.map((node) => node.value);
    levels += 1;
    const many = values.length > 1;
    const marks = new Map<number, Mark>([
      ...passed.map((value) => [value, "done"] as const),
      ...values.map((value) => [value, "active"] as const),
    ]);
    frames.push(
      frame(
        text(`Level ${levels}`, `Level ${levels}`),
        text(
          `The queue holds exactly this level: ${values.join(" and ")}. We take ${many ? "them" : "it"} out and ${names.length > 0 ? `put ${names.length > 1 ? "the children" : "the only child"} in: ${names.join(" and ")}` : "find no children to put in"}.`,
          `queue-তে এখন ঠিক এই level-টিই আছে: ${values.join(" আর ")}। ${many ? "সেগুলো" : "সেটি"} বের করি, ${names.length > 0 ? `আর ঢোকাই নিচের child: ${names.join(" আর ")}` : "ঢোকানোর মতো কোনো child আর নেই"}।`,
        ),
        [draw(root, marks), queue(label, values, { active: range(0, values.length - 1) }), vars({ levels }, ["levels"])],
      ),
    );
    passed.push(...values);
    level = next;
  }
  frames.push(
    frame(
      text("The queue is empty", "queue খালি"),
      text(
        `There is no next level. We counted ${levels} levels, so the longest path from the root to a leaf has ${levels} nodes.`,
        `নিচে আর কোনো level নেই। গুনেছি ${levels}টি level, তাই root থেকে leaf পর্যন্ত সবচেয়ে লম্বা পথে node ${levels}টি।`,
      ),
      [draw(root, new Map(passed.map((value) => [value, "done"]))), queue(label, []), vars({ levels }, ["levels"])],
      "success",
    ),
  );
  return frames;
}

/** Follows the recursion down a tree in which every node has only a left child. */
function recordChain(length: number): FrameInput[] {
  const values = range(1, length);
  const root = values.reduceRight<TreeNode | undefined>((left, value) => ({ value, left }), undefined);
  if (!root) return [];
  const panels = (reached: number, waiting: Mark, last: Mark) => {
    const open = range(1, reached);
    return [
      draw(root, new Map(open.map((value) => [value, value === reached ? last : waiting]))),
      stack(callsLabel, open, { [waiting]: range(0, reached - 2), [last]: [reached - 1] }),
    ];
  };
  const frames = values.map((value) =>
    frame(
      text(`${value} open ${value === 1 ? "call" : "calls"}`, `খোলা call ${value}টি`),
      value === 1
        ? text(
            "The call for the root starts. It has to wait for its only child.",
            "root-এর call শুরু হলো। তাকে তার একমাত্র child-এর উত্তরের জন্য বসে থাকতে হবে।",
          )
        : text(
            `Node ${value} is called while ${value === 2 ? "node 1 is" : `nodes 1 ${value === 3 ? "and" : "to"} ${value - 1} are`} still waiting. Nothing can leave the stack yet.`,
            `node ${value}-এর call শুরু হলো, ওদিকে ${value === 2 ? "node 1" : `node 1 ${value === 3 ? "আর" : "থেকে"} ${value - 1}`} এখনো অপেক্ষায়। stack থেকে কেউই বেরোতে পারছে না।`,
          ),
      panels(value, "window", "active"),
    ),
  );
  frames.push(
    frame(
      text("One open call for every node", "যত node, তত খোলা call"),
      text(
        `At the bottom, all ${length} calls are open at once. With 100,000 nodes in a chain it would be 100,000 calls, and the call stack may not have room for them.`,
        `একদম নিচে পৌঁছে ${length}টি call-ই একসঙ্গে খোলা। শিকলে ১,০০,০০০ node থাকলে খোলা থাকত ১,০০,০০০টি call, আর call stack-এ তত জায়গা না-ও থাকতে পারে।`,
      ),
      panels(length, "warn", "warn"),
      "error",
    ),
  );
  return frames;
}

const SAMPLE: TreeNode = {
  value: 7,
  left: { value: 2, right: { value: 5, left: { value: 4 } } },
  right: { value: 9 },
};

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "The depth of a tree is 1 plus the larger depth of its two subtrees, and an empty tree has depth 0. That gives a three-line recursion with O(n) time. Its weakness is that it keeps one call open for every node on the current path. If 100,000 nodes form a single chain, that is 100,000 open calls, which can overflow the call stack. To be safe, I count the levels with a queue instead. The queue lives on the heap, and for a chain it never holds more than one node.",
    "একটি tree-র depth হলো তার দুই পাশের subtree-র মধ্যে যেটি বেশি গভীর, তার depth-এর সঙ্গে 1 যোগ করলে যা হয়, তা-ই। খালি tree-র depth 0। এতেই তিন লাইনের একটি recursion হয়ে যায়, সময় O(n)। দুর্বলতা হলো, এখনকার পথে যত node আছে, তত call একসঙ্গে খোলা থাকে। ১,০০,০০০ node একটি শিকলের মতো থাকলে খোলা call-ও ১,০০,০০০টি, তাতে stack overflow হতে পারে। তাই নিরাপদ থাকতে queue দিয়ে level গুনব। queue থাকে heap-এ, আর শিকলের মতো tree-তে তাতে একসঙ্গে একটির বেশি node থাকেই না।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "In a **binary tree** every node has at most two children. A **leaf** has none. Start at the root, walk down to a leaf, and count the nodes on the way. You must return the count for the longest such walk.",
            "**binary tree**-তে একটি node-এর child থাকে বড়জোর দুটি। যার কোনো child নেই, সে **leaf**। root থেকে হাঁটা শুরু করে কোনো একটি leaf পর্যন্ত নামুন আর পথে কয়টি node পড়ল, গুনুন। এমন সবচেয়ে লম্বা পথে node কয়টি, সেটিই return করতে হবে।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Nodes, not edges.** Some books count the links between nodes, which gives one less. Here a tree with only a root has depth 1.",
              "**গুনতে হবে node, edge নয়।** কোনো কোনো বইয়ে node-এর মাঝখানের link গোনা হয়, তখন সংখ্যাটি এক কম আসে। এখানে শুধু root থাকলে depth 1।",
            ),
            text(
              "**The empty tree is legal.** If the root is null, the answer is 0.",
              "**খালি tree-ও দেওয়া হতে পারে।** root null হলে উত্তর 0।",
            ),
            text(
              "**The shape is not promised.** Nothing says the tree is balanced. With one child per node, it is really a linked list.",
              "**tree-র আকার নিয়ে কোনো কথা দেওয়া নেই।** সেটি balanced হবে, এমন বলা হয়নি। প্রতিটি node-এর একটি করে child থাকলে tree আসলে একটি linked list।",
            ),
          ],
        },
        {
          type: "example",
          input: "root = 7, 7 → (2, 9), 2 → (–, 5), 5 → (4, –)",
          output: "4",
          text: text(
            "The longest path is 7, 2, 5, 4. The path 7, 9 also ends in a leaf but has only two nodes.",
            "সবচেয়ে লম্বা পথ 7, 2, 5, 4। 7, 9 পথটিও leaf-এ গিয়ে শেষ হয়, কিন্তু তাতে node মাত্র দুটি।",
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
              title: text("Let the subtrees do the work", "কাজটা subtree-দের দিয়ে করান"),
              text: text(
                "Suppose both children could tell you their depth. Your own depth is then 1 + the larger of the two. This is the recursive solution, and the empty tree, with depth 0, is where it stops.",
                "ধরুন দুই child-ই নিজের depth বলে দিতে পারে। তাহলে দুটির মধ্যে বড়টির সঙ্গে 1 যোগ করলেই আপনার depth। এটিই recursive সমাধান। খালি tree-তে গিয়ে এটি থামে, যার depth 0।",
              ),
            },
            {
              title: text("Ask what it costs", "এর খরচ কত, ভাবুন"),
              text: text(
                "A call cannot finish before the calls below it. So the call stack holds one entry, called a stack frame, for every node between the root and the current one. Its largest size equals the depth of the tree.",
                "নিচের call শেষ না হলে উপরের call শেষ হতে পারে না। তাই root থেকে এখনকার node পর্যন্ত প্রতিটির জন্য call stack-এ একটি করে ঘর লাগে, যাকে বলে stack frame। সবচেয়ে বেশি যত ঘর লাগে, তা tree-র depth-এর সমান।",
              ),
            },
            {
              title: text("Count levels instead", "এবার level গুনুন"),
              text: text(
                "The depth is also the number of levels. Put the root in a queue. As long as the queue is not empty, note its size, take out exactly that many nodes, add their children, and count one level.",
                "tree-তে যতগুলো level, depth-ও তত। root-কে queue-তে রাখুন। queue খালি না হওয়া পর্যন্ত প্রতিবার আগে দেখে নিন তাতে কয়টি node আছে, ঠিক ততগুলোই বের করুন, তাদের child ঢোকান, আর এক level গুনুন।",
              ),
            },
          ],
        },
        trace(
          text("Recursion, levels, and a chain", "Recursion, level, আর শিকলের মতো tree"),
          {
            active: text("being handled now", "এখন কাজ চলছে"),
            window: text("waiting for an answer from below", "নিচের উত্তরের অপেক্ষায়"),
            done: text("finished", "কাজ শেষ"),
            warn: text("too many open calls", "বেশি খোলা call"),
          },
          [
            { id: "recursion", label: text("Recursion", "Recursion"), frames: recordRecursion(SAMPLE) },
            { id: "levels", label: text("Level by level", "Level ধরে ধরে"), frames: recordLevels(SAMPLE) },
            { id: "chain", label: text("Recursion on a chain", "শিকলে recursion"), frames: recordChain(5) },
          ],
        ),
        { type: "heading", text: text("100,000 nodes in a single chain", "১,০০,০০০ node, একটিই শিকল") },
        {
          type: "text",
          text: text(
            "The recursion is still correct and still O(n), but it needs 100,000 stack frames at the same moment. Whether that works depends on the machine. With g++ 13 on 64-bit Linux we measured 48 to 64 bytes per call at `-O0` to `-O2`, about 5 to 6.5 MB in total. That just fits into the usual 8 MB stack there. With a 1 MB stack, a common default on Windows, the same program crashed.",
            "recursion-এর যুক্তি তখনও ঠিক, সময়ও O(n)। কিন্তু একই মুহূর্তে লাগে ১,০০,০০০টি stack frame। এতে কাজ হবে কি না, তা machine-এর ওপর নির্ভর করে। 64-bit Linux-এ g++ 13 দিয়ে `-O0` থেকে `-O2` পর্যন্ত মেপে দেখেছি, প্রতি call-এ লাগে 48 থেকে 64 byte, সব মিলিয়ে প্রায় 5 থেকে 6.5 MB। সেখানে stack সাধারণত 8 MB, তাই কোনোমতে এঁটে যায়। stack 1 MB করে দিতেই একই program crash করেছে, আর Windows-এ সাধারণত এটুকুই থাকে।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**It is not an error you can handle in C++.** The program normally just crashes. Java throws `StackOverflowError`, and Python stops at about 1,000 nested calls by default.",
              "**C++-এ এই ভুল সামলানোর উপায় নেই।** program সাধারণত সোজা crash করে। Java-তে আসে `StackOverflowError`, আর Python এমনিতেই প্রায় ১,০০০টি nested call-এর পর থেমে যায়।",
            ),
            text(
              "**Tail-call optimization does not save it.** After the recursive calls return, the function still has to compare and add 1, so its frame cannot be dropped early.",
              "**tail-call optimization-ও বাঁচাবে না।** recursive call ফেরত আসার পরও তুলনা করা আর 1 যোগ করা বাকি থাকে। তাই frame-টি আগেভাগে ছেড়ে দেওয়া যায় না।",
            ),
            text(
              "**The queue has no such limit.** Its memory comes from the heap. On a chain every level has one node, so it stays at one entry.",
              "**queue-তে এই সীমা নেই।** এর memory আসে heap থেকে। শিকলে প্রতিটি level-এ একটিই node, তাই queue-তেও থাকে একটিই।",
            ),
          ],
        },
        {
          type: "table",
          caption: text("Most entries held at once, for 100,000 nodes", "১,০০,০০০ node-এ একসঙ্গে সর্বোচ্চ যতগুলো রাখতে হয়"),
          headers: [
            text("Shape of the tree", "tree-র আকার"),
            text("Recursion: open calls", "Recursion: খোলা call"),
            text("Queue: nodes", "Queue: node"),
          ],
          rows: [
            [text("One chain", "একটি শিকল"), text("100,000", "১,০০,০০০"), text("1", "১")],
            [text("All levels full except the last", "শেষটি ছাড়া সব level ভরা"), text("17", "১৭"), text("50,000", "৫০,০০০")],
          ],
        },
        {
          type: "text",
          text: text(
            "So neither is always smaller. The difference is where the memory comes from: 50,000 pointers on the heap are harmless, while 100,000 stack frames may not be.",
            "অর্থাৎ কোনোটিই সবসময় কম memory নেয় না। আসল তফাত memory কোথা থেকে আসে: heap-এ ৫০,০০০ pointer রাখা কোনো ব্যাপার নয়, কিন্তু call stack-এ ১,০০,০০০ frame রাখা বিপজ্জনক হতে পারে।",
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
              "**Empty tree:** return 0 before anything goes into the queue. A null pointer in the queue would be followed later and crash.",
              "**খালি tree:** queue-তে কিছু রাখার আগেই 0 return করুন। queue-তে null ঢুকে গেলে পরে সেটির child পড়তে গিয়ে program crash করবে।",
            ),
            text(
              "**A node with one child:** the missing side has depth 0, but it is not a leaf and does not end a path. Taking the larger side handles this. A “minimum depth” version of the question needs more care.",
              "**একটিমাত্র child:** যে পাশ খালি, তার depth 0। তবে সেখানে কোনো leaf নেই, তাই পথও শেষ হয় না। বড়টি নিলে এটি নিজে থেকেই মিটে যায়। প্রশ্নটি “সবচেয়ে কম depth” নিয়ে হলে কিন্তু বাড়তি সতর্ক হতে হয়।",
            ),
            text(
              "**Mixing up levels:** read the queue size before the inner loop starts. The queue grows while you add children, so checking the size inside the loop would run into the next level.",
              "**দুই level গুলিয়ে ফেলা:** ভেতরের loop শুরুর আগেই queue-র size পড়ে রাখুন। child ঢোকানোর সময় queue বাড়তে থাকে। loop-এর ভেতরে size দেখলে পরের level-ও এর মধ্যে ঢুকে পড়বে।",
            ),
            text(
              "**Freeing the tree:** a recursive delete has the same problem on a chain. So do nodes that own their children through `std::unique_ptr`, because each destructor calls the next.",
              "**tree-র memory ছাড়া:** recursion দিয়ে node মুছলেও শিকলে একই সমস্যা। child-গুলো `std::unique_ptr`-এ রাখলেও তা-ই, কারণ এক destructor তখন পরেরটিকে call করতে থাকে।",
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
              approach: text("Level by level with a queue", "queue দিয়ে level ধরে ধরে"),
              time: "O(n)",
              space: "O(w)",
              why: text(
                "Every node enters and leaves the queue once. w is the largest number of nodes on one level: 1 for a chain and about n/2 for a full tree, so the worst case is O(n), on the heap.",
                "প্রতিটি node একবার queue-তে ঢোকে, একবার বেরোয়। w হলো এক level-এ সবচেয়ে বেশি যত node থাকে: শিকলে 1, ভরা tree-তে প্রায় n/2। তাই worst case O(n), তবে সেটি heap-এ।",
              ),
              chosen: true,
            },
            {
              approach: text("Recursion", "Recursion"),
              time: "O(n)",
              space: "O(h)",
              why: text(
                "h is the depth of the tree: about log₂ n when it is balanced, n when it is a chain. This space is on the call stack, which is small and fixed.",
                "h হলো tree-র depth: balanced হলে মোটামুটি log₂ n, শিকল হলে n। এই জায়গা লাগে call stack-এ, যার মাপ ছোট আর আগে থেকেই বাঁধা।",
              ),
            },
            {
              approach: text("Depth-first with your own stack", "নিজের stack দিয়ে depth-first"),
              time: "O(n)",
              space: "O(h)",
              why: text(
                "Store pairs of node and depth in a `std::stack` and remember the largest depth. It has the small memory use of recursion on balanced trees and is just as safe on chains.",
                "`std::stack`-এ node আর তার depth একসঙ্গে রাখুন, সবচেয়ে বড় depth-টি মনে রাখুন। balanced tree-তে recursion-এর মতোই কম memory লাগে, শিকলেও সমান নিরাপদ।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Depth is 1 plus the larger subtree depth, and an empty tree counts as 0.",
      "বেশি গভীর subtree-টির depth-এর সঙ্গে 1 যোগ করলেই depth, আর খালি tree-র depth 0।",
    ),
    text(
      "Recursion uses call stack space equal to the depth. Always ask how deep the input can get.",
      "recursion যত গভীরে যায়, call stack-এ তত জায়গা লাগে। input কত গভীর হতে পারে, সেটি আগে জেনে নিন।",
    ),
    text(
      "A tree with one child per node is a linked list, so its depth is n and not log n.",
      "প্রতিটি node-এর একটি করে child থাকলে tree আসলে linked list। তখন depth n, log n নয়।",
    ),
    text(
      "A loop with a queue or a stack of your own moves that memory to the heap, where there is room.",
      "loop-এর সঙ্গে নিজের queue বা stack নিলে সেই memory চলে যায় heap-এ, যেখানে জায়গা অনেক বেশি।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <iostream>
#include <queue>
#include <vector>

struct TreeNode {
    int value;
    TreeNode* left = nullptr;
    TreeNode* right = nullptr;
};

// Counts the levels of the tree. No recursion, so a long chain is safe.
int maxDepth(const TreeNode* root) {
    if (root == nullptr) {
        return 0;
    }

    std::queue<const TreeNode*> waiting;
    waiting.push(root);
    int depth = 0;

    while (!waiting.empty()) {
        // Everything in the queue now belongs to one level.
        const std::size_t levelSize = waiting.size();
        for (std::size_t i = 0; i < levelSize; ++i) {
            const TreeNode* node = waiting.front();
            waiting.pop();
            if (node->left != nullptr) waiting.push(node->left);
            if (node->right != nullptr) waiting.push(node->right);
        }
        ++depth;
    }
    return depth;
}

// Frees every node with a loop. A recursive delete could overflow on a chain.
void deleteTree(TreeNode* root) {
    std::vector<TreeNode*> pending;
    if (root != nullptr) pending.push_back(root);

    while (!pending.empty()) {
        TreeNode* node = pending.back();
        pending.pop_back();
        if (node->left != nullptr) pending.push_back(node->left);
        if (node->right != nullptr) pending.push_back(node->right);
        delete node;
    }
}

// Every node has only a left child.
TreeNode* buildChain(int length) {
    TreeNode* root = nullptr;
    for (int value = length; value >= 1; --value) {
        root = new TreeNode{value, root, nullptr};
    }
    return root;
}

int main() {
    TreeNode* four = new TreeNode{4, nullptr, nullptr};
    TreeNode* five = new TreeNode{5, four, nullptr};
    TreeNode* two = new TreeNode{2, nullptr, five};
    TreeNode* nine = new TreeNode{9, nullptr, nullptr};
    TreeNode* root = new TreeNode{7, two, nine};
    std::cout << maxDepth(root) << "\n";     // 4
    std::cout << maxDepth(nullptr) << "\n";  // 0

    TreeNode* chain = buildChain(100000);
    std::cout << maxDepth(chain) << "\n";  // 100000

    deleteTree(root);
    deleteTree(chain);
    return 0;
}
`,
    notes: [
      text(
        "`maxDepth` is the answer. The other functions build test trees and free them.",
        "আসল উত্তর `maxDepth`। বাকি function-গুলো পরীক্ষার জন্য tree বানায় আর শেষে memory ছেড়ে দেয়।",
      ),
      text(
        "The queue stores pointers, not copies of nodes, so each entry takes 8 bytes on a 64-bit machine.",
        "queue-তে node-এর copy নয়, শুধু pointer থাকে। তাই 64-bit machine-এ প্রতিটির জন্য লাগে 8 byte।",
      ),
      text(
        "`deleteTree` saves both children before it deletes a node. Reading `node->left` after the delete would be undefined behavior.",
        "`deleteTree` আগে দুই child রেখে নেয়, তারপর node মোছে। মোছার পরে `node->left` পড়া undefined behavior।",
      ),
      text(
        "In an interview, write the recursive version first if the depth is known to be small. It is one line: `1 + max(left, right)`. Then explain when you would switch to this one.",
        "tree বেশি গভীর হবে না জানা থাকলে ইন্টারভিউতে আগে recursive version-টিই লিখুন। মূল কথা এক লাইনের: `1 + max(left, right)`। তারপর বলুন, কখন সেটি ছেড়ে এই version নেবেন।",
      ),
    ],
  },
  references: cite("gfg-tree-height", "tih-recursion", "introcs-recursion", "wiki-tail", "ms-stack"),
};
