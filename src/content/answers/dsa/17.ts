import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, text, trace, vars } from "../builders";

/** A list as an array of names. `next[i]` is the position after node i, or null at the end. */
interface List {
  names: string[];
  next: (number | null)[];
}

interface Positions {
  slow: number | null;
  fast: number | null;
}

/** Draws the list with both pointers, and marks the node where they stand together. */
function draw({ names, next }: List, { slow, fast }: Positions, steps: number, entry?: number): PanelInput[] {
  const idOf = (at: number | null) => (at === null ? null : names[at].toLowerCase());
  return [
    {
      kind: "linked-list",
      nodes: names.map((name, at) => ({
        id: name.toLowerCase(),
        value: name,
        ...(at === entry
          ? { mark: "done" as const }
          : at === slow || at === fast
            ? { mark: "active" as const }
            : {}),
      })),
      links: next.map((to, from) => ({ from: names[from].toLowerCase(), to: idOf(to) })),
      pointers: [
        { at: idOf(slow), label: "slow" },
        { at: idOf(fast), label: "fast" },
      ],
    },
    vars({ steps }),
  ];
}

/** Runs both phases of Floyd's algorithm and records every move. */
function record(list: List): FrameInput[] {
  const { names, next } = list;
  const after = (at: number | null) => (at === null ? null : next[at]);
  const nameOf = (at: number | null) => (at === null ? "null" : names[at]);

  let slow: number | null = 0;
  let fast: number | null = 0;
  let steps = 0;
  const frames = [
    frame(
      text("Both start at the head", "দুজনেই শুরু করে head থেকে"),
      text(
        "In every step slow follows one link and fast follows two. They are equal now, so we compare them only after a move.",
        "প্রতি ধাপে slow এগোয় এক link, fast এগোয় দুই link। এখন দুজন এক জায়গায়ই আছে, তাই তুলনা করব নড়ার পরে।",
      ),
      draw(list, { slow, fast }, steps),
    ),
  ];

  while (fast !== null && next[fast] !== null) {
    slow = after(slow);
    fast = after(after(fast));
    steps += 1;
    if (slow === fast) break;
    frames.push(
      frame(
        text(`Step ${steps}`, `ধাপ ${steps}`),
        fast === null
          ? text(
              `slow moves to ${nameOf(slow)}. fast follows its two links and lands on null, the end of the list.`,
              `slow গেল ${nameOf(slow)}-এ। fast দুই link এগিয়ে পড়ল null-এ, অর্থাৎ list-এর শেষে।`,
            )
          : text(
              `slow moves to ${nameOf(slow)} and fast to ${nameOf(fast)}. They are on different nodes, so we go on.`,
              `slow গেল ${nameOf(slow)}-এ, fast গেল ${nameOf(fast)}-এ। দুজন আলাদা node-এ, তাই চলতে থাকি।`,
            ),
        draw(list, { slow, fast }, steps),
      ),
    );
  }

  if (slow !== fast || fast === null) {
    frames.push(
      frame(
        text("There is an end, so there is no cycle", "শেষ আছে, তাই cycle নেই"),
        text(
          "A list with a cycle never reaches null. fast did, so the answer is null.",
          "cycle থাকলে কেউ কখনো null-এ পৌঁছায় না। fast পৌঁছেছে, তাই উত্তর null।",
        ),
        draw(list, { slow, fast }, steps),
        "error",
      ),
    );
    return frames;
  }

  frames.push(
    frame(
      text(`They meet at ${nameOf(slow)}`, `দেখা হলো ${nameOf(slow)}-এ`),
      text(
        `After ${steps} steps both stand on ${nameOf(slow)}, which is only possible in a cycle. This is the meeting point, not necessarily the start of the cycle.`,
        `${steps} ধাপ পরে দুজনেই ${nameOf(slow)}-এ। cycle না থাকলে এমন হতো না। তবে এটি শুধু দেখা হওয়ার জায়গা, cycle এখান থেকেই শুরু এমন কথা নেই।`,
      ),
      draw(list, { slow, fast }, steps),
    ),
  );

  slow = 0;
  steps = 0;
  frames.push(
    frame(
      text("slow goes back to the head", "slow ফিরে যায় head-এ"),
      text(
        `fast stays on ${nameOf(fast)}. From now on both follow one link per step, so they move at the same speed.`,
        `fast থাকে ${nameOf(fast)}-এই। এখন থেকে দুজনেই প্রতি ধাপে এক link করে এগোবে, গতি সমান।`,
      ),
      draw(list, { slow, fast }, steps),
    ),
  );
  while (slow !== fast) {
    slow = after(slow);
    fast = after(fast);
    steps += 1;
    if (slow === fast) break;
    frames.push(
      frame(
        text(`One link each, step ${steps}`, `এক link করে, ধাপ ${steps}`),
        text(
          `slow is on ${nameOf(slow)} and fast is on ${nameOf(fast)}. They have not met yet.`,
          `slow এখন ${nameOf(slow)}-এ, fast ${nameOf(fast)}-এ। এখনো দেখা হয়নি।`,
        ),
        draw(list, { slow, fast }, steps),
      ),
    );
  }
  frames.push(
    frame(
      text(`The cycle begins at ${nameOf(slow)}`, `cycle শুরু ${nameOf(slow)} থেকে`),
      text(
        `Both arrive at ${nameOf(slow)} after ${steps} steps. That is the distance from the head to the cycle, so ${nameOf(slow)} is the answer.`,
        `${steps} ধাপ পরে দুজনেই ${nameOf(slow)}-এ পৌঁছাল। head থেকে cycle-এর দূরত্বও ঠিক এতটাই। তাই উত্তর ${nameOf(slow)}।`,
      ),
      draw(list, { slow, fast }, steps, slow ?? undefined),
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Use Floyd's algorithm: two pointers start at the head, `slow` moves one node at a time and `fast` moves two. If `fast` reaches null, the list has an end and there is no cycle. If the two meet, there is a cycle. Then put `slow` back at the head and move both one node at a time: the node where they meet again is where the cycle begins. This takes O(n) time and O(1) space, and the list is never changed.",
    "Floyd-এর algorithm ব্যবহার করব। দুটি pointer head থেকে শুরু করে: `slow` প্রতিবার এক node এগোয়, `fast` এগোয় দুই node। `fast` null-এ পৌঁছালে list-এর শেষ আছে, মানে cycle নেই। আর দুজনের দেখা হয়ে গেলে cycle আছে। তখন `slow`-কে আবার head-এ এনে দুজনকেই এক node করে এগোতে দিই। এবার যেখানে দেখা হবে, cycle শুরু সেখান থেকেই। সময় O(n), space O(1), আর list-এ কোনো বদল হয় না।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "In a normal linked list, following `next` finally brings you to null. If some node links back to an earlier one, or to itself, you go round forever. You must detect that, and also return the node where the loop is entered.",
            "সাধারণ linked list-এ `next` ধরে এগোলে একসময় null আসে। কিন্তু কোনো node যদি আগের কোনো node-এ, কিংবা নিজের দিকেই link করে, তাহলে আপনি অনন্তকাল ঘুরতেই থাকবেন। এটি ধরতে হবে, আর বলতে হবে ঘোরার পথে ঢোকার node কোনটি।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Two questions in one.** “Is there a cycle?” is the easier half. “Where does it begin?” needs its own argument.",
              "**এক প্রশ্নে দুটি প্রশ্ন।** “cycle আছে কি না” বের করা সহজ অংশ। “কোথা থেকে শুরু” বের করতে আলাদা যুক্তি লাগে।",
            ),
            text(
              "**O(1) extra space.** You may keep a few pointers, but not a set of all visited nodes.",
              "**বাড়তি space O(1)।** কয়েকটি pointer রাখা যাবে, কিন্তু দেখা হয়ে যাওয়া সব node জমিয়ে রাখা যাবে না।",
            ),
            text(
              "**Do not modify the list.** Marking nodes as visited or cutting links is not allowed.",
              "**list বদলানো যাবে না।** node-এ দাগ দিয়ে রাখা বা link কেটে দেওয়া, কোনোটিই চলবে না।",
            ),
            text(
              "**Return the node, not its value.** Two different nodes can hold the same value, so always compare pointers.",
              "**মান নয়, node return করুন।** আলাদা দুটি node-এ একই মান থাকতে পারে, তাই তুলনা করবেন pointer দিয়ে।",
            ),
          ],
        },
        {
          type: "example",
          input: "A → B → C → D → E → F → back to C",
          output: "node C",
          text: text(
            "A and B are the tail that leads into the cycle. C, D, E and F form the cycle. C is the answer because it is the first node of the cycle you reach from the head.",
            "A আর B হলো cycle পর্যন্ত যাওয়ার পথ। C, D, E, F মিলে cycle। head থেকে এগোলে cycle-এর যে node প্রথম পড়ে, সেটি C, তাই উত্তরও C।",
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
              title: text("Start with memory, then give it up", "আগে memory দিয়ে ভাবুন, পরে সেটি ছাড়ুন"),
              text: text(
                "The direct solution stores every visited node in a hash set. The first node you see twice is the start of the cycle. It is correct but needs O(n) space, so the question is what can replace the set.",
                "সোজা সমাধান: যে node-ই দেখছেন, একটি hash set-এ রাখুন। প্রথম যে node দ্বিতীয়বার পাবেন, cycle সেখান থেকেই শুরু। উত্তর ঠিক, কিন্তু space লাগে O(n)। তাহলে set-এর বদলে কী রাখা যায়?",
              ),
            },
            {
              title: text("Use two speeds", "দুজনকে দুই গতিতে চালান"),
              text: text(
                "Think of two runners on a round track. The faster one must catch the slower one. Once both pointers are inside the cycle, `fast` gets exactly one node closer in every step, so it cannot jump over `slow`. They meet by the end of the first lap of `slow` at the latest.",
                "গোল মাঠে দুজন দৌড়াচ্ছে ভাবুন। যে দ্রুত, সে অন্যজনকে একসময় ধরবেই। দুই pointer-ই cycle-এ ঢুকে গেলে প্রতি ধাপে দূরত্ব কমে ঠিক এক node, তাই `fast` কখনো `slow`-কে টপকে যেতে পারে না। `slow` প্রথম চক্কর শেষ করতে করতেই দেখা হয়ে যায়।",
              ),
            },
            {
              title: text("Restart from the head to find the entry", "entry খুঁজতে head থেকে আবার শুরু"),
              text: text(
                "The meeting point is usually not the entry. But if one pointer restarts at the head and both move one node at a time, they meet exactly at the entry. This looks like magic until you count the distances.",
                "দেখা হওয়ার জায়গা আর cycle-এ ঢোকার জায়গা (entry) সাধারণত এক নয়। তবে একজনকে head-এ ফিরিয়ে দুজনকে এক node করে চালালে তারা মেলে ঠিক entry-তেই। শুনতে জাদুর মতো, কিন্তু দূরত্ব গুনলেই কারণটি পরিষ্কার হয়।",
              ),
            },
          ],
        },
        trace(
          text("Slow and fast on three lists", "তিনটি list-এ slow আর fast"),
          {
            active: text("a pointer stands here", "এখানে একটি pointer আছে"),
            done: text("the node where the cycle begins", "যে node থেকে cycle শুরু"),
          },
          [
            {
              id: "cycle",
              label: text("A cycle of four nodes", "চার node-এর cycle"),
              frames: record({ names: ["A", "B", "C", "D", "E", "F"], next: [1, 2, 3, 4, 5, 2] }),
            },
            {
              id: "self-loop",
              label: text("A node that points to itself", "নিজের দিকেই link"),
              frames: record({ names: ["A", "B", "C"], next: [1, 2, 2] }),
            },
            {
              id: "no-cycle",
              label: text("No cycle", "cycle নেই"),
              frames: record({ names: ["A", "B", "C", "D"], next: [1, 2, 3, null] }),
            },
          ],
        ),
        {
          type: "heading",
          text: text("Why the second meeting is the entry", "দ্বিতীয়বার entry-তেই দেখা হয় কেন"),
        },
        {
          type: "list",
          items: [
            text(
              "**a** is the number of links from the head to the entry.",
              "**a** হলো head থেকে entry পর্যন্ত link-এর সংখ্যা।",
            ),
            text(
              "**b** is the number of links `slow` walks inside the cycle before the meeting.",
              "**b** হলো cycle-এ ঢোকার পর দেখা হওয়া পর্যন্ত `slow` যত link হেঁটেছে।",
            ),
            text(
              "**c** is the rest of that lap: the links from the meeting point forward to the entry. One full lap is b + c.",
              "**c** হলো ওই চক্করের বাকি পথ, মানে দেখা হওয়ার জায়গা থেকে সামনে এগিয়ে entry পর্যন্ত। পুরো এক চক্কর তাহলে b + c।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "At the meeting, `slow` has walked a + b links. `fast` has walked twice as many, and the extra part must be a whole number of laps, because both stand on the same node. So a + b = k(b + c) for some whole number k ≥ 1. Rearranged, that is **a = (k − 1)(b + c) + c**.",
            "দেখা হওয়ার সময় `slow` হেঁটেছে a + b link। `fast` হেঁটেছে তার দ্বিগুণ। দুজন একই node-এ আছে, তাই বাড়তি পথটুকু কয়েকটি পূর্ণ চক্কর ছাড়া আর কিছু নয়। অর্থাৎ a + b = k(b + c), যেখানে k একটি পূর্ণসংখ্যা, k ≥ 1। একটু সাজালে পাই **a = (k − 1)(b + c) + c**।",
          ),
        },
        {
          type: "text",
          text: text(
            "Read it as two walks. From the head, a links bring you to the entry. From the meeting point, the same a links are c links to the entry plus some full laps, which end at the entry again. Both pointers are there after a steps. They cannot meet earlier, because until then `slow` is still outside the cycle. In the first example a = 2, b = 2 and c = 2.",
            "সমীকরণটিকে দুজনের হাঁটা হিসেবে পড়ুন। head থেকে a link হাঁটলে পৌঁছাবেন entry-তে। আর দেখা হওয়ার জায়গা থেকে a link মানে c link হেঁটে entry, সঙ্গে কয়েকটি পূর্ণ চক্কর, যার শেষটাও entry-তেই। তাই a ধাপ পরে দুজনেই সেখানে। এর আগে দেখা হওয়া সম্ভব নয়, কারণ `slow` তখনো cycle-এর বাইরে। প্রথম উদাহরণে a = 2, b = 2, c = 2।",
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
              "**Empty list, or one node without a link:** `fast` or `fast->next` is null at once, so the loop does not run and you return null.",
              "**খালি list, বা link ছাড়া একটি node:** `fast` বা `fast->next` শুরুতেই null। loop চলে না, null return হয়।",
            ),
            text(
              "**One node that points to itself:** after one step both pointers are on that node again. `slow` restarts at the head, which is the same node, so it is returned immediately.",
              "**একটিই node, নিজের দিকে link করা:** এক ধাপ পরে দুই pointer আবার ওই node-এই। `slow` head-এ ফিরলেও সেটি একই node, তাই সঙ্গে সঙ্গে সেটিই return হয়।",
            ),
            text(
              "**The whole list is a cycle:** the last node links to the head, so a = 0. The pointers meet at the head, and the second phase takes no steps.",
              "**পুরো list-টিই cycle:** শেষ node link করেছে head-এ, তাই a = 0। দুজনের দেখা হয় head-এই, দ্বিতীয় পর্বে আর হাঁটতে হয় না।",
            ),
            text(
              "**Reading through null:** check `fast` before `fast->next`. In the other order, a list with an even number of nodes crashes the program.",
              "**null pointer থেকে পড়তে যাওয়া:** আগে `fast`, পরে `fast->next` দেখুন। উল্টো করলে জোড় সংখ্যক node-এর list-এ program crash করবে।",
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
              approach: text("Floyd's two pointers", "Floyd-এর দুই pointer"),
              time: "O(n)",
              space: "O(1)",
              why: text(
                "`slow` meets `fast` during its first lap or right at the end of it, so phase one takes at most n steps. Phase two takes a steps, which is less than n. This is the worst case.",
                "`slow` প্রথম চক্কর শেষ করতে করতেই `fast`-এর সঙ্গে দেখা হয়ে যায়, তাই প্রথম পর্বে লাগে বড়জোর n ধাপ। দ্বিতীয় পর্বে a ধাপ, যা n-এর চেয়ে কম। এটি worst case-এর হিসাব।",
              ),
              chosen: true,
            },
            {
              approach: text("Hash set of visited nodes", "দেখা node-গুলোর hash set"),
              time: "O(n) average",
              space: "O(n)",
              why: text(
                "Easier to explain and it visits each node once, but it breaks the O(1) space rule. Store pointers in the set, not values.",
                "বোঝানো সহজ, প্রতিটি node একবার করে দেখলেই চলে। কিন্তু O(1) space-এর শর্ত ভাঙে। set-এ মান নয়, pointer রাখতে হবে।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Two pointers at different speeds can replace a set of visited nodes.",
      "দেখা node-এর তালিকা না রেখেও কাজ চলে, যদি দুটি pointer আলাদা গতিতে চালান।",
    ),
    text(
      "Inside a cycle the gap closes by one node per step, so the pointers must meet.",
      "cycle-এর ভেতরে প্রতি ধাপে দূরত্ব এক node করে কমে, তাই দেখা হবেই।",
    ),
    text(
      "The first meeting proves that a cycle exists. The second one, after restarting from the head, finds where it begins.",
      "প্রথম দেখা প্রমাণ করে cycle আছে। head থেকে আবার শুরু করার পরের দেখাটি বলে দেয় cycle-এর শুরু কোথায়।",
    ),
    text(
      "Be ready to explain a = (k − 1)(b + c) + c. Interviewers often ask why the restart works.",
      "a = (k − 1)(b + c) + c বুঝিয়ে বলার প্রস্তুতি রাখুন। head থেকে আবার শুরু করলে কেন কাজ হয়, এটি ইন্টারভিউতে প্রায়ই জানতে চায়।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <iostream>

struct ListNode {
    int value;
    ListNode* next = nullptr;
};

// Returns the node where the cycle begins, or nullptr when the list ends.
ListNode* findCycleStart(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;

    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow != fast) {
            continue;
        }

        // They met, so there is a cycle. Walk from the head and from here.
        slow = head;
        while (slow != fast) {
            slow = slow->next;
            fast = fast->next;
        }
        return slow;
    }
    return nullptr;
}

int main() {
    // 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> back to 3
    ListNode nodes[] = {{1}, {2}, {3}, {4}, {5}, {6}};
    for (int i = 0; i < 5; ++i) {
        nodes[i].next = &nodes[i + 1];
    }
    nodes[5].next = &nodes[2];

    const ListNode* start = findCycleStart(&nodes[0]);
    if (start == nullptr) {
        std::cout << "no cycle\n";
    } else {
        std::cout << "cycle starts at " << start->value << "\n";  // cycle starts at 3
    }
    return 0;
}
`,
    notes: [
      text(
        "`slow != fast` compares addresses. Comparing `slow->value` would report a false meeting when two nodes hold the same number.",
        "`slow != fast` তুলনা করে address। `slow->value` দিয়ে তুলনা করলে দুই node-এ একই সংখ্যা থাকলেই code ভুল করে ধরে নিত, দেখা হয়ে গেছে।",
      ),
      text(
        "The comparison comes after the move. Before the first move both pointers are at the head, and that is not a meeting.",
        "তুলনা হয় নড়ার পরে। একদম শুরুতে দুজনেই head-এ থাকে, সেটি দেখা হওয়া নয়।",
      ),
      text(
        "Only `fast` is checked for null, because `slow` only visits nodes that `fast` has already passed.",
        "null-এর check শুধু `fast`-এর জন্যই। `slow` যেসব node-এ যায়, `fast` সেগুলো আগেই পার হয়ে এসেছে।",
      ),
    ],
  },
  references: cite("cpalgo-floyd", "wiki-floyd", "gfg-detect-loop", "tih-ll"),
};
