import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, stack, text, trace, vars } from "../builders";

interface Call {
  id: string;
  n: number;
  parent: string | null;
  side?: "left" | "right";
  children: Call[];
}

/** The complete tree of calls that f(n) makes when nothing is remembered. */
function callTree(n: number, id = "c", parent: string | null = null, side?: Call["side"]): Call {
  const children = n < 2 ? [] : [callTree(n - 1, `${id}l`, id, "left"), callTree(n - 2, `${id}r`, id, "right")];
  return { id, n, parent, side, children };
}

const flatten = (call: Call): Call[] => [call, ...call.children.flatMap(flatten)];

/** Runs f(n) and records each value's first call, each repeated call and the end. */
function recordCalls(n: number, memoize: boolean): FrameInput[] {
  const root = callTree(n);
  const everyCall = flatten(root);
  const marks = new Map<string, Mark>();
  const waiting: Call[] = [];
  const known = new Set<number>();
  const frames: FrameInput[] = [];
  let calls = 0;
  let deepest = 0;

  const snapshot = (title: FrameInput["title"], body: FrameInput["text"], tone?: FrameInput["tone"]) => {
    const tree: PanelInput = {
      kind: "tree",
      label: text("Every box is one call. The number is n.", "প্রতিটি ঘর একটি call। ভেতরের সংখ্যাটি n।"),
      nodes: everyCall.map(({ id, n: value, parent, side }) => ({
        id,
        value: String(value),
        parent,
        side,
        mark: marks.get(id) ?? "muted",
      })),
    };
    const open = waiting.map((call) => `f(${call.n})`);
    frames.push(frame(title, body, [tree, stack(text("Call stack", "Call stack"), open), vars({ calls, deepest }, ["calls"])], tone));
  };

  const visit = (call: Call, insideRepeat: boolean) => {
    const parent = waiting.at(-1);
    const seen = known.has(call.n);
    const repeat = insideRepeat || seen;
    const callsBefore = calls;
    calls += 1;
    waiting.push(call);
    deepest = Math.max(deepest, waiting.length);

    if (memoize && seen && call.n > 1) {
      marks.set(call.id, "done");
      snapshot(
        text(`f(${call.n}) comes from the memo`, `f(${call.n}) এল memo থেকে`),
        text(
          `f(${parent?.n}) needs f(${call.n}), and its result is stored. One lookup replaces the whole branch below it.`,
          `f(${parent?.n})-এর দরকার f(${call.n}), যার ফল জমা আছে। একবার দেখে নিলেই হয়, নিচের পুরো ডালটি আর চালাতে হয় না।`,
        ),
      );
      waiting.pop();
      return;
    }
    if (!repeat) {
      marks.set(call.id, "active");
      snapshot(
        text(`Call f(${call.n})`, `f(${call.n}) call হলো`),
        call.n > 1
          ? text(
              `f(${call.n}) is new. It has to wait for f(${call.n - 1}) first, so it stays on the call stack.`,
              `f(${call.n}) এই প্রথম। আগে f(${call.n - 1})-এর ফল লাগবে, তাই এটি call stack-এ অপেক্ষায় থাকে।`,
            )
          : call.n === 1
            ? text(
                `f(1) is a base case and returns at once. The stack is as deep as it will ever get: ${waiting.length} calls.`,
                `f(1) base case, সঙ্গে সঙ্গে return করে। stack এর চেয়ে গভীর আর হবে না: ${waiting.length}টি call।`,
              )
            : text(
                "f(1) has left the stack, and only now does f(2) make its second call. The two branches are never open together.",
                "f(1) stack থেকে নেমে গেছে, তারপরই f(2) তার দ্বিতীয় call করল। দুটি ডাল কখনো একসঙ্গে খোলা থাকে না।",
              ),
      );
      marks.set(call.id, "window");
    }
    for (const child of call.children) visit(child, repeat);
    known.add(call.n);
    marks.set(call.id, repeat ? "warn" : "done");
    if (seen && !insideRepeat) {
      const extra = calls - callsBefore;
      snapshot(
        extra === 1
          ? text(`f(${call.n}) is called again`, `f(${call.n}) আবার call হলো`)
          : text(`f(${call.n}) all over again`, `f(${call.n}) আবার গোড়া থেকে`),
        extra === 1
          ? text(
              `f(${parent?.n}) needs f(${call.n}) as its second branch. We have seen this value before, but it is a base case, so it costs only one call.`,
              `f(${parent?.n})-এর দ্বিতীয় ডাল f(${call.n})। মানটি আগেও এসেছে, তবে এটি base case বলে খরচ মাত্র একটি call।`,
            )
          : text(
              `f(${parent?.n}) needs f(${call.n}). It was computed before, but nobody kept the result, so ${extra} calls repeat old work.`,
              `f(${parent?.n})-এর দরকার f(${call.n})। এটি আগেই বের করা হয়েছিল, কিন্তু ফলটি কেউ রাখেনি। তাই পুরনো কাজেই আবার ${extra}টি call।`,
            ),
      );
    }
    waiting.pop();
  };

  visit(root, false);
  snapshot(
    text(`f(${n}) is finished`, `f(${n}) শেষ`),
    memoize
      ? text(
          `${calls} calls instead of ${everyCall.length}. The dashed boxes never ran. The stack still reached ${deepest}, because the first path down is unchanged.`,
          `${everyCall.length}টির বদলে ${calls}টি call। ভাঙা দাগের ঘরগুলো চলেইনি। stack অবশ্য এবারও ${deepest} পর্যন্ত গেছে, কারণ প্রথমবার নিচে নামার পথটি একই।`,
        )
      : text(
          `${calls} calls for only ${n + 1} different values, yet never more than ${deepest} on the stack at once. Time is the whole tree, space is its height.`,
          `আলাদা মান মাত্র ${n + 1}টি, অথচ call হলো ${calls}টি। তবে stack-এ একসঙ্গে ${deepest}টির বেশি ছিল না। সময় মানে পুরো tree, space মানে তার উচ্চতা।`,
        ),
    memoize ? "success" : "error",
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "The calls form a tree in which almost every call splits in two, so time is exponential. The tight bound is Θ(φⁿ), with φ about 1.618. O(2ⁿ) is a correct but loose upper bound. Space is only O(n), because the stack holds one path of the tree at a time. There are just n + 1 different inputs, so storing each result cuts the time to O(n), with O(n) space for the memo and the stack. Each value depends only on the two before it, so a loop that keeps two variables does the same in O(n) time and O(1) space.",
    "call-গুলো একটি tree তৈরি করে, যেখানে প্রায় প্রতিটি call দুই ভাগ হয়। তাই সময় exponential। একদম ঠিক সীমাটি Θ(φⁿ), φ প্রায় 1.618। O(2ⁿ) বললেও ভুল নয়, তবে সেটি ঢিলেঢালা উপরের সীমা। space কিন্তু মাত্র O(n), কারণ stack-এ একবারে tree-র একটি পথই থাকে। আলাদা input আছে মোটে n + 1টি, তাই প্রতিটির ফল জমা রাখলে সময় নেমে আসে O(n)-এ, আর memo ও stack মিলিয়ে space লাগে O(n)। প্রতিটি মান শুধু আগের দুটির ওপর নির্ভর করে। তাই loop-এ দুটি variable রাখলেই O(n) সময় আর O(1) space-এ কাজ হয়ে যায়।",
  ),
  sections: [
    {
      id: "plain-recursion",
      title: text("Without memory: exponential time, linear space", "কিছু মনে না রাখলে: সময় exponential, space linear"),
      blocks: [
        {
          type: "text",
          text: text(
            "This is the shape of the naive Fibonacci function. Work per call is constant, so the running time is proportional to the number of calls: `T(n) = T(n - 1) + T(n - 2) + O(1)`.",
            "সাদামাটা Fibonacci function-এর চেহারা ঠিক এমন। প্রতি call-এ কাজ নির্দিষ্ট, তাই সময় নির্ভর করে মোট কতগুলো call হলো তার ওপর: `T(n) = T(n - 1) + T(n - 2) + O(1)`।",
          ),
        },
        {
          type: "steps",
          items: [
            {
              title: text("Bound it from above", "উপরের সীমা"),
              text: text(
                "`T(n - 2)` is never larger than `T(n - 1)`, so the work at most doubles when n grows by one. That gives O(2ⁿ).",
                "`T(n - 2)` কখনো `T(n - 1)`-এর চেয়ে বড় নয়। তাই n এক বাড়লে কাজ বড়জোর দ্বিগুণ হয়, অর্থাৎ O(2ⁿ)।",
              ),
            },
            {
              title: text("Bound it from below", "নিচের সীমা"),
              text: text(
                "It is also at least `2 * T(n - 2)`, so the work doubles at least every two steps. That is 2^(n/2), about 1.41ⁿ, so it really is exponential.",
                "আবার এটি অন্তত `2 * T(n - 2)`। মানে n দুই বাড়লে কাজ কমপক্ষে দ্বিগুণ। সেটি 2^(n/2), প্রায় 1.41ⁿ। অতএব সময় সত্যিই exponential।",
              ),
            },
            {
              title: text("Find the exact base", "ঠিক ভিত্তিটি বের করুন"),
              text: text(
                "Suppose the count grows by a factor x per step. Then x² = x + 1, and the positive solution is the golden ratio φ ≈ 1.618. So the tight bound is Θ(φⁿ).",
                "ধরুন প্রতি ধাপে call-এর সংখ্যা x গুণ হয়। তাহলে x² = x + 1, যার ধনাত্মক সমাধান golden ratio, φ ≈ 1.618। তাই একদম ঠিক সীমা Θ(φⁿ)।",
              ),
            },
          ],
        },
        {
          type: "text",
          text: text(
            "People often say O(2ⁿ), and as an upper bound it is true. It is not tight: the right branch is always shorter than the left one, so the tree is not full. For n = 50 the function makes about 41 billion calls, while 2⁵⁰ is about 28,000 times larger. In an interview, say O(2ⁿ) and then add that the tight bound is Θ(φⁿ).",
            "অনেকেই O(2ⁿ) বলেন, উপরের সীমা হিসেবে কথাটি সত্যি। তবে সীমাটি tight নয়: ডান ডাল সবসময় বাঁ ডালের চেয়ে খাটো, তাই tree পুরো ভরা থাকে না। n = 50 হলে call হয় প্রায় ৪,১০০ কোটি, আর 2⁵⁰ তার প্রায় ২৮,০০০ গুণ। ইন্টারভিউতে O(2ⁿ) বলে সঙ্গে যোগ করুন, tight bound হলো Θ(φⁿ)।",
          ),
        },
        {
          type: "text",
          text: text(
            "**Space is different.** A call finishes its first branch completely before starting the second, so the stack never holds both. Its maximum size is the longest path, n → n - 1 → … → 1, which is O(n).",
            "**Space-এর হিসাব আলাদা।** একটি call তার প্রথম ডাল পুরো শেষ করে তবেই দ্বিতীয়টি ধরে, তাই stack-এ দুটি একসঙ্গে থাকে না। সবচেয়ে বেশি জমে লম্বা পথটিতে, n → n - 1 → … → 1। সেটি O(n)।",
          ),
        },
      ],
    },
    {
      id: "watch",
      title: text("See the repeated work", "একই কাজ বারবার, চোখের সামনে"),
      blocks: [
        trace(
          text("Computing f(5)", "f(5) বের করা"),
          {
            active: text("called now", "এখন call হলো"),
            window: text("waiting for a result", "ফলের অপেক্ষায়"),
            done: text("result known", "ফল জানা"),
            warn: text("repeated work", "একই কাজ আবার"),
            muted: text("not called", "call হয়নি"),
          },
          [
            { id: "plain", label: text("Plain recursion", "সাধারণ recursion"), frames: recordCalls(5, false) },
            { id: "memo", label: text("With a memo", "Memo-সহ"), frames: recordCalls(5, true) },
          ],
        ),
      ],
    },
    {
      id: "memoized",
      title: text("With memoization: linear time", "Memoization করলে: সময় linear"),
      blocks: [
        {
          type: "text",
          text: text(
            "**Memoization** means storing the result for each input and returning it the next time. Only the inputs 0 to n exist, so the real work happens at most n + 1 times and every other call is a quick lookup. Time drops to O(n). Space stays O(n), but it now has two parts: the stored results and the recursion stack.",
            "**Memoization** মানে প্রতিটি input-এর ফল জমা রাখা, আর পরেরবার সেখান থেকেই ফেরত দেওয়া। input হতে পারে শুধু 0 থেকে n, তাই আসল কাজ হয় বড়জোর n + 1 বার, বাকি call-গুলো শুধু দেখে নেওয়া। সময় নামে O(n)-এ। space O(n)-ই থাকে, তবে এখন তার দুটি অংশ: জমা রাখা ফল আর recursion stack।",
          ),
        },
        {
          type: "table",
          caption: text("Number of calls to compute f(n)", "f(n) বের করতে কতগুলো call লাগে"),
          headers: [text("n", "n"), text("Plain recursion", "সাধারণ recursion"), text("With a memo", "Memo-সহ")],
          rows: [
            [text("10", "10"), text("177", "১৭৭"), text("19", "১৯")],
            [text("30", "30"), text("2,692,537", "২৬,৯২,৫৩৭"), text("59", "৫৯")],
            [text("50", "50"), text("40,730,022,147", "৪০,৭৩,০০,২২,১৪৭"), text("99", "৯৯")],
          ],
        },
        {
          type: "text",
          text: text(
            "It is only correct if the function is **pure**, meaning the same n always gives the same result and nothing else changes.",
            "function **pure** হলে তবেই এটি ঠিক কাজ করে। মানে একই n দিলে সবসময় একই ফল আসবে, আর বাইরের কিছু বদলাবে না।",
          ),
        },
      ],
    },
    {
      id: "less-space",
      title: text("Down to constant space", "Space আরও কমিয়ে O(1)"),
      blocks: [
        {
          type: "text",
          text: text(
            "First turn the direction around. Compute `f(0)`, `f(1)`, `f(2)` and so on in a loop, so that both needed values always exist already. The recursion stack disappears. Then notice that step `i` reads only the last two entries, so the rest of the table can go too.",
            "আগে দিকটি উল্টে দিন। loop চালিয়ে `f(0)`, `f(1)`, `f(2)`, এভাবে নিচ থেকে উপরে উঠুন। তাহলে যে দুটি মান দরকার, সেগুলো আগেই তৈরি থাকে, recursion stack আর লাগে না। এবার খেয়াল করুন, ধাপ `i`-তে শুধু শেষ দুটি মানই পড়া হয়। তাই বাকি table-টিও ফেলে দেওয়া যায়।",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("Memo, then two variables", "প্রথমে memo, তারপর দুটি variable"),
          code: String.raw`// O(n) time, O(n) space. memo starts with n + 1 entries of -1.
long long withMemo(int n, std::vector<long long>& memo) {
    if (n <= 1) return n;
    if (memo[n] == -1) memo[n] = withMemo(n - 1, memo) + withMemo(n - 2, memo);
    return memo[n];
}

// O(n) time, O(1) space.
long long withTwoVariables(int n) {
    if (n <= 1) return n;
    long long previous = 0;
    long long current = 1;
    for (int i = 2; i <= n; ++i) {
        const long long next = previous + current;
        previous = current;
        current = next;
    }
    return current;
}`,
        },
        {
          type: "complexity",
          rows: [
            {
              approach: text("Plain recursion", "সাধারণ recursion"),
              time: "Θ(φⁿ), often stated as O(2ⁿ)",
              space: "O(n)",
              why: text("Every call in the tree runs. The stack holds one path.", "tree-র প্রতিটি call চলে। stack-এ থাকে একটি পথ।"),
            },
            {
              approach: text("Recursion with a memo", "Memo-সহ recursion"),
              time: "O(n)",
              space: "O(n)",
              why: text(
                "n + 1 results are computed once each. The memo and the stack both need O(n).",
                "n + 1টি ফল একবার করে বের করা হয়। memo আর stack, দুটিতেই O(n) লাগে।",
              ),
            },
            {
              approach: text("Loop with a table", "Table নিয়ে loop"),
              time: "O(n)",
              space: "O(n)",
              why: text(
                "No recursion, so no risk of stack overflow. Keep it if you need all the values.",
                "recursion নেই, তাই stack overflow-এর ভয়ও নেই। সব মান লাগলে এটিই রাখুন।",
              ),
            },
            {
              approach: text("Loop with two variables", "দুটি variable নিয়ে loop"),
              time: "O(n)",
              space: "O(1)",
              why: text("Only the last two values are ever read.", "শুধু শেষ দুটি মানই পড়তে হয়।"),
              chosen: true,
            },
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("What the memo does not fix", "memo যা ঠিক করে না"),
          text: text(
            "The first descent is still n calls deep. For n around 100,000 or more, a memoized recursion can overflow the call stack even though it is fast. The loop cannot. Also remember that Fibonacci numbers outgrow a 64-bit signed integer after n = 92.",
            "প্রথমবার নামার সময় recursion তখনও n ধাপ গভীরে যায়। n ১,০০,০০০-এর আশপাশে বা বেশি হলে memo-সহ recursion দ্রুত হয়েও call stack overflow করতে পারে। loop-এ সেই ভয় নেই। আরেকটি কথা: n = 92-এর পর Fibonacci সংখ্যা আর 64-bit signed integer-এ আঁটে না।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "For recursion, time is the number of calls in the tree. Stack space is the height of the tree.",
      "recursion-এ সময় হলো tree-র মোট call, আর stack-এর space হলো tree-র উচ্চতা।",
    ),
    text(
      "f(n - 1) + f(n - 2) grows like 1.618ⁿ. O(2ⁿ) is a valid but loose bound.",
      "f(n - 1) + f(n - 2) বাড়ে 1.618ⁿ-এর মতো। O(2ⁿ) সত্যি, তবে ঢিলেঢালা সীমা।",
    ),
    text(
      "Memoized time is the number of different inputs times the work for each.",
      "memo থাকলে সময় হলো আলাদা input-এর সংখ্যা গুণ প্রতিটির কাজ।",
    ),
    text(
      "If a step reads only the last few results, keep only those.",
      "কোনো ধাপে শুধু শেষ কয়েকটি ফল লাগলে শুধু সেগুলোই রাখুন।",
    ),
  ],
  references: cite("erickson-dp", "mit-lec15-dp1", "introcs-recursion", "wiki-fib", "tih-dp"),
};
