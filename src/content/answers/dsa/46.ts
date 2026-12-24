import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, text, trace, vars } from "../builders";

/** What 32-bit `int` arithmetic gives on common machines: the sum wraps, and division drops the fraction. */
const intAverage = (a: number, b: number) => Math.trunc(((a + b) | 0) / 2);

interface Run {
  sorted: number[];
  middle: number[];
  returned: string;
  expected: string | LocalizedText;
}

/** Runs the flawed function from the `code` block, next to the correct result. */
function runFlawed(input: readonly number[]): Run {
  const sorted = input.toSorted((a, b) => a - b);
  if (sorted.length === 0) return { sorted, middle: [], returned: "?", expected: text("no value", "কোনো মান নেই") };
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    const value = String(sorted[mid]);
    return { sorted, middle: [mid], returned: value, expected: value };
  }
  const [a, b] = [sorted[mid - 1], sorted[mid]];
  return { sorted, middle: [mid - 1, mid], returned: String(intAverage(a, b)), expected: String((a + b) / 2) };
}

function testFrame(input: readonly number[], title: FrameInput["title"], body: FrameInput["text"], passes: boolean): FrameInput {
  const { sorted, middle, returned, expected } = runFlawed(input);
  return frame(
    title,
    body,
    [
      array(input, { label: text("Array passed in", "যে array দেওয়া হলো"), showIndex: false }),
      array(sorted, { label: text("After the function sorted it", "function সাজানোর পর"), marks: { active: middle }, showIndex: false }),
      vars({ returned, expected }, ["returned"]),
    ],
    passes ? "success" : "error",
  );
}

const TESTS = [
  testFrame(
    [3, 1, 2],
    text("The first test passes", "প্রথম test পাশ"),
    text(
      "Three elements, one clear middle. Many people stop here, but an odd count never reaches the line that averages two values.",
      "element তিনটি, মাঝেরটি পরিষ্কার। অনেকে এখানেই থামেন। কিন্তু সংখ্যা বিজোড় হলে দুটি মানের গড় করার line-টি চলেই না।",
    ),
    true,
  ),
  testFrame(
    [4, 1, 3, 2],
    text("An even count loses the fraction", "জোড় সংখ্যায় ভগ্নাংশ হারায়"),
    text(
      "2 + 3 is 5, and dividing the integer 5 by the integer 2 gives 2. The return type is `double`, but the .5 was gone before the conversion.",
      "2 + 3 = 5, আর int 5-কে int 2 দিয়ে ভাগ করলে হয় 2। return type `double` ঠিকই, কিন্তু রূপান্তরের আগেই .5 হারিয়ে গেছে।",
    ),
    false,
  ),
  testFrame(
    [2_000_000_000, 2_000_000_000],
    text("Large values overflow", "বড় মানে overflow"),
    text(
      "The sum, 4,000,000,000, does not fit in a 32-bit `int`. The result is formally undefined in C++, and on most machines it wraps to a negative number.",
      "যোগফল 4,000,000,000 একটি 32-bit `int`-এ আঁটে না। C++-এর নিয়মে এর ফল অনির্ধারিত, বেশির ভাগ machine-এ ঘুরে ঋণাত্মক হয়ে যায়।",
    ),
    false,
  ),
  testFrame(
    [9, 1, 5],
    text("Right answer, damaged input", "উত্তর ঠিক, কিন্তু input নষ্ট"),
    text(
      "5 is correct, but the caller's array is now 1, 5, 9. If its order meant something, such as arrival time, the bug shows up somewhere else.",
      "5 ঠিক উত্তর, কিন্তু যিনি call করেছেন তাঁর array এখন 1, 5, 9। ওই ক্রমের কোনো মানে থাকলে, যেমন কে কখন এসেছে, bug ধরা পড়বে অন্য কোথাও।",
    ),
    false,
  ),
  testFrame(
    [],
    text("Empty input reads outside the array", "খালি input-এ array-র বাইরে পড়া"),
    text(
      "Zero is even, so the function reads `values[mid - 1]`, which does not exist. It may crash or return garbage. No number is a correct answer here.",
      "শূন্যও জোড়, তাই function `values[mid - 1]` পড়তে যায়, যার অস্তিত্বই নেই। crash হতে পারে, এলোমেলো মানও ফিরতে পারে। এখানে কোনো সংখ্যাই সঠিক উত্তর নয়।",
    ),
    false,
  ),
];

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "First I settle what the function promises: what it does for an empty array, whether an even count returns the average of the two middle values, and whether it may reorder the input. Then I test around the boundaries: empty, one element, two elements, an odd and an even count. After that come values that break the arithmetic or the sorting: unsorted input, duplicates, negatives, and numbers so large that adding two of them overflows. Finally I check that the caller's array is unchanged, and compare the function with a slow but obvious version on random arrays.",
    "সবার আগে ঠিক করে নিই function-টি কী কথা দিচ্ছে: array খালি হলে কী হবে, element জোড় সংখ্যক হলে মাঝের দুটির গড় দেবে কি না, আর input-এর ক্রম বদলাতে পারবে কি না। এরপর সীমানার আশপাশে test করি: খালি, একটি element, দুটি element, বিজোড় আর জোড় সংখ্যা। তারপর সেসব মান, যেগুলোতে হিসাব বা sorting ভাঙে: এলোমেলো input, একই মান বারবার, ঋণাত্মক সংখ্যা, আর এত বড় সংখ্যা যে দুটি যোগ করলেই overflow। শেষে দেখি আসল array অক্ষত আছে কি না, আর random array দিয়ে ধীর কিন্তু সহজ একটি version-এর সঙ্গে ফল মিলিয়ে নিই।",
  ),
  sections: [
    {
      id: "specification",
      title: text("Decide what “correct” means", "আগে ঠিক করুন “সঠিক” মানে কী"),
      blocks: [
        {
          type: "text",
          text: text(
            "The **median** is the middle value once the numbers are in order. That sentence leaves gaps, and you cannot write an expected result for a test until someone fills them:",
            "সংখ্যাগুলো ক্রমে সাজালে মাঝের মানটিই **median**। তবে এই এক বাক্যে কিছু ফাঁক থেকে যায়। সেগুলো না মিটলে test-এর প্রত্যাশিত ফলই লেখা যায় না:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Empty array:** throw an error, return an empty optional, or forbid it? Returning 0 is the worst choice, because 0 is also a real median.",
              "**খালি array:** error দেবে, খালি optional ফেরাবে, নাকি এমন input নিষিদ্ধ? সবচেয়ে খারাপ হলো 0 ফেরানো, কারণ 0 সত্যিকারের median-ও হতে পারে।",
            ),
            text(
              "**Even count:** usually the average of the two middle values, so the result can be a fraction even for integers. Some systems want the lower or upper middle instead.",
              "**জোড় সংখ্যক element:** সাধারণত মাঝের দুটির গড়, তাই input পূর্ণসংখ্যা হলেও ফল ভগ্নাংশ হতে পারে। কোথাও কোথাও গড়ের বদলে মাঝের দুটির ছোটটি বা বড়টি চাওয়া হয়।",
            ),
            text(
              "**The input:** may the function reorder it?",
              "**input:** function কি এর ক্রম বদলাতে পারবে?",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "The rest of this answer assumes: empty gives no value, an even count gives the exact average, and the input stays as it was.",
            "এই উত্তরের বাকি অংশে ধরে নিচ্ছি: খালি হলে কোনো মান নেই, জোড় হলে হুবহু গড়, আর input যেমন ছিল তেমনই থাকবে।",
          ),
        },
      ],
    },
    {
      id: "test-inputs",
      title: text("The inputs, and what each one catches", "কোন input-এ কোন ভুল ধরা পড়ে"),
      blocks: [
        {
          type: "table",
          caption: text("Each test should be able to fail for its own reason", "প্রতিটি test যেন আলাদা একটি ভুল ধরতে পারে"),
          headers: [text("Input", "Input"), text("Expected", "প্রত্যাশিত"), text("What could go wrong", "কী ভুল হতে পারে")],
          rows: [
            [
              text("`[]`", "`[]`"),
              text("No value", "কোনো মান নেই"),
              text("Reading an element that does not exist", "যে element নেই, সেটি পড়ার চেষ্টা"),
            ],
            [
              text("`[7]`", "`[7]`"),
              text("7", "7"),
              text("Code that always looks at two middle elements steps outside", "code সবসময় মাঝের দুটি element দেখলে array-র বাইরে চলে যায়"),
            ],
            [
              text("`[8, 3]`", "`[8, 3]`"),
              text("5.5", "5.5"),
              text("The smallest even case: wrong middle positions, lost fraction", "সবচেয়ে ছোট জোড় input: মাঝের অবস্থান ভুল, ভগ্নাংশ বাদ"),
            ],
            [
              text("`[9, 1, 5]`", "`[9, 1, 5]`"),
              text("5", "5"),
              text("Missing sort. Here the middle position holds 1. A sorted test would hide this.", "sort করতে ভুলে যাওয়া। এখানে মাঝের ঘরে আছে 1। আগে থেকে সাজানো input দিলে ভুলটি ধরা পড়ত না।"),
            ],
            [
              text("`[4, 1, 3, 2]`", "`[4, 1, 3, 2]`"),
              text("2.5", "2.5"),
              text("Averaging indexes 2 and 3 instead of 1 and 2", "index 1 আর 2-এর বদলে 2 আর 3-এর গড় করা"),
            ],
            [
              text("`[1, 9, 1, 5, 1]`", "`[1, 9, 1, 5, 1]`"),
              text("1", "1"),
              text("Duplicates removed, for example by a set. That would give 5.", "set-এ রাখায় একই মান বাদ পড়ে যাওয়া। তখন উত্তর আসত 5।"),
            ],
            [
              text("`[-4, -1]`", "`[-4, -1]`"),
              text("-2.5", "-2.5"),
              text("Rounding differs by language: integer division gives -2 in C++ and -3 with Python's `//`", "ভাষাভেদে rounding আলাদা: পূর্ণসংখ্যার ভাগে C++ দেয় -2, আর Python-এর `//` দেয় -3"),
            ],
            [
              text("`[2000000000, 2000000000]`", "`[2000000000, 2000000000]`"),
              text("2000000000", "2000000000"),
              text("The sum overflows a 32-bit integer", "যোগফল 32-bit পূর্ণসংখ্যার সীমা ছাড়ায়"),
            ],
            [
              text("`[10, 9, 1]`", "`[10, 9, 1]`"),
              text("9", "9"),
              text("JavaScript's default `sort()` compares text, so 10 comes before 9 and lands in the middle", "JavaScript-এর সাধারণ `sort()` লেখা হিসেবে তুলনা করে, তাই 10 বসে 9-এর আগে, ঠিক মাঝখানে"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "After each call, also check that the array you passed in still has its old order. One more test covers size: a million elements, both random and all equal, shows whether the function is fast enough.",
            "প্রতিবার call করার পর দেখে নিন array-র ক্রম আগের মতোই আছে কি না। আকার নিয়েও একটি test রাখুন: দশ লাখ element, একবার random, একবার সবগুলো সমান। এতে বোঝা যায় function যথেষ্ট দ্রুত কি না।",
          ),
        },
      ],
    },
    {
      id: "failures",
      title: text("Watch a reasonable-looking function fail", "দেখতে ঠিকঠাক একটি function কোথায় ভাঙে"),
      blocks: [
        {
          type: "code",
          language: "cpp",
          title: text("Four bugs in six lines", "ছয় line-এ চারটি bug"),
          code: String.raw`double median(std::vector<int>& values) {
    std::sort(values.begin(), values.end());
    const std::size_t mid = values.size() / 2;
    if (values.size() % 2 == 1) return values[mid];
    return (values[mid - 1] + values[mid]) / 2;
}`,
        },
        trace(
          text("One function, five tests", "একটি function, পাঁচটি test"),
          { active: text("middle elements used, and the returned value", "মাঝের যে element নেওয়া হলো, আর ফেরত আসা মান") },
          [{ id: "flawed", label: text("The function above", "উপরের function"), frames: TESTS }],
        ),
        {
          type: "code",
          language: "cpp",
          title: text("The same function, repaired", "একই function, ঠিক করার পর"),
          code: String.raw`std::optional<double> median(std::vector<int> values) {  // a copy, so the caller keeps its order
    if (values.empty()) return std::nullopt;
    std::sort(values.begin(), values.end());
    const std::size_t mid = values.size() / 2;
    if (values.size() % 2 == 1) return values[mid];
    // Convert before adding: no overflow, and the fraction survives.
    return (static_cast<double>(values[mid - 1]) + values[mid]) / 2.0;
}`,
        },
        {
          type: "note",
          tone: "warning",
          title: text("Two fixes that only look safe", "যে দুটি সমাধান নিরাপদ মনে হয়, আসলে নয়"),
          text: text(
            "`a + (b - a) / 2` still overflows when `a` is very negative and `b` very large, and it drops the fraction. A `double` holds every 32-bit integer exactly, but not every 64-bit one, so `long long` input needs its own decision about precision.",
            "`a + (b - a) / 2`-তে `a` খুব ঋণাত্মক আর `b` খুব বড় হলে তবুও overflow হয়, ভগ্নাংশও হারায়। আর `double`-এ সব 32-bit পূর্ণসংখ্যা হুবহু ধরে, কিন্তু সব 64-bit সংখ্যা ধরে না। তাই input `long long` হলে কতটা নির্ভুল ফল চাই, তা আলাদা করে ঠিক করতে হয়।",
          ),
        },
      ],
    },
    {
      id: "beyond-examples",
      title: text("Beyond hand-picked examples", "নিজের বাছা উদাহরণের বাইরে"),
      blocks: [
        {
          type: "text",
          text: text(
            "Your own examples only cover mistakes you already thought of. Random tests find the others. Generate many short arrays with small values, so that duplicates and both parities are common, and check facts that must always hold:",
            "নিজে যে উদাহরণ বানান, তাতে শুধু আপনার মাথায় আসা ভুলগুলোই ধরা পড়ে। বাকিগুলো ধরে random test। ছোট ছোট অনেক array বানান, মানগুলোও ছোট রাখুন, যাতে একই মান আর জোড়-বিজোড় দুই-ই বারবার আসে। তারপর দেখুন, যা সবসময় সত্যি হওয়ার কথা তা সত্যি কি না:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "It agrees with a slow, obvious version. This matters most after you replace sorting with a faster selection algorithm.",
              "ধীর কিন্তু সহজবোধ্য একটি version-এর সঙ্গে ফল মেলে। sorting বাদ দিয়ে দ্রুততর selection algorithm বসালে এটি সবচেয়ে বেশি কাজে লাগে।",
            ),
            text("Shuffling the input does not change the result.", "input এলোমেলো করলেও ফল বদলায় না।"),
            text(
              "At least half of the elements are less than or equal to the result, and at least half are greater than or equal to it.",
              "অন্তত অর্ধেক element ফলের সমান বা ছোট, আর অন্তত অর্ধেক তার সমান বা বড়।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "The faster version has its own trap. `std::nth_element` finds one middle value in O(n) on average, but the other middle value of an even count is then the **largest element of the left part**, not simply the one at `mid - 1`.",
            "দ্রুত version-টির নিজস্ব একটি ফাঁদ আছে। `std::nth_element` গড়ে O(n)-এ মাঝের একটি মান বের করে। কিন্তু element জোড় সংখ্যক হলে মাঝের অন্য মানটি হলো **বাঁ অংশের সবচেয়ে বড় element**। সেটি `mid - 1`-এই থাকবে, এমন নয়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Write down the behavior for empty and even-sized input before writing tests.",
      "test লেখার আগে লিখে ফেলুন: input খালি হলে কী হবে, আর element জোড় সংখ্যক হলে কী হবে।",
    ),
    text(
      "Give every test one bug to catch. If no realistic mistake makes it fail, it adds little.",
      "প্রতিটি test যেন নির্দিষ্ট একটি ভুল ধরে। বাস্তবে হয় এমন কোনো ভুলেই যদি সেটি fail না করে, তবে তার দাম কম।",
    ),
    text(
      "The risky line is the average: integer division loses the fraction, and the sum can overflow.",
      "সবচেয়ে ঝুঁকির line হলো গড়ের হিসাব: পূর্ণসংখ্যার ভাগে ভগ্নাংশ হারায়, আর যোগফলে overflow হতে পারে।",
    ),
    text(
      "Check side effects too. A right answer with a reordered input is still a bug.",
      "শুধু ফল নয়, side effect-ও দেখুন। উত্তর ঠিক, কিন্তু input-এর ক্রম বদলে গেছে, সেটিও bug।",
    ),
  ],
  references: cite("wiki-median", "wiki-boundary", "google-binsearch-bug", "cppref-midpoint", "cppref-nth"),
};
