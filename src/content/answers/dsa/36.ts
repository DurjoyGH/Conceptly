import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, text, trace, vars } from "../builders";

/** Runs insertion sort and records one frame for each value that joins the sorted part. */
function recordInsertionSort(input: number[]): FrameInput[] {
  const nums = [...input];
  const lastIndex = nums.length - 1;
  let compares = 0;
  let shifts = 0;
  const panels = (sortedTo: number, placed: number) => [
    array(nums, {
      marks: { window: range(0, sortedTo), active: placed >= 0 ? [placed] : [] },
      ids: nums.map((value) => `v${value}`),
    }),
    vars({ compares, shifts }, placed >= 0 ? ["compares"] : []),
  ];

  const frames = [
    frame(
      text("One value is always sorted", "একটি মান একা থাকলে সেটি সাজানোই"),
      text(
        `The sorted part starts as just ${nums[0]}. Each step takes the next value and moves it left past everything larger.`,
        `শুরুতে সাজানো অংশে আছে শুধু ${nums[0]}। প্রতি ধাপে পরের মানটি নেব, আর তার চেয়ে বড় সবাইকে পার করে বাঁয়ে বসাব।`,
      ),
      panels(0, -1),
    ),
  ];

  for (let i = 1; i < nums.length; i += 1) {
    const value = nums[i];
    const comparesBefore = compares;
    let at = i;
    while (at > 0) {
      compares += 1;
      if (nums[at - 1] <= value) break;
      nums[at] = nums[at - 1];
      at -= 1;
      shifts += 1;
    }
    nums[at] = value;
    const spent = compares - comparesBefore;
    const moved = i - at;
    frames.push(
      frame(
        text(`Insert ${value}`, `${value}-কে জায়গায় বসাই`),
        moved === 0
          ? text(
              `${value} is not smaller than ${nums[i - 1]}, the value on its left, so it is already in place. That took 1 comparison.`,
              `${value} তার বাঁ পাশের ${nums[i - 1]}-এর চেয়ে ছোট নয়, মানে ঠিক জায়গাতেই আছে। একবার তুলনা করেই জানা গেল।`,
            )
          : text(
              `${value} moves past ${moved} larger ${moved === 1 ? "value" : "values"}. That took ${spent} ${spent === 1 ? "comparison" : "comparisons"}${spent > moved ? ", and the last one found a smaller value and stopped" : ""}.`,
              `${value}-এর বাঁয়ে তার চেয়ে বড় মান ছিল ${moved}টি, ${moved === 1 ? "সেটিকে" : "সবগুলোকে"} পার হতে হলো। তুলনা লাগল ${spent}টি${spent > moved ? ", শেষ তুলনায় ছোট একটি মান পেয়ে থামল" : ""}।`,
            ),
        panels(i, at),
      ),
    );
  }

  const worst = (nums.length * lastIndex) / 2;
  frames.push(
    frame(
      text(`Sorted with ${compares} comparisons`, `${compares}টি তুলনায় সাজানো শেষ`),
      compares === worst
        ? text(
            `Every value had to pass all the values before it. That is n(n − 1) / 2 = ${worst} comparisons, the most insertion sort can need for ${nums.length} values.`,
            `প্রতিটি মানকেই আগের সবাইকে পার হতে হয়েছে। তাই তুলনা হয়েছে n(n − 1) / 2 = ${worst}টি। ${nums.length}টি মানের জন্য insertion sort-এ এর বেশি লাগে না।`,
          )
        : text(
            `The worst case for ${nums.length} values is ${worst} comparisons. This input needed ${compares}, because almost every value was already in place.`,
            `${nums.length}টি মানের জন্য সবচেয়ে খারাপ ক্ষেত্রে ${worst}টি তুলনা লাগে। এখানে ${compares}টিতেই হয়ে গেল, কারণ প্রায় সব মান আগে থেকেই জায়গামতো ছিল।`,
          ),
      [array(nums, { marks: { done: range(0, lastIndex) }, ids: nums.map((value) => `v${value}`) }), vars({ compares, shifts })],
      compares === worst ? "normal" : "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Big O describes how the cost of an algorithm grows as the input grows. It is an upper bound on that growth, for large inputs, up to a constant factor. Constants are dropped because they depend on the machine and the code, and lower-order terms are dropped because the largest term soon outweighs them. So Big O predicts how an algorithm scales, not how many milliseconds it takes. On a small or nearly sorted array, insertion sort, which is O(n²), can beat an O(n log n) merge sort, and real sorting libraries make use of that.",
    "input বড় হলে algorithm-এর খরচ কী হারে বাড়ে, Big O সেটিই বলে। এটি সেই বৃদ্ধির একটি ঊর্ধ্বসীমা: input যথেষ্ট বড় হলে খরচ এর একটি constant গুণের বেশি হবে না। constant বাদ যায়, কারণ সেটি machine আর code-এর ওপর নির্ভর করে। ছোট term বাদ যায়, কারণ n বাড়লে সবচেয়ে বড় term-টির পাশে সেগুলো আর চোখে পড়ে না। তাই Big O থেকে বোঝা যায় algorithm কতটা scale করবে, কত millisecond লাগবে তা নয়। array ছোট হলে বা প্রায় সাজানো থাকলে O(n²)-এর insertion sort হারিয়ে দিতে পারে O(n log n)-এর merge sort-কে। আসল sorting library-গুলোও এই সুযোগটি নেয়।",
  ),
  sections: [
    {
      id: "meaning",
      title: text("What Big O actually says", "Big O আসলে কী বলে"),
      blocks: [
        {
          type: "text",
          text: text(
            "Count the steps an algorithm takes for an input of size n and call that f(n). Saying f(n) is O(n²) means you can pick a constant c and a starting size k so that f(n) ≤ c · n² for **every** n from k onwards. In words: past some size, the cost never grows faster than n².",
            "n আকারের input-এ algorithm-এর যত ধাপ লাগে, সেটিকে ধরুন f(n)। f(n) হলো O(n²), এর মানে এমন একটি constant c আর একটি শুরুর আকার k বেছে নেওয়া যায়, যাতে k থেকে শুরু করে **প্রতিটি** n-এর জন্য f(n) ≤ c · n² হয়। সহজ কথায়, একটা আকারের পর খরচ কখনোই n²-এর চেয়ে দ্রুত হারে বাড়ে না।",
          ),
        },
        {
          type: "example",
          title: text("Checking the definition", "সংজ্ঞাটি মিলিয়ে দেখি"),
          input: "f(n) = 3n² + 10n + 50",
          output: "O(n²), with c = 4 and k = 14",
          text: text(
            "At n = 14 the left side is 778 and 4n² is 784. From there on 4n² stays ahead, so the definition holds.",
            "n = 14 হলে f(n) হয় 778, আর 4n² হয় 784। এরপর থেকে 4n² সবসময়ই এগিয়ে থাকে, তাই সংজ্ঞার শর্ত পূরণ হলো।",
          ),
        },
        {
          type: "visual",
          component: "growth-chart",
          title: text("How the common curves climb", "পরিচিত curve-গুলো কীভাবে ওপরে ওঠে"),
          caption: text(
            "Every constant is set to 1 here, so you see only the shape of the growth. Real programs multiply each curve by a different constant.",
            "এখানে সব constant 1 ধরা হয়েছে, তাই দেখা যাচ্ছে শুধু বৃদ্ধির ধরন। বাস্তব program-এ প্রতিটি curve আলাদা আলাদা constant দিয়ে গুণ হয়।",
          ),
          curves: ["logarithmic", "linear", "linearithmic", "quadratic"],
          view: "shape",
        },
      ],
    },
    {
      id: "worst-case",
      title: text("Big O is not the same as worst case", "Big O আর worst case এক জিনিস নয়"),
      blocks: [
        {
          type: "text",
          text: text(
            "These answer two separate questions. **Worst, average or best case** says which input you are talking about. **O, Ω or Θ** says what kind of bound you give for that case: O is an upper bound, Ω is a lower bound, and Θ means both, so the growth rate is exact.",
            "এ দুটি আসলে আলাদা দুটি প্রশ্নের উত্তর। **worst, average বা best case** বলে আপনি কোন ধরনের input-এর কথা বলছেন। আর **O, Ω বা Θ** বলে সেই input-এর জন্য আপনি কেমন সীমা দিচ্ছেন: O হলো ঊর্ধ্বসীমা, Ω হলো নিম্নসীমা, আর Θ মানে দুটিই, অর্থাৎ বৃদ্ধির হার ঠিক এটাই, কমও নয়, বেশিও নয়।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "Insertion sort is Θ(n²) in the worst case and Θ(n) in the best case, when the array is already sorted.",
              "insertion sort-এর worst case Θ(n²)। আর array আগে থেকেই সাজানো থাকলে, মানে best case-এ, Θ(n)।",
            ),
            text(
              "Because O is only an upper bound, calling a single loop O(n²) is true but useless. People expect the tightest bound you can prove, so say O(n).",
              "O শুধু ঊর্ধ্বসীমা, তাই একটিমাত্র loop-কে O(n²) বললে সেটি ভুল হয় না, কিন্তু কাজেও লাগে না। সবাই আশা করেন আপনি সবচেয়ে কাছের সীমাটি বলবেন, অর্থাৎ O(n)।",
            ),
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("Everyday usage is looser", "মুখের কথায় এতটা মানা হয় না"),
          text: text(
            "Many tutorials, and many interviewers, say “Big O” when they mean the exact growth rate in the worst case. That is fine in conversation. Just name the case, for example “O(n log n) on average”.",
            "অনেক tutorial-এ, এমনকি অনেক interviewer-এর কথাতেও “Big O” মানে worst case-এ বৃদ্ধির সঠিক হার। আলাপে এতে সমস্যা নেই। শুধু কোন case-এর কথা বলছেন সেটি বলে দিন, যেমন “গড়ে O(n log n)”।",
          ),
        },
      ],
    },
    {
      id: "dropping-terms",
      title: text("Why constants and small terms are dropped", "constant আর ছোট term কেন বাদ যায়"),
      blocks: [
        {
          type: "table",
          caption: text("Share of the n² term in 3n² + 10n + 50", "3n² + 10n + 50-এর মধ্যে n² term-এর ভাগ"),
          headers: [text("n", "n"), text("3n²", "3n²"), text("10n + 50", "10n + 50"), text("Share of 3n²", "3n²-এর ভাগ")],
          rows: [
            [text("10", "10"), text("300", "300"), text("150", "150"), text("67%", "67%")],
            [text("100", "100"), text("30,000", "30,000"), text("1,050", "1,050"), text("97%", "97%")],
            [text("1,000", "1,000"), text("3,000,000", "3,000,000"), text("10,050", "10,050"), text("99.7%", "99.7%")],
          ],
        },
        {
          type: "list",
          items: [
            text(
              "**Lower-order terms fade.** At n = 1,000 the other two terms together are 0.3% of the total. They cannot change how the cost scales.",
              "**ছোট term মিলিয়ে যায়।** n = 1,000 হলে বাকি দুটি term মিলে মোট খরচের মাত্র 0.3%। খরচ কী হারে বাড়বে, তাতে এদের কোনো হাত নেই।",
            ),
            text(
              "**Constants do not affect scaling.** Double n and 3n² becomes four times larger. So does n². The 3 cancels out.",
              "**constant বৃদ্ধির হার বদলায় না।** n দ্বিগুণ করলে 3n² চার গুণ হয়, n²-ও চার গুণই হয়। 3 কাটাকাটি হয়ে যায়।",
            ),
            text(
              "**Constants are not properties of the algorithm alone.** They change with the CPU, the compiler, the language and what you decide to count as one step.",
              "**constant শুধু algorithm-এর ব্যাপার নয়।** CPU, compiler, language, এমনকি আপনি কোনটিকে একটি ধাপ ধরছেন, তার ওপরেও এটি বদলায়।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "Dropped does not mean unimportant. Between two O(n) solutions, the one with the smaller constant is faster. And while n is small, the constant can matter more than the growth rate. That is where the next example comes from.",
            "বাদ দেওয়া মানে গুরুত্বহীন ভাবা নয়। দুটি O(n) সমাধানের মধ্যে যার constant ছোট, সে-ই দ্রুত। আবার n ছোট থাকলে বৃদ্ধির হারের চেয়ে constant-ই বেশি প্রভাব ফেলতে পারে। পরের উদাহরণটি ঠিক এখান থেকেই আসে।",
          ),
        },
      ],
    },
    {
      id: "quadratic-wins",
      title: text("When O(n²) beats O(n log n)", "O(n²) যখন O(n log n)-কে হারায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "Compare insertion sort with a plain merge sort. Merge sort pays for recursive calls and for copying values through a second array. Insertion sort has one short loop over neighboring values and no extra array. We timed both in C++ on one laptop:",
            "insertion sort-এর সঙ্গে সাধারণ একটি merge sort মিলিয়ে দেখুন। merge sort-এ recursive call-এর খরচ আছে, আবার দ্বিতীয় একটি array-তে মান copy করারও খরচ আছে। insertion sort-এ আছে পাশাপাশি থাকা মানের ওপর ছোট একটি loop, বাড়তি array লাগে না। একটি laptop-এ C++ দিয়ে দুটির সময় মেপে আমরা পেয়েছি:",
          ),
        },
        {
          type: "table",
          caption: text(
            "Time to sort one array of random integers (g++ 13, -O2)",
            "এলোমেলো সংখ্যার একটি array সাজাতে সময় (g++ 13, -O2)",
          ),
          headers: [text("n", "n"), text("Insertion sort", "Insertion sort"), text("Merge sort", "Merge sort"), text("Faster", "কে দ্রুত")],
          rows: [
            [text("16", "16"), text("0.18 µs", "0.18 µs"), text("0.39 µs", "0.39 µs"), text("Insertion", "Insertion")],
            [text("256", "256"), text("10.4 µs", "10.4 µs"), text("12.3 µs", "12.3 µs"), text("Insertion, just", "Insertion, অল্পের জন্য")],
            [text("1,000", "1,000"), text("131 µs", "131 µs"), text("59 µs", "59 µs"), text("Merge", "Merge")],
            [text("10,000", "10,000"), text("12,100 µs", "12,100 µs"), text("760 µs", "760 µs"), text("Merge, 16 times", "Merge, ১৬ গুণ")],
          ],
        },
        {
          type: "text",
          text: text(
            "At n = 16 insertion sort made more comparisons on average, 73 against 46, and still finished in half the time, because each of its steps is so cheap. The exact crossing point will differ on your machine and with a better merge sort. The pattern will not: as n grows, n log n wins.",
            "n = 16-এ insertion sort গড়ে তুলনা করেছে বেশি, 73টি, যেখানে merge sort করেছে 46টি। তবু সময় লেগেছে অর্ধেক, কারণ তার প্রতিটি ধাপ খুব সস্তা। ঠিক কোন আকারে গিয়ে ফল উল্টে যাবে, তা আপনার machine-এ বা আরও ভালো merge sort-এ অন্য রকম হবে। কিন্তু ধরনটি বদলাবে না: n বাড়তে থাকলে শেষে n log n-ই জেতে।",
          ),
        },
        {
          type: "text",
          text: text(
            "The second case is **nearly sorted input**. Insertion sort does about n comparisons plus one for each pair that is in the wrong order. If only a few pairs are wrong, that is close to linear work, even for a large n.",
            "দ্বিতীয় ক্ষেত্রটি হলো **প্রায় সাজানো input**। insertion sort-এ তুলনা লাগে মোটামুটি nটি, তার সঙ্গে উল্টো ক্রমে থাকা প্রতিটি জোড়ার জন্য আরও একটি। উল্টো জোড়া অল্প হলে n বড় হলেও কাজ প্রায় linear থাকে।",
          ),
        },
        trace(
          text("Insertion sort on two inputs of the same size", "একই আকারের দুটি input-এ insertion sort"),
          {
            window: text("sorted so far", "এ পর্যন্ত সাজানো"),
            active: text("the value just inserted", "এইমাত্র বসানো মান"),
            done: text("finished", "কাজ শেষ"),
          },
          [
            { id: "nearly-sorted", label: text("Nearly sorted", "প্রায় সাজানো"), frames: recordInsertionSort([2, 5, 3, 8, 9, 12]) },
            { id: "reversed", label: text("Reversed", "উল্টো করে সাজানো"), frames: recordInsertionSort([12, 9, 8, 5, 3, 2]) },
          ],
        ),
        {
          type: "note",
          tone: "tip",
          title: text("Real libraries do this", "আসল library-ও এটাই করে"),
          text: text(
            "GCC's `std::sort` stops partitioning once a range has 16 elements or fewer and finishes with insertion sort. Python's Timsort extends short sorted runs with insertion sort before merging them. Both remain O(n log n) overall, because the quadratic part only ever sees small pieces or values close to their place.",
            "GCC-র `std::sort` কোনো অংশে ১৬টি বা তার কম element থাকলে আর ভাগ করে না, শেষটা সারে insertion sort দিয়ে। Python-এর Timsort-ও ছোট সাজানো অংশগুলোকে আগে insertion sort দিয়ে বড় করে, তারপর merge করে। দুটিই সব মিলিয়ে O(n log n)-ই থাকে, কারণ quadratic অংশটি কাজ করে শুধু ছোট টুকরোয়, বা এমন মানের ওপর যেগুলো নিজের জায়গার কাছেই আছে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Big O is an upper bound on growth for large n. It does not predict running time.",
      "Big O হলো বড় n-এর জন্য বৃদ্ধির ঊর্ধ্বসীমা। এটি দেখে আসল সময় বলা যায় না।",
    ),
    text(
      "Which input (worst, average, best) and which bound (O, Ω, Θ) are separate choices.",
      "কোন input (worst, average, best) আর কোন সীমা (O, Ω, Θ), দুটি আলাদা সিদ্ধান্ত।",
    ),
    text(
      "Constants and lower-order terms are dropped because they do not change how the cost scales.",
      "constant আর ছোট term বাদ যায়, কারণ খরচ বাড়ার হার তাতে বদলায় না।",
    ),
    text(
      "For small or nearly sorted input, insertion sort can beat an O(n log n) sort. When it matters, measure.",
      "input ছোট বা প্রায় সাজানো হলে insertion sort একটি O(n log n) sort-কে হারাতে পারে। সময় যেখানে জরুরি, সেখানে মেপে দেখুন।",
    ),
  ],
  references: cite("nist-bigo", "usaco-timecomp", "algs4-mergesort", "algs4-quicksort", "cppref-sort", "wiki-timsort"),
};
