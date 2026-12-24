import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, stack, text, trace, vars } from "../builders";

interface Entry {
  value: number;
  /** The smallest value from the bottom of the stack up to this entry. */
  minimum: number;
}

/** Draws every entry as its value with the minimum written beside it. */
function entriesPanel(entries: readonly Entry[], mark?: Mark): PanelInput {
  return {
    kind: "stack",
    label: text("Stack: value and minimum so far", "stack: মান আর এ পর্যন্ত minimum"),
    items: entries.map(({ value, minimum }, at) => ({
      value: String(value),
      note: `min ${minimum}`,
      ...(mark && at === entries.length - 1 && { mark }),
    })),
  };
}

/** Runs pushes (numbers) and pops on a stack whose entries carry their minimum. */
function recordEntries(operations: readonly (number | "pop")[]): FrameInput[] {
  const entries: Entry[] = [];
  const state = (before?: Entry) => {
    const now = entries.at(-1);
    const changed = now?.minimum !== before?.minimum;
    return vars({ getMin: now?.minimum ?? "–", top: now?.value ?? "–" }, now && changed ? ["getMin"] : []);
  };
  const frames = [
    frame(
      text("An empty stack", "খালি stack"),
      text(
        "There is no value yet, so there is no top and no minimum either.",
        "এখনো কোনো মান নেই, তাই top-ও নেই, minimum-ও নেই।",
      ),
      [entriesPanel(entries), state()],
    ),
  ];

  for (const operation of operations) {
    const before = entries.at(-1);
    if (operation !== "pop") {
      const minimum = before ? Math.min(operation, before.minimum) : operation;
      entries.push({ value: operation, minimum });
      frames.push(
        frame(
          text(`push(${operation})`, `push(${operation})`),
          before === undefined
            ? text(
                `${operation} is the only value, so it is also the minimum. The entry stores both.`,
                `${operation} একাই আছে, তাই minimum-ও সে-ই। entry-তে দুটিই লেখা থাকে।`,
              )
            : operation < before.minimum
              ? text(
                  `${operation} is smaller than the old minimum ${before.minimum}, so the new entry stores ${operation} as its minimum.`,
                  `আগের minimum ছিল ${before.minimum}, ${operation} তার চেয়ে ছোট। তাই নতুন entry-তে minimum লেখা হলো ${operation}।`,
                )
              : operation === before.minimum
                ? text(
                    `Another ${operation}. The minimum stays ${minimum}, and this entry stores its own copy of it.`,
                    `আরেকটি ${operation} এল। minimum ${minimum}-ই থাকে, আর এই entry-ও সেটি নিজের কাছে লিখে রাখে।`,
                  )
                : text(
                    `${operation} is larger than the minimum ${minimum}. The new entry copies ${minimum} from the entry below it.`,
                    `minimum ${minimum}-এর চেয়ে ${operation} বড়। তাই নতুন entry নিচের entry থেকে ${minimum}-ই টুকে নেয়।`,
                  ),
          [entriesPanel(entries, "active"), state(before)],
        ),
      );
      continue;
    }

    if (before === undefined) {
      frames.push(
        frame(
          text("pop() on an empty stack", "খালি stack-এ pop()"),
          text(
            "There is nothing to remove. We throw an exception instead of failing silently, and the stack stays empty.",
            "সরানোর মতো কিছু নেই। চুপচাপ ভুল না করে আমরা exception দিই, stack খালিই থাকে।",
          ),
          [entriesPanel(entries), state()],
          "error",
        ),
      );
      continue;
    }

    entries.pop();
    const now = entries.at(-1);
    frames.push(
      frame(
        text("pop()", "pop()"),
        now === undefined
          ? text(
              `${before.value} leaves and takes its minimum with it. The stack is empty again.`,
              `${before.value} চলে গেল, সঙ্গে গেল তার লেখা minimum। stack আবার খালি।`,
            )
          : now.minimum === before.minimum
            ? text(
                `${before.value} leaves. The entry below says the minimum is still ${now.minimum}. Nothing has to be searched.`,
                `${before.value} চলে গেল। নিচের entry বলছে, minimum এখনো ${now.minimum}। কিছুই খুঁজতে হলো না।`,
              )
            : text(
                `${before.value} leaves. The entry below was written before it arrived, and it says ${now.minimum}. The old minimum is back at once.`,
                `${before.value} চলে গেল। নিচের entry লেখা হয়েছিল সে আসার আগে, সেখানে আছে ${now.minimum}। আগের minimum সঙ্গে সঙ্গে ফিরে এল।`,
              ),
        [entriesPanel(entries, "window"), state(before)],
      ),
    );
  }
  return frames;
}

/** Runs the version with a second stack that forgets to store equal minimums. */
function recordStrictBug(): FrameInput[] {
  const values: number[] = [];
  const minimums: number[] = [];
  const panels = (mark: Mark, markMinimum: boolean) => [
    stack(text("Values", "সব মান"), values, { [mark]: [values.length - 1] }),
    stack(text("Minimums", "minimum-গুলো"), minimums, markMinimum ? { [mark]: [minimums.length - 1] } : {}),
    vars({ getMin: minimums.at(-1) ?? "–" }),
  ];

  const frames: FrameInput[] = [];
  for (const value of [5, 3, 3]) {
    const smallest = minimums.at(-1);
    const isNew = smallest === undefined || value < smallest;
    values.push(value);
    if (isNew) minimums.push(value);
    frames.push(
      frame(
        text(`push(${value})`, `push(${value})`),
        isNew
          ? text(
              `${value} is the smallest value so far, so it also goes onto the second stack.`,
              `এ পর্যন্ত সবচেয়ে ছোট ${value}, তাই দ্বিতীয় stack-এও রাখা হলো।`,
            )
          : text(
              `This version stores a value only when it is strictly smaller. ${value} < ${smallest} is false, so the second ${value} is not recorded.`,
              `এই version-এ নতুন মানটি আগের minimum-এর চেয়ে ছোট হলে তবেই রাখা হয়। ${value} < ${smallest} সত্য নয়, তাই দ্বিতীয় ${value}-এর কথা কোথাও লেখা রইল না।`,
            ),
        panels("active", isNew),
      ),
    );
  }

  const removed = values.pop();
  if (removed === minimums.at(-1)) minimums.pop();
  frames.push(
    frame(
      text("pop() breaks it", "pop() করতেই ভুল"),
      text(
        `We pop ${removed}. It equals the top of the second stack, so that one is popped too. Now getMin says ${minimums.at(-1)}, although a ${values.at(-1)} is still in the stack.`,
        `${removed} সরালাম। দ্বিতীয় stack-এর উপরেও ${removed}, তাই সেটিও সরে গেল। এখন getMin বলছে ${minimums.at(-1)}, অথচ stack-এ একটি ${values.at(-1)} রয়েই গেছে।`,
      ),
      panels("warn", true),
      "error",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Store two things in every stack entry: the value, and the smallest value from the bottom up to that entry. On `push`, the new minimum is the smaller of the new value and the minimum in the current top entry. `getMin` reads it from the top entry, and `pop` needs no repair work, because the entry below already holds the older minimum. Every operation touches only the top, so it takes O(1) time, with O(n) extra space. On an empty stack I would let `pop`, `top` and `getMin` throw an exception, because returning a number such as -1 could be mistaken for real data.",
    "প্রতিটি stack entry-তে দুটি জিনিস রাখব: মানটি, আর একদম নিচ থেকে ওই entry পর্যন্ত সবচেয়ে ছোট মান। `push`-এর সময় নতুন মান আর এখনকার top entry-র minimum, এই দুটির ছোটটিই নতুন minimum। `getMin` সেটি top entry থেকেই পড়ে নেয়। `pop`-এর পরে কিছু ঠিকঠাক করতে হয় না, কারণ নিচের entry-তে আগের minimum লেখাই আছে। প্রতিটি কাজ শুধু top-এ হয়, তাই সময় O(1), বাড়তি space O(n)। stack খালি থাকলে `pop`, `top` আর `getMin` exception দেবে। -1-এর মতো কিছু return করলে সেটিকে আসল মান বলে ভুল হতে পারে।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "An ordinary stack already gives you `push`, `pop` and `top` in O(1). The new part is `getMin`: it must know the smallest value in the stack at any moment, without looking through the stack.",
            "সাধারণ stack-এ `push`, `pop` আর `top` এমনিতেই O(1)। নতুন অংশ `getMin`: stack-এ এই মুহূর্তে সবচেয়ে ছোট মান কোনটি, তা বলতে হবে পুরো stack না ঘেঁটেই।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Pop is the hard part.** Remembering the smallest value while pushing is easy. The trouble starts when that value is popped and you need the one that was smallest before it.",
              "**আসল ঝামেলা pop-এ।** push করতে করতে সবচেয়ে ছোটটি মনে রাখা সহজ। মুশকিল হয় যখন সেটিই pop হয়ে যায়, আর জানতে হয় তার আগে সবচেয়ে ছোট কে ছিল।",
            ),
            text(
              "**Equal minimums.** The smallest value can appear several times. Removing one copy must not make the others disappear.",
              "**একই minimum একাধিকবার।** সবচেয়ে ছোট মানটি কয়েকবার থাকতে পারে। একটি কপি সরালে বাকিগুলোর হিসাব যেন হারিয়ে না যায়।",
            ),
            text(
              "**The empty stack is yours to define.** The question asks you to decide what happens, so say it before you write code.",
              "**খালি stack-এ কী হবে, আপনিই ঠিক করবেন।** প্রশ্নে সেটিই চাওয়া হয়েছে। তাই code লেখার আগেই মুখে বলে নিন।",
            ),
          ],
        },
        {
          type: "example",
          input: "push 5, push 3, getMin, pop, getMin",
          output: "3, then 5",
          text: text(
            "While 3 is in the stack it is the minimum. After it is popped, the answer must go back to 5.",
            "3 যতক্ষণ আছে, minimum সে-ই। সেটি pop হওয়ার পর উত্তরকে আবার 5-এ ফিরতে হবে।",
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
              title: text("Try one variable first", "আগে একটি variable দিয়ে চেষ্টা করুন"),
              text: text(
                "Keep a single `minimum` and update it on every push. It works until the minimum itself is popped. Then you must scan the whole stack for the next smallest value, which is O(n).",
                "একটিই `minimum` রাখুন, আর প্রতি push-এ সেটি ঠিক করে নিন। চলবে, যতক্ষণ না minimum নিজেই pop হয়। তখন পরের ছোট মানটি বের করতে পুরো stack ঘাঁটতে হবে, অর্থাৎ O(n)।",
              ),
            },
            {
              title: text("Notice what a stack never changes", "stack-এ কোন জিনিসটি বদলায় না, খেয়াল করুন"),
              text: text(
                "As long as an entry is in the stack, nothing below it can change. So the minimum from the bottom up to that entry is fixed at the moment you push it. You can work it out once and write it down.",
                "একটি entry যতক্ষণ stack-এ আছে, তার নিচের কিছুই বদলাতে পারে না। তাই একদম নিচ থেকে ওই entry পর্যন্ত minimum কত, তা push করার মুহূর্তেই ঠিক হয়ে যায়। একবার হিসাব করে লিখে রাখলেই হলো।",
              ),
            },
            {
              title: text("Store the minimum with the value", "মানের সঙ্গে minimum-ও রাখুন"),
              text: text(
                "On push, compare the new value only with the minimum in the entry that was on top. On pop, both numbers leave together, and the entry below shows the right minimum. Equal values need no special rule, because every entry has its own copy.",
                "push-এর সময় নতুন মানটি মেলান শুধু তখনকার top entry-র minimum-এর সঙ্গে। pop করলে দুটি সংখ্যা একসঙ্গেই যায়, আর নিচের entry-তে ঠিক minimum-টি লেখাই থাকে। একই মান বারবার এলেও আলাদা নিয়ম লাগে না, কারণ প্রতিটি entry-র নিজের কপি আছে।",
              ),
            },
            {
              title: text("Define the empty stack", "খালি stack-এর নিয়ম ঠিক করুন"),
              text: text(
                "Here `pop`, `top` and `getMin` throw `std::out_of_range`. Calling them on an empty stack is a mistake in the calling code, and an exception shows it where it happens. An `empty()` function lets callers check first. If empty is a normal situation in your program, returning `std::optional<int>` is a good alternative.",
                "এখানে `pop`, `top` আর `getMin` দেবে `std::out_of_range`। খালি stack-এ এগুলো ডাকা মানে যে ডাকছে তার code-এই ভুল, আর exception ভুলটি ঠিক জায়গাতেই ধরিয়ে দেয়। আগে দেখে নেওয়ার জন্য `empty()` থাকছে। আপনার program-এ stack খালি থাকাটা স্বাভাবিক ঘটনা হলে `std::optional<int>` return করাও ভালো উপায়।",
              ),
            },
          ],
        },
        trace(
          text("Every entry remembers its own minimum", "প্রতিটি entry নিজের minimum মনে রাখে"),
          {
            active: text("just pushed or updated", "এইমাত্র রাখা হলো বা বদলাল"),
            window: text("on top after the pop", "pop-এর পর এটিই সবার উপরে"),
            warn: text("no longer in agreement", "এখানে হিসাব মিলছে না"),
          },
          [
            {
              id: "duplicates",
              label: text("With an equal minimum", "একই minimum দুবার"),
              frames: recordEntries([5, 3, 7, 3, "pop", "pop", "pop"]),
            },
            {
              id: "empty",
              label: text("Popping until it is empty", "খালি হওয়ার পরও pop"),
              frames: recordEntries([4, "pop", "pop"]),
            },
            {
              id: "strict-bug",
              label: text("A common bug: two stacks and <", "পরিচিত ভুল: দুই stack আর <"),
              frames: recordStrictBug(),
            },
          ],
        ),
        {
          type: "analogy",
          scene: "plates",
          title: text("Notes on a pile of plates", "থালার গাদায় চিরকুট"),
          text: text(
            "Each plate has a price. Before you put a plate on the pile, you stick a note on it with the lowest price from the bottom of the pile up to this plate. To know the lowest price in the pile, you only read the top note.",
            "প্রতিটি থালার একটি দাম আছে। গাদায় থালা রাখার আগে তার গায়ে একটি চিরকুট লাগান: একদম নিচ থেকে এই থালা পর্যন্ত সবচেয়ে কম দাম কত। এরপর পুরো গাদার সবচেয়ে কম দাম জানতে শুধু উপরের চিরকুটটি পড়লেই চলে।",
          ),
          pairs: [
            {
              real: text("The price of a plate", "থালার দাম"),
              concept: text("The value", "মান"),
              why: text("It is what `top` returns.", "`top` এটিই return করে।"),
            },
            {
              real: text("The note on the plate", "থালার গায়ের চিরকুট"),
              concept: text("The stored minimum", "লিখে রাখা minimum"),
              why: text(
                "It is written once, using only the note on the plate below.",
                "একবারই লেখা হয়, শুধু নিচের থালার চিরকুট দেখে।",
              ),
            },
            {
              real: text("Taking the top plate away", "উপরের থালা তুলে নেওয়া"),
              concept: text("`pop`", "`pop`"),
              why: text(
                "The note leaves with the plate, and the note below is still correct.",
                "থালার সঙ্গে চিরকুটও যায়, আর নিচের চিরকুট তখনো ঠিক।",
              ),
            },
          ],
          limit: text(
            "With real plates you could pull one out of the middle, and the notes above it might become wrong. A stack does not allow that, and the idea depends on it.",
            "বাস্তবে মাঝখান থেকেও একটি থালা টেনে বের করা যায়, তখন উপরের চিরকুটগুলো ভুল হয়ে যেতে পারে। stack-এ সেই সুযোগ নেই, আর পুরো কৌশলটি এর ওপরই দাঁড়িয়ে।",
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
              "**Empty stack:** never return a special number such as -1. It could be a real value in the stack, and the caller cannot tell the difference.",
              "**খালি stack:** -1-এর মতো বিশেষ কোনো সংখ্যা return করবেন না। stack-এ সত্যিই -1 থাকতে পারে, তখন দুটির তফাত করা যাবে না।",
            ),
            text(
              "**Duplicate minimum with two stacks:** many solutions keep a second stack that holds only new minimums. There you must also store equal values, so the test is `<=`, not `<`.",
              "**দুই stack-এর সমাধানে একই minimum:** অনেকে দ্বিতীয় একটি stack-এ শুধু নতুন minimum-গুলো রাখেন। সেখানে সমান মানও রাখতে হবে, অর্থাৎ শর্তটি `<=`, `<` নয়।",
            ),
            text(
              "**First push after the stack became empty:** there is no entry to compare with, so the new value is the minimum. An old minimum must not survive.",
              "**খালি হয়ে যাওয়ার পর প্রথম push:** তুলনা করার মতো entry নেই, তাই নতুন মানটিই minimum। আগের কোনো minimum যেন রয়ে না যায়।",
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
          type: "text",
          text: text(
            "All rows describe one operation on a stack of n values. Space is what each version needs on top of the values themselves.",
            "প্রতিটি সারিতে আছে n-টি মানের stack-এ একটি operation-এর খরচ। space বলতে মানগুলো বাদে বাড়তি যতটুকু লাগে।",
          ),
        },
        {
          type: "complexity",
          rows: [
            {
              approach: text("Minimum stored in every entry", "প্রতিটি entry-তে minimum"),
              time: "O(1)",
              space: "O(n)",
              why: text(
                "Each operation reads or writes only the top entry. With a `std::vector` underneath, `push` is amortized O(1): now and then the vector moves to a larger block, which takes O(n) once. If every single push must be O(1), use linked nodes instead.",
                "প্রতিটি operation শুধু top entry-তেই হাত দেয়। ভেতরে `std::vector` থাকলে `push` হয় amortized O(1): মাঝে মাঝে vector-কে বড় জায়গায় সরতে হয়, সেই একবারে O(n) লাগে। প্রতিটি push-ই আলাদাভাবে O(1) হতে হলে linked node ব্যবহার করুন।",
              ),
              chosen: true,
            },
            {
              approach: text("Second stack for new minimums", "নতুন minimum-এর জন্য দ্বিতীয় stack"),
              time: "O(1)",
              space: "O(n) worst case",
              why: text(
                "It saves memory when new minimums are rare, but in a falling sequence such as 5, 4, 3 every value goes onto both stacks.",
                "নতুন minimum কম এলে memory বাঁচে। তবে 5, 4, 3-এর মতো কমতে থাকা মান এলে সবগুলোই দুই stack-এ যায়।",
              ),
            },
            {
              approach: text("One variable, values stored in coded form", "একটি variable, মান রাখা হয় সাংকেতিকভাবে"),
              time: "O(1)",
              space: "O(1)",
              why: text(
                "When a new minimum x arrives, the stack holds 2x minus the old minimum, from which the old one can be restored. It is clever, harder to read, and the calculation can overflow an `int`.",
                "নতুন minimum x এলে stack-এ রাখা হয় 2x থেকে আগের minimum বাদ দেওয়া ফল, পরে সেখান থেকেই আগেরটি ফিরে পাওয়া যায়। বুদ্ধিটা ভালো, তবে code পড়া কঠিন, আর হিসাবটি `int`-এ overflow করতে পারে।",
              ),
            },
            {
              approach: text("One variable, scan when it is popped", "একটি variable, pop হলে আবার খোঁজা"),
              time: "O(n) worst-case pop",
              space: "O(1)",
              why: text(
                "Popping the minimum forces a search through everything that is left.",
                "minimum pop হলেই যা বাকি আছে, সব দেখে নতুনটি খুঁজতে হয়।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Nothing below an entry changes while it is in the stack, so you can store facts about that part with the entry.",
      "একটি entry stack-এ থাকা অবস্থায় তার নিচের কিছু বদলায় না। তাই নিচের অংশের হিসাব ওই entry-তেই লিখে রাখা যায়।",
    ),
    text(
      "Popping brings back the old minimum without any work.",
      "pop করলে আগের minimum আপনা থেকেই ফিরে আসে।",
    ),
    text(
      "If you keep a separate stack of minimums, store equal values too.",
      "minimum-এর জন্য আলাদা stack রাখলে সমান মানও তাতে রাখুন।",
    ),
    text(
      "Say what happens on an empty stack. An exception or an optional is safer than a special number.",
      "খালি stack-এ কী হবে, স্পষ্ট করে বলুন। বিশেষ কোনো সংখ্যার চেয়ে exception বা optional নিরাপদ।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <vector>

class MinStack {
public:
    void push(int value) {
        const int minimum = entries_.empty() ? value : std::min(value, entries_.back().minimum);
        entries_.push_back({value, minimum});
    }

    // pop, top and getMin throw std::out_of_range when the stack is empty.
    void pop() {
        requireNotEmpty();
        entries_.pop_back();
    }

    int top() const {
        requireNotEmpty();
        return entries_.back().value;
    }

    int getMin() const {
        requireNotEmpty();
        return entries_.back().minimum;
    }

    bool empty() const { return entries_.empty(); }

private:
    struct Entry {
        int value;
        int minimum;  // The smallest value from the bottom up to this entry.
    };

    void requireNotEmpty() const {
        if (entries_.empty()) {
            throw std::out_of_range("the stack is empty");
        }
    }

    std::vector<Entry> entries_;
};

int main() {
    MinStack stack;
    stack.push(5);
    stack.push(3);
    stack.push(3);
    std::cout << "min " << stack.getMin() << "\n";  // min 3
    stack.pop();
    std::cout << "min " << stack.getMin() << "\n";  // min 3, the other 3 is still there
    stack.pop();
    std::cout << "min " << stack.getMin() << "\n";  // min 5
    stack.pop();

    try {
        stack.pop();
    } catch (const std::out_of_range& error) {
        std::cout << "error: " << error.what() << "\n";  // error: the stack is empty
    }
    return 0;
}
`,
    notes: [
      text(
        "One vector of small structs keeps the value and its minimum together, so they cannot get out of step the way two separate stacks can.",
        "একটি vector-এ ছোট ছোট struct, তাই মান আর তার minimum সবসময় একসঙ্গে থাকে। আলাদা দুটি stack-এর মতো একটির সঙ্গে আরেকটির গরমিল হওয়ার সুযোগ নেই।",
      ),
      text(
        "`pop` returns nothing, like `std::stack`. Read `top` first if you need the value. If your interviewer wants the value back, say so in the definition.",
        "`std::stack`-এর মতো এখানেও `pop` কিছু return করে না। মানটি দরকার হলে আগে `top` পড়ে নিন। interviewer যদি চান `pop` মানটিও return করুক, শুরুতেই সেভাবে ঠিক করে নিন।",
      ),
      text(
        "The standard `std::stack` does not check for empty. Calling its `top` or `pop` then is undefined behavior, which is why this class checks itself.",
        "standard `std::stack` নিজে থেকে দেখে না stack খালি কি না। তখন তার `top` বা `pop` ডাকলে undefined behavior হয়। এই class তাই নিজেই check করে।",
      ),
    ],
  },
  references: cite("cpalgo-stackqueue-min", "gfg-minstack", "algs4-stacks-queues", "ods-arraystack", "cppref-vector-pushback"),
};
