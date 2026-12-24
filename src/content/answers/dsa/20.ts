import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, map, queue, range, text, trace, vars } from "../builders";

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

/** Says what happened to the children of the node that was just taken. */
function childrenText({ left, right }: TreeNode) {
  if (left && right) {
    return text(
      `Its children ${left.value} and ${right.value} join the back of the queue, left one first.`,
      `তার দুই child ${left.value} আর ${right.value} queue-এর পেছনে দাঁড়াল, আগে বাঁ দিকেরটি।`,
    );
  }
  const only = left ?? right;
  if (!only) return text("It has no children, so the queue only gets shorter.", "এর কোনো child নেই, তাই queue শুধু ছোট হলো।");
  return left
    ? text(
        `Its left child ${only.value} joins the queue. The right side is null, so nothing is added for it.`,
        `তার বাঁ child ${only.value} queue-এ দাঁড়াল। ডান দিক null, তাই সেখান থেকে কিছু যোগ হলো না।`,
      )
    : text(
        `Its right child ${only.value} joins the queue. The left side is null, so nothing is added for it.`,
        `তার ডান child ${only.value} queue-এ দাঁড়াল। বাঁ দিক null, তাই সেখান থেকে কিছু যোগ হলো না।`,
      );
}

/** Runs breadth-first search with one round per level, and records every node that is taken. */
function record(root: TreeNode): FrameInput[] {
  const waiting = [root];
  const levels: number[][] = [];
  const finished = new Set<TreeNode>();
  const frames: FrameInput[] = [];

  /** `size` is the number of nodes in this level, `taken` how many of them have left the queue. */
  const draw = (size: number, taken: number, current?: TreeNode): PanelInput[] => {
    const sameLevel = waiting.slice(0, size - taken);
    return [
      {
        kind: "tree",
        nodes: drawnNodes(root, (node) =>
          node === current ? "active" : finished.has(node) ? "done" : sameLevel.includes(node) ? "window" : undefined,
        ),
      },
      queue(
        text("Queue", "Queue"),
        waiting.map((node) => node.value),
        { window: range(0, sameLevel.length - 1) },
      ),
      vars({ size, taken }, size === 0 ? [] : [current ? "taken" : "size"]),
      map(
        text("Result: level → values", "ফল: level → মান"),
        levels.map((values, level): [number, string] => [level, `[${values.join(", ")}]`]),
      ),
    ];
  };

  while (waiting.length > 0) {
    const size = waiting.length;
    const level = levels.length;
    const values = waiting.map((node) => node.value).join(", ");
    frames.push(
      frame(
        text(`Level ${level}: size is ${size}`, `Level ${level}: size ${size}`),
        level === 0
          ? text(
              "Only the root is in the queue. We write down the size, 1, before taking anything, so we know when this level ends.",
              "queue-এ আছে শুধু root। কিছু নেওয়ার আগেই size লিখে রাখি, 1। এতে বোঝা যাবে এই level কোথায় শেষ।",
            )
          : text(
              `The queue now holds exactly level ${level}: ${values}. We write down its size, ${size}, because the queue will change while we work.`,
              `queue-এ এখন আছে ঠিক level ${level}-এর node: ${values}। size ${size} লিখে রাখি, কারণ কাজের মাঝেই queue বদলাতে থাকবে।`,
            ),
        draw(size, 0),
      ),
    );

    const current: number[] = [];
    levels.push(current);
    for (let taken = 1; taken <= size; taken += 1) {
      const node = waiting.shift();
      if (!node) break;
      current.push(node.value);
      if (node.left) waiting.push(node.left);
      if (node.right) waiting.push(node.right);
      const children = childrenText(node);
      frames.push(
        frame(
          text(`Take ${node.value}`, `${node.value} নিলাম`),
          text(
            `${node.value} leaves the front and goes into level ${level}. ${children.en}`,
            `${node.value} সামনে থেকে বেরিয়ে level ${level}-এ গেল। ${children.bn}`,
          ),
          draw(size, taken, node),
        ),
      );
      finished.add(node);
    }
  }

  frames.push(
    frame(
      text("The queue is empty", "queue খালি"),
      text(
        `No node is waiting, so every level is complete. We return ${levels.length} lists, one per level.`,
        `আর কোনো node অপেক্ষায় নেই, সব level শেষ। প্রতি level-এর জন্য একটি করে মোট ${levels.length}টি list return করি।`,
      ),
      draw(0, 0),
      "success",
    ),
  );
  return frames;
}

const SAMPLE: TreeNode = { value: 5, left: { value: 3 }, right: { value: 8, left: { value: 6 } } };
const WITH_GAPS: TreeNode = {
  value: 9,
  left: { value: 4, right: { value: 2 } },
  right: { value: 7, left: { value: 8, right: { value: 6 } }, right: { value: 1 } },
};

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Use breadth-first search with a queue. Put the root in the queue. At the start of each round the queue holds exactly one level, so read its size once and take that many nodes. Add their values to one list and put their non-null children at the back. When the round ends, the queue holds the next level. Every node enters and leaves the queue once, so it takes O(n) time, and the queue needs O(w) space, where w is the number of nodes in the widest level. For an empty tree, return an empty list.",
    "queue দিয়ে breadth-first search (BFS) চালাব। শুরুতে root-কে queue-এ রাখি। প্রতি round-এর শুরুতে queue-এ থাকে ঠিক একটি level-এর node। তাই size একবার পড়ে নিয়ে ঠিক ততগুলো node বের করি। তাদের মানগুলো যায় একটি list-এ, আর যেসব child null নয়, তারা দাঁড়ায় queue-এর পেছনে। round শেষ হলে queue-এ থাকে পরের level। প্রতিটি node একবার ঢোকে, একবার বের হয়, তাই সময় O(n)। queue-এর space O(w), যেখানে w হলো সবচেয়ে চওড়া level-এর node সংখ্যা। tree খালি হলে খালি list return করব।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "A level is a group of nodes at the same distance from the root. The root is level 0, its children are level 1, and so on. You return one list per level, and inside each list the values go from left to right.",
            "root থেকে সমান দূরত্বে থাকা node-গুলো মিলে একটি level। root হলো level 0, তার child-রা level 1, এভাবে চলতে থাকে। প্রতি level-এর জন্য একটি list দিতে হবে, আর list-এর ভেতরে মান থাকবে বাঁ থেকে ডানে।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**The grouping is the real work.** Visiting nodes level by level is standard. You also need to know where one level ends and the next begins.",
              "**আসল কাজ ভাগ করা।** level ধরে node দেখা পরিচিত কৌশল। কিন্তু একটি level কোথায় শেষ আর পরেরটি কোথায় শুরু, সেটিও বুঝতে হবে।",
            ),
            text(
              "**Neighbours in a level may not share a parent.** A tree has links only from parent to child. Nothing leads from one node to the next one beside it.",
              "**একই level-এর পাশাপাশি node-এর parent আলাদা হতে পারে।** tree-তে link থাকে শুধু parent থেকে child-এ। পাশের node-এ যাওয়ার সরাসরি কোনো পথ নেই।",
            ),
            text(
              "**Children can be missing.** The result holds only real nodes, with no placeholder for a gap.",
              "**কোনো কোনো child না-ও থাকতে পারে।** ফলে থাকবে শুধু সত্যিকারের node, ফাঁকা জায়গার জন্য কিছু বসবে না।",
            ),
            text(
              "**An empty tree gives an empty list.** That is `[]`, not `[[]]`.",
              "**খালি tree মানে খালি list।** অর্থাৎ `[]`, `[[]]` নয়।",
            ),
          ],
        },
        {
          type: "example",
          input: "root 5, children 3 and 8, and 8 has a left child 6",
          output: "[[5], [3, 8], [6]]",
          text: text(
            "6 is alone in its level. It does not matter that it hangs under 8 and that 3 has no children.",
            "6 তার level-এ একা। সে 8-এর নিচে আছে, 3-এর কোনো child নেই, এসবে কিছু যায় আসে না।",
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
              title: text("Notice that depth-first goes the wrong way", "depth-first অন্য দিকে চলে যায়"),
              text: text(
                "Ordinary recursion dives to the bottom of the left side before it sees the right child of the root. The question wants all of level 1 before any of level 2.",
                "সাধারণ recursion আগে বাঁ দিকের একদম নিচে নামে, root-এর ডান child দেখে অনেক পরে। অথচ প্রশ্ন চায় level 2 ধরার আগে level 1 পুরো শেষ হোক।",
              ),
            },
            {
              title: text("Find who must be served first", "কে আগে সুযোগ পাবে, ভাবুন"),
              text: text(
                "If 3 is visited before 8, the children of 3 must come before the children of 8. First in, first out: that is a queue. Going through a tree or graph this way is called **breadth-first search**, or BFS.",
                "3 যদি 8-এর আগে আসে, তাহলে 3-এর child-দেরও আসতে হবে 8-এর child-দের আগে। যে আগে আসে, সে আগে যায়, এটিই queue। tree বা graph এভাবে ঘোরাকে বলে **breadth-first search**, সংক্ষেপে BFS।",
              ),
            },
            {
              title: text("Use the queue itself to find the end of a level", "level-এর শেষ চিনতে queue-কেই কাজে লাগান"),
              text: text(
                "At the start only level 0 is in the queue. If you take out a whole level and add the children, only the next level is left. So at the start of each round the size of the queue is the size of the level. Save that number and take exactly that many nodes.",
                "শুরুতে queue-এ শুধু level 0। একটি level-এর সব node বের করে তাদের child-দের ঢোকালে queue-এ পড়ে থাকে শুধু পরের level। তার মানে প্রতি round-এর শুরুতে queue-এর size-ই ওই level-এর size। সংখ্যাটি লিখে রাখুন, আর ঠিক ততগুলো node-ই বের করুন।",
              ),
            },
            {
              title: text("Skip null children when adding", "null child ঢোকাবেনই না"),
              text: text(
                "If only real nodes enter the queue, the size is right and no later step has to test for null.",
                "queue-এ শুধু আসল node ঢুকলে size-ও ঠিক থাকে, পরে কোথাও null-এর check-ও লাগে না।",
              ),
            },
          ],
        },
        trace(
          text("One round per level", "প্রতি level-এ এক round"),
          {
            active: text("taken or changed in this step", "এই ধাপে নেওয়া হলো বা বদলাল"),
            window: text("same level, still waiting", "একই level, এখনো অপেক্ষায়"),
            done: text("already in the result", "ফলে জায়গা পেয়ে গেছে"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record(SAMPLE) },
            { id: "gaps", label: text("A tree with gaps", "মাঝে মাঝে child নেই"), frames: record(WITH_GAPS) },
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
              "**Empty tree:** return before the root enters the queue. Otherwise you read the value of a null pointer.",
              "**খালি tree:** root-কে queue-এ ঢোকানোর আগেই return করুন। নইলে null pointer-এর মান পড়তে যাবেন।",
            ),
            text(
              "**Reading the size inside the loop condition:** `i < nodes.size()` is checked again after children were added. For the sample it produces `[[5, 3], [8], [6]]`, with two levels mixed.",
              "**loop-এর শর্তেই size পড়া:** `i < nodes.size()` লিখলে child ঢোকার পরেও size নতুন করে পড়া হয়। প্রশ্নের উদাহরণে তখন আসে `[[5, 3], [8], [6]]`, দুই level মিশে যায়।",
            ),
            text(
              "**A tree that is one long chain:** every level has one node. The queue stays tiny, while a recursive solution would go n calls deep.",
              "**পুরো tree একটি লম্বা শিকল:** প্রতি level-এ একটি করে node। queue ছোটই থাকে, কিন্তু recursive সমাধানে একটির ভেতরে আরেকটি করে n-টি call জমত।",
            ),
            text(
              "**Equal values:** they need no special care, because the queue holds nodes, not values.",
              "**একই মান বারবার:** আলাদা কিছু করতে হয় না, কারণ queue-এ থাকে node, মান নয়।",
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
              approach: text("BFS with a queue", "queue দিয়ে BFS"),
              time: "O(n)",
              space: "O(w)",
              why: text(
                "Each node is added and removed once. The queue never holds more than two neighbouring levels, and w is the widest level. In a perfectly filled tree the last level has about n / 2 nodes, so the worst case is O(n). The returned lists are not counted.",
                "প্রতিটি node একবার ঢোকে, একবার বের হয়। queue-এ একসঙ্গে বড়জোর পাশাপাশি দুটি level থাকে, আর w হলো সবচেয়ে চওড়া level। পুরোপুরি ভরা tree-তে শেষ level-এই প্রায় n / 2 node, তাই worst case O(n)। যে list-গুলো return করছি, সেগুলো এই হিসাবে নেই।",
              ),
              chosen: true,
            },
            {
              approach: text("Recursion that passes the level number", "level নম্বর সঙ্গে নিয়ে recursion"),
              time: "O(n)",
              space: "O(h)",
              why: text(
                "Visit left before right and append each value to the list of its level. It gives the same result. The call stack is as deep as the height h: small for a balanced tree, n for a chain.",
                "আগে বাঁ, পরে ডান দেখুন, আর প্রতিটি মান তার level-এর list-এ জুড়ে দিন। ফল একই আসে। call stack-এর গভীরতা tree-এর উচ্চতা h-এর সমান: balanced tree-তে কম, শিকলের মতো tree-তে n।",
              ),
            },
            {
              approach: text("Search the whole tree once per level", "প্রতি level-এর জন্য root থেকে আবার খোঁজা"),
              time: "O(n²) worst case",
              space: "O(h)",
              why: text(
                "Every level starts again from the root. In a chain, level k costs k steps, and these add up to about n² / 2.",
                "প্রতিটি level-এর জন্য root থেকে নতুন করে নামতে হয়। শিকলের মতো tree-তে level k-তে যেতে লাগে k ধাপ, সব যোগ করলে প্রায় n² / 2।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "“Level by level” or “nearest first” points to BFS and a queue.",
      "“level ধরে ধরে” বা “কাছেরটি আগে” শুনলেই BFS আর queue-এর কথা ভাবুন।",
    ),
    text(
      "At the start of a round, the size of the queue is the size of the level. Read it once.",
      "round-এর শুরুতে queue-এর size মানেই level-এর size। একবারই পড়ুন।",
    ),
    text(
      "Put only real nodes in the queue, and the rest of the code needs no null checks.",
      "queue-এ শুধু আসল node রাখুন, বাকি code-এ null দেখতে হবে না।",
    ),
    text(
      "BFS memory grows with the width of the tree, recursion with its height.",
      "tree যত চওড়া, BFS-এর memory তত বেশি। tree যত গভীর, recursion-এর memory তত বেশি।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <cstddef>
#include <iostream>
#include <queue>
#include <vector>

struct TreeNode {
    int value;
    const TreeNode* left = nullptr;
    const TreeNode* right = nullptr;
};

// Returns the values of the tree, one list per level, from left to right.
std::vector<std::vector<int>> levelOrder(const TreeNode* root) {
    std::vector<std::vector<int>> levels;
    if (root == nullptr) {
        return levels;
    }

    std::queue<const TreeNode*> nodes;
    nodes.push(root);
    while (!nodes.empty()) {
        const std::size_t levelSize = nodes.size();  // Read it before children are added.
        std::vector<int> values;
        values.reserve(levelSize);

        for (std::size_t i = 0; i < levelSize; ++i) {
            const TreeNode* node = nodes.front();
            nodes.pop();
            values.push_back(node->value);
            if (node->left != nullptr) {
                nodes.push(node->left);
            }
            if (node->right != nullptr) {
                nodes.push(node->right);
            }
        }
        levels.push_back(values);
    }
    return levels;
}

void print(const std::vector<std::vector<int>>& levels) {
    std::cout << "[";
    for (std::size_t level = 0; level < levels.size(); ++level) {
        std::cout << (level == 0 ? "[" : ", [");
        for (std::size_t i = 0; i < levels[level].size(); ++i) {
            std::cout << (i == 0 ? "" : ", ") << levels[level][i];
        }
        std::cout << "]";
    }
    std::cout << "]\n";
}

int main() {
    const TreeNode six{6};
    const TreeNode three{3};
    const TreeNode eight{8, &six};
    const TreeNode five{5, &three, &eight};
    print(levelOrder(&five));  // [[5], [3, 8], [6]]
    return 0;
}
`,
    notes: [
      text(
        "`levelSize` is a separate constant, so adding children cannot change how many times the inner loop runs.",
        "`levelSize` আলাদা একটি constant। তাই child যোগ হলেও ভেতরের loop কতবার চলবে, তা বদলায় না।",
      ),
      text(
        "`front` only reads the element and `pop` returns nothing, so `std::queue` needs both calls.",
        "`front` শুধু element-টি পড়ে, আর `pop` কিছু return করে না। তাই `std::queue`-তে দুটিই লাগে।",
      ),
      text(
        "The nodes in `main` are local variables, so nothing has to be freed. Real code would usually own them with `std::unique_ptr`.",
        "`main`-এর node-গুলো local variable, তাই আলাদা করে memory ছাড়তে হয় না। বাস্তব code-এ সাধারণত `std::unique_ptr` দিয়ে এগুলোর মালিকানা রাখা হয়।",
      ),
    ],
  },
  references: cite("gfg-level-order", "mit-lec9-bfs", "tih-tree"),
};
