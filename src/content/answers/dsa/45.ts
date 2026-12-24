import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, text, trace, type Marks } from "../builders";

const parentOf = (index: number) => Math.floor((index - 1) / 2);

/** The same heap drawn twice: as a tree, and as the array that really stores it. */
function heapPanels(heap: readonly number[], marks: Marks = {}): PanelInput[] {
  const markOf = (index: number) => (Object.keys(marks) as Mark[]).findLast((mark) => marks[mark]?.includes(index));
  return [
    {
      kind: "tree",
      label: text("How to picture the heap", "heap-কে যেভাবে কল্পনা করা হয়"),
      nodes: heap.map((deadline, index) => ({
        id: `n${index}`,
        value: String(deadline),
        parent: index === 0 ? null : `n${parentOf(index)}`,
        ...(index > 0 && { side: index % 2 === 1 ? ("left" as const) : ("right" as const) }),
        mark: markOf(index),
      })),
    },
    array(heap, { label: text("How it is stored", "memory-তে যেভাবে থাকে"), marks, ids: heap.map(String) }),
  ];
}

function recordHeapInsert(start: readonly number[], deadline: number): FrameInput[] {
  const heap = [...start, deadline];
  let at = heap.length - 1;
  const frames = [
    frame(
      text("The smallest deadline is on top", "সবচেয়ে কাছের deadline সবার উপরে"),
      text(
        "Each number is a deadline. A parent is never larger than its children. Siblings are in no order, and that looseness is what keeps updates cheap.",
        "প্রতিটি সংখ্যা একটি deadline। parent কখনো তার child-এর চেয়ে বড় হয় না। পাশাপাশি দুজনের মধ্যে কোনো ক্রম নেই, আর এই ছাড়টুকুর জন্যই কাজ কম লাগে।",
      ),
      heapPanels(start),
    ),
    frame(
      text(`Add ${deadline} at the end`, `শেষে ${deadline} যোগ করি`),
      text(
        "The new task takes the next free slot of the array, so the tree has no gaps. Its deadline may still be too small for that place.",
        "নতুন task array-র পরের খালি ঘরে বসে, তাই tree-তে ফাঁক থাকে না। তবে এই জায়গার তুলনায় তার deadline বেশি ছোট হতে পারে।",
      ),
      heapPanels(heap, { active: [at] }),
    ),
  ];
  while (at > 0 && heap[parentOf(at)] > heap[at]) {
    const parent = parentOf(at);
    const larger = heap[parent];
    [heap[at], heap[parent]] = [heap[parent], heap[at]];
    frames.push(
      frame(
        text(`Swap with the parent ${larger}`, `parent ${larger}-এর সঙ্গে জায়গা বদল`),
        text(
          `${deadline} is smaller than its parent ${larger}, so they trade places. Only one path to the root can be affected.`,
          `${deadline} তার parent ${larger}-এর চেয়ে ছোট, তাই জায়গা বদল হলো। root পর্যন্ত এই একটি পথেই বদল আসতে পারে।`,
        ),
        heapPanels(heap, { active: [parent], window: [at] }),
      ),
    );
    at = parent;
  }
  frames.push(
    frame(
      text("Done after climbing one path", "একটি পথ ধরে উঠেই শেষ"),
      text(
        `The parent ${heap[parentOf(at)]} is not larger than ${deadline}, so we stop. The longest climb is the height of the tree, about log₂ n steps.`,
        `parent ${heap[parentOf(at)]} এবার ${deadline}-এর চেয়ে বড় নয়, তাই থামি। সবচেয়ে বেশি উঠতে হলেও ধাপ লাগে tree-র উচ্চতার সমান, প্রায় log₂ n।`,
      ),
      heapPanels(heap, { done: [at], window: [parentOf(at)] }),
      "success",
    ),
  );
  return frames;
}

function recordHeapRemove(start: readonly number[]): FrameInput[] {
  const heap = [...start];
  const [smallest] = heap;
  const frames = [
    frame(
      text(`${smallest} is the next task`, `পরের task ${smallest}`),
      text(
        "The minimum is always at index 0, so looking at it costs O(1). Removing it leaves a hole at the top.",
        "সবচেয়ে ছোটটি সবসময় index 0-তে, তাই দেখতে লাগে O(1)। তবে সেটি সরালে সবার উপরে ফাঁকা জায়গা তৈরি হয়।",
      ),
      heapPanels(heap, { done: [0] }),
    ),
  ];
  const moved = heap.pop() ?? smallest;
  heap[0] = moved;
  frames.push(
    frame(
      text(`Fill the hole with the last item, ${moved}`, `শেষেরটি, ${moved}, এনে ফাঁকা জায়গা ভরি`),
      text(
        "Taking the last element is the only removal that shifts nothing. The top may now be too large.",
        "array-র একদম শেষ থেকে নিলে বাকি কাউকে সরাতে হয় না। কিন্তু উপরের মানটি এখন বেশি বড় হতে পারে।",
      ),
      heapPanels(heap, { active: [0] }),
    ),
  );
  let at = 0;
  for (;;) {
    const children = [2 * at + 1, 2 * at + 2].filter((index) => index < heap.length);
    const child = children.toSorted((a, b) => heap[a] - heap[b])[0];
    if (child === undefined || heap[child] >= heap[at]) break;
    const smaller = heap[child];
    [heap[at], heap[child]] = [heap[child], heap[at]];
    frames.push(
      frame(
        text(`Swap with the smaller child, ${smaller}`, `ছোট child ${smaller}-এর সঙ্গে জায়গা বদল`),
        text(
          `${smaller} is the smaller child and beats ${moved}. Choosing the larger child would put a parent above a smaller value.`,
          `দুই child-এর মধ্যে ছোট ${smaller}, আর তা ${moved}-এর চেয়েও ছোট। বড় child-কে তুললে তার নিচে ছোট মান থেকে যেত।`,
        ),
        heapPanels(heap, { active: [child], window: [at] }),
      ),
    );
    at = child;
  }
  frames.push(
    frame(
      text("The heap is valid again", "heap আবার ঠিক হয়ে গেল"),
      text(
        `${moved} has no smaller child now, so we stop. The new minimum, ${heap[0]}, is on top, after at most about log₂ n swaps.`,
        `${moved}-এর নিচে আর ছোট কেউ নেই, তাই থামি। নতুন সবচেয়ে ছোট ${heap[0]} এখন উপরে। জায়গা বদল লাগে বড়জোর log₂ n-এর মতো।`,
      ),
      heapPanels(heap, { done: [at] }),
      "success",
    ),
  );
  return frames;
}

/** Inserts into an array kept from largest to smallest, one shift at a time. */
function recordSorted(start: readonly number[], deadline: number): FrameInput[] {
  const slots: (number | "")[] = [...start, ""];
  const draw = (marks: Marks) => [array(slots, { label: text("Largest first, smallest last", "বড় আগে, সবচেয়ে ছোট শেষে"), marks })];
  let gap = start.length;
  const frames = [
    frame(
      text("Keep the smallest at the end", "সবচেয়ে ছোটটি শেষে রাখি"),
      text(
        `Removing from the end of an array is cheap, so we sort from largest to smallest. Now ${deadline} arrives.`,
        `array-র শেষ থেকে সরানো সহজ, তাই বড় থেকে ছোট ক্রমে সাজিয়ে রেখেছি। এবার এল ${deadline}।`,
      ),
      draw({ muted: [gap] }),
    ),
  ];
  while (gap > 0 && start[gap - 1] < deadline) {
    const shifted = start[gap - 1];
    slots[gap] = shifted;
    slots[gap - 1] = "";
    gap -= 1;
    frames.push(
      frame(
        text(`Shift ${shifted}`, `${shifted} সরাই`),
        text(
          `${shifted} is smaller than ${deadline}, so it moves one place to the right to make room.`,
          `${shifted} হলো ${deadline}-এর চেয়ে ছোট, তাই জায়গা করে দিতে এক ঘর ডানে সরে।`,
        ),
        draw({ active: [gap + 1], muted: [gap] }),
      ),
    );
  }
  slots[gap] = deadline;
  frames.push(
    frame(
      text(`${deadline} fits here`, `${deadline} এখানেই বসবে`),
      text(
        `Binary search could have found this place in O(log n), but the shifting would remain. A very late deadline would move all ${start.length} elements, so insert is O(n).`,
        `জায়গাটি binary search দিয়ে O(log n)-এ পাওয়া যেত, কিন্তু সরানোর কাজ তাতে কমে না। deadline সবচেয়ে দূরের হলে ${start.length}টিই সরাতে হতো, তাই insert O(n)।`,
      ),
      draw({ active: [gap] }),
    ),
  );
  const smallest = slots.pop();
  frames.push(
    frame(
      text(`Remove ${smallest}`, `${smallest} সরিয়ে নিই`),
      text(
        "The smallest deadline leaves from the end and nobody has to move. That is O(1).",
        "সবচেয়ে কাছের deadline শেষ থেকে বেরিয়ে গেল, কাউকে নড়তে হলো না। এটি O(1)।",
      ),
      draw({ done: range(0, slots.length - 1) }),
      "success",
    ),
  );
  return frames;
}

const HEAP = [2, 5, 4, 9, 7, 8, 6];
const AFTER_INSERT = [2, 3, 4, 5, 7, 8, 6, 9];

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "This workload is a priority queue, and a binary min-heap fits it best: insert and remove-min are both O(log n), and it lives in one plain array. An unsorted array inserts in O(1) but searches all n tasks for every removal. A sorted array is the reverse: with the smallest deadline kept at the end, removal is O(1), but every insert may shift O(n) tasks. A balanced binary search tree matches the heap's O(log n) for both. It costs more memory per task and pays off when I also need to cancel a task, change a deadline or list tasks in order.",
    "এই কাজের ধরনটিই হলো priority queue, আর এর জন্য সবচেয়ে মানানসই binary min-heap। insert আর সবচেয়ে ছোটটি সরানো, দুটিতেই O(log n), আর সব থাকে সাধারণ একটি array-তে। unsorted array-তে insert O(1), কিন্তু প্রতিবার সরাতে গেলে n-টি task-ই খুঁজে দেখতে হয়। sorted array ঠিক উল্টো: সবচেয়ে ছোট deadline শেষে রাখলে সরানো O(1), তবে insert করতে O(n)টি task সরাতে হতে পারে। balanced binary search tree-তেও দুটি কাজ O(log n)। তাতে প্রতি task-এ memory বেশি লাগে। কোনো task বাতিল করা, deadline বদলানো বা ক্রম ধরে দেখার দরকার হলে সেটি নিই।",
  ),
  sections: [
    {
      id: "comparison",
      title: text("The four structures side by side", "চারটি structure পাশাপাশি"),
      blocks: [
        {
          type: "text",
          text: text(
            "Two operations repeat for the whole life of the application, so both must be fast. Making one of them free by loading all the work onto the other does not help.",
            "application যতক্ষণ চলবে, দুটি কাজই বারবার হবে। তাই দুটিই দ্রুত হওয়া চাই। একটিকে সস্তা করে সব খাটুনি অন্যটির ঘাড়ে চাপালে লাভ নেই।",
          ),
        },
        {
          type: "table",
          caption: text("Cost of each operation with n tasks waiting", "n-টি task জমা থাকলে প্রতিটি কাজের খরচ"),
          headers: [
            text("Structure", "Structure"),
            text("Insert", "Insert"),
            text("See the minimum", "সবচেয়ে ছোটটি দেখা"),
            text("Remove the minimum", "সবচেয়ে ছোটটি সরানো"),
            text("n inserts, then n removals", "n বার insert, তারপর n বার সরানো"),
          ],
          rows: [
            [
              text("Unsorted array", "Unsorted array"),
              text("O(1) amortized", "O(1) amortized"),
              text("O(n)", "O(n)"),
              text("O(n)", "O(n)"),
              text("O(n²)", "O(n²)"),
            ],
            [
              text("Sorted array, minimum at the end", "Sorted array, সবচেয়ে ছোটটি শেষে"),
              text("O(n)", "O(n)"),
              text("O(1)", "O(1)"),
              text("O(1)", "O(1)"),
              text("O(n²)", "O(n²)"),
            ],
            [
              text("**Binary min-heap**", "**Binary min-heap**"),
              text("O(log n), amortized", "O(log n), amortized"),
              text("O(1)", "O(1)"),
              text("O(log n)", "O(log n)"),
              text("O(n log n)", "O(n log n)"),
            ],
            [
              text("Balanced search tree", "Balanced search tree"),
              text("O(log n)", "O(log n)"),
              text("O(log n), or O(1) with a saved pointer", "O(log n), pointer রেখে দিলে O(1)"),
              text("O(log n)", "O(log n)"),
              text("O(n log n)", "O(n log n)"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "**Amortized** means averaged over many inserts: when a growing array runs out of room, one insert copies everything, but that happens rarely. For 100,000 tasks the last column is the difference between billions of steps and a few million.",
            "**Amortized** মানে অনেকগুলো insert-এর গড় হিসাব। array ভরে গেলে একটি insert-এ সব copy করতে হয়, তবে সেটি কালেভদ্রে ঘটে। ১,০০,০০০ task হলে শেষ column-এর তফাতটি দাঁড়ায় কয়েক বিলিয়ন ধাপ বনাম কয়েক মিলিয়ন ধাপ।",
          ),
        },
      ],
    },
    {
      id: "why-heap",
      title: text("Why the heap balances the two", "heap কীভাবে দুদিক সামলায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "An unsorted array keeps no order and pays when you ask for the minimum. A sorted array keeps full order and pays on every insert. You only ever ask for the smallest task, so full order is more than you need. A heap keeps just enough: **every parent is no larger than its children**. A repair then follows a single path between the top and the bottom.",
            "unsorted array কোনো ক্রমই রাখে না, তাই সবচেয়ে ছোটটি চাইলে খেসারত দেয়। sorted array পুরো ক্রম রাখে, খেসারত দেয় প্রতি insert-এ। আপনি তো চান শুধু সবচেয়ে ছোট task, পুরো ক্রমের দরকারই নেই। heap রাখে ঠিক যতটুকু লাগে: **কোনো parent তার child-দের চেয়ে বড় নয়**। তাই কিছু বদলালে উপর থেকে নিচ পর্যন্ত একটিমাত্র পথ ঠিক করলেই হয়।",
          ),
        },
        trace(
          text("Insert and remove, step by step", "ধাপে ধাপে রাখা আর সরানো"),
          {
            active: text("the element that just moved", "এইমাত্র যেটি সরল"),
            window: text("what it was compared with", "যার সঙ্গে তুলনা হলো"),
            done: text("in the right place", "ঠিক জায়গায় আছে"),
            muted: text("empty slot", "খালি ঘর"),
          },
          [
            { id: "heap-insert", label: text("Heap: insert 3", "Heap: 3 রাখা"), frames: recordHeapInsert(HEAP, 3) },
            { id: "heap-remove", label: text("Heap: remove the minimum", "Heap: সবচেয়ে ছোটটি সরানো"), frames: recordHeapRemove(AFTER_INSERT) },
            { id: "sorted-array", label: text("Sorted array: insert 6", "Sorted array: 6 রাখা"), frames: recordSorted([9, 8, 7, 5, 4, 2], 6) },
          ],
        ),
        {
          type: "note",
          tone: "warning",
          title: text("Which end holds the minimum?", "সবচেয়ে ছোটটি কোন প্রান্তে?"),
          text: text(
            "A sorted array removes its minimum in O(1) only if the minimum is at the end. In the usual ascending order it sits at index 0, and removing it shifts all the others, which is O(n). Say which order you mean. A circular buffer or a moving start index also solves it.",
            "sorted array থেকে সবচেয়ে ছোটটি O(1)-এ সরানো যায় শুধু যদি সেটি শেষে থাকে। ছোট থেকে বড় ক্রমে সাজালে সেটি থাকে index 0-তে, আর সরাতে গেলে বাকি সবাইকে নড়াতে হয়, মানে O(n)। তাই কোন ক্রমের কথা বলছেন, স্পষ্ট করে বলুন। circular buffer বা শুরুর index এগিয়ে নিলেও সমস্যাটি মেটে।",
          ),
        },
      ],
    },
    {
      id: "when-tree",
      title: text("When the balanced tree is worth it", "balanced tree কখন কাজে দেয়"),
      blocks: [
        {
          type: "text",
          text: text(
            "Both have the same big-O here, but the heap has the smaller constant. It has no child pointers, stays in one block of memory and never rebalances. The tree keeps **all** tasks in order, and that buys extra operations:",
            "এই কাজে দুটির big-O একই, তবে heap-এর বাস্তব খরচ কম। তাতে child pointer নেই, সব থাকে একটানা memory-তে, আর rebalance-ও করতে হয় না। tree কিন্তু **সব** task ক্রম ধরে রাখে, তাই বাড়তি কিছু কাজ পারে:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Cancel or reschedule any task in O(log n).** A plain heap needs O(n) just to find it. Workarounds are a map from task to heap position, or marking the entry as cancelled and skipping it when it reaches the top.",
              "**যেকোনো task O(log n)-এ বাতিল করা বা তার সময় বদলানো।** সাধারণ heap-এ সেটি খুঁজে পেতেই O(n) লাগে। উপায় হলো কোন task heap-এর কোথায় আছে তা map-এ রাখা, অথবা বাতিল চিহ্ন দিয়ে রাখা আর উপরে উঠে এলে বাদ দেওয়া।",
            ),
            text(
              "**Answer ordered questions:** everything due before noon, the next deadline after a given time, or the latest one.",
              "**ক্রমের প্রশ্নের উত্তর:** দুপুরের আগে কী কী শেষ করতে হবে, অমুক সময়ের পরের deadline কোনটি, কিংবা সবচেয়ে শেষেরটি।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "The tree must be **balanced**. In a plain search tree, deadlines arriving in increasing order form one long chain, and inserts become O(n).",
            "tree-টি **balanced** হতেই হবে। সাধারণ search tree-তে deadline ছোট থেকে বড় ক্রমে এলে লম্বা একটি chain তৈরি হয়, insert হয়ে যায় O(n)।",
          ),
        },
      ],
    },
    {
      id: "in-practice",
      title: text("Using it in real code", "আসল code-এ"),
      blocks: [
        {
          type: "code",
          language: "cpp",
          title: text("A min-heap of tasks", "task-এর min-heap"),
          code: String.raw`struct Task {
    long long deadline;
    long long order;  // grows by one with every insert
    std::string name;
};

struct DueLater {
    bool operator()(const Task& a, const Task& b) const {
        return std::tie(a.deadline, a.order) > std::tie(b.deadline, b.order);
    }
};

// The default priority_queue puts the LARGEST on top, so the comparison is reversed.
std::priority_queue<Task, std::vector<Task>, DueLater> tasks;`,
        },
        {
          type: "list",
          items: [
            text(
              "**Equal deadlines.** A heap does not remember who came first. The `order` field breaks ties in arrival order.",
              "**একই deadline।** কে আগে এসেছিল, heap তা মনে রাখে না। `order` field থাকলে সমান deadline-এ আগে আসা task আগে বের হয়।",
            ),
            text(
              "**All tasks known up front.** Then nothing is inserted later, so sorting once and reading in order is simpler and also O(n log n).",
              "**সব task আগে থেকেই জানা।** পরে আর কিছু যোগ না হলে একবার sort করে পরপর পড়ে গেলেই হয়। সেটি আরও সহজ, খরচও O(n log n)।",
            ),
            text(
              "**Only a few dozen tasks.** Any of the four is fast enough. Choose the clearest code.",
              "**মাত্র কয়েক ডজন task।** চারটির যেকোনোটিই যথেষ্ট দ্রুত। যে code সবচেয়ে পরিষ্কার, সেটিই নিন।",
            ),
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Repeated insert and remove-min means priority queue, and the default answer is a binary heap.",
      "বারবার রাখা আর সবচেয়ে ছোটটি সরানো মানেই priority queue, আর তার প্রথম পছন্দ binary heap।",
    ),
    text(
      "Both arrays make one operation cheap and the other O(n), so a mixed workload is O(n²) in total.",
      "দুই রকম array-ই একটি কাজ সস্তা করে, অন্যটিতে O(n) নেয়। দুটি কাজই চললে মোট খরচ O(n²)।",
    ),
    text(
      "A heap keeps only as much order as remove-min needs, so a change repairs one path of about log₂ n nodes.",
      "সবচেয়ে ছোটটি পেতে যতটুকু ক্রম লাগে, heap রাখে ততটুকুই। তাই কিছু বদলালে প্রায় log₂ n-টি node-এর একটি পথ ঠিক করলেই চলে।",
    ),
    text(
      "Pay for a balanced tree when you must also cancel, reschedule or list tasks in order.",
      "বাতিল করা, সময় বদলানো বা ক্রম ধরে দেখানোর দরকার থাকলে তবেই balanced tree-র বাড়তি খরচ মেনে নিন।",
    ),
  ],
  references: cite("algs4-pq", "mit-lec8-heaps", "py-heapq", "cppref-pq", "cs-visualgo"),
};
