import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, stack, text, trace, vars } from "../builders";

/** Runs a recursive sum and records the call stack on the way down and on the way back. */
function recordSum(nums: number[]): FrameInput[] {
  const calls: number[] = [];
  const frames: FrameInput[] = [];
  const state = (at: number, returned: number | null) => [
    stack(
      text("Call stack", "Call stack"),
      calls.map((i) => `sum(${i})`),
      { window: range(0, calls.length - 2), active: returned === null ? [calls.length - 1] : [], done: returned === null ? [] : [calls.length - 1] },
    ),
    array(nums, { label: "nums", marks: { active: [at] }, pointers: { i: at } }),
    vars({ returned: returned ?? "–" }, returned === null ? [] : ["returned"]),
  ];

  const sum = (i: number): number => {
    calls.push(i);
    if (i === nums.length) {
      frames.push(
        frame(
          text(`sum(${i}) is the base case`, `sum(${i}) হলো base case`),
          text(
            `i = ${i} is past the last element. The sum of nothing is 0, so this call returns without calling again. ${calls.length} frames are on the stack, the most this run needs.`,
            `i = ${i}, মানে array শেষ। কিছুই না থাকলে যোগফল 0, তাই আর call না করে 0 return। stack-এ এখন ${calls.length}টি frame, এই run-এ এটাই সর্বোচ্চ।`,
          ),
          state(i, 0),
        ),
      );
      calls.pop();
      return 0;
    }
    frames.push(
      frame(
        text(`Call sum(${i})`, `sum(${i}) call হলো`),
        text(
          `This call needs ${nums[i]} + sum(${i + 1}). It cannot finish yet, so its frame stays on the stack and remembers i = ${i}.`,
          `এর দরকার ${nums[i]} + sum(${i + 1})। তাই এখনই শেষ হতে পারছে না। তার frame stack-এ থেকে যায়, আর মনে রাখে i = ${i}।`,
        ),
        state(i, null),
      ),
    );
    const rest = sum(i + 1);
    const total = nums[i] + rest;
    frames.push(
      frame(
        text(`sum(${i}) returns ${total}`, `sum(${i}) return করল ${total}`),
        i === 0
          ? text(
              `The first call gets ${rest} back and returns ${nums[i]} + ${rest} = ${total}. Its frame is the last one to go.`,
              `প্রথম call ফেরত পেল ${rest}, তাই return করল ${nums[i]} + ${rest} = ${total}। সবার শেষে মুছবে এই frame-টিই।`,
            )
          : text(
              `The call above it is finished and gone. It gave ${rest}, so this call returns ${nums[i]} + ${rest} = ${total} and can be popped.`,
              `উপরের call শেষ, তার frame-ও নেই। সে দিয়েছে ${rest}, তাই এই call return করল ${nums[i]} + ${rest} = ${total}। এবার এটিও pop হবে।`,
            ),
        state(i, total),
        i === 0 ? "success" : undefined,
      ),
    );
    calls.pop();
    return total;
  };
  sum(0);
  return frames;
}

/** A countdown by 2 that only stops at exactly 0. An odd start jumps over the base case. */
function recordOverflow(start: number, room: number): FrameInput[] {
  const calls: number[] = [];
  const frames: FrameInput[] = [];
  const state = (warn: number[]) => [
    stack(
      text("Call stack", "Call stack"),
      calls.map((n) => `f(${n})`),
      { window: range(0, calls.length - 2), active: [calls.length - 1], warn },
    ),
    vars({ n: calls.at(-1) ?? start, frames: `${calls.length}/${room}` }, ["n", "frames"]),
  ];
  for (let n = start; calls.length < room; n -= 2) {
    calls.push(n);
    const body = () => {
      if (n === start) {
        return text(
          `f(n) stops only when n is exactly 0, otherwise it calls f(n − 2). We start with ${n}. Pretend the stack has room for ${room} frames.`,
          `f(n) থামে শুধু n ঠিক 0 হলে, নইলে call করে f(n − 2)। শুরু ${n} দিয়ে। ধরে নিন stack-এ ${room}টি frame-এর জায়গা আছে।`,
        );
      }
      if (n === -1) {
        return text(
          "n went from 1 to -1 and jumped over 0. The base case exists, but this input never reaches it.",
          "n গেল 1 থেকে -1-এ, মাঝের 0 ডিঙিয়ে। base case আছে ঠিকই, কিন্তু এই input কখনো সেখানে পৌঁছায় না।",
        );
      }
      return n > 0
        ? text(`${n} is not 0, so f(${n}) waits and calls f(${n - 2}).`, `${n} এখনো 0 নয়, তাই f(${n}) অপেক্ষায় থেকে call করে f(${n - 2})।`)
        : text(
            "n keeps moving away from 0. No frame can be removed, because no call has returned.",
            "n ক্রমেই 0 থেকে দূরে সরছে। কোনো call এখনো return করেনি, তাই একটি frame-ও মোছা যাচ্ছে না।",
          );
    };
    frames.push(frame(text(`Call f(${n})`, `f(${n}) call হলো`), body(), state([])));
  }
  frames.push(
    frame(
      text("Stack overflow", "Stack overflow"),
      text(
        "There is no room for the next frame, so the program crashes. Writing the base case as n <= 0 fixes it.",
        "পরের frame-এর জন্য আর জায়গা নেই, program crash করে। base case-টি n <= 0 লিখলেই ঠিক হয়ে যায়।",
      ),
      state(range(0, calls.length - 1)),
      "error",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "A recursive function needs a base case that returns without another call, and a recursive step that calls the function on a smaller input and combines the result. Every call must move toward a base case. Each call that has not finished keeps a frame on the call stack, so extra memory grows with the depth of the recursion, even if you create no data yourself. Too much depth overflows the stack. Rewrite it as a loop when the depth can grow with a large or untrusted input, or when the recursion is just a loop in disguise. Keep it when the depth is small and the problem is naturally nested, as with balanced trees.",
    "recursive function-এ লাগে একটি base case, যা আর call না করেই return করে। আর লাগে একটি recursive ধাপ, যা আরও ছোট input দিয়ে নিজেকে call করে ফলাফলটি কাজে লাগায়। প্রতিটি call-কে base case-এর দিকে এগোতেই হবে। যে call এখনো শেষ হয়নি, তার একটি frame call stack-এ থেকে যায়। তাই নিজে কোনো data না রাখলেও recursion যত গভীর, বাড়তি memory তত বেশি। বেশি গভীর হলে stack overflow হয়। বড় বা অচেনা input-এ গভীরতা বাড়তে পারলে, কিংবা recursion-টি আসলে সোজা একটি loop হলে, iterative করে লিখুন। গভীরতা কম হলে আর সমস্যার গঠনটাই একটির ভেতরে আরেকটি হলে, যেমন balanced tree, recursion-ই রাখুন।",
  ),
  sections: [
    {
      id: "parts",
      title: text("The essential parts", "যে অংশগুলো থাকতেই হবে"),
      blocks: [
        {
          type: "code",
          language: "cpp",
          title: text("Adding up an array from index i", "index i থেকে array-র যোগফল"),
          code: `long long sum(const std::vector<int>& nums, std::size_t i) {
    if (i == nums.size()) return 0;    // base case: nothing left to add
    return nums[i] + sum(nums, i + 1); // recursive step: a shorter rest
}`,
        },
        {
          type: "list",
          items: [
            text(
              "**Base case.** An input so small that you know the answer at once. Some functions need more than one: `fib(n)` calls `fib(n - 2)`, so it needs both 0 and 1.",
              "**Base case।** এত ছোট input, যার উত্তর সঙ্গে সঙ্গেই জানা। কখনো একাধিক লাগে: `fib(n)` call করে `fib(n - 2)`, তাই 0 আর 1 দুটিই চাই।",
            ),
            text(
              "**Recursive step.** Call the same function on a smaller problem, trust its answer, and use it to build yours.",
              "**Recursive ধাপ।** আরও ছোট সমস্যা দিয়ে একই function-কে call করুন। তার উত্তর ঠিক ধরে নিয়ে নিজের উত্তর বানান।",
            ),
            text(
              "**Progress.** Each call must get closer to a base case, for **every** valid input. Having a base case is not enough if some input jumps over it.",
              "**এগোনো।** সঠিক **যেকোনো** input-এ প্রতিটি call-কে base case-এর আরও কাছে যেতে হবে। কোনো input যদি base case ডিঙিয়ে যায়, তাহলে শুধু base case লেখা থাকলেই চলে না।",
            ),
          ],
        },
      ],
    },
    {
      id: "memory",
      title: text("What happens in memory", "memory-তে কী ঘটে"),
      blocks: [
        {
          type: "text",
          text: text(
            "Each call gets a **stack frame**: a block of memory for its parameters, local variables and the place to return to. The frame can only be released when the call returns.",
            "প্রতিটি call পায় একটি **stack frame**: memory-র একটি অংশ, যেখানে থাকে তার parameter, local variable আর কোথায় ফিরতে হবে সেই ঠিকানা। call return করলে তবেই frame-টি ছাড়া পায়।",
          ),
        },
        trace(
          text("Frames being pushed and popped", "frame যেভাবে push আর pop হয়"),
          {
            active: text("running now", "এখন চলছে"),
            window: text("waiting for a result", "ফলাফলের অপেক্ষায়"),
            done: text("returning", "return করছে"),
            warn: text("stuck, no frame can be freed", "আটকে গেছে, কোনো frame ছাড়া যাচ্ছে না"),
          },
          [
            { id: "sum", label: text("sum of [5, 2, 7]", "[5, 2, 7]-এর যোগফল"), frames: recordSum([5, 2, 7]) },
            { id: "overflow", label: text("A base case that is never reached", "যে base case-এ পৌঁছানোই যায় না"), frames: recordOverflow(5, 6) },
          ],
        ),
        {
          type: "list",
          items: [
            text(
              "**Memory follows depth, not the number of calls.** The simple recursive `fib(40)` makes over 300 million calls, but at most 40 frames exist at one time. The calls cost time, the depth costs memory.",
              "**memory নির্ভর করে গভীরতার ওপর, মোট call-এর ওপর নয়।** সাধারণ recursive `fib(40)`-এ call হয় ৩০ কোটির বেশি, কিন্তু একসঙ্গে frame থাকে বড়জোর 40টি। call বাড়লে সময় বাড়ে, গভীরতা বাড়লে memory।",
            ),
            text(
              "**The stack is small.** The main thread often gets 8 MB on Linux and 1 MB on Windows. If a frame takes 64 bytes, 8 MB is full after about 130,000 calls. Our `sum` on a million elements could crash.",
              "**stack খুব বড় নয়।** main thread সাধারণত Linux-এ পায় 8 MB, Windows-এ 1 MB। একটি frame 64 byte নিলে ১,৩০,০০০-এর মতো call-এই 8 MB শেষ। দশ লাখ element দিলে আমাদের `sum` crash করতে পারে।",
            ),
            text(
              "**Overflow is not always catchable.** Java throws `StackOverflowError`, and Python raises an error at about 1,000 nested calls by default. In C++ the program usually just crashes.",
              "**overflow সবসময় ধরা যায় না।** Java `StackOverflowError` দেয়, Python-এ কিছু না বদলালে ১,০০০-এর মতো call একটির ভেতরে আরেকটি জমলেই error আসে। C++-এ program সাধারণত সোজা crash করে।",
            ),
            text(
              "**Pass large data by reference.** If `sum` took the vector by value, every level would hold its own copy, and memory would grow to O(n²).",
              "**বড় data reference দিয়ে পাঠান।** `sum` যদি vector-টি by value নিত, প্রতিটি level-এ একটি করে copy থাকত, memory হয়ে যেত O(n²)।",
            ),
          ],
        },
      ],
    },
    {
      id: "tail-calls",
      title: text("Do tail calls solve this?", "tail call দিয়ে কি সমাধান হয়?"),
      blocks: [
        {
          type: "text",
          text: text(
            "A **tail call** is a call whose result is returned directly, with nothing left to do. Then the frame is no longer needed and a compiler can reuse it, so the recursion runs like a loop. `return nums[i] + sum(...)` is not a tail call, because the addition still has to happen.",
            "যে call-এর ফলাফল সোজা return হয়, এরপর আর কিছু করার থাকে না, সেটি **tail call**। তখন এখনকার frame আর লাগে না, compiler সেটিই আবার ব্যবহার করতে পারে। recursion তখন loop-এর মতো চলে। `return nums[i] + sum(...)` কিন্তু tail call নয়, কারণ যোগটি তখনো বাকি।",
          ),
        },
        {
          type: "note",
          tone: "warning",
          title: text("C++ does not promise it", "C++ এর নিশ্চয়তা দেয় না"),
          text: text(
            "GCC and Clang usually do this with optimization on, but the C++ standard does not require it. The same code may work in a release build and overflow in a debug build. Java and Python do not do it. Scheme does guarantee it. If the depth can be large, write the loop yourself.",
            "optimization চালু থাকলে GCC আর Clang সাধারণত এটি করে, কিন্তু C++ standard-এ এর বাধ্যবাধকতা নেই। একই code release build-এ ঠিক চলে debug build-এ overflow করতে পারে। Java আর Python এটি করে না, Scheme-এ আবার নিশ্চিত। গভীরতা বেশি হতে পারে মনে হলে loop-টি নিজেই লিখুন।",
          ),
        },
      ],
    },
    {
      id: "iterative",
      title: text("When and how to go iterative", "কখন আর কীভাবে iterative করবেন"),
      blocks: [
        {
          type: "table",
          caption: text("Recursion or a loop?", "recursion, নাকি loop?"),
          headers: [text("Situation", "পরিস্থিতি"), text("Choose", "নিন"), text("Why", "কারণ")],
          rows: [
            [
              text("One call per step, such as a sum or a walk along a list", "প্রতি ধাপে একটি call, যেমন যোগফল বা list ধরে হাঁটা"),
              text("A plain loop", "সাধারণ loop"),
              text("Depth is n, and a loop needs O(1) space", "গভীরতা n, অথচ loop-এ লাগে O(1) space"),
            ],
            [
              text("Deep or unbalanced trees, large graphs, input from users", "গভীর বা একপেশে tree, বড় graph, user-এর দেওয়া input"),
              text("A loop with your own stack", "নিজের stack-সহ loop"),
              text("The depth is not under your control", "গভীরতা আপনার হাতে নেই"),
            ],
            [
              text("The same subproblem is solved many times", "একই ছোট সমস্যা বারবার সমাধান হচ্ছে"),
              text("Memoization, or a bottom-up table", "memoization, বা নিচ থেকে table ভরা"),
              text("The repeated work is the real problem. Memoization alone keeps the same depth", "আসল সমস্যা একই কাজ বারবার করা। শুধু memoization দিলে গভীরতা কমে না"),
            ],
            [
              text("Balanced trees, merge sort, backtracking", "balanced tree, merge sort, backtracking"),
              text("Recursion", "recursion"),
              text("Depth is small, often log n, and the code is much clearer", "গভীরতা কম, প্রায়ই log n, আর code অনেক পরিষ্কার"),
            ],
          ],
        },
        {
          type: "code",
          language: "cpp",
          title: text("A loop, and a loop with its own stack", "সাধারণ loop, আর নিজের stack-সহ loop"),
          code: `// One recursive call per step becomes a plain loop: O(1) extra space.
long long sum(const std::vector<int>& nums) {
    long long total = 0;
    for (int value : nums) total += value;
    return total;
}

// Two recursive calls per step: keep the unfinished work in your own stack.
int countNodes(const Node* root) {
    int count = 0;
    std::vector<const Node*> waiting;
    if (root != nullptr) waiting.push_back(root);
    while (!waiting.empty()) {
        const Node* node = waiting.back();
        waiting.pop_back();
        ++count;
        if (node->right != nullptr) waiting.push_back(node->right);
        if (node->left != nullptr) waiting.push_back(node->left);
    }
    return count;
}`,
        },
        {
          type: "text",
          text: text(
            "Your own stack does not make the memory disappear. It can still hold O(depth) items. But it lives on the heap, which is usually far larger than the call stack, and each item stores only what you need instead of a whole frame.",
            "নিজের stack ব্যবহার করলেই memory-র খরচ উধাও হয় না। তাতেও O(depth) পর্যন্ত জিনিস জমতে পারে। তবে সেটি থাকে heap-এ, যা সাধারণত call stack-এর চেয়ে অনেক বড়। আবার পুরো একটি frame-এর বদলে শুধু দরকারি জিনিসটুকুই রাখতে হয়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Every recursion needs a base case, a smaller call, and real progress for every valid input.",
      "প্রতিটি recursion-এ চাই base case, আরও ছোট input-এর call, আর সব সঠিক input-এ base case-এর দিকে এগোনো।",
    ),
    text(
      "Extra memory is O(depth), because unfinished calls keep their frames.",
      "বাড়তি memory O(depth), কারণ শেষ না হওয়া প্রতিটি call নিজের frame ধরে রাখে।",
    ),
    text(
      "Do not rely on tail call optimization in C++. It is common but not guaranteed.",
      "C++-এ tail call optimization-এর ভরসায় থাকবেন না। প্রায়ই হয়, কিন্তু নিশ্চয়তা নেই।",
    ),
    text(
      "Use a loop when the depth can be large. Keep recursion when the depth is small and the code is clearer.",
      "গভীরতা বেশি হতে পারলে loop নিন। গভীরতা কম আর code পরিষ্কার হলে recursion-ই রাখুন।",
    ),
  ],
  references: cite("introcs-recursion", "tih-recursion", "wiki-tail", "gfg-tail-recursion", "ms-stack"),
};
