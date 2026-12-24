import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, text, trace, vars } from "../builders";

interface TreeNode {
  value: number;
  left?: TreeNode;
  right?: TreeNode;
}

type DrawnNodes = Extract<PanelInput, { kind: "tree" }>["nodes"];

/** Lists the nodes for the tree panel, parents before children. */
function drawnNodes(root: TreeNode, markOf: (node: TreeNode) => Mark | undefined): DrawnNodes {
  const visit = (node: TreeNode | undefined, id: string, parent: string | null, side?: "left" | "right"): DrawnNodes => {
    if (!node) return [];
    const mark = markOf(node);
    return [
      { id, value: String(node.value), parent, ...(side && { side }), ...(mark && { mark }) },
      ...visit(node.left, `${id}l`, id, "left"),
      ...visit(node.right, `${id}r`, id, "right"),
    ];
  };
  return visit(root, "n", null);
}

/** The ancestors that limit a node: it must be larger than `low` and smaller than `high`. */
interface Limits {
  low?: TreeNode;
  high?: TreeNode;
}

/** Says why a node is allowed where it stands. */
function acceptedText({ value }: TreeNode, { low, high }: Limits) {
  if (low && high) {
    return text(
      `${value} is to the right of ${low.value} and to the left of ${high.value}, so it must lie between them. It does.`,
      `${value} আছে ${low.value}-এর ডানে আর ${high.value}-এর বাঁয়ে, তাই মানও হতে হবে এই দুইয়ের মাঝে। ঠিক আছে।`,
    );
  }
  if (high) {
    return text(
      `${value} is to the left of ${high.value}, so it must be smaller. Nothing limits it from below. It fits.`,
      `${value} আছে ${high.value}-এর বাঁয়ে, তাই তার চেয়ে ছোট হতে হবে। নিচের দিকে কোনো সীমা নেই। ঠিক আছে।`,
    );
  }
  if (low) {
    return text(
      `${value} is to the right of ${low.value}, so it must be larger. Nothing limits it from above. It fits.`,
      `${value} আছে ${low.value}-এর ডানে, তাই তার চেয়ে বড় হতে হবে। উপরের দিকে কোনো সীমা নেই। ঠিক আছে।`,
    );
  }
  return text(
    `The root has no ancestors, so any value is allowed. Below it, ${value} becomes the upper limit on the left and the lower limit on the right.`,
    `root-এর উপরে কেউ নেই, তাই যেকোনো মান চলে। এর নিচে ${value} হবে বাঁ দিকের জন্য উপরের সীমা, আর ডান দিকের জন্য নিচের সীমা।`,
  );
}

/** Says which limit a node breaks, and whether a look at the parent alone would have shown it. */
function rejectedText(node: TreeNode, broken: TreeNode, parent: TreeNode, side: "left" | "right") {
  const [relationEn, placeEn, relationBn, placeBn] =
    side === "left" ? ["smaller", "left", "ছোট", "বাঁ"] : ["larger", "right", "বড়", "ডান"];
  if (node.value === broken.value) {
    return text(
      `This ${node.value} is in the ${placeEn} subtree of another ${broken.value}, so it must be ${relationEn}. Equal is not ${relationEn}. Return false.`,
      `এই ${node.value} আছে আরেকটি ${broken.value}-এর ${placeBn} subtree-তে, তাই ${relationBn} হতে হতো। সমান মানে ${relationBn} নয়। false return করি।`,
    );
  }
  const parentEn = parent === broken ? "" : `Next to its parent ${parent.value} it looks fine. `;
  const parentBn = parent === broken ? "" : `parent ${parent.value}-এর পাশে ${node.value} দিব্যি মানায়। `;
  return text(
    `${parentEn}But ${node.value} is in the ${placeEn} subtree of ${broken.value}, so it must be ${relationEn} than ${broken.value}. It is not. Return false.`,
    `${parentBn}কিন্তু সে আছে ${broken.value}-এর ${placeBn} subtree-তে, তাই ${broken.value}-এর চেয়ে ${relationBn} হতে হতো। তা নয়, তাই false return করি।`,
  );
}

/** Checks the nodes in the order root, left, right, and stops at the first one outside its limits. */
function record(root: TreeNode): FrameInput[] {
  const frames: FrameInput[] = [];
  const accepted = new Set<TreeNode>();

  const draw = (node: TreeNode, { low, high }: Limits, mark: Mark): PanelInput[] => [
    {
      kind: "tree",
      nodes: drawnNodes(root, (item) =>
        item === node ? mark : item === low || item === high ? "window" : accepted.has(item) ? "done" : undefined,
      ),
    },
    vars({ low: low?.value ?? "−∞", value: node.value, high: high?.value ?? "+∞" }),
  ];

  const visit = (node: TreeNode, limits: Limits, parent: TreeNode): boolean => {
    const { low, high } = limits;
    const tooSmall = low && node.value <= low.value ? low : undefined;
    const tooLarge = high && node.value >= high.value ? high : undefined;
    const broken = tooSmall ?? tooLarge;
    if (broken) {
      frames.push(
        frame(
          text(`${node.value} breaks the rule`, `${node.value} নিয়ম ভাঙছে`),
          rejectedText(node, broken, parent, tooSmall ? "right" : "left"),
          draw(node, limits, "warn"),
          "error",
        ),
      );
      return false;
    }
    frames.push(
      frame(
        text(`Check ${node.value}`, `${node.value} দেখি`),
        acceptedText(node, limits),
        draw(node, limits, "active"),
      ),
    );
    accepted.add(node);
    return (
      (!node.left || visit(node.left, { low, high: node }, node)) &&
      (!node.right || visit(node.right, { low: node, high }, node))
    );
  };

  if (visit(root, {}, root)) {
    frames.push(
      frame(
        text("Every node fits", "সব node ঠিক জায়গায়"),
        text(
          "No node broke a limit, so this is a binary search tree. Return true.",
          "কোনো node সীমা ভাঙেনি, তাই এটি binary search tree। true return করি।",
        ),
        [
          { kind: "tree", nodes: drawnNodes(root, () => "done") },
          vars({ low: "–", value: "–", high: "–" }),
        ],
        "success",
      ),
    );
  }
  return frames;
}

const VALID: TreeNode = {
  value: 8,
  left: { value: 3, left: { value: 1 }, right: { value: 6 } },
  right: { value: 10, right: { value: 14 } },
};
const HIDDEN: TreeNode = {
  value: 8,
  left: { value: 3, left: { value: 1 }, right: { value: 9 } },
  right: { value: 10 },
};
const DUPLICATE: TreeNode = { value: 7, left: { value: 4 }, right: { value: 7 } };

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Walk down the tree and carry two limits: every value in the current subtree must be larger than `low` and smaller than `high`. Going left, the current value becomes the new `high`. Going right, it becomes the new `low`. If any node is outside its limits, the tree is not a search tree. Comparing a node only with its direct children is the usual mistake, because a value can fit its parent and still break the rule of a node higher up. Each node is checked once, so it takes O(n) time, plus O(h) space for the recursion, where h is the height. The limits need a type wider than 32 bits, because a node may hold the smallest or largest `int`.",
    "tree ধরে নিচে নামার সময় দুটি সীমা সঙ্গে রাখব: এই subtree-র প্রতিটি মান `low`-এর চেয়ে বড় আর `high`-এর চেয়ে ছোট হতে হবে। বাঁ দিকে নামলে এখনকার মানটি হয় নতুন `high`, ডান দিকে নামলে নতুন `low`। কোনো node সীমার বাইরে পড়লেই এটি search tree নয়। সবচেয়ে পরিচিত ভুল হলো node-কে শুধু তার সরাসরি child-দের সঙ্গে মেলানো। কারণ একটি মান parent-এর সঙ্গে মানিয়ে গেলেও আরও উপরের কারও নিয়ম ভাঙতে পারে। প্রতিটি node একবার দেখি, তাই সময় O(n), আর recursion-এর জন্য space O(h), h হলো tree-এর উচ্চতা। node-এ সবচেয়ে ছোট বা সবচেয়ে বড় `int`-ও থাকতে পারে, তাই সীমা দুটি রাখতে হবে 32-bit-এর চেয়ে বড় type-এ।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You get a binary tree and answer yes or no: is it a valid binary search tree (BST)? The important word in the rule is **all**. All values in the left subtree are smaller, not only the left child. The same goes for the right side.",
            "একটি binary tree দেওয়া আছে, উত্তর হবে হ্যাঁ বা না: এটি কি ঠিকঠাক binary search tree (BST)? নিয়মের আসল শব্দটি হলো **সব**। বাঁ subtree-র সব মান ছোট হতে হবে, শুধু বাঁ child নয়। ডান দিকেও একই কথা।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**The rule reaches down many levels.** A node must respect every ancestor above it, not just its parent.",
              "**নিয়মটি অনেক level নিচ পর্যন্ত খাটে।** একটি node-কে শুধু parent নয়, তার উপরের প্রত্যেক ancestor-এর নিয়ম মানতে হয়।",
            ),
            text(
              "**Values can be the smallest or largest 32-bit integer.** So you cannot use those two numbers to mean “no limit”.",
              "**মান হতে পারে সবচেয়ে ছোট বা সবচেয়ে বড় 32-bit সংখ্যা।** তাই “সীমা নেই” বোঝাতে এই দুটি সংখ্যা ব্যবহার করা যাবে না।",
            ),
            text(
              "**Duplicates make the tree invalid.** Every comparison must be strict.",
              "**একই মান দুবার থাকলে tree বাতিল।** তাই সমান হলেও চলবে না।",
            ),
          ],
        },
        {
          type: "example",
          input: "root 8, children 3 and 10, and 3 has children 1 and 9",
          output: "false",
          text: text(
            "Look at each parent with its children: 1 < 3 < 9 and 3 < 8 < 10. Everything seems right. But 9 is in the left subtree of 8, and 9 is larger than 8.",
            "প্রতিটি parent-কে তার child-দের সঙ্গে মেলান: 1 < 3 < 9, আবার 3 < 8 < 10। সবই ঠিক মনে হয়। কিন্তু 9 আছে 8-এর বাঁ subtree-তে, অথচ 9 তো 8-এর চেয়ে বড়।",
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
              title: text("Test the tempting solution", "লোভনীয় সমাধানটি পরখ করুন"),
              text: text(
                "The first idea is usually `left->value < value` and `value < right->value` at every node. The example above passes that test and is still invalid. Show this counterexample yourself before the interviewer does.",
                "প্রথমেই মাথায় আসে প্রতিটি node-এ `left->value < value` আর `value < right->value` মিলিয়ে দেখা। উপরের উদাহরণটি এই পরীক্ষায় পাস করে, অথচ সেটি BST নয়। interviewer বলার আগেই উদাহরণটি নিজে দেখিয়ে দিন।",
              ),
            },
            {
              title: text("Ask what a node must respect", "একটি node-কে কার কার কথা মানতে হয়?"),
              text: text(
                "Every time the path turns left, that ancestor sets an upper limit. Every time it turns right, the ancestor sets a lower limit. Only the tightest limit of each kind matters, so two numbers describe everything above a node.",
                "root থেকে নামার পথে যেখানে বাঁয়ে মোড়, সেই ancestor দেয় উপরের সীমা। যেখানে ডানে মোড়, সে দেয় নিচের সীমা। দুই দিকেই শুধু সবচেয়ে কড়া সীমাটি ধরলেই চলে। তাই উপরে যত node-ই থাকুক, দুটি সংখ্যাতেই সব বলা হয়ে যায়।",
              ),
            },
            {
              title: text("Pass the limits down", "সীমা দুটি নিচে পাঠান"),
              text: text(
                "Check that the value is strictly between `low` and `high`. Then go left with the same `low` and the current value as `high`, and go right with the current value as `low` and the same `high`. The new limit is always at least as tight as the old one, because the current value was already inside the range.",
                "আগে দেখুন মানটি `low` আর `high`-এর মাঝে আছে কি না, সমান হলেও চলবে না। এরপর বাঁয়ে যান একই `low` আর নতুন `high` হিসেবে এই মানটি নিয়ে। ডানে যান নতুন `low` হিসেবে এই মানটি আর একই `high` নিয়ে। মানটি আগে থেকেই সীমার ভেতরে ছিল, তাই নতুন সীমা আগের চেয়ে কখনো ঢিলা হয় না।",
              ),
            },
          ],
        },
        trace(
          text("Each node carries limits from above", "উপর থেকে নামা সীমার ভেতরে প্রতিটি node"),
          {
            active: text("being checked", "এখন দেখছি"),
            window: text("the ancestors that set the limits", "যে ancestor-রা সীমা দিয়েছে"),
            done: text("inside its limits", "সীমার ভেতরে আছে"),
            warn: text("outside its limits", "সীমার বাইরে"),
          },
          [
            { id: "hidden", label: text("Fits its parent, still wrong", "parent-এর সঙ্গে মেলে, তবু ভুল"), frames: record(HIDDEN) },
            { id: "valid", label: text("A valid tree", "সঠিক একটি BST"), frames: record(VALID) },
            { id: "duplicate", label: text("A repeated value", "একই মান দুবার"), frames: record(DUPLICATE) },
          ],
        ),
        {
          type: "note",
          tone: "tip",
          title: text("The other good answer: inorder", "আরেকটি ভালো উত্তর: inorder"),
          text: text(
            "An inorder walk visits the left subtree, then the node, then the right subtree. In a BST this gives the values in strictly increasing order, and only a BST does that. So remember the previous node and check that each new value is larger. Remember “no previous node yet” with a null pointer. If you start with the smallest `int` instead, a tree that really contains that value is rejected.",
            "inorder মানে আগে বাঁ subtree, তারপর node, তারপর ডান subtree। BST-তে এভাবে গেলে মানগুলো আসে ছোট থেকে বড়, কোনোটি দুবার নয়। আর এমন ক্রম শুধু BST-তেই পাওয়া যায়। তাই আগের node-টি মনে রাখুন, আর দেখুন প্রতিটি নতুন মান তার চেয়ে বড় কি না। “আগে এখনো কেউ নেই” বোঝাতে null pointer রাখুন। শুরুতেই সবচেয়ে ছোট `int` ধরে নিলে যে tree-তে সত্যিই ওই মান আছে, সেটিও বাতিল হয়ে যাবে।",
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
              "**The smallest and largest `int` as values:** if the first limits are `INT_MIN` and `INT_MAX` with strict comparisons, a single node with one of those values is rejected. Start with limits outside the 32-bit range, in `long long`.",
              "**মান হিসেবে সবচেয়ে ছোট বা বড় `int`:** শুরুর সীমা `INT_MIN` আর `INT_MAX` ধরে “সমান চলবে না” নিয়মে তুলনা করলে, ওই মানের একটিমাত্র node-ও বাতিল হয়ে যায়। তাই `long long`-এ এমন সীমা দিয়ে শুরু করুন, যা 32-bit-এর বাইরে।",
            ),
            text(
              "**Limits like `value - 1`:** some solutions allow equal limits and pass `value - 1` and `value + 1` down. For the smallest or largest `int` that calculation overflows, which is undefined behavior in C++.",
              "**`value - 1`-এর মতো সীমা:** কেউ কেউ সমান মান মেনে নেয় এমন সীমা রেখে নিচে পাঠান `value - 1` আর `value + 1`। সবচেয়ে ছোট বা বড় `int`-এ এই হিসাব overflow করে, C++-এ যা undefined behavior।",
            ),
            text(
              "**Duplicates:** the comparison is strict on both sides, so an equal value fails wherever it stands below its twin.",
              "**একই মান দুবার:** দুই দিকেই সমান হওয়া মানা। তাই একটির নিচে যেখানেই অন্যটি থাকুক, ধরা পড়বেই।",
            ),
            text(
              "**Empty tree:** it has no node that could break the rule, so it counts as valid. Say this aloud, because the question does not mention it.",
              "**খালি tree:** নিয়ম ভাঙার মতো কোনো node-ই নেই, তাই এটিকে সঠিক ধরা হয়। প্রশ্নে এ নিয়ে কিছু বলা নেই, তাই মুখে বলে নিন।",
            ),
            text(
              "**A very deep tree:** if every node has only one child, the recursion goes n calls deep and can overflow the call stack. For such input, use the inorder walk with your own stack.",
              "**খুব গভীর tree:** প্রতিটি node-এর একটি করেই child থাকলে recursion নামে n স্তর, তাতে call stack overflow হতে পারে। এমন input এলে নিজের stack দিয়ে inorder চালান।",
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
              approach: text("Limits passed down", "সীমা নিচে পাঠানো"),
              time: "O(n)",
              space: "O(h)",
              why: text(
                "One check per node, and it stops at the first violation. The space is the recursion stack: about log n for a balanced tree, n for a chain.",
                "প্রতি node-এ একটি check, আর প্রথম ভুল পেলেই থামে। space যায় recursion-এর stack-এ: balanced tree-তে প্রায় log n, শিকলের মতো tree-তে n।",
              ),
              chosen: true,
            },
            {
              approach: text("Inorder walk with the previous node", "আগের node মনে রেখে inorder"),
              time: "O(n)",
              space: "O(h)",
              why: text(
                "The same cost. With an explicit stack it is also safe for very deep trees, because the stack then lives on the heap.",
                "খরচ একই। নিজে stack রাখলে সেটি থাকে heap memory-তে, তাই খুব গভীর tree-তেও ভয় নেই।",
              ),
            },
            {
              approach: text("Find the largest and smallest value of both subtrees at every node", "প্রতি node-এ দুই subtree-র সবচেয়ে বড় ও ছোট মান খোঁজা"),
              time: "O(n²) worst case",
              space: "O(h)",
              why: text(
                "Correct, but a node is scanned again for each of its ancestors. In a chain that is about n² / 2 visits.",
                "উত্তর ঠিক আসে, কিন্তু একটি node-কে তার প্রত্যেক ancestor-এর জন্য আবার দেখতে হয়। শিকলের মতো tree-তে মোট প্রায় n² / 2 বার।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "A BST rule is about whole subtrees, so checking only parent and child is not enough.",
      "BST-র নিয়ম পুরো subtree নিয়ে, তাই শুধু parent আর child মেলালে হয় না।",
    ),
    text(
      "When a node depends on its ancestors, pass what it needs down as parameters.",
      "কোনো node-এর হিসাব ancestor-দের ওপর নির্ভর করলে, দরকারি তথ্যটুকু parameter হিসেবে নিচে পাঠান।",
    ),
    text(
      "Do not use a value that can appear in the data to mean “no limit”.",
      "data-তে থাকতে পারে এমন কোনো মান দিয়ে “সীমা নেই” বোঝাবেন না।",
    ),
    text(
      "The inorder walk of a BST is strictly increasing. That is a second, equally good check.",
      "BST-র inorder সবসময় ছোট থেকে বড়, সমান কিছু থাকে না। যাচাই করার এটিও সমান ভালো উপায়।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <iostream>
#include <limits>

struct TreeNode {
    int value;
    const TreeNode* left = nullptr;
    const TreeNode* right = nullptr;
};

// True when every value in this subtree lies strictly between low and high
// and the subtree is a binary search tree.
bool isWithin(const TreeNode* node, long long low, long long high) {
    if (node == nullptr) {
        return true;
    }
    if (node->value <= low || node->value >= high) {
        return false;
    }
    return isWithin(node->left, low, node->value) && isWithin(node->right, node->value, high);
}

bool isSearchTree(const TreeNode* root) {
    // Both limits lie far outside the range of int, so they reject no real value.
    return isWithin(root, std::numeric_limits<long long>::min(), std::numeric_limits<long long>::max());
}

int main() {
    // In both trees 8 has the children 3 and 10. The children of 3 are 1 and 6
    // in the good tree, and 1 and 9 in the bad one, where 9 is larger than 8.
    const TreeNode one{1};
    const TreeNode six{6};
    const TreeNode nine{9};
    const TreeNode ten{10};

    const TreeNode goodThree{3, &one, &six};
    const TreeNode good{8, &goodThree, &ten};
    const TreeNode badThree{3, &one, &nine};
    const TreeNode bad{8, &badThree, &ten};

    std::cout << std::boolalpha << isSearchTree(&good) << "\n";  // true
    std::cout << isSearchTree(&bad) << "\n";                     // false
    return 0;
}
`,
    notes: [
      text(
        "The limits are `long long`, but the values stay `int`. The comparison converts each value to the wider type, so nothing can overflow.",
        "সীমা দুটি `long long`, মানগুলো `int`-ই থাকে। তুলনার সময় মানটি বড় type-এ বদলে যায়, তাই overflow-এর সুযোগ নেই।",
      ),
      text(
        "If the values were already 64-bit, there would be no wider standard type to use. Pass `const TreeNode*` as limits instead, with null meaning “no limit”.",
        "মানগুলোই 64-bit হলে তার চেয়ে বড় standard type আর পেতেন না। তখন সীমা হিসেবে `const TreeNode*` পাঠান, null মানে “সীমা নেই”।",
      ),
      text(
        "The recursion is as deep as the tree is high. The question gives no size limit, so mention the version with an explicit stack for very deep trees.",
        "tree যত গভীর, recursion-ও তত গভীর। প্রশ্নে node-এর সংখ্যার কোনো সীমা দেওয়া নেই, তাই খুব গভীর tree-র জন্য নিজের stack-ওয়ালা version-টির কথাও বলুন।",
      ),
    ],
  },
  references: cite("gfg-validate-bst", "algs4-bst", "cppref-numeric-limits", "cs-visualgo", "tih-recursion"),
};
