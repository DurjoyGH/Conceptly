import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, text, trace } from "../builders";

interface TreeNode {
  id: string;
  parent: string | null;
  side?: "left" | "right";
}

/** Every parent is listed before its children, which is the order the first pass produces. */
const TREE: TreeNode[] = [
  { id: "a", parent: null },
  { id: "b", parent: "a", side: "left" },
  { id: "c", parent: "a", side: "right" },
  { id: "d", parent: "b", side: "left" },
  { id: "e", parent: "b", side: "right" },
  { id: "f", parent: "c", side: "right" },
  { id: "g", parent: "e", side: "left" },
  { id: "h", parent: "e", side: "right" },
];

const nameOf = (id: string) => id.toUpperCase();

/** Draws the tree and the list. Nodes from `counted` onwards already know their count. */
function panels(targets: string[], found: Map<string, number>, at: number | null, answer?: string) {
  const isCounted = (index: number) => at !== null && index > at;
  const markOf = (id: string, index: number) => {
    if (id === answer) return "done" as const;
    if (index === at) return "active" as const;
    if (targets.includes(id)) return "window" as const;
    return isCounted(index) ? ("muted" as const) : undefined;
  };
  const marksFor = (mark: string) => TREE.flatMap(({ id }, index) => (markOf(id, index) === mark ? [index] : []));
  return [
    {
      kind: "tree" as const,
      nodes: TREE.map((node, index) => ({
        ...node,
        value: nameOf(node.id),
        mark: markOf(node.id, index),
        ...((isCounted(index) || index === at) && { note: String(found.get(node.id)) }),
      })),
    },
    array(TREE.map(({ id }) => nameOf(id)), {
      label: text("The list, parents before children", "তালিকা, parent সবসময় child-এর আগে"),
      marks: { muted: marksFor("muted"), window: marksFor("window"), active: marksFor("active"), done: marksFor("done") },
      pointers: at === null ? {} : { i: at },
    }),
  ];
}

/** Walks the list from the end, adds each count to the parent, and stops at the first node that reaches 2. */
function record(targets: [string, string]): FrameInput[] {
  const [p, q] = targets.map(nameOf);
  const found = new Map(TREE.map(({ id }) => [id, 0]));
  const frames = [
    frame(
      text("List the nodes from the top down", "উপর থেকে নিচে সব node-এর তালিকা"),
      text(
        `We look for ${p} and ${q}. In this list every child comes after its parent, so reading it from the end visits children first.`,
        `আমরা খুঁজছি ${p} আর ${q}। এই তালিকায় প্রতিটি child তার parent-এর পরে আছে। তাই শেষ দিক থেকে পড়লে সবসময় child আগে আসে।`,
      ),
      panels(targets, found, null),
    ),
  ];
  for (let i = TREE.length - 1; i >= 0; i--) {
    const { id, parent } = TREE[i];
    const below = found.get(id) ?? 0;
    const own = targets.includes(id) ? 1 : 0;
    const total = below + own;
    found.set(id, total);
    if (total === 2 || parent === null) {
      const why = own
        ? text(
            `${nameOf(id)} is one of the two nodes, and its children reported the other one.`,
            `${nameOf(id)} নিজেই দুটির একটি, আর অন্যটির খবর এসেছে তার child-দের কাছ থেকে।`,
          )
        : text(
            `${nameOf(id)} got 1 from the left and 1 from the right.`,
            `${nameOf(id)} বাঁ দিক থেকে পেয়েছে 1, ডান দিক থেকে 1।`,
          );
      frames.push(
        frame(
          text(`${nameOf(id)} is the first to reach 2`, `${nameOf(id)}-ই প্রথম 2-এ পৌঁছাল`),
          text(
            `${why.en} Nodes above ${nameOf(id)} contain both as well, but they are higher, so ${nameOf(id)} is the lowest common ancestor.`,
            `${why.bn} উপরের node-গুলোর নিচেও দুটিই আছে, তবে সেগুলো আরও উঁচুতে। তাই ${nameOf(id)}-ই lowest common ancestor।`,
          ),
          panels(targets, found, i, id),
          "success",
        ),
      );
      return frames;
    }
    found.set(parent, (found.get(parent) ?? 0) + total);
    const hasChildren = TREE.some((node) => node.parent === id);
    const children = hasChildren
      ? text(`Its children reported ${below}.`, `child-দের কাছ থেকে এসেছে ${below}।`)
      : text("It has no children.", "এর কোনো child নেই।");
    const result =
      total > 0
        ? text(
            `Its subtree holds ${total}, which is added to ${nameOf(parent)}.`,
            `এই subtree-এ মোট ${total}, সেটাই যোগ হলো ${nameOf(parent)}-এর হিসাবে।`,
          )
        : text(
            `Neither node is in this subtree, so ${nameOf(parent)} gets nothing from it.`,
            `দুটির কোনোটিই এই subtree-এ নেই, তাই এখান থেকে ${nameOf(parent)}-এর হিসাবে কিছু যোগ হয় না।`,
          );
    frames.push(
      frame(
        text(`${nameOf(id)} counts ${total}`, `${nameOf(id)}-এর হিসাব ${total}`),
        text(
          `${nameOf(id)} is ${own ? "one of the two nodes" : "not one of the two nodes"}. ${children.en} ${result.en}`,
          `${own ? `যে দুটি node খুঁজছি, ${nameOf(id)} তার একটি।` : `${nameOf(id)}-কে আমরা খুঁজছি না।`} ${children.bn} ${result.bn}`,
        ),
        panels(targets, found, i),
      ),
    );
  }
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Ask every subtree one question: how many of the two nodes do you contain? The lowest node whose subtree contains both is the answer. Children must report before their parent, so this is a postorder traversal, and it takes O(n) time. Written as recursion it uses stack space equal to the height of the tree. A tree of 100,000 nodes can be one long chain, so I would run the same idea with an explicit list instead of recursion.",
    "প্রতিটি subtree নিয়ে প্রশ্ন একটিই: দুটি node-এর কয়টি এর ভেতরে আছে? সবচেয়ে নিচের যে node-এর subtree-এ দুটিই পাওয়া যায়, সেটিই উত্তর। parent হিসাব করার আগে child-দের উত্তর লাগে, তাই এটি postorder traversal, সময় O(n)। recursion দিয়ে লিখলে tree যত উঁচু, call stack-ও তত গভীর হয়। ১,০০,০০০ node মিলে একটিমাত্র লম্বা chain-ও হতে পারে। তাই আমি একই বুদ্ধি recursion ছাড়া, একটি list দিয়ে চালাব।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "An **ancestor** of a node is any node on the path from the root down to it. Two nodes always share at least one ancestor, the root. You want the shared ancestor that is furthest from the root. Below, the two given nodes are called the **targets**.",
            "root থেকে কোনো node পর্যন্ত নামতে পথে যত node পড়ে, সবই তার **ancestor**। যেকোনো দুটি node-এর অন্তত একটি ancestor মিলবেই, সেটি root। আপনাকে বের করতে হবে মিলে যাওয়া ancestor-দের মধ্যে root থেকে সবচেয়ে দূরেরটি। যে দুটি node দেওয়া আছে, নিচে তাদের **target** বলব।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**It is not a search tree.** You cannot compare values to decide whether to go left or right. A target can be anywhere, so in the worst case you must look at every node.",
              "**এটি search tree নয়।** মান তুলনা করে বাঁয়ে যাবেন না ডানে, তা ঠিক করার উপায় নেই। node দুটি যেকোনো জায়গায় থাকতে পারে, তাই সবচেয়ে খারাপ ক্ষেত্রে সব node-ই দেখতে হবে।",
            ),
            text(
              "**A node is its own ancestor.** If one target is above the other, the upper one is the answer, not its parent.",
              "**প্রতিটি node নিজেরও ancestor।** একটি node অন্যটির উপরে থাকলে উপরেরটিই উত্তর, তার parent নয়।",
            ),
            text(
              "**There are no parent pointers.** You cannot start at the two nodes and climb. Information has to come up from the children.",
              "**parent pointer নেই।** তাই node দুটি থেকে সোজা উপরে ওঠা যায় না। খবর নিচ থেকে উপরে আনতে হবে child-দের হাত ধরে।",
            ),
            text(
              "**Up to 100,000 nodes, with no promise about shape.** If every node has one child, the height is 100,000 too. That matters as soon as you write recursion.",
              "**সর্বোচ্চ ১,০০,০০০ node, কিন্তু আকার নিয়ে কোনো কথা দেওয়া নেই।** প্রতিটি node-এর একটি করে child থাকলে tree-র উচ্চতাও ১,০০,০০০। recursion লিখতে গেলেই ব্যাপারটি মাথায় রাখতে হবে।",
            ),
          ],
        },
        {
          type: "example",
          input: "A(B(D, E(G, H)), C(-, F)), nodes D and H",
          output: "B",
          text: text(
            "D has the ancestors D, B, A. H has H, E, B, A. They share B and A, and B is lower. For E and G in the same tree the answer is E itself.",
            "D-এর ancestor হলো D, B, A। H-এর হলো H, E, B, A। দুই তালিকাতেই আছে B আর A, এর মধ্যে B বেশি নিচে। একই tree-তে E আর G ধরলে উত্তর হতো E নিজেই।",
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
              title: text("Test the definition directly", "সংজ্ঞাটি সরাসরি পরীক্ষা করুন"),
              text: text(
                "For each node, search its subtree for both targets and keep the lowest node that has them. It is correct, but it searches the same lower nodes again for every ancestor above them. On a chain that is O(n²).",
                "প্রতিটি node ধরে তার subtree-এ দুটি node-ই আছে কি না খুঁজুন, আর সবচেয়ে নিচে যেটিতে দুটিই পান সেটি রাখুন। উত্তর ঠিক আসে, কিন্তু নিচের একই node-গুলো প্রতিটি ancestor-এর জন্য আবার খোঁজা হয়। tree যদি একটি chain হয়, সময় লাগে O(n²)।",
              ),
            },
            {
              title: text("Let the children do the search once", "খোঁজার কাজটি child-দের একবারই করতে দিন"),
              text: text(
                "If the left and right child already know how many targets they contain, the parent only adds: left count + right count + 1 if the parent is a target itself. No node is searched twice.",
                "বাঁ আর ডান child যদি আগে থেকেই জানে তাদের ভেতরে কয়টি target আছে, parent-এর কাজ শুধু যোগ করা: বাঁয়ের সংখ্যা + ডানের সংখ্যা, আর নিজে target হলে আরও 1। কোনো node দুবার খুঁজতে হয় না।",
              ),
            },
            {
              title: text("Stop at the first count of 2", "প্রথম যেখানে 2 হয়, সেখানেই থামুন"),
              text: text(
                "The common ancestors are exactly the nodes whose count is 2, and they all lie on one path up to the root. Children are handled before parents, so the first of them you meet is the lowest.",
                "যেসব node-এর হিসাব 2, ঠিক সেগুলোই দুটির common ancestor। আর সেগুলো সবাই root পর্যন্ত একটিই পথে থাকে। child-এর হিসাব parent-এর আগে হয়, তাই প্রথম যেটিতে 2 পাবেন, সেটিই সবচেয়ে নিচের।",
              ),
            },
            {
              title: text("Take the recursion out", "recursion বাদ দিন"),
              text: text(
                "You only need “children before parent”. So write the nodes into a list from the root down, remember where each parent is, and then read the list from the end. The depth of the tree no longer matters.",
                "আসলে দরকার শুধু একটি নিয়ম: child আগে, parent পরে। তাই root থেকে শুরু করে node-গুলো একটি list-এ লিখুন, কার parent কোথায় তা মনে রাখুন, তারপর list-টি শেষ দিক থেকে পড়ুন। tree যত গভীরই হোক, আর সমস্যা নেই।",
              ),
            },
          ],
        },
        trace(
          text("Counting from the bottom up", "নিচ থেকে উপরে গোনা"),
          {
            active: text("being counted now", "এখন গোনা হচ্ছে"),
            window: text("the two nodes we look for", "যে দুটি node খুঁজছি"),
            muted: text("already counted", "গোনা হয়ে গেছে"),
            done: text("the lowest common ancestor", "lowest common ancestor"),
          },
          [
            { id: "different-sides", label: text("D and H, on different sides", "D আর H, দুই দিকে"), frames: record(["d", "h"]) },
            { id: "one-above-other", label: text("E and G, one above the other", "E আর G, একটি অন্যটির উপরে"), frames: record(["e", "g"]) },
          ],
        ),
        { type: "heading", text: text("The short recursive version", "recursion দিয়ে ছোট সমাধানটি") },
        {
          type: "text",
          text: text(
            "Many interviewers expect a function that returns a node instead of a count. It is worth knowing both the rules and the two limits below.",
            "অনেক interviewer এমন একটি function আশা করেন, যা সংখ্যা নয়, সরাসরি একটি node return করে। নিয়মগুলো জেনে রাখুন, সঙ্গে নিচের দুটি সীমাবদ্ধতাও।",
          ),
        },
        {
          type: "table",
          caption: text("What a call returns to its parent", "একটি call তার parent-কে কী return করে"),
          headers: [text("Situation", "অবস্থা"), text("Returns", "return করে")],
          rows: [
            [text("The node is null", "node-টি null"), text("null", "null")],
            [text("The node is one of the two targets", "node-টি দুটি target-এর একটি"), text("this node, without looking below", "এই node, নিচে আর না দেখে")],
            [text("Both children returned a node", "দুই child-ই একটি করে node দিয়েছে"), text("this node, which is the answer", "এই node, এটিই উত্তর")],
            [text("Only one child returned a node", "শুধু এক child একটি node দিয়েছে"), text("what that child returned", "ওই child যা দিয়েছে, সেটিই")],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("Two limits of that version", "ওই সমাধানের দুটি সীমাবদ্ধতা"),
          text: text(
            "It stops at the first target it meets, so it is only correct because both nodes are promised to exist. If the second one is missing, it returns the first as if it were the answer. And a chain of 100,000 nodes needs 100,000 nested calls, far beyond a 1 MB stack or Python's default limit of 1,000.",
            "প্রথম target পেলেই এটি আর নিচে নামে না। তাই এটি ঠিক উত্তর দেয় শুধু এই ভরসায় যে দুটি node-ই tree-তে আছে। দ্বিতীয়টি না থাকলে প্রথমটিকেই উত্তর বলে চালিয়ে দেবে। আবার ১,০০,০০০ node-এর chain-এ একটির ভেতরে আরেকটি করে ১,০০,০০০ call জমে। 1 MB stack-এ তা আঁটে না, Python-এর ডিফল্ট সীমাও মাত্র ১,০০০।",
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
              "**One target is the root:** the answer is the root. Its own +1 and the 1 from below make 2.",
              "**একটি target নিজেই root:** উত্তর root। নিজের 1 আর নিচ থেকে আসা 1 মিলে 2 হয়ে যায়।",
            ),
            text(
              "**Both targets are the same node:** the lowest common ancestor is that node. Count it twice, once for each target, or it never reaches 2.",
              "**দুটি target আসলে একই node:** উত্তর ওই node-ই। তবে তাকে দুবার গুনতে হবে, প্রতি target-এর জন্য একবার। না হলে হিসাব কখনো 2 হবে না।",
            ),
            text(
              "**A target is missing:** the question rules this out, but the counting version handles it anyway. No count reaches 2, so it returns null instead of a wrong node.",
              "**কোনো target tree-তে নেই:** প্রশ্নে বলা আছে এমন হবে না, তবু গোনার পদ্ধতিতে এটিও সামলানো যায়। কারও হিসাবই 2 হয় না, তাই ভুল node-এর বদলে null আসে।",
            ),
            text(
              "**Repeated values:** compare the nodes themselves (their addresses), not the values inside them. Two different nodes may both hold 5.",
              "**একই মান একাধিক node-এ:** ভেতরের মান নয়, node দুটি একই কি না (অর্থাৎ address) সেটি মেলান। আলাদা দুটি node-এ একই 5 থাকতে পারে।",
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
              approach: text("Count in a list, read backwards", "list-এ রেখে উল্টো দিক থেকে গোনা"),
              time: "O(n)",
              space: "O(n)",
              why: text(
                "Each node is added once and read at most once. The list always holds all n nodes, even for a flat tree, but it lives on the heap, where 100,000 entries are a few megabytes.",
                "প্রতিটি node একবার list-এ ঢোকে, বড়জোর একবার পড়া হয়। tree যেমনই হোক, list-এ সব n টি node থাকে। তবে তা থাকে heap memory-তে, যেখানে ১,০০,০০০ entry মানে মাত্র কয়েক MB।",
              ),
              chosen: true,
            },
            {
              approach: text("Recursive postorder", "Recursive postorder"),
              time: "O(n)",
              space: "O(h) call stack",
              why: text(
                "h is the height: about log n in a balanced tree, but n in a chain. It is the better choice when you know the tree is balanced.",
                "h হলো tree-র উচ্চতা। tree balanced হলে তা প্রায় log n, কিন্তু chain হলে n। tree balanced বলে জানা থাকলে এটিই ভালো।",
              ),
            },
            {
              approach: text("Parent map, then climb", "parent-এর map বানিয়ে উপরে ওঠা"),
              time: "O(n) average",
              space: "O(n)",
              why: text(
                "Record each node's parent in a hash map, mark all ancestors of one target, then climb from the other until you hit a mark. Also safe for chains, but it pays for hashing.",
                "কার parent কে, তা hash map-এ রাখুন। একটি target-এর সব ancestor চিহ্নিত করুন, তারপর অন্যটি থেকে উঠতে থাকুন, যতক্ষণ না চিহ্নিত কাউকে পান। chain-এও নিরাপদ, তবে hashing-এর খরচ আছে।",
              ),
            },
            {
              approach: text("Search every subtree again", "প্রতিটি subtree আবার খোঁজা"),
              time: "O(n · h), up to O(n²)",
              space: "O(h) call stack",
              why: text(
                "A node is visited again for each ancestor above it.",
                "একটি node-এর উপরে যত ancestor, তাকে ততবার নতুন করে দেখা হয়।",
              ),
            },
          ],
        },
        {
          type: "text",
          text: text(
            "If the same tree gets many queries, prepare it once. An Euler tour (the order in which a depth-first walk passes the nodes) with a segment tree takes O(n) to build and then answers each query in O(log n).",
            "একই tree-তে বারবার প্রশ্ন এলে আগে একবার প্রস্তুতি নিয়ে রাখা লাভজনক। Euler tour (depth-first ঘোরার সময় node-গুলো যে ক্রমে আসে) আর segment tree বানাতে O(n) লাগে, এরপর প্রতিটি প্রশ্নের উত্তর মেলে O(log n)-এ।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "When a tree question needs facts from below, decide what each subtree should report to its parent.",
      "tree-র কোনো প্রশ্নে নিচের খবর দরকার হলে আগে ঠিক করুন, প্রতিটি subtree তার parent-কে কী জানাবে।",
    ),
    text(
      "The first node, going upwards, whose subtree contains both targets is the lowest common ancestor.",
      "নিচ থেকে উপরে উঠতে প্রথম যে node-এর subtree-এ দুটিই থাকে, সেটিই lowest common ancestor।",
    ),
    text(
      "Recursion depth equals tree height. Always ask what happens when the tree is a chain.",
      "recursion কতটা গভীর হবে, তা tree-র উচ্চতার সমান। সবসময় ভাবুন, tree-টি একটি chain হলে কী হবে।",
    ),
    text(
      "The well-known short solution depends on both nodes being present. Say so when you use it.",
      "পরিচিত ছোট সমাধানটি ধরে নেয় দুটি node-ই tree-তে আছে। সেটি লিখলে কথাটি বলে দিন।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <iostream>
#include <vector>

struct Node {
    char name;
    const Node* left = nullptr;
    const Node* right = nullptr;
};

// Returns the lowest node whose subtree contains both p and q,
// or nullptr when one of them is not in the tree.
const Node* lowestCommonAncestor(const Node* root, const Node* p, const Node* q) {
    if (root == nullptr) return nullptr;

    struct Entry {
        const Node* node;
        int parent;  // position of the parent in the list, -1 for the root
        int found;   // how many of p and q this subtree contains
    };

    // First pass, top down: every parent is listed before its children.
    std::vector<Entry> order = {{root, -1, 0}};
    for (int i = 0; i < static_cast<int>(order.size()); ++i) {
        const Node* node = order[i].node;
        if (node->left != nullptr) order.push_back({node->left, i, 0});
        if (node->right != nullptr) order.push_back({node->right, i, 0});
    }

    // Second pass, from the end: every child is finished before its parent.
    for (int i = static_cast<int>(order.size()) - 1; i >= 0; --i) {
        Entry& entry = order[i];
        if (entry.node == p) ++entry.found;
        if (entry.node == q) ++entry.found;
        if (entry.found == 2) return entry.node;
        if (entry.parent != -1) order[entry.parent].found += entry.found;
    }
    return nullptr;
}

int main() {
    // The tree A(B(D, E(G, H)), C(-, F)), built from the leaves up.
    const Node g{'G'}, h{'H'}, d{'D'}, f{'F'};
    const Node e{'E', &g, &h};
    const Node c{'C', nullptr, &f};
    const Node b{'B', &d, &e};
    const Node a{'A', &b, &c};

    std::cout << lowestCommonAncestor(&a, &d, &h)->name << "\n";  // B
    std::cout << lowestCommonAncestor(&a, &e, &g)->name << "\n";  // E
    return 0;
}
`,
    notes: [
      text(
        "Each entry stores the position of its parent in the list. That replaces the missing parent pointer without a hash map.",
        "প্রতিটি entry মনে রাখে list-এর কোথায় তার parent আছে। তাই parent pointer না থাকলেও চলে, hash map-ও লাগে না।",
      ),
      text(
        "`p` and `q` are checked with two separate `if` statements. When both point to the same node, it counts 2 and is returned correctly.",
        "`p` আর `q` মেলানো হয়েছে আলাদা দুটি `if` দিয়ে। দুটি একই node হলে হিসাব সঙ্গে সঙ্গে 2 হয়, উত্তরও ঠিক আসে।",
      ),
      text(
        "The first loop reads `order.size()` on every round, because the list grows while we walk through it. We copy the `node` pointer first, since `push_back` may move the entries in memory.",
        "প্রথম loop প্রতিবার নতুন করে `order.size()` দেখে, কারণ ঘুরতে ঘুরতেই list বড় হয়। `node` pointer-টি আগে copy করে নেওয়া হয়েছে, কারণ `push_back` করলে entry-গুলো memory-র অন্য জায়গায় সরে যেতে পারে।",
      ),
    ],
  },
  references: cite("gfg-lca", "cpalgo-lca", "gfg-tree-height", "tih-tree"),
};
