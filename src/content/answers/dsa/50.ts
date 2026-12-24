import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { text } from "../builders";

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "I turn the limit into an operation count. A rough rule is 100 million simple operations per second. At n = 1,000 an O(n²) solution does 1 million steps, which feels instant. At n = 1,000,000 it does a trillion, close to three hours. So I need about O(n log n), around 20 million steps, or O(n). Then I search in order: confirm the time budget and measure, find the loop that causes the square, ask what question it keeps answering, and replace it with something that answers faster, such as a hash map, sorting, two pointers or precomputed results. If nothing fits, I question the requirement itself.",
    "আগে সীমাটিকে operation-এর সংখ্যায় বদলে নিই। মোটামুটি হিসাব হলো সেকেন্ডে ১০ কোটি সরল operation। n = ১,০০০ হলে O(n²)-তে লাগে ১০ লাখ ধাপ, যা টেরই পাওয়া যায় না। n = ১০,০০,০০০ হলে লাগে ১ লাখ কোটি ধাপ, প্রায় তিন ঘণ্টা। তাই দরকার O(n log n), যাতে মোটামুটি ২ কোটি ধাপ, অথবা O(n)। এরপর ধাপে ধাপে এগোই: হাতে কত সময় আছে জেনে নিয়ে মেপে দেখি, কোন loop-এর জন্য n² হচ্ছে তা বের করি, loop-টি বারবার কোন প্রশ্নের উত্তর খুঁজছে তা ধরি, তারপর সেটি বদলাই এমন কিছু দিয়ে যা দ্রুত উত্তর দেয়, যেমন hash map, sorting, two pointers বা আগে থেকে হিসাব করা ফল। কিছুতেই না হলে চাহিদাটি নিয়েই প্রশ্ন তুলি।",
  ),
  sections: [
    {
      id: "estimate",
      title: text("From the limit to a feasible complexity", "সীমা দেখে complexity আন্দাজ"),
      blocks: [
        {
          type: "text",
          text: text(
            "Write n into the formula and compare the result with what a machine can do in the time you have. The input grew 1,000 times, but the work of an O(n²) solution grows 1,000² = 1,000,000 times. That gap is why better hardware cannot save it: a machine 100 times faster still needs about 100 seconds.",
            "সূত্রে n বসিয়ে দেখুন কত ধাপ আসে, তারপর মেলান হাতের সময়ে machine কতটুকু পারে। input বেড়েছে ১,০০০ গুণ, কিন্তু O(n²)-এর কাজ বাড়ে ১,০০০² = ১০,০০,০০০ গুণ। তাই ভালো hardware কিনে পার পাওয়া যায় না। ১০০ গুণ দ্রুত machine-এও প্রায় ১০০ সেকেন্ড লাগবে।",
          ),
        },
        {
          type: "visual",
          component: "growth-chart",
          title: text("The same input, four growth rates", "একই input, চার রকম বৃদ্ধি"),
          caption: text(
            "Switch n from 1,000 to 1,000,000 and watch which bars cross the one-second line. The bars use a logarithmic scale, so each equal step to the right multiplies the work.",
            "n-কে ১,০০০ থেকে ১০,০০,০০০ করুন, আর দেখুন কোন bar এক সেকেন্ডের দাগ পেরোয়। scale-টি logarithmic, তাই ডানে সমান দূরত্ব এগোনো মানে কাজ একই গুণে বেড়ে যাওয়া।",
          ),
          curves: ["logarithmic", "linear", "linearithmic", "quadratic"],
          view: "budget",
        },
        {
          type: "table",
          caption: text("Largest n that usually fits in about one second", "প্রায় এক সেকেন্ডে সাধারণত যত বড় n সামলানো যায়"),
          headers: [text("n up to about", "n মোটামুটি যত পর্যন্ত"), text("Complexity you can afford", "যে complexity চলে"), text("Typical tools", "সাধারণত যা লাগে")],
          rows: [
            [text("20", "২০"), text("O(2ⁿ)", "O(2ⁿ)"), text("Try every subset", "সব subset যাচাই")],
            [text("400", "৪০০"), text("O(n³)", "O(n³)"), text("Three nested loops, some DP", "তিন স্তরের loop, কিছু DP")],
            [text("10,000", "১০,০০০"), text("O(n²)", "O(n²)"), text("Compare all pairs", "সব জোড়া মিলিয়ে দেখা")],
            [
              text("1,000,000", "১০,০০,০০০"),
              text("O(n log n)", "O(n log n)"),
              text("Sorting, heap, binary search per element", "Sorting, heap, প্রতি element-এ binary search"),
            ],
            [
              text("10,000,000 or more", "১,০০,০০,০০০ বা বেশি"),
              text("O(n)", "O(n)"),
              text("Hash map, two pointers, prefix sums", "Hash map, two pointers, prefix sum"),
            ],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("A rule of thumb, not a promise", "এটি আন্দাজ, নিশ্চয়তা নয়"),
          text: text(
            "One hash lookup or a jump to a distant memory address can cost as much as dozens of additions, and interpreted languages may be 10 to 100 times slower than C++. Published guides differ too: the USACO Guide plays safe and allows O(n log n) only up to about 500,000. Use the estimate to reject ideas that miss by a factor of 1,000, and measure when it is close.",
            "একটি hash lookup বা memory-র দূরের কোনো ঠিকানা পড়তে কয়েক ডজন যোগের সমান সময় লাগতে পারে। interpreted language আবার C++-এর চেয়ে 10 থেকে 100 গুণ ধীর হতে পারে। প্রকাশিত তালিকাগুলোও এক নয়: USACO Guide সাবধানে হিসাব করে O(n log n) ধরে প্রায় ৫,০০,০০০ পর্যন্ত। তাই যে উপায় ১,০০০ গুণ পিছিয়ে, তা বাদ দিতে এই আন্দাজ কাজে লাগান। ব্যবধান অল্প হলে মেপে দেখুন।",
          ),
        },
      ],
    },
    {
      id: "steps",
      title: text("A systematic search for something faster", "দ্রুততর উপায় খোঁজার ধাপ"),
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: text("Pin down the budget", "হাতে কত সময়, জেনে নিন"),
              text: text(
                "One second for a user request and one night for a batch job lead to different answers. Ask about memory as well. A table with one cell per pair would need 10¹² cells, so it is ruled out even if you had the time.",
                "user অপেক্ষায় থাকলে এক সেকেন্ড, রাতের batch job হলে পুরো রাত, দুটির উত্তর এক হবে না। memory-র কথাও জিজ্ঞেস করুন। প্রতি জোড়ার জন্য একটি ঘর রাখলে 10¹²টি ঘর লাগত, তাই সময় থাকলেও সে পথ বন্ধ।",
              ),
            },
            {
              title: text("Measure, and confirm the square", "মাপুন, সত্যিই n² কি না দেখুন"),
              text: text(
                "Double n and compare times. About 4 times slower means quadratic, about 2 times means linear or close to it. A profiler shows which lines take the time. Do not optimize a part that is not the bottleneck.",
                "n দ্বিগুণ করে সময় মেলান। প্রায় 4 গুণ লাগলে O(n²), প্রায় 2 গুণ হলে linear বা তার কাছাকাছি। কোন line সময় খাচ্ছে তা profiler দেখিয়ে দেয়। যেটি bottleneck নয়, সেটির পেছনে খাটবেন না।",
              ),
            },
            {
              title: text("Say what the inner loop asks", "ভেতরের loop কী খুঁজছে, মুখে বলুন"),
              text: text(
                "Put it in one sentence: “for this element, find an earlier equal one” or “find the nearest larger one”. This is the step that usually reveals the answer.",
                "এক বাক্যে বলুন: “এই element-এর সমান কেউ আগে এসেছে কি না” বা “এর চেয়ে বড় সবচেয়ে কাছেরটি কোথায়”। বেশির ভাগ সময় উত্তরের ইশারা মেলে এই ধাপেই।",
              ),
            },
            {
              title: text("Look for wasted work", "কোন কাজ বৃথা যাচ্ছে"),
              text: text(
                "Does the loop compare pairs that cannot matter? Does it recompute something the previous round already knew? Match the waste to a tool in the table below.",
                "loop কি এমন জোড়া মেলাচ্ছে যেগুলোর কোনো দরকার নেই? আগের বারে জানা জিনিস কি আবার হিসাব করছে? অপচয়টি ধরতে পারলে নিচের table থেকে উপায় বেছে নিন।",
              ),
            },
            {
              title: text("Check the lower limit", "এর চেয়ে কমে কি সম্ভব?"),
              text: text(
                "If every element can affect the answer, you must read them all, so O(n) is the floor. If the output itself lists all pairs, nothing beats O(n²), and only a smaller question helps.",
                "প্রতিটি element-ই উত্তর বদলাতে পারলে সবগুলো পড়তেই হবে, তাই O(n)-এর নিচে নামা যায় না। আর output-এই যদি সব জোড়া লিখতে হয়, O(n²)-এর কমে হবে না। তখন প্রশ্নটিই ছোট করতে হয়।",
              ),
            },
            {
              title: text("Verify and measure again", "মিলিয়ে নিন, আবার মাপুন"),
              text: text(
                "Keep the slow version. It is correct, so run both on many small random inputs and compare. Then time the new one at full size.",
                "ধীর version-টি ফেলে দেবেন না। সেটি তো ঠিক উত্তর দেয়। ছোট ছোট অনেক random input-এ দুটিই চালিয়ে মিলিয়ে নিন, তারপর পুরো আকারে নতুনটির সময় মাপুন।",
              ),
            },
          ],
        },
        {
          type: "table",
          caption: text("What the inner loop does, and what can replace it", "ভেতরের loop যা করছে, আর তার বদলে যা বসানো যায়"),
          headers: [text("The inner loop…", "ভেতরের loop…"), text("Try", "চেষ্টা করুন"), text("New total", "নতুন মোট সময়")],
          rows: [
            [
              text("looks for one exact value", "নির্দিষ্ট একটি মান খোঁজে"),
              text("Hash map or hash set", "Hash map বা hash set"),
              text("O(n) average", "গড়ে O(n)"),
            ],
            [
              text("looks for the nearest value or an overlap", "সবচেয়ে কাছের মান বা overlap খোঁজে"),
              text("Sort, then check neighbors or binary search", "আগে sort, তারপর পাশেরগুলো দেখা বা binary search"),
              text("O(n log n)", "O(n log n)"),
            ],
            [
              text("tries every partner in a sorted array", "সাজানো array-তে সব জোড়া মিলিয়ে দেখে"),
              text("Two pointers", "Two pointers"),
              text("O(n)", "O(n)"),
            ],
            [
              text("adds up a range again and again", "বারবার একটি অংশের যোগফল বের করে"),
              text("Prefix sums, computed once", "Prefix sum, একবার হিসাব করে রাখা"),
              text("O(n)", "O(n)"),
            ],
            [
              text("finds the smallest remaining item", "বাকিদের মধ্যে সবচেয়ে ছোটটি খোঁজে"),
              text("Heap", "Heap"),
              text("O(n log n)", "O(n log n)"),
            ],
          ],
        },
      ],
    },
    {
      id: "example",
      title: text("One example from start to finish", "শুরু থেকে শেষ, একটি উদাহরণ"),
      blocks: [
        {
          type: "text",
          text: text(
            "Task: count the pairs of orders that belong to the same customer. The inner loop asks “how many earlier orders have this customer id?” That is a lookup by key, so a hash map that keeps a count per customer replaces the loop.",
            "কাজ: একই customer-এর order দিয়ে কতগুলো জোড়া হয়, তা গোনা। ভেতরের loop জিজ্ঞেস করছে, “এই customer id আগে কতবার এসেছে?” এটি key দিয়ে খোঁজা। তাই প্রতি customer-এর সংখ্যা রাখে এমন একটি hash map বসালেই loop-টি আর লাগে না।",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("O(n²), then O(n) on average", "আগে O(n²), পরে গড়ে O(n)"),
          code: String.raw`long long countPairsSlow(const std::vector<int>& customers) {
    long long pairs = 0;
    for (std::size_t i = 0; i < customers.size(); ++i) {
        for (std::size_t j = 0; j < i; ++j) {
            if (customers[j] == customers[i]) ++pairs;
        }
    }
    return pairs;
}

long long countPairsFast(const std::vector<int>& customers) {
    std::unordered_map<int, long long> seen;  // customer -> orders so far
    long long pairs = 0;
    for (const int customer : customers) {
        pairs += seen[customer]++;  // one new pair with each earlier order
    }
    return pairs;
}`,
        },
        {
          type: "text",
          text: text(
            "For a million orders that is one million lookups instead of about 500 billion comparisons. The price is memory: up to one map entry per customer. Trading memory for time is the most common deal on this path, so say it aloud.",
            "দশ লাখ order হলে প্রায় ৫০,০০০ কোটি তুলনার জায়গায় লাগে মাত্র দশ লাখ lookup। দাম দিতে হয় memory-তে: customer-প্রতি map-এ একটি করে entry। এ পথে memory দিয়ে সময় কেনাই সবচেয়ে সাধারণ লেনদেন, তাই ইন্টারভিউতে কথাটি মুখে বলুন।",
          ),
        },
      ],
    },
    {
      id: "still-too-slow",
      title: text("If no faster algorithm appears", "দ্রুততর algorithm না পেলে"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Relax the question.** Is an approximate answer, a random sample or only the top 100 enough?",
              "**চাহিদা একটু শিথিল করুন।** কাছাকাছি উত্তর, random নমুনা, অথবা শুধু প্রথম ১০০টি হলেই কি চলে?",
            ),
            text(
              "**Split the input.** Pairs often matter only inside a group, such as one city or one day. With 1,000 equal groups of 1,000, all pairs inside the groups cost 1 billion steps, not a trillion.",
              "**input ভাগ করুন।** জোড়া অনেক সময় শুধু একই দলের ভেতরে দরকার হয়, যেমন এক শহর বা এক দিন। ১,০০০টি দলে ১,০০০টি করে থাকলে দলের ভেতরের সব জোড়ায় লাগে ১০০ কোটি ধাপ, ১ লাখ কোটি নয়।",
            ),
            text(
              "**Move the work.** Compute it ahead of time, update it as data arrives, or cache it.",
              "**কাজটি অন্য সময়ে সরান।** আগেভাগে হিসাব করে রাখুন, data আসার সঙ্গে সঙ্গে হালনাগাদ করুন, অথবা cache করুন।",
            ),
            text(
              "**Then tune constants.** Better memory layout or more cores may give a factor of 10 or so. That helps an algorithm that is nearly fast enough, not one that misses by 10,000.",
              "**সবশেষে constant কমান।** memory ভালোভাবে সাজালে বা বেশি core কাজে লাগালে হয়তো 10 গুণের মতো লাভ হয়। algorithm প্রায় যথেষ্ট দ্রুত হলে তাতে কাজ হবে, ১০,০০০ গুণ পিছিয়ে থাকলে নয়।",
            ),
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Put n into the formula and compare with roughly 10⁸ simple steps per second.",
      "সূত্রে n বসান, তারপর সেকেন্ডে মোটামুটি 10⁸ সরল ধাপের সঙ্গে মেলান।",
    ),
    text(
      "For n = 1,000,000, aim for O(n log n) or O(n). O(n²) means a trillion steps.",
      "n = ১০,০০,০০০ হলে লক্ষ্য O(n log n) বা O(n)। O(n²) মানে ১ লাখ কোটি ধাপ।",
    ),
    text(
      "Describe the inner loop as a question, then choose the structure that answers it quickly.",
      "ভেতরের loop-টিকে একটি প্রশ্ন হিসেবে ভাবুন, তারপর এমন structure নিন যা তার উত্তর দ্রুত দেয়।",
    ),
    text(
      "Keep the slow version to check the fast one, and measure before and after.",
      "দ্রুত version যাচাই করতে ধীরটি রেখে দিন, আর আগে-পরে দুবারই মাপুন।",
    ),
  ],
  references: cite("usaco-timecomp", "algs4-analysis", "mit-lec1-alg-thinking", "usaco-prefix", "usaco-twopointers", "wiki-locality"),
};
