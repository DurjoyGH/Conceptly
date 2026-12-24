import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, queue, stack, text, trace, vars } from "../builders";

const listOf = (items: readonly string[]) => (items.length === 0 ? "–" : items.join(" "));

/** Adds A, B and C to a stack and a queue, then empties both. */
function recordOrder(): FrameInput[] {
  const inStack: string[] = [];
  const inQueue: string[] = [];
  const fromStack: string[] = [];
  const fromQueue: string[] = [];
  const panels = (added?: string) => [
    stack("Stack", inStack, added ? { active: [inStack.length - 1] } : {}),
    queue("Queue", inQueue, added ? { active: [inQueue.length - 1] } : {}),
    vars({ "stack out": listOf(fromStack), "queue out": listOf(fromQueue) }, added ? [] : ["stack out", "queue out"]),
  ];

  const frames: FrameInput[] = [];
  const add = (item: string, body: LocalizedText) => {
    inStack.push(item);
    inQueue.push(item);
    frames.push(frame(text(`Add ${item}`, `${item} যোগ করি`), body, panels(item)));
  };
  add(
    "A",
    text(
      "A goes into both. With one item inside, a stack and a queue look the same.",
      "A দুটিতেই ঢুকল। ভেতরে একটিমাত্র জিনিস থাকলে stack আর queue-র মধ্যে কোনো তফাত নেই।",
    ),
  );
  add(
    "B",
    text(
      "B lands on top of the stack and at the back of the queue. In both, a new item always joins at one fixed end.",
      "B বসল stack-এর উপরে, আর queue-র পেছনে। দুটিতেই নতুন জিনিস সবসময় নির্দিষ্ট এক মাথায় বসে।",
    ),
  );
  add(
    "C",
    text(
      "C joins the same way. Now look at A: it is at the bottom of the stack, but at the front of the queue.",
      "C-ও একইভাবে বসল। এবার A-কে দেখুন: stack-এ সে সবার নিচে, অথচ queue-তে সবার সামনে।",
    ),
  );
  while (inStack.length > 0 && inQueue.length > 0) {
    const top = inStack.pop() ?? "";
    const front = inQueue.shift() ?? "";
    fromStack.push(top);
    fromQueue.push(front);
    const isLast = inStack.length === 0;
    frames.push(
      frame(
        top === front
          ? text(`Remove one: both give ${top}`, `একটি করে বের করি: দুটিই দিল ${top}`)
          : text(`Remove one: stack ${top}, queue ${front}`, `একটি করে বের করি: stack ${top}, queue ${front}`),
        isLast
          ? text(
              `The stack returned ${listOf(fromStack)}, the reverse of how they came in. The queue returned ${listOf(fromQueue)}, the same order.`,
              `stack ফেরত দিল ${listOf(fromStack)}, মানে ঢোকার উল্টো ক্রমে। queue দিল ${listOf(fromQueue)}, যে ক্রমে ঢুকেছিল ঠিক সেই ক্রমে।`,
            )
          : top === front
            ? text(
                `Both give ${top} this time, but for different reasons. It is the newest one left in the stack and the oldest one left in the queue.`,
                `এবার দুটিই দিল ${top}, তবে কারণ আলাদা। stack-এ যা আছে তার মধ্যে এটি সবচেয়ে নতুন, আর queue-তে সবচেয়ে পুরোনো।`,
              )
            : text(
                `The stack gives back the newest item, ${top}. The queue gives back the oldest item, ${front}.`,
                `stack দিল সবচেয়ে নতুনটি, ${top}। queue দিল সবচেয়ে পুরোনোটি, ${front}।`,
              ),
        panels(),
        isLast ? "success" : undefined,
      ),
    );
  }
  return frames;
}

/** One job is finished and one new job arrives in every round. The first job shows the difference. */
function recordArrivals(): FrameInput[] {
  const inStack = ["J1", "J2"];
  const inQueue = ["J1", "J2"];
  const fromStack: string[] = [];
  const fromQueue: string[] = [];
  const panels = () => [
    stack("Stack", inStack, { warn: [inStack.indexOf("J1")] }),
    queue("Queue", inQueue, { warn: [inQueue.indexOf("J1")] }),
    vars({ "stack done": listOf(fromStack), "queue done": listOf(fromQueue) }, ["stack done", "queue done"]),
  ];
  const frames = [
    frame(
      text("Two jobs are waiting", "দুটি কাজ অপেক্ষায়"),
      text(
        "J1 came first. In each round a worker finishes one job, and then one new job arrives.",
        "J1 আগে এসেছে। প্রতি দফায় worker একটি কাজ শেষ করবে, তারপর নতুন একটি কাজ আসবে।",
      ),
      panels(),
    ),
  ];
  for (let round = 1; round <= 4; round += 1) {
    const newest = inStack.pop() ?? "";
    const oldest = inQueue.shift() ?? "";
    fromStack.push(newest);
    fromQueue.push(oldest);
    const arriving = `J${round + 2}`;
    inStack.push(arriving);
    inQueue.push(arriving);
    const body = () => {
      if (round === 1) {
        return text(
          `The queue serves ${oldest}, the oldest. The stack serves ${newest}, so J1 stays at the bottom. Then ${arriving} arrives.`,
          `queue সবচেয়ে পুরোনো ${oldest}-কে নিল। stack নিল ${newest}-কে, তাই J1 নিচেই রয়ে গেল। এরপর এল ${arriving}।`,
        );
      }
      if (round === 4) {
        return text(
          `After four rounds the stack still has not touched J1. While new jobs keep coming, it may wait forever. This is called starvation.`,
          `চার দফা পরেও stack J1-কে ছোঁয়নি। নতুন কাজ আসতে থাকলে সে হয়তো কোনোদিনই সুযোগ পাবে না। একে বলে starvation।`,
        );
      }
      return text(
        `The stack takes ${newest}, which only just arrived. The queue takes ${oldest}, which has waited longest. Then ${arriving} arrives.`,
        `stack নিল ${newest}-কে, যে মাত্রই এসেছে। queue নিল ${oldest}-কে, যে সবচেয়ে বেশি সময় অপেক্ষা করেছে। এরপর এল ${arriving}।`,
      );
    };
    frames.push(frame(text(`Round ${round}`, `দফা ${round}`), body(), panels(), round === 4 ? "error" : undefined));
  }
  return frames;
}

/** Types three letters, undoes two of them, redoes one and types again. */
function recordUndo(): FrameInput[] {
  const undo: string[] = [];
  const redo: string[] = [];
  let document = "";
  const panels = (marks: { undo?: boolean; redo?: boolean }) => [
    stack("Undo", undo, marks.undo ? { active: [undo.length - 1] } : {}),
    stack("Redo", redo, marks.redo ? { active: [redo.length - 1] } : {}),
    vars({ document: document || "–" }, ["document"]),
  ];
  const frames: FrameInput[] = [];

  const type = (letter: string, body: LocalizedText, tone?: FrameInput["tone"]) => {
    document += letter;
    undo.push(`+${letter}`);
    redo.length = 0;
    frames.push(frame(text(`Type ${letter}`, `${letter} লিখি`), body, panels({ undo: true }), tone));
  };
  const undoLast = (body: LocalizedText) => {
    const change = undo.pop();
    if (!change) return;
    document = document.slice(0, -1);
    redo.push(change);
    frames.push(frame(text(`Undo ${change}`, `${change} undo করি`), body, panels({ redo: true })));
  };
  const redoLast = (body: LocalizedText) => {
    const change = redo.pop();
    if (!change) return;
    document += change.slice(1);
    undo.push(change);
    frames.push(frame(text(`Redo ${change}`, `${change} redo করি`), body, panels({ undo: true })));
  };

  type(
    "c",
    text(
      "Every change is pushed onto the undo stack. Here “+c” means that c was added.",
      "প্রতিটি পরিবর্তন undo stack-এ push হয়। “+c” মানে c যোগ করা হয়েছে।",
    ),
  );
  type("a", text("The next change goes on top of the previous one.", "পরের পরিবর্তনটি বসে আগেরটির উপরে।"));
  type(
    "r",
    text(
      "The document says “car”. The top of the stack is the change the user expects to undo first.",
      "document-এ এখন “car”। undo চাপলে user যে পরিবর্তনটি আগে ফেরত নিতে চাইবেন, সেটিই আছে সবার উপরে।",
    ),
  );
  undoLast(
    text(
      "Pop the newest change, reverse it, and push it onto the redo stack in case the user wants it back.",
      "সবচেয়ে নতুন পরিবর্তনটি pop করে উল্টে দিই। user আবার ফেরত চাইতে পারেন, তাই সেটি redo stack-এ রাখি।",
    ),
  );
  undoLast(
    text(
      "The same step again. The changes come back in reverse order, which is exactly what a stack does.",
      "আবার একই কাজ। পরিবর্তনগুলো ফিরছে উল্টো ক্রমে, আর stack ঠিক এটাই করে।",
    ),
  );
  redoLast(
    text(
      "Redo takes the last thing that was undone. Two stacks move changes back and forth between them.",
      "সবশেষে যেটি undo হয়েছিল, redo সেটিই ফিরিয়ে আনে। পরিবর্তনগুলো দুই stack-এর মধ্যে যাওয়া-আসা করে।",
    ),
  );
  type(
    "t",
    text(
      "A new change clears the redo stack, because the old “+r” no longer fits this document.",
      "নতুন কিছু লিখলে redo stack খালি করে দিই। কারণ পুরোনো “+r” এই document-এর সঙ্গে আর মেলে না।",
    ),
    "success",
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Both hold items and let you add one or remove one. They differ in which item leaves. A stack is last in, first out (LIFO): you add and remove at the same end, the top. A queue is first in, first out (FIFO): you add at the back and remove from the front. A text editor uses a stack for undo, because the latest change must be reversed first. A web app uses a queue for background jobs such as sending emails, because the job that has waited longest should start first.",
    "দুটিতেই জিনিস রাখা যায়, আবার বের করা যায়। তফাত হলো কোনটি আগে বের হবে। stack-এ যে সবার শেষে ঢোকে, সে-ই আগে বের হয় (LIFO): যোগ আর বাদ দুটিই হয় এক মাথায়, উপরে। queue-তে যে আগে ঢোকে, সে-ই আগে বের হয় (FIFO): যোগ হয় পেছনে, বাদ যায় সামনে থেকে। text editor-এর undo-তে লাগে stack, কারণ সবশেষ পরিবর্তনটিই আগে ফেরাতে হয়। আর email পাঠানোর মতো background job-এর জন্য web app ব্যবহার করে queue, কারণ যে কাজ সবচেয়ে বেশি সময় অপেক্ষায় আছে, তারই আগে শুরু হওয়া উচিত।",
  ),
  sections: [
    {
      id: "difference",
      title: text("The one real difference", "আসল পার্থক্য একটিই"),
      blocks: [
        {
          type: "text",
          text: text(
            "A stack and a queue are both **restricted lists**. You cannot reach into the middle. The restriction is useful: anyone reading the code knows exactly which item comes out next.",
            "stack আর queue দুটিই আসলে **নিয়মে বাঁধা list**। মাঝখান থেকে কিছু নেওয়া যায় না। এই নিয়মটাই কাজের: code পড়লেই বোঝা যায়, এরপর ঠিক কোন জিনিসটি বের হবে।",
          ),
        },
        trace(
          text("The same operations on a stack and a queue", "stack আর queue-তে একই কাজ"),
          {
            active: text("changed in this step", "এই ধাপে বদলেছে"),
            warn: text("J1, the job that came first", "J1, যে কাজটি সবার আগে এসেছে"),
          },
          [
            { id: "order", label: text("Add three, remove three", "তিনটি ঢোকাই, তিনটি বের করি"), frames: recordOrder() },
            { id: "arrivals", label: text("New jobs keep arriving", "নতুন কাজ আসতেই থাকে"), frames: recordArrivals() },
          ],
        ),
        {
          type: "table",
          caption: text("Stack and queue compared", "stack আর queue-র তুলনা"),
          headers: [text("Question", "বিষয়"), text("Stack", "Stack"), text("Queue", "Queue")],
          rows: [
            [text("Which item leaves?", "কোনটি বের হয়?"), text("The newest (LIFO)", "সবচেয়ে নতুনটি (LIFO)"), text("The oldest (FIFO)", "সবচেয়ে পুরোনোটি (FIFO)")],
            [text("Where do you add?", "যোগ হয় কোথায়?"), text("On top: push", "উপরে: push"), text("At the back: enqueue", "পেছনে: enqueue")],
            [text("Where do you remove?", "বের হয় কোথা থেকে?"), text("From the top: pop", "উপর থেকে: pop"), text("From the front: dequeue", "সামনে থেকে: dequeue")],
            [text("Cost of adding and removing", "যোগ ও বাদ দেওয়ার খরচ"), text("O(1)", "O(1)"), text("O(1)", "O(1)")],
            [text("Graph search that uses it", "কোন graph search-এ লাগে"), text("Depth-first search", "Depth-first search"), text("Breadth-first search", "Breadth-first search")],
          ],
        },
      ],
    },
    {
      id: "stack-use",
      title: text("A real stack: undo in an editor", "বাস্তবে stack: editor-এর undo"),
      blocks: [
        {
          type: "text",
          text: text(
            "Pressing undo must reverse the most recent change, then the one before it. That is LIFO, so the editor pushes each change onto a stack. A second stack holds what was undone, so it can be redone.",
            "undo চাপলে সবার আগে ফেরাতে হবে সবশেষ পরিবর্তনটি, তারপর তার আগেরটি। এটাই LIFO। তাই editor প্রতিটি পরিবর্তন একটি stack-এ push করে। যা undo হলো, তা থাকে দ্বিতীয় একটি stack-এ, যাতে redo করা যায়।",
          ),
        },
        trace(
          text("Undo and redo with two stacks", "দুটি stack দিয়ে undo আর redo"),
          { active: text("changed in this step", "এই ধাপে বদলেছে") },
          [{ id: "undo", label: text("Typing and undoing", "লেখা ও undo"), frames: recordUndo() }],
        ),
        {
          type: "text",
          text: text(
            "The stack you use every day is the **call stack**. When a function calls another one, the inner call must finish first, so the program keeps their local variables and return addresses in LIFO order.",
            "আরেকটি stack আপনি প্রতিদিনই ব্যবহার করেন, **call stack**। একটি function আরেকটিকে call করলে ভেতরেরটি আগে শেষ হতে হয়। তাই program তাদের local variable আর ফেরার ঠিকানা LIFO ক্রমে রাখে।",
          ),
        },
      ],
    },
    {
      id: "queue-use",
      title: text("A real queue: background jobs", "বাস্তবে queue: background job"),
      blocks: [
        {
          type: "text",
          text: text(
            "A user signs up and your app must send a welcome email. The mail server may take two seconds, and the user should not wait for it. So the request handler adds a job to a queue and replies at once.",
            "একজন user sign up করলেন, আর আপনার app-কে একটি welcome email পাঠাতে হবে। mail server-এর দুই সেকেন্ড লাগতে পারে, user তার জন্য বসে থাকবেন কেন? তাই request handler কাজটি queue-তে রেখে সঙ্গে সঙ্গে উত্তর দিয়ে দেয়।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**It is fair.** The oldest job starts first. The “new jobs keep arriving” example above shows what a stack would do to J1.",
              "**সবাই সুযোগ পায়।** সবচেয়ে পুরোনো কাজ আগে শুরু হয়। stack হলে J1-এর কী দশা হতো, উপরের “নতুন কাজ আসতেই থাকে” উদাহরণে তা দেখা যায়।",
            ),
            text(
              "**It absorbs bursts.** If 500 people sign up in one minute, the jobs wait in line while workers handle them at a steady pace.",
              "**হঠাৎ চাপ সামলায়।** এক মিনিটে ৫০০ জন sign up করলেও কাজগুলো লাইনে দাঁড়িয়ে থাকে, worker নিজের গতিতে একটি একটি করে শেষ করে।",
            ),
            text(
              "**FIFO is about the start, not the finish.** With several workers, a job that started second can finish first. If the order of the results matters, one worker must handle all related jobs.",
              "**FIFO মানে শুরুর ক্রম, শেষের নয়।** কয়েকটি worker থাকলে পরে শুরু হওয়া কাজ আগে শেষ হতেই পারে। ফলাফলের ক্রম জরুরি হলে সম্পর্কিত সব কাজ একটি worker-কেই দিতে হবে।",
            ),
          ],
        },
      ],
    },
    {
      id: "implementation",
      title: text("Building them", "যেভাবে বানানো হয়"),
      blocks: [
        {
          type: "text",
          text: text(
            "A dynamic array makes a good stack: push and pop work at its end, in amortized O(1). It makes a poor queue if you simply delete index 0, because every other element shifts and each removal costs O(n). Real queues use a **circular buffer**, where the front index moves forward instead of the data, or a linked list with a pointer to each end.",
            "stack বানাতে dynamic array-ই যথেষ্ট: push আর pop হয় শেষ মাথায়, amortized O(1)-এ। কিন্তু queue বানিয়ে index 0 থেকে মুছতে গেলে বাকি সবাইকে সরতে হয়, প্রতিবার O(n)। আসল queue তাই ব্যবহার করে **circular buffer**, যেখানে data সরে না, সামনের index এগোয়। অথবা linked list, যার দুই মাথাতেই pointer থাকে।",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("Both in the C++ standard library", "C++ standard library-তে দুটি"),
          code: `std::stack<std::string> undo;
undo.push("typed r");
if (!undo.empty()) {
    std::string change = undo.top();  // read the newest
    undo.pop();                       // then remove it
}

std::queue<std::string> jobs;
jobs.push("email to user 42");
if (!jobs.empty()) {
    std::string job = jobs.front();   // read the oldest
    jobs.pop();                       // then remove it
}`,
        },
        {
          type: "note",
          tone: "warning",
          title: text("Check for empty first", "আগে দেখুন খালি কি না"),
          text: text(
            "In C++, `pop` returns nothing, so read the value with `top` or `front` before it. Calling any of the three on an empty container is undefined behavior, not an exception.",
            "C++-এ `pop` কিছু return করে না। তাই আগে `top` বা `front` দিয়ে মানটি পড়ে নিন। খালি container-এ এই তিনটির যেকোনোটি call করলে exception আসে না, undefined behavior হয়।",
          ),
        },
        {
          type: "text",
          text: text(
            "A **priority queue** has “queue” in its name but is not FIFO. It removes the most important item, however recently it arrived.",
            "**priority queue**-এর নামে “queue” থাকলেও এটি FIFO নয়। যে জিনিসের গুরুত্ব সবচেয়ে বেশি, সেটিই আগে বের হয়, যখনই এসে থাকুক।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Stack: the newest item leaves first. Queue: the oldest item leaves first.",
      "stack: সবচেয়ে নতুনটি আগে বের হয়। queue: সবচেয়ে পুরোনোটি আগে বের হয়।",
    ),
    text(
      "Use a stack when you must go back the way you came: undo, function calls, nested brackets.",
      "যে পথে এসেছেন উল্টো দিকে সেই পথেই ফিরতে হলে stack নিন: undo, function call, একটির ভেতরে আরেকটি bracket।",
    ),
    text(
      "Use a queue when work should start in the order it arrived: jobs, requests, breadth-first search.",
      "যে ক্রমে এসেছে সেই ক্রমেই কাজ শুরু করতে হলে queue নিন: background job, request, breadth-first search।",
    ),
    text(
      "Do not build a queue by deleting index 0 of an array. That makes each removal O(n).",
      "array-র index 0 মুছে মুছে queue বানাবেন না। তাতে প্রতিবার বের করতে O(n) লাগে।",
    ),
  ],
  references: cite("algs4-stacks-queues", "gfg-stack-queue", "tih-graph"),
};
