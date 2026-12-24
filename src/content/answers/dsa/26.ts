import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark } from "@/domain/visual";
import type { LocalizedText } from "@/domain/localized";
import { cite } from "../../sources";
import { frame, text, trace, type Marks } from "../builders";

interface Item {
  key: number;
  name: string;
}

const INPUT: Item[] = [
  { key: 3, name: "A" },
  { key: 1, name: "B" },
  { key: 3, name: "C" },
  { key: 2, name: "D" },
  { key: 1, name: "E" },
  { key: 3, name: "F" },
];

const label = ({ key, name }: Item) => `${key}${name}`;
const labels = (items: Item[]) => items.map(label).join(", ");

/** Draws records as cells: the key inside, the name below. Empty slots wait for a record. */
function records(items: (Item | null)[], options: { label?: LocalizedText; marks?: Marks; slide?: boolean } = {}) {
  const marks = Object.entries(options.marks ?? {}) as [Mark, readonly number[]][];
  return {
    kind: "array" as const,
    showIndex: false,
    ...(options.label && { label: options.label }),
    cells: items.map((item, index) => ({
      value: item ? String(item.key) : "",
      note: item?.name,
      mark: marks.find(([, positions]) => positions.includes(index))?.[0],
      ...(options.slide && item && { id: item.name }),
    })),
  };
}

/** Merges two sorted lists. On equal keys the left one goes first. */
function merge(left: Item[], right: Item[]): Item[] {
  const merged: Item[] = [];
  let l = 0;
  let r = 0;
  while (l < left.length || r < right.length) {
    const takeLeft = r === right.length || (l < left.length && left[l].key <= right[r].key);
    merged.push(takeLeft ? left[l++] : right[r++]);
  }
  return merged;
}

/** Runs the whole sort and records the array after every merge. */
function recordSort(input: Item[]): FrameInput[] {
  const items = [...input];
  const frames = [
    frame(
      text("Split down to single records", "ভাঙতে ভাঙতে একটি করে record"),
      text(
        "Each cell shows a key, with the record's name below it. A list of one record is already sorted, so the work starts with merging.",
        "ঘরের ভেতরে key, নিচে record-এর নাম। একটিমাত্র record-এর list এমনিতেই সাজানো, তাই আসল কাজ শুরু হয় merge থেকে।",
      ),
      [records(items, { slide: true })],
    ),
  ];
  const sort = (begin: number, end: number) => {
    if (end - begin < 2) return;
    const middle = begin + Math.floor((end - begin) / 2);
    sort(begin, middle);
    sort(middle, end);
    const left = items.slice(begin, middle);
    const right = items.slice(middle, end);
    const merged = merge(left, right);
    items.splice(begin, end - begin, ...merged);

    const ties = [...new Set(left.map(({ key }) => key))].filter((key) => right.some((item) => item.key === key)).toSorted();
    const whole = end - begin === items.length;
    const positions = merged.map((_, index) => begin + index);
    const note =
      ties.length === 0
        ? text("No key appears on both sides.", "দুই পাশে একই key নেই।")
        : text(
            `${ties.length === 1 ? "Key" : "Keys"} ${ties.join(" and ")} ${ties.length === 1 ? "is" : "are"} on both sides, and there the left records go first.`,
            `key ${ties.join(" আর ")} দুই পাশেই আছে, সেখানে বাঁ দিকের record আগে বসে।`,
          );
    frames.push(
      frame(
        text(`Merge ${labels(left)} with ${labels(right)}`, `${labels(left)}-এর সঙ্গে ${labels(right)} merge`),
        text(
          `The result is ${labels(merged)}. ${note.en}${whole ? " Within each key, the names are still in input order." : ""}`,
          `ফল ${labels(merged)}। ${note.bn}${whole ? " প্রতিটি key-এর ভেতরে নামগুলো এখনো input-এর ক্রমেই আছে।" : ""}`,
        ),
        [records(items, { marks: whole ? { done: positions } : { window: positions }, slide: true })],
        whole ? "success" : undefined,
      ),
    );
  };
  sort(0, items.length);
  return frames;
}

/** Shows one merge record by record. With `tieGoesLeft` off, equal keys are taken from the right half. */
function recordMerge(left: Item[], right: Item[], tieGoesLeft: boolean): FrameInput[] {
  const size = left.length + right.length;
  const output: Item[] = [];
  const overtook: number[] = [];
  let l = 0;
  let r = 0;

  const panels = (from: { l: number; r: number }, taken?: "left" | "right") => {
    const side = (items: Item[], front: number, isTaken: boolean, name: LocalizedText) =>
      records(items, {
        label: name,
        marks: {
          active: isTaken ? [front] : [],
          window: isTaken ? [] : [front],
          muted: items.flatMap((_, index) => (index < front ? [index] : [])),
        },
      });
    return [
      side(left, from.l, taken === "left", text("Left half", "বাঁ অর্ধেক")),
      side(right, from.r, taken === "right", text("Right half", "ডান অর্ধেক")),
      records([...output, ...Array<null>(size - output.length).fill(null)], {
        label: text("Merged", "merge করা"),
        marks: { warn: overtook, active: taken ? [output.length - 1] : [] },
      }),
    ];
  };

  const frames = [
    frame(
      text("Two sorted halves", "সাজানো দুটি অর্ধেক"),
      tieGoesLeft
        ? text(
            "This is the last merge of the sort. The smallest remaining key must be at one of the two fronts, so we compare only those.",
            "এটি sort-এর শেষ merge। বাকি key-গুলোর মধ্যে সবচেয়ে ছোটটি থাকবে দুই অর্ধেকের যেকোনো একটির সামনে, তাই শুধু ওই দুটি মেলালেই চলে।",
          )
        : text(
            "The same merge with one small change: on equal keys, this version takes the record from the right half.",
            "একই merge, শুধু ছোট একটি বদল: key সমান হলে এবার নেওয়া হচ্ছে ডান অর্ধেকের record।",
          ),
      panels({ l, r }),
    ),
  ];
  while (output.length < size) {
    const a = left.at(l);
    const b = right.at(r);
    const from = { l, r };
    const tie = a !== undefined && b !== undefined && a.key === b.key;
    const takeLeft = b === undefined || (a !== undefined && (a.key < b.key || (tie && tieGoesLeft)));
    const next = takeLeft ? left[l++] : right[r++];
    output.push(next);

    let reason: LocalizedText;
    if (a === undefined || b === undefined) {
      reason = text(
        `The ${takeLeft ? "right" : "left"} half is used up, so ${next.name} follows without a comparison.`,
        `${takeLeft ? "ডান" : "বাঁ"} অর্ধেক শেষ, তাই ${next.name} তুলনা ছাড়াই বসে যায়।`,
      );
    } else if (!tie) {
      reason = text(
        `The fronts are ${label(a)} and ${label(b)}. The smaller key is ${next.key}, so ${next.name} goes next.`,
        `সামনে আছে ${label(a)} আর ${label(b)}। ছোট key হলো ${next.key}, তাই এবার বসবে ${next.name}।`,
      );
    } else if (tieGoesLeft) {
      reason = text(
        `Both keys are ${a.key}. Everything in the left half stood earlier in the input, so ${a.name} goes before ${b.name}.`,
        `দুটির key-ই ${a.key}। বাঁ অর্ধেকের সবাই input-এ আগে ছিল, তাই ${b.name}-এর আগে বসবে ${a.name}।`,
      );
    } else {
      overtook.push(output.length - 1);
      reason = text(
        `Both keys are ${a.key}, and this version picks the right one. ${b.name} overtakes ${a.name}, which stood earlier in the input.`,
        `দুটির key-ই ${a.key}, আর এই version নেয় ডান দিকেরটি। input-এ ${a.name} আগে ছিল, তবু ${b.name} তাকে টপকে গেল।`,
      );
    }
    frames.push(
      frame(
        text(`Take ${label(next)}`, `${label(next)} নিই`),
        reason,
        panels(from, takeLeft ? "left" : "right"),
        tie && !tieGoesLeft ? "error" : undefined,
      ),
    );
  }
  frames.push(
    tieGoesLeft
      ? frame(
          text("Sorted and stable", "সাজানো, আবার stable-ও"),
          text(
            "Key 1 reads B, E and key 3 reads A, C, F. That is exactly the order they had in the input.",
            "key 1-এর ক্রম B, E। key 3-এর ক্রম A, C, F। input-এও তারা ঠিক এই ক্রমেই ছিল।",
          ),
          panels({ l, r }),
          "success",
        )
      : frame(
          text("Sorted, but not stable", "সাজানো, কিন্তু stable নয়"),
          text(
            "The keys are in order, so a test that checks only keys would pass. But E now stands before B, and F before A and C.",
            "key-গুলো ঠিক ক্রমেই আছে, তাই যে test শুধু key মেলায়, সেটি পাস করে যাবে। কিন্তু E চলে গেছে B-এর আগে, আর F গেছে A ও C-এর আগে।",
          ),
          panels({ l, r }),
          "error",
        ),
  );
  return frames;
}

/** The two halves as they look just before the last merge. */
const [LEFT, RIGHT] = [INPUT.slice(0, 3), INPUT.slice(3)].map((half) => half.toSorted((a, b) => a.key - b.key));

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "I would write merge sort. Split the records in half, sort each half the same way, then merge the two sorted halves. There are about log₂ n levels and each level moves n records, so it takes O(n log n) time for every input, not just on average. It is stable as long as the merge takes the left record when two keys are equal. The price is O(n) extra memory for the merge.",
    "আমি merge sort লিখব। record-গুলো দুই ভাগ করুন, প্রতিটি ভাগ একইভাবে সাজান, তারপর সাজানো দুটি ভাগ merge করুন। ধাপ হয় প্রায় log₂ n টি, প্রতি ধাপে n-টি record সরে। তাই input যেমনই হোক, সময় O(n log n), শুধু গড় হিসাবে নয়। merge করার সময় key সমান হলে বাঁ দিকের record আগে নিলেই sort-টি stable থাকে। বিনিময়ে merge-এর জন্য O(n) বাড়তি memory লাগে।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "You are sorting **records**, not bare numbers. Each one has an integer key that decides its place, and other data that travels along with it. That is why the word “stable” matters.",
            "এখানে শুধু সংখ্যা নয়, সাজাতে হবে **record**। প্রতিটির একটি integer key আছে, যা দেখে তার জায়গা ঠিক হয়। সঙ্গে থাকে আরও কিছু data। “stable” শব্দটির গুরুত্ব এখানেই।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Stable** means that records with equal keys keep the order they had in the input. With bare integers you could never see the difference.",
              "**Stable** মানে, যেসব record-এর key সমান, তারা input-এ যে ক্রমে ছিল সেই ক্রমেই থাকবে। শুধু সংখ্যা সাজালে এই পার্থক্য চোখেই পড়ত না।",
            ),
            text(
              "**Why anyone cares:** sort support tickets by date, then sort them by priority with a stable sort. Inside each priority they are still ordered by date.",
              "**কেন দরকার:** support ticket আগে তারিখ দিয়ে সাজান, তারপর একটি stable sort-এ priority দিয়ে। দেখবেন প্রতিটি priority-র ভেতরে ticket-গুলো এখনো তারিখ অনুযায়ী আছে।",
            ),
            text(
              "**Guaranteed O(n log n)** excludes plain quicksort. It is fast on average, but bad splits make it O(n²).",
              "**নিশ্চিত O(n log n)** চাই, তাই সাধারণ quicksort চলবে না। গড়ে সেটি দ্রুত, কিন্তু ভাগগুলো খারাপ পড়লে O(n²) হয়ে যায়।",
            ),
          ],
        },
        {
          type: "example",
          input: "3A, 1B, 3C, 2D, 1E, 3F  (key, then name)",
          output: "1B, 1E, 2D, 3A, 3C, 3F",
          text: text(
            "B stood before E in the input and still does. The same holds for A, C and F. An answer that starts with 1E, 1B has its keys in order too, but it is not stable.",
            "input-এ B ছিল E-এর আগে, এখনো তা-ই আছে। A, C আর F-এর বেলায়ও একই কথা। উত্তর যদি 1E, 1B দিয়ে শুরু হতো, key-এর ক্রম ঠিকই থাকত, কিন্তু sort-টি stable হতো না।",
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
              title: text("Test the sorts you know against both conditions", "চেনা sort-গুলো দুই শর্তে মিলিয়ে দেখুন"),
              text: text(
                "Insertion sort is stable but O(n²). Heapsort guarantees O(n log n) but jumps equal records past each other. Quicksort fails both in its usual form. Merge sort passes both.",
                "insertion sort stable, কিন্তু O(n²)। heapsort নিশ্চিত O(n log n), কিন্তু সমান key-এর record-দের আগে-পরে করে ফেলে। quicksort সাধারণভাবে লিখলে দুই শর্তেই আটকায়। দুটিতেই পাস করে merge sort।",
              ),
            },
            {
              title: text("Start from the easy part", "সহজ অংশটি দিয়ে শুরু করুন"),
              text: text(
                "Joining two sorted lists is simple: the next record is always at the front of one of them. Compare the two fronts, take the smaller, repeat. That is O(n) for n records.",
                "সাজানো দুটি list জোড়া দেওয়া সহজ, কারণ পরের record-টি সবসময় দুটির কোনো একটির সামনে থাকে। সামনের দুটি মিলিয়ে ছোটটি নিন, এভাবেই চলুক। n-টি record-এর জন্য সময় O(n)।",
              ),
            },
            {
              title: text("Let recursion supply the sorted lists", "সাজানো list এনে দেবে recursion"),
              text: text(
                "Where do two sorted halves come from? From the same function, called on each half. It stops at a list of one record, which is always sorted.",
                "সাজানো দুটি অর্ধেক পাব কোথায়? একই function-কে প্রতি অর্ধেকের জন্য ডাকলেই পাব। একটিমাত্র record-এর list পর্যন্ত গিয়ে থামে, কারণ সেটি এমনিতেই সাজানো।",
              ),
            },
            {
              title: text("Decide ties on purpose", "সমান key-এর ব্যাপারটি ভেবে ঠিক করুন"),
              text: text(
                "Everything in the left half stood before everything in the right half. So when the keys are equal, take the left one. In code this is `<=` instead of `<`, and it is the whole proof of stability.",
                "বাঁ অর্ধেকের সবাই input-এ ডান অর্ধেকের সবার আগে ছিল। তাই key সমান হলে বাঁ দিকেরটি নিন। code-এ এর মানে `<`-এর জায়গায় `<=`, আর sort-টি কেন stable, তার পুরো যুক্তি এটুকুই।",
              ),
            },
          ],
        },
        trace(
          text("Merging in order, and why ties matter", "merge যেভাবে হয়, আর সমান key-তে কী হয়"),
          {
            active: text("taken in this step", "এই ধাপে নেওয়া হলো"),
            window: text("just merged, or at the front of its half", "এইমাত্র merge হলো, বা অর্ধেকের সামনে আছে"),
            muted: text("already taken", "আগেই নেওয়া হয়েছে"),
            done: text("fully sorted", "পুরো সাজানো"),
            warn: text("overtook an earlier record with the same key", "একই key-এর আগের record-কে টপকে গেছে"),
          },
          [
            { id: "whole-sort", label: text("The whole sort", "পুরো sort"), frames: recordSort(INPUT) },
            { id: "one-merge", label: text("The last merge", "শেষ merge-টি"), frames: recordMerge(LEFT, RIGHT, true) },
            { id: "wrong-ties", label: text("Ties to the right", "সমান হলে ডানেরটি নিলে"), frames: recordMerge(LEFT, RIGHT, false) },
          ],
        ),
        {
          type: "note",
          tone: "tip",
          title: text("In real projects", "আসল project-এ"),
          text: text(
            "You would call the library. In C++, `std::sort` does not promise stability and `std::stable_sort` does. The latter also asks for a buffer. If it cannot get one, it falls back to a method with O(n log² n) comparisons. If all you have is an unstable sort, add the original position to each record and use it to break ties.",
            "library-ই ব্যবহার করবেন। C++-এ `std::sort` stable হওয়ার নিশ্চয়তা দেয় না, `std::stable_sort` দেয়। দ্বিতীয়টিও একটি buffer চায়। না পেলে এমন পদ্ধতিতে চলে যায়, যেখানে তুলনা লাগে O(n log² n)টি। হাতে শুধু unstable sort থাকলে প্রতিটি record-এর সঙ্গে তার শুরুর অবস্থান রেখে দিন, key সমান হলে সেটি দিয়ে ক্রম ঠিক করুন।",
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
              "**Zero or one record:** nothing to do. The recursion must stop here, or it never stops.",
              "**একটিও record নেই, বা মাত্র একটি:** কিছুই করার নেই। recursion-কে এখানেই থামতে হবে, না হলে আর থামবে না।",
            ),
            text(
              "**All keys equal:** the output must be identical to the input. This is the simplest test that catches a wrong tie rule.",
              "**সব key সমান:** output হুবহু input-এর মতো হতে হবে। সমান key-এর নিয়মে ভুল থাকলে সবচেয়ে সহজে ধরা পড়ে এই test-এই।",
            ),
            text(
              "**An odd number of records:** the halves differ by one. The merge must handle one side running out first.",
              "**বিজোড় সংখ্যক record:** দুই ভাগে একটির তফাত থাকে। এক পাশ আগে শেষ হলেও merge যেন ঠিকমতো চলে।",
            ),
            text(
              "**Finding the middle:** `(begin + end) / 2` can overflow on very large arrays. `begin + (end - begin) / 2` cannot. This bug lived in the Java library's binary search for about nine years.",
              "**মাঝখান বের করা:** খুব বড় array-তে `(begin + end) / 2` overflow করতে পারে, `begin + (end - begin) / 2` করে না। Java library-র binary search-এ এই bug প্রায় নয় বছর লুকিয়ে ছিল।",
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
              approach: text("Merge sort (stable)", "Merge sort (stable)"),
              time: "O(n log n) always",
              space: "O(n)",
              why: text(
                "Halving n records reaches single records after about log₂ n levels, around 20 for a million. Every level merges n records in total. The buffer holds n records, and the recursion adds only O(log n).",
                "n-টি record বারবার অর্ধেক করলে প্রায় log₂ n ধাপে একটিতে নেমে আসে, দশ লাখের জন্য ২০ ধাপের মতো। প্রতি ধাপে মোট n-টি record merge হয়। buffer-এ লাগে n-টি record-এর জায়গা, recursion-এ আরও O(log n)।",
              ),
              chosen: true,
            },
            {
              approach: text("Heapsort (not stable)", "Heapsort (stable নয়)"),
              time: "O(n log n) always",
              space: "O(1)",
              why: text(
                "The right choice when memory is tight and the order of equal records does not matter.",
                "memory কম থাকলে, আর সমান key-এর ক্রম নিয়ে মাথাব্যথা না থাকলে এটিই ভালো।",
              ),
            },
            {
              approach: text("Quicksort (usually not stable)", "Quicksort (সাধারণত stable নয়)"),
              time: "O(n log n) average, O(n²) worst",
              space: "O(log n) average",
              why: text(
                "It swaps records over long distances, which mixes up the order of equal keys. A random pivot makes the worst case unlikely, not impossible.",
                "record-গুলো দূরে দূরে অদলবদল হয়, তাই সমান key-এর ক্রম এলোমেলো হয়ে যায়। pivot random নিলে worst case-এর সম্ভাবনা খুব কমে, তবে শূন্য হয় না।",
              ),
            },
            {
              approach: text("Insertion sort (stable)", "Insertion sort (stable)"),
              time: "O(n²) worst",
              space: "O(1)",
              why: text(
                "Too slow alone, but excellent for a few dozen records. Library sorts often switch to it for small pieces.",
                "একা বড় data-র জন্য খুব ধীর, তবে কয়েক ডজন record-এর জন্য চমৎকার। library-র sort-গুলো ছোট অংশে প্রায়ই এটি ব্যবহার করে।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Merge sort gives O(n log n) for every input and pays with O(n) memory.",
      "merge sort সব input-এই O(n log n), বিনিময়ে নেয় O(n) memory।",
    ),
    text(
      "Stability comes from one decision: on equal keys, take from the left.",
      "stable থাকা নির্ভর করে একটি সিদ্ধান্তের ওপর: key সমান হলে বাঁ দিক থেকে নিন।",
    ),
    text(
      "Test stability with records that share a key. Sorted keys alone prove nothing about it.",
      "stable কি না দেখতে একই key-এর একাধিক record দিয়ে test করুন। শুধু key সাজানো দেখলে কিছু প্রমাণ হয় না।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <cstddef>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

struct Record {
    int key;
    std::string name;
};

// Merges the sorted ranges [begin, middle) and [middle, end).
void mergeHalves(std::vector<Record>& records, std::vector<Record>& buffer,
                 std::size_t begin, std::size_t middle, std::size_t end) {
    std::size_t left = begin;
    std::size_t right = middle;

    for (std::size_t out = begin; out < end; ++out) {
        // "<=" lets the left record win a tie. This keeps the sort stable.
        const bool takeLeft =
            right == end || (left < middle && records[left].key <= records[right].key);
        buffer[out] = std::move(takeLeft ? records[left++] : records[right++]);
    }
    for (std::size_t i = begin; i < end; ++i) records[i] = std::move(buffer[i]);
}

// Sorts the range [begin, end).
void sortRange(std::vector<Record>& records, std::vector<Record>& buffer,
               std::size_t begin, std::size_t end) {
    if (end - begin < 2) return;

    const std::size_t middle = begin + (end - begin) / 2;
    sortRange(records, buffer, begin, middle);
    sortRange(records, buffer, middle, end);
    mergeHalves(records, buffer, begin, middle, end);
}

// Sorts by key. Records with equal keys keep their input order.
void stableSort(std::vector<Record>& records) {
    std::vector<Record> buffer(records.size());
    sortRange(records, buffer, 0, records.size());
}

int main() {
    std::vector<Record> records = {{3, "A"}, {1, "B"}, {3, "C"}, {2, "D"}, {1, "E"}, {3, "F"}};
    stableSort(records);
    // Equal keys keep their input order: B before E, and A, C, F.
    for (const Record& record : records) std::cout << record.key << " " << record.name << "\n";
    return 0;
}
`,
    notes: [
      text(
        "One `buffer` is created up front and shared by all merges. A new buffer in every call would also work, but all that extra allocation is slow.",
        "শুরুতেই একটি `buffer` বানিয়ে সব merge-এ সেটিই ব্যবহার করা হয়। প্রতি call-এ নতুন করে বানালেও কাজ হতো, তবে বারবার allocation-এর কারণে অনেক ধীর হতো।",
      ),
      text(
        "`end` is one past the last record. With such ranges the two halves share the value `middle`, and there is no + 1 to forget.",
        "`end` হলো শেষ record-এর এক ঘর পরের অবস্থান। এভাবে ধরলে দুই অর্ধেকই `middle` মানটি ব্যবহার করে, কোথাও + 1 ভুলে যাওয়ার ভয় থাকে না।",
      ),
      text(
        "`std::move` moves the name instead of copying it. For records with long text this saves most of the work.",
        "`std::move` নামটি copy না করে সরিয়ে নেয়। record-এ লম্বা লেখা থাকলে এতে বেশির ভাগ খরচ বেঁচে যায়।",
      ),
      text(
        "The recursion is only about log₂ n deep, roughly 20 calls for a million records, so the call stack is safe.",
        "recursion গভীর হয় মাত্র log₂ n ধাপের মতো, দশ লাখ record-এ প্রায় ২০। তাই call stack নিয়ে চিন্তা নেই।",
      ),
    ],
  },
  references: cite("algs4-mergesort", "mit-lec3-sorting", "nist-stable", "cppref-stable-sort", "google-binsearch-bug"),
};
