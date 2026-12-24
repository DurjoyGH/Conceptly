import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, range, text, trace, vars } from "../builders";

interface Growth {
  start: number;
  next: (capacity: number) => number;
}

const DOUBLING: Growth = { start: 1, next: (capacity) => capacity * 2 };
const FIXED_STEP: Growth = { start: 2, next: (capacity) => capacity + 2 };

/** Appends 1, 2, ... `count` and records every append, with the elements that had to be copied. */
function recordAppends(growth: Growth, count: number, summary: FrameInput["text"], tone: FrameInput["tone"]): FrameInput[] {
  let capacity = growth.start;
  let copies = 0;
  const panels = (size: number, copied: number, changed: string[], added = true) => [
    array([...range(1, size), ...Array<string>(capacity - size).fill("")], {
      label: text("The memory block in use", "এখন যে memory block ব্যবহার হচ্ছে"),
      marks: { window: range(0, copied - 1), active: added ? [size - 1] : [], muted: range(size, capacity - 1) },
    }),
    vars({ size, capacity, "total copies": copies }, changed),
  ];
  const frames: FrameInput[] = [];
  for (let size = 1; size <= count; size += 1) {
    const full = size - 1 === capacity;
    if (!full) {
      const free = capacity - size + 1;
      const nowFull = size === capacity;
      frames.push(
        frame(
          text(`Append ${size}`, `${size} যোগ করি`),
          text(
            `${free === 1 ? "One slot was free" : `${free} slots were free`}, so this is a single write and nothing moves.${nowFull ? " The block is full now." : ""}`,
            `খালি ঘর ছিল ${free}টি, তাই একবার লিখলেই শেষ, কাউকে সরাতে হয় না।${nowFull ? " block এখন ভরা।" : ""}`,
          ),
          panels(size, 0, ["size"]),
        ),
      );
      continue;
    }
    const old = capacity;
    capacity = growth.next(capacity);
    copies += old;
    frames.push(
      frame(
        text(`Append ${size}: the block is full`, `${size} যোগ করতে গিয়ে দেখি block ভরা`),
        text(
          `We get a new block of ${capacity} slots, copy ${old === 1 ? "the 1 old element" : old === 2 ? "both old elements" : `all ${old} old elements`}, and only then write ${size}. This is the slow append.`,
          `${capacity} ঘরের নতুন block নিই, আগের ${old}টি element copy করি, তারপর ${size} লিখি। ধীর append এটিই।`,
        ),
        panels(size, old, ["size", "capacity", "total copies"]),
      ),
    );
  }
  frames.push(frame(text(`After ${count} appends`, `${count}টি append শেষে`), summary, panels(count, 0, [], false), tone));
  return frames;
}

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "When a dynamic array is full, it allocates a bigger block and copies everything, so that one append is O(n). If the capacity doubles each time, such copies get rarer exactly as fast as they get bigger. Over n appends the copies add up to less than 2n, so the whole sequence is O(n) and each append is O(1) amortized. That is a promise about the total, not about any single append. The slow one matters when each operation has a deadline, when the array is so large that copying it takes noticeable time or memory, or when something still points into the old block. If I can estimate the size, I call `reserve` up front.",
    "dynamic array ভরে গেলে বড় একটি block নিয়ে সবকিছু copy করতে হয়, তাই ওই একটি append O(n)। তবে প্রতিবার capacity দ্বিগুণ করলে copy যে হারে বড় হয়, ঠিক সেই হারেই বিরল হয়ে আসে। n-টি append-এ মোট copy 2n-এরও কম। অর্থাৎ পুরো কাজ O(n), আর প্রতি append-এ পড়ে amortized O(1)। এই কথা মোট হিসাব নিয়ে, আলাদা করে কোনো একটি append নিয়ে নয়। ধীর append-টি ভোগায় তিন জায়গায়: প্রতিটি কাজের সময় বাঁধা থাকলে, array এত বড় হলে যে copy করতে টের পাওয়ার মতো সময় বা memory লাগে, আর কেউ তখনও পুরনো block-এর দিকে point করে থাকলে। আকার আন্দাজ করা গেলে আগেই `reserve` করে রাখি।",
  ),
  sections: [
    {
      id: "why-amortized",
      title: text("Why the total stays small", "মোট খরচ কেন কম থাকে"),
      blocks: [
        {
          type: "text",
          text: text(
            "A dynamic array, such as `std::vector`, keeps two numbers: its **size** (elements in use) and its **capacity** (slots it owns). While size is below capacity, an append writes one slot. When they are equal, the array must move to a larger block.",
            "`std::vector`-এর মতো dynamic array দুটি সংখ্যা মনে রাখে: **size** (কয়টি element আছে) আর **capacity** (কয়টি ঘর তার দখলে)। size যতক্ষণ capacity-র কম, append মানে একটি ঘরে লেখা। দুটি সমান হয়ে গেলে আরও বড় block-এ উঠে যেতে হয়।",
          ),
        },
        trace(
          text("Eight appends, two ways to grow", "আটটি append, বড় হওয়ার দুই নিয়ম"),
          {
            active: text("the new element", "নতুন element"),
            window: text("copied from the old block", "পুরনো block থেকে copy করা"),
            muted: text("free slot", "খালি ঘর"),
          },
          [
            {
              id: "doubling",
              label: text("Double the capacity", "Capacity দ্বিগুণ"),
              frames: recordAppends(
                DOUBLING,
                8,
                text(
                  "7 copies for 8 appends, less than one each. The next append copies 8, but then the following 7 appends copy nothing.",
                  "8টি append-এ copy মোট 7টি, গড়ে একটিরও কম। পরের append-এ 8টি copy হবে ঠিকই, কিন্তু তার পরের 7টিতে একটিও নয়।",
                ),
                "success",
              ),
            },
            {
              id: "fixed-step",
              label: text("Add 2 slots each time", "প্রতিবার 2 ঘর বেশি"),
              frames: recordAppends(
                FIXED_STEP,
                8,
                text(
                  "12 copies already. Every second append copies the whole array, so the cost per append keeps growing with the size.",
                  "এর মধ্যেই 12টি copy। প্রতি দুটি append-এর একটিতে পুরো array copy হচ্ছে, তাই array যত বড়, append-প্রতি খরচও তত বেশি।",
                ),
                "error",
              ),
            },
          ],
        ),
        {
          type: "steps",
          items: [
            {
              title: text("Count only the copies", "শুধু copy গুনুন"),
              text: text(
                "With doubling, copies happen when the size is 1, 2, 4, 8 and so on. The last of these is smaller than n.",
                "দ্বিগুণ করলে copy হয় যখন size 1, 2, 4, 8, এভাবে। এর শেষটি n-এর চেয়ে ছোট।",
              ),
            },
            {
              title: text("Add them up", "যোগ করুন"),
              text: text(
                "In 1 + 2 + 4 + 8, each term is one more than the sum of all earlier ones. So the total is less than twice the last term, which is less than 2n.",
                "1 + 2 + 4 + 8 যোগফলে প্রতিটি সংখ্যা তার আগের সবগুলোর যোগফলের চেয়ে এক বেশি। তাই মোট যোগফল শেষ সংখ্যার দ্বিগুণেরও কম, অর্থাৎ 2n-এর কম।",
              ),
            },
            {
              title: text("Divide by n", "n দিয়ে ভাগ করুন"),
              text: text(
                "Add the n writes of the new elements. Fewer than 3n steps for n appends is fewer than 3 per append, a constant. This is called the **aggregate** method.",
                "এর সঙ্গে নতুন element লেখার n ধাপ যোগ করুন। n-টি append-এ 3n-এর কম ধাপ, মানে প্রতিটিতে 3-এর কম, যা ধ্রুবক। এই হিসাবের নাম **aggregate** method।",
              ),
            },
          ],
        },
        {
          type: "text",
          text: text(
            "Amortized is not the same as average-case. There is no luck or random input involved: any sequence of n appends to an empty array costs O(n), guaranteed.",
            "Amortized আর average-case এক জিনিস নয়। এখানে ভাগ্য বা random input-এর কোনো ব্যাপার নেই। খালি array-তে যেভাবেই n-টি append করুন, মোট খরচ O(n), এটি নিশ্চিত।",
          ),
        },
      ],
    },
    {
      id: "growth-rule",
      title: text("The growth rule makes it true", "কী নিয়মে বড় হচ্ছে, সেটিই আসল"),
      blocks: [
        {
          type: "text",
          text: text(
            "The capacity must grow by a **factor**. If it grows by a fixed number of slots, resizes stay equally frequent while each copy gets bigger. The total is then O(n²), and a single append costs O(n) even in the amortized sense.",
            "capacity বাড়াতে হবে **গুণ করে**। প্রতিবার নির্দিষ্ট কয়েকটি ঘর যোগ করলে resize আগের মতোই ঘন ঘন হয়, অথচ প্রতিটি copy আরও বড় হতে থাকে। তখন মোট খরচ O(n²), আর amortized হিসাবেও প্রতি append-এ O(n)।",
          ),
        },
        {
          type: "table",
          caption: text("Elements copied during n appends", "n-টি append-এ মোট কতটি element copy হয়"),
          headers: [text("n", "n"), text("Double each time", "প্রতিবার দ্বিগুণ"), text("Add 1,000 slots each time", "প্রতিবার ১,০০০ ঘর বেশি")],
          rows: [
            [text("10,000", "১০,০০০"), text("16,383", "১৬,৩৮৩"), text("45,000", "৪৫,০০০")],
            [text("100,000", "১,০০,০০০"), text("131,071", "১,৩১,০৭১"), text("4,950,000", "৪৯,৫০,০০০")],
            [text("1,000,000", "১০,০০,০০০"), text("1,048,575", "১০,৪৮,৫৭৫"), text("499,500,000", "৪৯,৯৫,০০,০০০")],
          ],
        },
        {
          type: "text",
          text: text(
            "The factor need not be 2. Common C++ libraries use 2 or 1.5, Java's `ArrayList` uses 1.5, and Python lists grow by about 1.125. A smaller factor wastes less memory and copies more often. Any fixed factor above 1 gives O(1) amortized.",
            "গুণক 2-ই হতে হবে, এমন নয়। প্রচলিত C++ library-গুলোতে এটি 2 বা 1.5, Java-র `ArrayList`-এ 1.5, আর Python-এর list-এ প্রায় 1.125। গুণক ছোট হলে memory কম নষ্ট হয়, তবে copy হয় বেশি বার। 1-এর চেয়ে বড় যেকোনো নির্দিষ্ট গুণকেই amortized O(1) পাওয়া যায়।",
          ),
        },
      ],
    },
    {
      id: "production",
      title: text("When the slow append hurts in production", "production-এ ধীর append কখন ভোগায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "Amortized cost is the right measure when you wait for the whole job, such as reading a file into memory. It hides the problem when someone is waiting for **one** operation.",
            "পুরো কাজ শেষ হওয়ার অপেক্ষায় থাকলে, যেমন একটি file memory-তে পড়া, amortized হিসাবই ঠিক মাপকাঠি। কিন্তু কেউ যদি **একটি** operation-এর অপেক্ষায় থাকে, এই হিসাব সমস্যাটিকে আড়াল করে।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**A deadline per step.** At 60 frames per second a game has about 16 ms per frame, and an audio callback often has less. Copying 800 MB at roughly 10 GB per second takes about 80 ms.",
              "**প্রতি ধাপে সময় বাঁধা।** সেকেন্ডে 60 frame চালালে game-এর হাতে frame-প্রতি প্রায় 16 ms, audio callback-এ অনেক সময় আরও কম। অথচ সেকেন্ডে মোটামুটি 10 GB গতিতে 800 MB copy করতেই লাগে প্রায় 80 ms।",
            ),
            text(
              "**Slowest requests.** The average response time looks fine while the unlucky request that triggers the resize is slow. If the append happens under a lock, every waiting thread is slow too.",
              "**সবচেয়ে ধীর request-গুলো।** গড় response time দেখতে ভালোই থাকে, কিন্তু যে request-এর ভাগ্যে resize পড়ে সেটি আটকে যায়। lock ধরে append করলে অপেক্ষায় থাকা সব thread-ও আটকায়।",
            ),
            text(
              "**Memory peaks.** During the copy both blocks exist. Doubling a full array needs up to three times its memory for a moment, which can kill a process running close to its limit.",
              "**হঠাৎ memory বেড়ে যাওয়া।** copy চলার সময় দুটি block-ই থাকে। ভরা array দ্বিগুণ করতে কিছুক্ষণের জন্য তার তিন গুণ পর্যন্ত memory লাগে। process সীমার কাছাকাছি থাকলে এতেই মারা পড়তে পারে।",
            ),
            text(
              "**Broken references.** This is a bug, not a delay. After a reallocation, every pointer, reference and iterator into a `std::vector` is invalid.",
              "**অকেজো reference।** এটি দেরি নয়, সরাসরি bug। নতুন block-এ চলে গেলে `std::vector`-এর ভেতরের দিকে থাকা সব pointer, reference আর iterator অচল হয়ে যায়।",
            ),
          ],
        },
        {
          type: "code",
          language: "cpp",
          title: text("An append that breaks a reference", "যে append একটি reference অচল করে দেয়"),
          code: String.raw`std::vector<int> scores = {10, 20, 30};
int& first = scores[0];

scores.push_back(40);  // may move everything to a new block
first = 99;            // undefined behavior if it did

// Later appends cannot reallocate until the size passes 1,000.
scores.reserve(1000);`,
        },
      ],
    },
    {
      id: "what-to-do",
      title: text("What you can do about it", "কী করতে পারেন"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Reserve once.** If you know or can estimate the final size, call `reserve` before the loop, outside the time-critical part.",
              "**একবারে জায়গা নিন।** শেষ পর্যন্ত কত বড় হবে জানা থাকলে বা আন্দাজ করা গেলে loop-এর আগেই, তাড়া শুরু হওয়ার আগে, `reserve` করুন।",
            ),
            text(
              "**Use a structure that does not move elements.** `std::deque` grows in separate chunks, and a fixed-size ring buffer never grows at all.",
              "**এমন structure নিন যা element সরায় না।** `std::deque` আলাদা আলাদা টুকরোয় বাড়ে, আর নির্দিষ্ট আকারের ring buffer বাড়েই না।",
            ),
            text(
              "**Store indices instead of pointers** when other code must remember an element. An index stays valid after a move.",
              "**pointer-এর বদলে index রাখুন**, যদি অন্য code-কে কোনো element মনে রাখতে হয়। array অন্য জায়গায় গেলেও index ঠিক থাকে।",
            ),
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("Do not reserve one more slot in every loop", "loop-এর ভেতরে এক ঘর করে reserve করবেন না"),
          text: text(
            "Calling `reserve(v.size() + 1)` before each append can force the capacity to grow by exactly one. That replaces doubling with a fixed step and brings back O(n) per append.",
            "প্রতি append-এর আগে `reserve(v.size() + 1)` ডাকলে capacity হয়তো ঠিক এক ঘর করেই বাড়বে। তখন দ্বিগুণ হওয়ার নিয়মটি আর খাটে না, প্রতি append আবার O(n) হয়ে যায়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Doubling makes big copies rare: fewer than 2n copies in n appends.",
      "দ্বিগুণ করলে বড় copy কম ঘটে: n-টি append-এ 2n-এরও কম copy।",
    ),
    text(
      "Amortized O(1) bounds the total. One append can still take O(n).",
      "Amortized O(1) মোট খরচের সীমা। আলাদা একটি append তখনও O(n) হতে পারে।",
    ),
    text(
      "Growing by a fixed amount is O(n) per append, however large the amount is.",
      "নির্দিষ্ট পরিমাণ করে বাড়ালে প্রতি append-এ O(n) লাগে, পরিমাণটি যত বড়ই হোক।",
    ),
    text(
      "Think about the slow append when you have a deadline per operation, a very large array, or pointers into it.",
      "ধীর append নিয়ে ভাবুন তিন ক্ষেত্রে: প্রতিটি কাজের সময় বাঁধা, array খুব বড়, অথবা ভেতরে pointer ধরে রাখা আছে।",
    ),
  ],
  references: cite("mit-6046-amortization", "ods-arraystack", "wiki-dynarray", "cppref-vector-pushback", "erickson-amortized"),
};
