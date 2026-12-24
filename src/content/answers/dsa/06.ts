import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, text, trace } from "../builders";

interface ListState {
  values: number[];
  /** Where each node's link goes. Null means the end of the list. */
  next: (number | null)[];
}

const idOf = (index: number | null) => (index === null ? null : `node-${index}`);

function newList(values: number[]): ListState {
  return { values, next: values.map((_, index) => (index + 1 < values.length ? index + 1 : null)) };
}

/** `linkMark` colors links by the node they start from. */
function draw(
  { values, next }: ListState,
  pointers: Record<string, number | null>,
  linkMark: (from: number) => Mark | undefined,
  nodeMark: (index: number) => Mark | undefined = () => undefined,
): PanelInput[] {
  return [
    {
      kind: "linked-list",
      nodes: values.map((value, index) => ({ id: `node-${index}`, value: String(value), mark: nodeMark(index) })),
      links: next.map((to, from) => ({ from: `node-${from}`, to: idOf(to), mark: linkMark(from) })),
      pointers: Object.entries(pointers).map(([label, at]) => ({ at: idOf(at), label })),
    },
  ];
}

/** Reverses the list and records the flip and the move for every node. */
function record(values: number[]): FrameInput[] {
  const list = newList(values);
  const valueAt = (index: number | null) => (index === null ? "null" : String(values[index]));
  let prev: number | null = null;
  let curr: number | null = 0;

  const frames = [
    frame(
      text("Two pointers, nothing reversed", "দুটি pointer, এখনো কিছু উল্টায়নি"),
      text(
        "curr is the node to work on. prev is the head of the part already reversed, which is empty, so it is null.",
        "যে node নিয়ে এখন কাজ হবে, curr সেখানে। prev হলো উল্টানো অংশের head। এখনো কিছু উল্টানো হয়নি, তাই prev এখন null।",
      ),
      draw(list, { prev, curr }, () => undefined),
    ),
  ];

  while (curr !== null) {
    const at: number = curr;
    const next: number | null = list.next[at];
    list.next[at] = prev;
    frames.push(
      frame(
        text(`Turn the link of ${values[at]}`, `${values[at]}-এর link ঘোরাই`),
        next === null && prev === null
          ? text(
              `There is nothing after ${values[at]} and nothing before it. Its link was null and it is set to null again.`,
              `${values[at]}-এর পরে কিছু নেই, আগেও কিছু নেই। link আগেও null ছিল, এখনো null-ই বসে।`,
            )
          : text(
              `Save next = ${valueAt(next)} first. Then ${values[at]} links back to ${valueAt(prev)}, because that is where prev stands.`,
              `আগে next = ${valueAt(next)} রেখে দিই। তারপর ${values[at]}-এর link ঘুরিয়ে দিই ${valueAt(prev)}-এর দিকে, কারণ prev সেখানেই আছে।`,
            ),
        draw(list, { prev, curr: at, next }, (from) => (from === at ? "active" : from < at ? "done" : undefined)),
      ),
    );
    prev = at;
    curr = next;
    const finished = curr === null;
    frames.push(
      frame(
        finished ? text("curr is null, so stop", "curr এখন null, কাজ শেষ") : text("Move one node ahead", "এক node এগোই"),
        finished
          ? text(
              `Every link has been turned. prev stands on ${values[at]}, the last node we handled, and that is the new head.`,
              `সব link ঘোরানো শেষ। prev দাঁড়িয়ে আছে সবশেষে ধরা node ${values[at]}-এ, সেটিই নতুন head।`,
            )
          : text(
              `prev moves to ${values[at]}, the head of the reversed part. curr moves to ${valueAt(curr)}, which we can reach only because we saved it.`,
              `prev যায় ${values[at]}-এ, উল্টানো অংশের head এখন এটি। curr যায় ${valueAt(curr)}-এ। আগে রেখে দিয়েছিলাম বলেই সেখানে যাওয়া গেল।`,
            ),
        draw(list, { prev, curr }, (from) => (from <= at ? "done" : undefined), (index) => (finished && index === at ? "done" : undefined)),
        finished ? "success" : undefined,
      ),
    );
  }
  return frames;
}

/** Shows what is lost when the link is turned before the next node is saved. */
function recordLostList(values: number[]): FrameInput[] {
  const list = newList(values);
  const before = frame(
    text("Same start, but no next", "শুরু একই, তবে next নেই"),
    text(
      "This version forgets to save the next node before turning the link.",
      "এখানে link ঘোরানোর আগে পরের node-টি রেখে দিতে ভুলে গেছি।",
    ),
    draw(list, { prev: null, curr: 0 }, () => undefined),
  );
  list.next[0] = null;
  const lost = (index: number): Mark | undefined => (index > 0 ? "warn" : undefined);
  const after = frame(
    text("The rest of the list is lost", "list-এর বাকিটা হারিয়ে গেল"),
    text(
      `The only link to ${values[1]} was the one inside ${values[0]}, and we just overwrote it. Nothing leads to the other nodes now, so the loop would stop and return a list with only ${values[0]}.`,
      `${values[1]}-এ যাওয়ার একমাত্র link ছিল ${values[0]}-এর ভেতরে, আর সেটিই এইমাত্র মুছে ফেলেছি। বাকি node-গুলোতে যাওয়ার পথ নেই। loop এখানেই থামবে, ফেরত আসবে শুধু ${values[0]}।`,
    ),
    draw(list, { prev: null, curr: 0 }, (from) => (from === 0 ? "active" : "warn"), lost),
    "error",
  );
  return [before, after];
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "I walk through the list once and turn each link to point backwards. Three pointers are enough: `prev` for the part already reversed, `curr` for the node I am on, and `next` to remember the rest of the list before I overwrite the link. When `curr` becomes null, `prev` is the new head. It takes O(n) time and O(1) extra space, and it handles empty and single-node lists without special cases.",
    "list-টি একবার ঘুরে প্রতিটি link পেছনের দিকে ঘুরিয়ে দেব। তিনটি pointer হলেই চলে: `prev` হলো যেটুকু উল্টানো হয়ে গেছে তার শুরু, `curr` হলো এখনকার node, আর `next` মনে রাখে list-এর বাকি অংশ, কারণ link বদলালেই সেই পথ হারিয়ে যায়। `curr` null হয়ে গেলে `prev`-ই নতুন head। সময় O(n), বাড়তি space O(1)। খালি list বা এক node-এর list-এর জন্য আলাদা কিছু লিখতে হয় না।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "In a **singly linked list** each node holds a value and one link, to the node after it. You receive the first node, the **head**. The old last node must become the head, and every link must point the other way.",
            "**singly linked list**-এ প্রতিটি node-এ থাকে একটি মান আর একটিমাত্র link, যেটি পরের node-কে দেখায়। আপনাকে দেওয়া হবে প্রথম node, অর্থাৎ **head**। কাজ শেষে আগের শেষ node-টি হবে head, আর সব link ঘুরে যাবে উল্টো দিকে।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**In place.** Reuse the nodes you were given and change only their links. Do not build a second list.",
              "**in place, মানে আগের node দিয়েই।** যে node-গুলো আছে সেগুলোই থাকবে, বদলাবে শুধু link। নতুন আরেকটি list বানানো যাবে না।",
            ),
            text(
              "**No way back.** A node does not know who points to it. While you stand on 2, nothing in 2 tells you that 1 comes before it.",
              "**পেছনে ফেরার পথ নেই।** কোন node তার দিকে point করছে, কোনো node তা জানে না। আপনি 2-এ দাঁড়িয়ে থাকলে 2-এর ভেতরে কোথাও লেখা নেই যে তার আগে 1 আছে।",
            ),
            text(
              "**Return the new head.** The caller still holds the old head, which is now the last node.",
              "**নতুন head return করুন।** যিনি function-টি call করেছেন, তাঁর হাতে এখনো আগের head, যেটি এখন শেষ node।",
            ),
          ],
        },
        {
          type: "example",
          input: "1 → 2 → 3 → 4",
          output: "4 → 3 → 2 → 1",
          text: text(
            "No node moves in memory. Node 1 now links to null, and nodes 2, 3 and 4 link to the node that used to come before them.",
            "memory-তে কোনো node জায়গা বদলায় না। 1 এখন দেখায় null-কে, আর 2, 3, 4 দেখায় ঠিক তাদের আগের node-টিকে।",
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
              title: text("Start with extra memory", "বাড়তি memory দিয়ে শুরু করুন"),
              text: text(
                "You could push every node onto a stack and pop them in reverse order. That is O(n) time, but also O(n) space, which the question forbids.",
                "সব node একটি stack-এ তুলে একে একে নামালেই উল্টো ক্রম পাওয়া যায়। সময় O(n), কিন্তু space-ও O(n), যা প্রশ্নে মানা।",
              ),
            },
            {
              title: text("Look at one node only", "শুধু একটি node নিয়ে ভাবুন"),
              text: text(
                "What has to change at node 3? Only its link: it should go to 2 and not to 4. So when you arrive at a node, you must already know the one before it. Keep that in `prev`.",
                "node 3-এ কী বদলাতে হবে? শুধু link: 4-এর বদলে সেটি যাবে 2-এ। তাহলে একটি node-এ পৌঁছানোর সময় তার আগের node-টি জানা থাকা চাই। সেটি রাখুন `prev`-এ।",
              ),
            },
            {
              title: text("Save before you overwrite", "মোছার আগে রেখে দিন"),
              text: text(
                "The link you are about to change is also your only road to the rest of the list. Copy it into `next` first. Forgetting this is the most common bug in this problem.",
                "যে link বদলাতে যাচ্ছেন, list-এর বাকি অংশে যাওয়ার একমাত্র পথও সেটিই। তাই আগে সেটি `next`-এ রেখে নিন। এই সমস্যায় সবচেয়ে বেশি ভুল হয় এখানেই।",
              ),
            },
            {
              title: text("Repeat four small actions", "চারটি ছোট কাজ বারবার"),
              text: text(
                "Save `next`, turn the link of `curr` to `prev`, move `prev` to `curr`, move `curr` to `next`. After every round, `prev` heads a correctly reversed list and `curr` heads the untouched rest.",
                "`next` রেখে দিন, `curr`-এর link ঘোরান `prev`-এর দিকে, `prev`-কে আনুন `curr`-এ, শেষে `curr`-কে নিন `next`-এ। প্রতিবার শেষে `prev` থেকে শুরু হয় ঠিকঠাক উল্টানো অংশ, আর `curr` থেকে শুরু হয় যে অংশে এখনো হাত পড়েনি।",
              ),
            },
          ],
        },
        trace(
          text("Turning the links one by one", "একটি একটি করে link ঘোরানো"),
          {
            active: text("the link just changed", "এইমাত্র বদলানো link"),
            done: text("already reversed", "উল্টানো হয়ে গেছে"),
            warn: text("can no longer be reached", "আর পৌঁছানো যায় না"),
          },
          [
            { id: "sample", label: text("The sample", "প্রশ্নের উদাহরণ"), frames: record([1, 2, 3, 4]) },
            { id: "single", label: text("A single node", "একটিমাত্র node"), frames: record([7]) },
            { id: "forgot-next", label: text("If you do not save next", "next না রাখলে"), frames: recordLostList([1, 2, 3, 4]) },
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
              "**Empty list:** `curr` starts as null, the loop never runs, and `prev` is still null. Returning it is correct.",
              "**খালি list:** `curr` শুরুতেই null, তাই loop একবারও চলে না। `prev`-ও null-ই থাকে, আর সেটি return করাই ঠিক উত্তর।",
            ),
            text(
              "**One node:** its link was null and becomes null again. The same node is returned.",
              "**একটিমাত্র node:** তার link আগেও null ছিল, পরেও null। ফেরত আসে সেই একই node।",
            ),
            text(
              "**The old head must end in null:** this happens because `prev` starts as null. If it started as the head, the last node would point to itself and printing the list would never stop.",
              "**পুরোনো head-এর link null হতে হবে:** `prev` null দিয়ে শুরু হয় বলেই এটি ঠিকমতো হয়। শুরুতে `prev`-এ head রাখলে শেষ node নিজেকেই দেখাত, আর list print করা কখনো থামত না।",
            ),
            text(
              "**A list with a cycle:** it has no last node, so “reversed” is not well defined. This loop does stop, but it returns the original head. Ask whether cycles are possible.",
              "**list-এ cycle থাকলে:** শেষ node বলে কিছু নেই, তাই উল্টানোর মানেও পরিষ্কার নয়। এই loop থামবে ঠিকই, তবে ফেরত দেবে শুরুর head-টিই। cycle থাকতে পারে কি না, জিজ্ঞেস করে নিন।",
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
              approach: text("Three pointers in a loop", "loop-এ তিনটি pointer"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "Each node is visited once and gets a fixed amount of work. The three pointers are the only extra memory.",
                "প্রতিটি node-এ একবারই যেতে হয়, আর কাজও নির্দিষ্ট কয়েকটি। বাড়তি memory বলতে শুধু তিনটি pointer।",
              ),
              chosen: true,
            },
            {
              approach: text("Recursion", "Recursion"),
              time: "O(n)",
              space: "O(n)",
              why: text(
                "It creates no nodes, but every node keeps one call open on the call stack. That is not O(1) space, and a very long list can overflow the stack.",
                "নতুন node বানায় না, কিন্তু প্রতিটি node-এর জন্য call stack-এ একটি করে call খোলা থাকে। তাই এটি O(1) space নয়, আর list খুব লম্বা হলে stack overflow হতে পারে।",
              ),
            },
            {
              approach: text("Stack of nodes", "node-গুলো stack-এ রাখা"),
              time: "O(n)",
              space: "O(n)",
              why: text(
                "Easy to understand, but it stores a pointer to every node.",
                "বোঝা সহজ, তবে প্রতিটি node-এর একটি করে pointer জমা রাখতে হয়।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Reversing a list means turning its links. The nodes and values stay where they are.",
      "list উল্টানো মানে link ঘোরানো। node আর তার মান যেখানে ছিল সেখানেই থাকে।",
    ),
    text(
      "Before you overwrite a link, save where it led.",
      "কোনো link বদলানোর আগে সেটি কোথায় যেত, তা রেখে দিন।",
    ),
    text(
      "Start `prev` at null and return `prev`. Empty and single-node lists then work by themselves.",
      "`prev` শুরু করুন null দিয়ে, শেষে `prev`-ই return করুন। খালি আর এক node-এর list তখন নিজে থেকেই ঠিক চলে।",
    ),
    text(
      "The recursive version uses O(n) stack space, so it does not meet an O(1) requirement.",
      "recursion-এ call stack-এ O(n) space লাগে, তাই O(1)-এর শর্ত মেটে না।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <iostream>
#include <vector>

struct Node {
    int value;
    Node* next = nullptr;
};

// Turns every link around and returns the new head.
Node* reverseList(Node* head) {
    Node* prev = nullptr;
    Node* curr = head;
    while (curr != nullptr) {
        Node* next = curr->next;  // save the rest before the link changes
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}

// Adding at the front builds the list backwards, so read the values from the end.
Node* buildList(const std::vector<int>& values) {
    Node* head = nullptr;
    for (auto it = values.rbegin(); it != values.rend(); ++it) {
        head = new Node{*it, head};
    }
    return head;
}

void printList(const Node* head) {
    for (const Node* node = head; node != nullptr; node = node->next) {
        std::cout << node->value << (node->next != nullptr ? " -> " : "");
    }
    std::cout << "\n";
}

void deleteList(Node* head) {
    while (head != nullptr) {
        Node* next = head->next;
        delete head;
        head = next;
    }
}

int main() {
    Node* head = buildList({1, 2, 3, 4});
    head = reverseList(head);
    printList(head);  // 4 -> 3 -> 2 -> 1
    deleteList(head);
    return 0;
}
`,
    notes: [
      text(
        "`reverseList` is the answer. The other functions only build, print and free the example list.",
        "আসল উত্তর `reverseList`। বাকি function-গুলো শুধু উদাহরণের list-টি বানায়, print করে আর memory ছেড়ে দেয়।",
      ),
      text(
        "Assign the result back, as in `head = reverseList(head)`. The old `head` still points to node 1, which is now the end of the list.",
        "ফলাফলটি আবার রাখুন, যেমন `head = reverseList(head)`। তা না করলে `head` node 1-কেই দেখাতে থাকবে, যেটি এখন list-এর শেষ।",
      ),
      text(
        "`deleteList` has the same trap: read `next` before you delete the node that holds it.",
        "`deleteList`-এও একই ফাঁদ: node মুছে ফেলার আগে তার `next` পড়ে নিতে হয়।",
      ),
    ],
  },
  references: cite("gfg-reverse-ll", "mit-lec2-ds", "tih-ll"),
};
