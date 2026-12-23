import type { QuestionInput } from "@/domain/question";

export const binarySearch: QuestionInput = {
  slug: "binary-search",
  order: 1,
  category: "dsa",
  kind: "problem",
  difficulty: "junior",
  readingMinutes: 8,
  title: { en: "Binary search", bn: "Binary Search" },
  prompt: {
    en: "Given a sorted array of integers and a target value, find the target's index using binary search. Explain the algorithm step by step and analyze its time and space complexity.",
    bn: "একটি সাজানো (sorted) integer array আর একটি target দেওয়া আছে। Binary Search ব্যবহার করে target-এর index বের করুন। ধাপে ধাপে algorithm ব্যাখ্যা করুন এবং time ও space complexity বিশ্লেষণ করুন।",
  },
  shortAnswer: {
    en: "Look at the middle element. Because the array is sorted, one comparison tells you which half cannot contain the target, so you drop that half and repeat. Halving the range each time gives O(log n) time, and the loop version uses O(1) space.",
    bn: "মাঝের element-টি দেখুন। array সাজানো বলে একটি তুলনা থেকেই বোঝা যায় কোন অর্ধেকে target থাকা অসম্ভব। সেই অর্ধেক বাদ দিয়ে একই কাজ আবার করুন। প্রতিবার অর্ধেক কমে, তাই time O(log n), আর loop দিয়ে লিখলে space O(1)।",
  },
  sections: [
    {
      id: "statement",
      title: { en: "Problem statement", bn: "সমস্যাটি কী" },
      blocks: [
        {
          type: "text",
          text: {
            en: "You get an array `nums`, sorted from smallest to largest, and a number `target`. Return the index where `target` sits. If it is not in the array, return `-1`.",
            bn: "আপনাকে ছোট থেকে বড় ক্রমে সাজানো একটি array `nums` আর একটি সংখ্যা `target` দেওয়া হবে। `target` যে index-এ আছে, সেটি return করুন। array-তে না থাকলে `-1` return করুন।",
          },
        },
        {
          type: "table",
          caption: { en: "Examples", bn: "উদাহরণ" },
          headers: [
            { en: "nums", bn: "nums" },
            { en: "target", bn: "target" },
            { en: "Answer", bn: "উত্তর" },
          ],
          rows: [
            [
              { en: "`[3, 8, 12, 17, 23]`", bn: "`[3, 8, 12, 17, 23]`" },
              { en: "`17`", bn: "`17`" },
              { en: "`3`, because `nums[3]` is 17", bn: "`3`, কারণ `nums[3]` হলো 17" },
            ],
            [
              { en: "`[3, 8, 12]`", bn: "`[3, 8, 12]`" },
              { en: "`10`", bn: "`10`" },
              { en: "`-1`, because 10 is missing", bn: "`-1`, কারণ 10 এখানে নেই" },
            ],
          ],
        },
      ],
    },
    {
      id: "breakdown",
      title: { en: "Problem breakdown", bn: "সমস্যাটি ভেঙে দেখি" },
      blocks: [
        {
          type: "list",
          items: [
            {
              en: "**Given:** a sorted array and one target. The word sorted is the most useful clue in the question.",
              bn: "**দেওয়া আছে:** একটি সাজানো array আর একটি target। প্রশ্নের সবচেয়ে কাজের সূত্র হলো “সাজানো” শব্দটি।",
            },
            {
              en: "**Return:** an index, not the value and not true or false.",
              bn: "**যা return করতে হবে:** একটি index। মান নয়, true বা false-ও নয়।",
            },
            {
              en: "**Constraint:** interviewers expect fewer than n checks. A plain loop is correct but ignores the sorted order.",
              bn: "**শর্ত:** ইন্টারভিউয়ার চান n-এর চেয়ে কম তুলনা। সাধারণ loop সঠিক উত্তর দেয়, কিন্তু সাজানো থাকার সুবিধাটি কাজে লাগায় না।",
            },
            {
              en: "**The hard part:** the idea is short, but the boundaries are easy to get wrong. Most bugs come from `<` versus `<=`, or from forgetting the `+ 1` and `- 1`.",
              bn: "**কঠিন অংশ:** ধারণাটি ছোট, কিন্তু সীমানা ঠিক রাখা কঠিন। বেশির ভাগ bug আসে `<` আর `<=` গুলিয়ে ফেলা থেকে, অথবা `+ 1` ও `- 1` ভুলে যাওয়া থেকে।",
            },
          ],
        },
      ],
    },
    {
      id: "approach",
      title: { en: "Solution approach & thinking process", bn: "সমাধানের পথ ও চিন্তার ধাপ" },
      blocks: [
        {
          type: "analogy",
          scene: "dictionary",
          title: { en: "Finding a word in a paper dictionary", bn: "ছাপা অভিধানে একটি শব্দ খোঁজা" },
          text: {
            en: "To find “queue”, you do not start at page one. You open the book near the middle, see words that start with M, and know that Q must come later. The first half of the book no longer matters.",
            bn: "“queue” শব্দটি খুঁজতে আপনি প্রথম পাতা থেকে শুরু করেন না। বইটি মাঝামাঝি খোলেন। সেখানে M দিয়ে শুরু শব্দ দেখলে বুঝে যান, Q আরও পরে। বইয়ের প্রথম অর্ধেক আর দেখার দরকার নেই।",
          },
          pairs: [
            {
              real: { en: "Words in alphabetical order", bn: "বর্ণানুক্রমে সাজানো শব্দ" },
              concept: { en: "Sorted array", bn: "Sorted array" },
              why: {
                en: "Order is what makes one look so informative. In a shuffled dictionary, opening the middle page would tell you nothing about the other pages.",
                bn: "সাজানো আছে বলেই একবার দেখলে এত কিছু জানা যায়। শব্দগুলো এলোমেলো থাকলে মাঝের পাতা দেখে অন্য পাতা সম্পর্কে কিছুই বোঝা যেত না।",
              },
            },
            {
              real: { en: "Opening the middle page", bn: "মাঝের পাতা খোলা" },
              concept: { en: "`mid` index", bn: "`mid` index" },
              why: {
                en: "The middle is the best place to look, because whatever the answer is, half of the pages disappear.",
                bn: "মাঝখানে দেখাই সবচেয়ে লাভজনক, কারণ উত্তর যা-ই হোক, অর্ধেক পাতা বাদ পড়ে।",
              },
            },
            {
              real: { en: "Ignoring the wrong half", bn: "ভুল অর্ধেক বাদ দেওয়া" },
              concept: { en: "Moving `low` or `high`", bn: "`low` বা `high` সরানো" },
              why: {
                en: "You do not tear pages out. You only remember a smaller range, and that is exactly what the two variables do.",
                bn: "আপনি পাতা ছিঁড়ে ফেলেন না, শুধু মনে রাখেন যে এখন একটি ছোট অংশে খুঁজছেন। দুটি variable ঠিক এই কাজটিই করে।",
              },
            },
          ],
          limit: {
            en: "People guess that Q is near the end and open the book there. Binary search never guesses. It always takes the exact middle.",
            bn: "মানুষ আন্দাজ করে যে Q শেষের দিকে, তাই বইও সেদিকে খোলে। Binary Search আন্দাজ করে না, সবসময় ঠিক মাঝখানটি নেয়।",
          },
        },
        {
          type: "steps",
          items: [
            {
              title: { en: "Start from the simple idea", bn: "সহজ সমাধান দিয়ে শুরু করুন" },
              text: {
                en: "Say the obvious solution first: check every element from left to right. It works in O(n). Then ask what the sorted order gives you that this loop does not use.",
                bn: "প্রথমে সবচেয়ে সহজ সমাধানটি বলুন: বাঁ থেকে ডানে প্রতিটি element দেখা। এটি কাজ করে, সময় লাগে O(n)। এরপর ভাবুন, array সাজানো থাকার কোন সুবিধাটি এই loop নিচ্ছে না।",
              },
            },
            {
              title: { en: "Spot the pattern", bn: "প্যাটার্নটি চিনুন" },
              text: {
                en: "If `nums[mid]` is smaller than the target, everything to its left is smaller too. One comparison rules out half of the array. Sorted data plus a yes or no question that removes one side is the sign for binary search.",
                bn: "`nums[mid]` যদি target-এর চেয়ে ছোট হয়, তাহলে তার বাঁ দিকের সবকিছুও ছোট। একটি তুলনাতেই অর্ধেক array বাদ। data সাজানো আর একটি প্রশ্নেই এক পাশ বাদ দেওয়া যায়, এমন দেখলেই Binary Search-এর কথা ভাবুন।",
              },
            },
            {
              title: { en: "Decide what low and high mean", bn: "low আর high-এর অর্থ ঠিক করুন" },
              text: {
                en: "Make one promise and keep it: if the target exists, it is between `low` and `high`, including both ends. Every other detail follows from this sentence.",
                bn: "একটি কথা ঠিক করে নিন এবং সবসময় তা মেনে চলুন: target থাকলে সেটি `low` থেকে `high`-এর মধ্যেই আছে, দুই প্রান্তসহ। বাকি সব সিদ্ধান্ত এই একটি বাক্য থেকেই আসে।",
              },
            },
            {
              title: { en: "Shrink the range", bn: "পরিসর ছোট করুন" },
              text: {
                en: "If the middle value is too small, set `low = mid + 1`. If it is too large, set `high = mid - 1`. We skip `mid` itself because we have already checked it.",
                bn: "মাঝের মান ছোট হলে `low = mid + 1`, বড় হলে `high = mid - 1`। `mid`-কে বাদ দিই, কারণ সেটি আগেই দেখা হয়ে গেছে।",
              },
            },
            {
              title: { en: "Know when to stop", bn: "কখন থামতে হবে" },
              text: {
                en: "Loop while `low <= high`. When both point at the same index, one element is still unchecked, so the equal sign matters. If `low` passes `high`, the range is empty and the answer is `-1`.",
                bn: "যতক্ষণ `low <= high`, ততক্ষণ loop চলবে। দুটি একই index-এ থাকলেও একটি element দেখা বাকি, তাই সমান চিহ্নটি জরুরি। `low` যখন `high`-কে পার হয়, তখন আর কিছু বাকি নেই, উত্তর `-1`।",
              },
            },
          ],
        },
        {
          type: "visual",
          id: "binary-search",
          caption: {
            en: "Try 50 as well. It is missing, and you can see low pass high.",
            bn: "50 দিয়েও দেখুন। এটি array-তে নেই, তাই low কীভাবে high-কে পার হয়ে যায় তা দেখতে পাবেন।",
          },
        },
      ],
    },
    {
      id: "edge-cases",
      title: { en: "Edge cases to mention", bn: "যেসব edge case বলা উচিত" },
      blocks: [
        {
          type: "list",
          items: [
            {
              en: "**Empty array:** `high` starts at `-1`, the loop never runs, and the answer is `-1`.",
              bn: "**খালি array:** `high` শুরু হয় `-1` দিয়ে, loop একবারও চলে না, উত্তর `-1`।",
            },
            {
              en: "**One element:** `low` and `high` are both `0`. With `<` instead of `<=`, this element would never be checked.",
              bn: "**একটি element:** `low` আর `high` দুটিই `0`। `<=`-এর বদলে `<` লিখলে এই element-টি কখনো দেখাই হতো না।",
            },
            {
              en: "**Duplicates:** this version returns any matching index. If the interviewer wants the first one, keep searching to the left after a match.",
              bn: "**একই মান একাধিকবার:** এই version যেকোনো একটি index দেয়। প্রথমটি চাইলে মিল পাওয়ার পরও বাঁ দিকে খোঁজা চালিয়ে যেতে হবে।",
            },
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: { en: "The overflow bug", bn: "Overflow-এর bug" },
          text: {
            en: "`(low + high) / 2` can go past the limit of `int` in a very large array. `low + (high - low) / 2` gives the same middle without that risk. Mentioning this shows care.",
            bn: "খুব বড় array-তে `(low + high) / 2` লিখলে যোগফল `int`-এর সীমা ছাড়াতে পারে। `low + (high - low) / 2` লিখলে একই ফল পাওয়া যায়, ঝুঁকিও থাকে না। ইন্টারভিউতে এটি বললে বোঝা যায় আপনি খুঁটিনাটি খেয়াল করেন।",
          },
        },
      ],
    },
    {
      id: "complexity",
      title: { en: "Time and space complexity", bn: "Time ও space complexity" },
      blocks: [
        {
          type: "text",
          text: {
            en: "Each step halves the range: n, n/2, n/4, and so on until one element is left. The number of halvings is log₂ n. One million elements need at most 20 comparisons, while a plain loop may need one million.",
            bn: "প্রতি ধাপে পরিসর অর্ধেক হয়: n, n/2, n/4, এভাবে শেষে একটি element। মোট কতবার অর্ধেক করা যায়, সেটিই log₂ n। দশ লাখ element-এ সর্বোচ্চ ২০টি তুলনা লাগে, অথচ সাধারণ loop-এ দশ লাখটি পর্যন্ত লাগতে পারে।",
          },
        },
        {
          type: "table",
          caption: { en: "Comparison", bn: "তুলনা" },
          headers: [
            { en: "Approach", bn: "পদ্ধতি" },
            { en: "Time", bn: "Time" },
            { en: "Extra space", bn: "বাড়তি space" },
            { en: "Needs sorted data", bn: "সাজানো data লাগে" },
          ],
          rows: [
            [
              { en: "Linear search", bn: "Linear search" },
              { en: "O(n)", bn: "O(n)" },
              { en: "O(1)", bn: "O(1)" },
              { en: "No", bn: "না" },
            ],
            [
              { en: "Binary search, loop", bn: "Binary search, loop দিয়ে" },
              { en: "O(log n), best case O(1)", bn: "O(log n), সেরা ক্ষেত্রে O(1)" },
              { en: "O(1)", bn: "O(1)" },
              { en: "Yes", bn: "হ্যাঁ" },
            ],
            [
              { en: "Binary search, recursion", bn: "Binary search, recursion দিয়ে" },
              { en: "O(log n)", bn: "O(log n)" },
              { en: "O(log n) for the call stack", bn: "Call stack-এর জন্য O(log n)" },
              { en: "Yes", bn: "হ্যাঁ" },
            ],
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: { en: "If the data is not sorted", bn: "data সাজানো না থাকলে" },
          text: {
            en: "Sorting first costs O(n log n). For a single search, a plain loop is cheaper. Sorting pays off when you search the same data many times.",
            bn: "আগে সাজাতে গেলে O(n log n) সময় লাগে। মাত্র একবার খুঁজতে হলে সাধারণ loop-ই ভালো। একই data-তে বারবার খুঁজতে হলে সাজিয়ে নেওয়া লাভজনক।",
          },
        },
      ],
    },
  ],
  takeaways: [
    {
      en: "Binary search works because sorted order lets one comparison remove half of the range.",
      bn: "array সাজানো বলেই একটি তুলনায় অর্ধেক পরিসর বাদ দেওয়া যায়, আর এ কারণেই Binary Search কাজ করে।",
    },
    {
      en: "Keep one promise: if the target exists, it is inside `[low, high]`.",
      bn: "একটি কথা সবসময় ঠিক রাখুন: target থাকলে তা `[low, high]`-এর ভেতরেই আছে।",
    },
    {
      en: "Use `low <= high`, move past `mid`, and compute the middle without overflow.",
      bn: "`low <= high` ব্যবহার করুন, `mid` পার হয়ে যান, আর overflow এড়িয়ে মাঝের index হিসাব করুন।",
    },
    {
      en: "Time is O(log n). Space is O(1) with a loop.",
      bn: "Time O(log n)। loop ব্যবহার করলে space O(1)।",
    },
  ],
  solution: {
    language: "cpp",
    code: `#include <iostream>
#include <vector>

// Returns the index of target in a sorted vector, or -1 if it is missing.
int binarySearch(const std::vector<int>& nums, int target) {
    int low = 0;
    int high = static_cast<int>(nums.size()) - 1;

    // If target exists, it is always inside [low, high].
    while (low <= high) {
        int mid = low + (high - low) / 2;

        if (nums[mid] == target) {
            return mid;
        }
        if (nums[mid] < target) {
            low = mid + 1;   // mid and everything left of it is too small
        } else {
            high = mid - 1;  // mid and everything right of it is too large
        }
    }
    return -1;
}

int main() {
    std::vector<int> nums = {3, 8, 12, 17, 23};

    std::cout << binarySearch(nums, 17) << "\\n";  // 3
    std::cout << binarySearch(nums, 10) << "\\n";  // -1
    std::cout << binarySearch({}, 5) << "\\n";     // -1
    return 0;
}
`,
    notes: [
      {
        en: "`high` starts at the last index, so the range includes both ends. That is why the loop uses `<=`.",
        bn: "`high` শুরু হয় শেষ index থেকে, অর্থাৎ পরিসরে দুই প্রান্তই আছে। তাই loop-এ `<=` ব্যবহার করা হয়েছে।",
      },
      {
        en: "`nums.size()` is unsigned. Converting it to `int` first keeps `-1` correct for an empty array.",
        bn: "`nums.size()` একটি unsigned মান। আগে `int`-এ বদলে নেওয়ায় খালি array-র ক্ষেত্রে `-1` ঠিকমতো পাওয়া যায়।",
      },
      {
        en: "The vector is passed by `const` reference, so nothing is copied and the function cannot change it.",
        bn: "vector-টি `const` reference হিসেবে পাঠানো হয়েছে। তাই কপি হয় না, আর function এটি বদলাতেও পারে না।",
      },
    ],
  },
};
