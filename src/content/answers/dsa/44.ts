import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, text, trace, vars, type Marks } from "../builders";

/** A record to sort. The letter only tells two equal keys apart, and the sort never looks at it. */
interface Item {
  key: number;
  name: string;
}

const ITEMS: Item[] = ["5a", "3", "7", "1", "5b"].map((name) => ({ key: parseInt(name, 10), name }));
const names = (items: readonly Item[]) => items.map((item) => item.name);

/** Merges the two sorted halves of ITEMS and records every element copied to the buffer. */
function recordMerge(): FrameInput[] {
  const middle = 3;
  const halves = [ITEMS.slice(0, middle), ITEMS.slice(middle)];
  const [left, right] = halves.map((half) => half.toSorted((a, b) => a.key - b.key));
  const buffer: Item[] = [];
  let [i, j] = [0, 0];

  const panels = (halfNames: string[][], leftMarks: Marks = {}, rightMarks: Marks = {}) => [
    array(halfNames[0], { label: text("Left half", "বাঁ অর্ধেক"), marks: leftMarks, showIndex: false }),
    array(halfNames[1], { label: text("Right half", "ডান অর্ধেক"), marks: rightMarks, showIndex: false }),
    array([...names(buffer), ...Array<string>(ITEMS.length - buffer.length).fill("")], {
      label: text("Extra buffer", "বাড়তি buffer"),
      marks: {
        done: range(0, buffer.length - 2),
        active: buffer.length > 0 ? [buffer.length - 1] : [],
        muted: range(buffer.length, ITEMS.length - 1),
      },
      showIndex: false,
    }),
  ];
  const sorted = [names(left), names(right)];
  const frames = [
    frame(
      text("Split into two halves", "দুই ভাগ করি"),
      text(
        "Two records have the key 5. The letters a and b only let you follow them. 5a came first in the input.",
        "দুটি record-এর key-ই 5। কোনটি কোথায় যাচ্ছে বোঝার জন্য শুধু a আর b লেখা। input-এ 5a আগে ছিল।",
      ),
      panels(halves.map(names)),
    ),
    frame(
      text("Each half gets sorted the same way", "প্রতি ভাগ একই নিয়মে সাজানো হয়"),
      text(
        "Recursion sorts both halves. Now only the front elements matter, because each one is the smallest left in its half.",
        "recursion দুই ভাগই সাজিয়ে দেয়। এখন শুধু সামনের দুটি element দেখলেই চলে, কারণ নিজের ভাগে বাকিদের মধ্যে সেটিই সবচেয়ে ছোট।",
      ),
      panels(sorted, { window: [0] }, { window: [0] }),
    ),
  ];
  while (buffer.length < ITEMS.length) {
    const [a, b] = [left[i], right[j]];
    const takeLeft = b === undefined || (a !== undefined && a.key <= b.key);
    const taken = takeLeft ? a : b;
    const reason =
      a === undefined || b === undefined
        ? text(
            `The other half is used up, so ${taken.name} is copied over. The merge read every element once.`,
            `অন্য ভাগটি শেষ, তাই ${taken.name} সরাসরি চলে গেল। পুরো merge-এ প্রতিটি element একবার করেই পড়া হলো।`,
          )
        : a.key === b.key
          ? text(
              `${a.name} and ${b.name} are equal. On a tie the merge takes the left one, so the original order survives. That is what makes merge sort stable.`,
              `${a.name} আর ${b.name} সমান। সমান হলে merge বাঁ দিকেরটি নেয়, তাই আগের ক্রম বজায় থাকে। merge sort stable হয় এই কারণেই।`,
            )
          : text(
              `Compare ${a.name} with ${b.name}. The smaller one, ${taken.name}, goes into the buffer.`,
              `${a.name} আর ${b.name} মিলিয়ে দেখি। ছোটটি, মানে ${taken.name}, buffer-এ যায়।`,
            );
    const frontMarks = (at: number, tookThis: boolean): Marks => ({
      muted: range(0, at - 1),
      window: [at],
      active: tookThis ? [at] : [],
    });
    const [leftMarks, rightMarks] = [frontMarks(i, takeLeft), frontMarks(j, !takeLeft)];
    buffer.push(taken);
    if (takeLeft) i += 1;
    else j += 1;
    frames.push(
      frame(
        text(`Take ${taken.name}`, `${taken.name} নিই`),
        reason,
        panels(sorted, leftMarks, rightMarks),
        buffer.length === ITEMS.length ? "success" : "normal",
      ),
    );
  }
  return frames;
}

/** Quicksort with the last element as pivot. Records every swap and every settled pivot. */
function recordQuick(): FrameInput[] {
  const items = [...ITEMS];
  const settled: number[] = [];
  const draw = (lo: number, hi: number, active: number[], pivot: string, pivotAt: number) => [
    array(names(items), {
      label: text("Sorted in place", "একই array-র ভেতরে সাজানো"),
      marks: { window: range(lo, hi), active, done: settled },
      pointers: { pivot: pivotAt },
      showIndex: false,
      ids: names(items),
    }),
    vars({ pivot }),
  ];
  const swap = (a: number, b: number) => {
    [items[a], items[b]] = [items[b], items[a]];
  };
  const last = items.length - 1;
  const frames = [
    frame(
      text("Pick a pivot", "pivot বাছি"),
      text(
        "The pivot here is the last element, 5b. Everything smaller than it moves to the front. No second array is needed.",
        "এখানে pivot হলো শেষ element, 5b। এর চেয়ে ছোট সবাই সামনে চলে যাবে। দ্বিতীয় কোনো array লাগে না।",
      ),
      draw(0, last, [], items[last].name, last),
    ),
  ];
  const sort = (lo: number, hi: number) => {
    if (lo > hi) return;
    if (lo === hi) {
      settled.push(lo);
      return;
    }
    const pivot = items[hi];
    let next = lo;
    for (let at = lo; at < hi; at += 1) {
      if (items[at].key >= pivot.key) continue;
      const moved = items[at].name;
      const passed = items[next].name;
      swap(next, at);
      if (at !== next) {
        frames.push(
          frame(
            text(`${moved} goes to the front`, `${moved} সামনে যায়`),
            text(
              `${moved} is smaller than the pivot, so it swaps places with ${passed}.`,
              `${moved} pivot-এর চেয়ে ছোট, তাই ${passed}-এর সঙ্গে জায়গা বদল করে।`,
            ),
            draw(lo, hi, [next, at], pivot.name, hi),
          ),
        );
      }
      next += 1;
    }
    const group = names(items.slice(lo, hi + 1)).join(", ");
    const displaced = items[next].name;
    swap(next, hi);
    settled.push(next);
    const jumped = items.slice(next + 1, hi + 1).find((item) => item.key === pivot.key);
    frames.push(
      frame(
        text(`${pivot.name} is in its final place`, `${pivot.name} নিজের জায়গায় বসল`),
        jumped
          ? text(
              `The pivot swaps with ${displaced} to sit right after the smaller group. That jump carries it over ${jumped.name}, its equal, and nothing will put the two back in order.`,
              `ছোটদের ঠিক পরে বসতে pivot জায়গা বদল করল ${displaced}-এর সঙ্গে। এই লাফে সে টপকে গেল তার সমান ${jumped.name}-কে, আর এই ক্রম পরে কেউ ঠিক করবে না।`,
            )
          : text(
              `The group ${group} gets the same treatment with ${pivot.name} as its pivot. Settled elements are never touched again.`,
              `বাকি দলটিতেও (${group}) একই কাজ, এবার pivot ${pivot.name}। যারা জায়গায় বসে গেছে, তাদের আর ছুঁতে হয় না।`,
            ),
        draw(lo, hi, [], pivot.name, next),
        jumped ? "error" : "normal",
      ),
    );
    sort(lo, next - 1);
    sort(next + 1, hi);
  };
  sort(0, last);
  frames.push(
    frame(
      text("Sorted, but not stable", "সাজানো হলো, তবে stable নয়"),
      text(
        "The keys are in order, yet 5b now comes before 5a. It does not matter for plain numbers. It matters when records carry other fields.",
        "key-গুলো ঠিক ক্রমে আছে, কিন্তু 5b চলে গেছে 5a-এর আগে। শুধু সংখ্যা হলে কিছু যায় আসে না। record-এ অন্য field থাকলে আসে।",
      ),
      draw(0, last, [], "–", -1),
    ),
  );
  return frames;
}

/** Last-element pivot on sorted input: every partition removes only the pivot. */
function recordWorst(): FrameInput[] {
  const values = range(1, 6);
  const frames: FrameInput[] = [];
  let comparisons = 0;
  for (let hi = values.length - 1; hi > 0; hi -= 1) {
    comparisons += hi;
    const depth = values.length - hi;
    frames.push(
      frame(
        text(`Partition ${depth}`, `${depth} নম্বর partition`),
        depth === 1
          ? text(
              `The input is already sorted and the pivot is the last element, 6. All ${hi} others are smaller, so nothing lands on the right side.`,
              `input আগে থেকেই সাজানো, আর pivot হলো শেষ element 6। বাকি ${hi}টিই ছোট, তাই ডান দিকে কেউ যায় না।`,
            )
          : hi === 1
            ? text(
                `One last comparison settles the pivot ${values[hi]}. The single element left over needs no work. It took ${depth} partitions to get here, because each one removed only one element.`,
                `শেষ একটি তুলনায় জায়গায় বসল pivot ${values[hi]}। বাকি একটিমাত্র element-এর জন্য আর কিছু করতে হয় না। এখানে পৌঁছাতে partition লাগল ${depth}টি, প্রতিবার কমেছে মাত্র একটি element।`,
              )
            : text(
                `${hi} more comparisons, and again only the pivot ${values[hi]} is settled. The problem shrank by one instead of by half.`,
                `আরও ${hi}টি তুলনা হলো, অথচ জায়গায় বসল শুধু pivot ${values[hi]}। কাজ অর্ধেক কমার কথা, কমল মাত্র একটি element।`,
              ),
        [
          array(values, {
            marks: { window: range(0, hi - 1), active: [hi], done: range(hi + 1, values.length - 1) },
            pointers: { pivot: hi },
            view: "bars",
            showIndex: false,
          }),
          vars({ comparisons, depth }, ["comparisons", "depth"]),
        ],
      ),
    );
  }
  frames.push(
    frame(
      text("Quadratic time and a deep stack", "O(n²) সময়, গভীর stack"),
      text(
        "15 comparisons is 6 × 5 / 2, every possible pair. For 100,000 sorted elements that is about 5 billion comparisons and 100,000 nested calls.",
        "15টি তুলনা মানে 6 × 5 / 2, অর্থাৎ সব জোড়া। সাজানো ১,০০,০০০ element হলে তুলনা হতো প্রায় ৫০০ কোটি, আর একটির ভেতরে আরেকটি করে ১,০০,০০০ call।",
      ),
      [
        array(values, { marks: { done: range(0, values.length - 1) }, view: "bars", showIndex: false }),
        vars({ comparisons, depth: values.length - 1 }),
      ],
      "error",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Both take O(n log n) time on average. Merge sort guarantees it for every input, while plain quicksort can fall to O(n²) when the pivots split badly. Merge sort needs O(n) extra memory for arrays, quicksort works in place and needs only its recursion stack, about O(log n). Merge sort is stable, the usual quicksort is not. So I pick merge sort when equal records must keep their order, when I need a guaranteed bound, or for linked lists and data that does not fit in memory. I pick quicksort, in practice introsort, for in-memory arrays where stability does not matter.",
    "গড়ে দুটিতেই O(n log n) সময় লাগে। merge sort যেকোনো input-এ এই সীমার ভেতরেই থাকে, কিন্তু pivot বারবার খারাপ পড়লে সাধারণ quicksort O(n²)-এ নেমে যায়। array সাজাতে merge sort-এর O(n) বাড়তি memory লাগে। quicksort কাজ করে একই array-র ভেতরে, লাগে শুধু recursion stack, মোটামুটি O(log n)। merge sort stable, প্রচলিত quicksort নয়। তাই সমান record-এর ক্রম রাখতে হলে, সময়ের নিশ্চয়তা চাইলে, linked list হলে বা data memory-তে না ধরলে merge sort নিই। stability না লাগলে memory-র ভেতরের array-র জন্য নিই quicksort, বাস্তবে যার রূপ introsort।",
  ),
  sections: [
    {
      id: "comparison",
      title: text("The four differences", "চারটি পার্থক্য"),
      blocks: [
        {
          type: "text",
          text: text(
            "Both algorithms divide the array and sort the parts. They do the real work at different moments. **Merge sort** splits without looking at the values and works while combining. **Quicksort** works while splitting, around a chosen element called the **pivot**, and then has nothing left to combine. Every difference below follows from that.",
            "দুটি algorithm-ই array ভাগ করে অংশগুলো সাজায়, তবে আসল পরিশ্রম করে আলাদা সময়ে। **merge sort** মান না দেখেই ভাগ করে, খাটে জোড়া লাগানোর সময়। **quicksort** খাটে ভাগ করার সময়: **pivot** নামে একটি element বেছে নিয়ে তার দুপাশে বাকিদের ভাগ করে, পরে আর জোড়া লাগানোর কিছু থাকে না। নিচের সব পার্থক্য এখান থেকেই আসে।",
          ),
        },
        {
          type: "table",
          caption: text("Merge sort and quicksort on an array of n elements", "n element-এর array-তে merge sort ও quicksort"),
          headers: [text("Property", "বৈশিষ্ট্য"), text("Merge sort", "Merge sort"), text("Quicksort", "Quicksort")],
          rows: [
            [text("Average time", "গড় সময়"), text("O(n log n)", "O(n log n)"), text("O(n log n)", "O(n log n)")],
            [
              text("Worst-case time", "Worst case সময়"),
              text("O(n log n), always split in half", "O(n log n), কারণ ভাগ সবসময় অর্ধেক-অর্ধেক"),
              text("O(n²), when each pivot is the smallest or largest left", "O(n²), যখন প্রতিবার সবচেয়ে ছোট বা বড়টিই pivot হয়"),
            ],
            [
              text("Extra memory", "বাড়তি memory"),
              text("O(n) buffer for merging", "merge করার জন্য O(n) buffer"),
              text("O(log n) stack on average, O(n) in the worst case", "stack-এ গড়ে O(log n), worst case-এ O(n)"),
            ],
            [
              text("Stable", "Stable কি না"),
              text("Yes, if ties are taken from the left half", "হ্যাঁ, সমান হলে বাঁ ভাগেরটি আগে নিলে"),
              text("No, swaps jump over equal elements", "না, জায়গা বদলের সময় সমান element টপকে যায়"),
            ],
            [
              text("Memory access", "Memory access"),
              text("Copies between two arrays", "দুটি array-র মধ্যে copy করে"),
              text("Scans one array, which suits the CPU cache", "একটি array-ই টানা পড়ে, CPU cache-এর জন্য ভালো"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "A sort is **stable** when elements with equal keys stay in their original order. Suppose orders are already sorted by date and you now sort them by customer. A stable sort keeps each customer's orders in date order. An unstable one may shuffle them.",
            "সমান key-এর element-গুলো আগের ক্রমেই থাকলে সেই sort-কে বলে **stable**। ধরুন order-গুলো তারিখ অনুযায়ী সাজানো আছে, এবার customer অনুযায়ী সাজালেন। stable sort হলে প্রত্যেক customer-এর order তারিখের ক্রমেই থাকবে। stable না হলে এলোমেলো হয়ে যেতে পারে।",
          ),
        },
      ],
    },
    {
      id: "watch",
      title: text("See the differences happen", "পার্থক্যগুলো চোখে দেখুন"),
      blocks: [
        trace(
          text("Same input, two algorithms, and a bad day", "একই input, দুই algorithm, আর একটি খারাপ দিন"),
          {
            active: text("moved or chosen in this step", "এই ধাপে বাছা বা সরানো হলো"),
            window: text("still being compared", "এখনো তুলনার মধ্যে আছে"),
            done: text("settled", "জায়গায় বসে গেছে"),
            muted: text("already copied, or still empty", "copy হয়ে গেছে, অথবা এখনো খালি"),
          },
          [
            { id: "merge", label: text("Merge sort: the merge", "Merge sort: জোড়া লাগানো"), frames: recordMerge() },
            { id: "quick", label: text("Quicksort", "Quicksort"), frames: recordQuick() },
            { id: "worst", label: text("Quicksort at its worst", "Quicksort-এর worst case"), frames: recordWorst() },
          ],
        ),
      ],
    },
    {
      id: "worst-case",
      title: text("How serious is the O(n²)?", "O(n²) নিয়ে কতটা ভাববেন?"),
      blocks: [
        {
          type: "text",
          text: text(
            "With a fixed pivot position it is a real danger, because sorted or nearly sorted input is common. Good implementations remove it in layers:",
            "pivot সবসময় একই অবস্থান থেকে নিলে ঝুঁকিটি সত্যিকারের, কারণ সাজানো বা প্রায় সাজানো input হরহামেশাই আসে। ভালো implementation কয়েক ধাপে এটি সামলায়:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Random pivot.** No particular input is bad any more. The O(n²) case still exists, but it needs a long run of unlucky picks, so the expected time is O(n log n) for every input with distinct keys.",
              "**Random pivot।** তখন কোনো নির্দিষ্ট input আর খারাপ থাকে না। O(n²) সম্ভাবনাটি থেকে যায়, তবে তার জন্য একটানা অনেকবার খারাপ pivot পড়তে হবে। তাই সব মান আলাদা হলে যেকোনো input-এ প্রত্যাশিত সময় O(n log n)।",
            ),
            text(
              "**Three-way partition.** When many keys are equal, a simple partition puts them all on one side and goes quadratic even with random pivots. Grouping smaller, equal and larger elements fixes that.",
              "**তিন ভাগের partition।** অনেক key সমান হলে সাধারণ partition সবাইকে এক পাশে ফেলে, তখন random pivot নিয়েও O(n²) হয়। ছোট, সমান আর বড়, এই তিন দলে ভাগ করলে সমস্যা মেটে।",
            ),
            text(
              "**Introsort.** Start with quicksort, count the recursion depth, and switch to heapsort when it grows far beyond log n. This gives O(n log n) in the worst case and is how `std::sort` usually works.",
              "**Introsort।** quicksort দিয়ে শুরু করে recursion কত গভীরে গেল তা গোনা হয়, log n-এর অনেক বেশি হলে heapsort ধরা হয়। এতে worst case-ও O(n log n)। `std::sort` সাধারণত এভাবেই বানানো।",
            ),
            text(
              "**Smaller side first.** Recurse into the smaller part and loop over the larger one. The stack then stays at O(log n) even when the pivots are bad.",
              "**আগে ছোট অংশ।** ছোট অংশে recursion করুন, বড় অংশটি loop দিয়ে সারুন। তাহলে pivot খারাপ হলেও stack O(log n)-এর মধ্যে থাকে।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "Quicksort makes about 39% more comparisons than merge sort on random data, roughly 1.39 n log₂ n against n log₂ n. It is still often faster on arrays of numbers, because it moves less data and reads memory in order.",
            "এলোমেলো data-তে quicksort-এর তুলনা লাগে merge sort-এর চেয়ে প্রায় 39% বেশি: মোটামুটি 1.39 n log₂ n, যেখানে merge sort-এ n log₂ n। তবু সংখ্যার array-তে quicksort প্রায়ই দ্রুত, কারণ এটি data কম সরায় আর memory টানা পড়ে যায়।",
          ),
        },
      ],
    },
    {
      id: "choosing",
      title: text("How this decides your choice", "কখন কোনটি নেবেন"),
      blocks: [
        {
          type: "table",
          caption: text("Start from the requirement", "আগে দেখুন প্রয়োজনটি কী"),
          headers: [text("Situation", "পরিস্থিতি"), text("Choose", "নিন"), text("Why", "কেন")],
          rows: [
            [
              text("Records sorted by several fields in turn", "একাধিক field ধরে পরপর সাজানো"),
              text("Merge sort", "Merge sort"),
              text("Only a stable sort keeps the earlier order", "stable না হলে আগের ক্রম নষ্ট হয়"),
            ],
            [
              text("Large array of numbers, memory is tight", "সংখ্যার বড় array, memory কম"),
              text("Quicksort or introsort", "Quicksort বা introsort"),
              text("In place, and equal numbers look the same anyway", "একই array-তে কাজ হয়, আর সমান সংখ্যা আলাদা করার কিছু নেই"),
            ],
            [
              text("A strict time limit, or untrusted input", "সময়ের কড়া সীমা, অথবা অচেনা উৎসের input"),
              text("Merge sort or introsort", "Merge sort বা introsort"),
              text("Both guarantee O(n log n)", "দুটিতেই O(n log n) নিশ্চিত"),
            ],
            [
              text("Linked list", "Linked list"),
              text("Merge sort", "Merge sort"),
              text("Merging only relinks nodes, so the O(n) buffer disappears", "merge করতে শুধু link বদলালেই চলে, O(n) buffer লাগে না"),
            ],
            [
              text("A file larger than memory", "memory-র চেয়ে বড় file"),
              text("External merge sort", "External merge sort"),
              text("Sort chunks that fit, then merge them by reading in order", "memory-তে ধরে এমন টুকরো সাজিয়ে পরে টানা পড়ে merge করা যায়"),
            ],
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("In real code, call the library", "আসল code-এ library-ই ব্যবহার করুন"),
          text: text(
            "The library already made this choice. In C++, `std::sort` does not promise stability and `std::stable_sort` does, taking extra memory when it can get it. Python's `sorted` is always stable and builds on merge sort. Know which guarantee you get before relying on it.",
            "এই বাছাই library আগেই করে রেখেছে। C++-এ `std::sort` stable হওয়ার কথা দেয় না, `std::stable_sort` দেয়, আর সুযোগ পেলে বাড়তি memory নেয়। Python-এর `sorted` সবসময় stable, ভেতরে merge sort-এর ধারণাতেই চলে। কোনটি কী নিশ্চয়তা দেয় জেনে তবেই তার ওপর ভরসা করুন।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Merge sort buys a guaranteed O(n log n) and stability with O(n) extra memory.",
      "merge sort O(n) বাড়তি memory নেয়, বিনিময়ে দেয় নিশ্চিত O(n log n) আর stability।",
    ),
    text(
      "Quicksort buys speed and little memory with an O(n²) risk, which random pivots make unlikely and introsort removes.",
      "quicksort দ্রুত আর memory কম লাগে, তবে O(n²)-এর ঝুঁকি থাকে। random pivot সেই ঝুঁকি খুব কমায়, introsort পুরোপুরি সরায়।",
    ),
    text(
      "Stability only matters when equal keys belong to records you can tell apart.",
      "key সমান হলেও record আলাদা হলে তবেই stability দরকার হয়।",
    ),
    text(
      "For linked lists and data on disk, merge sort is the natural fit.",
      "linked list আর disk-এ রাখা data-র জন্য merge sort-ই মানানসই।",
    ),
  ],
  references: cite("algs4-mergesort", "algs4-quicksort", "nist-stable", "cppref-sort", "cppref-stable-sort", "py-sorting", "wiki-kway"),
};
