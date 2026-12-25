import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, type NamedMarks } from "../builders";

type Terms = [plan: string, price: number, seats: number];

const fields = ([plan, price, seats]: Terms) => [
  { name: "plan", value: plan },
  { name: "price", value: String(price) },
  { name: "seats", value: String(seats) },
];

const inPlace = (terms: Terms, marks: NamedMarks): PanelInput[] => [
  objects({ variables: [{ name: "subscription", to: "sub" }], objects: [{ id: "sub", type: "Subscription", fields: fields(terms) }] }, marks),
];

const SOLO: Terms = ["Solo", 10, 1];
const TEAM: Terms = ["Team", 100, 5];

interface Snapshot {
  current: "old" | "next";
  /** The new object exists already. */
  built?: boolean;
  /** An invoice job that asked for the terms earlier and still uses them. */
  reader?: boolean;
}

const replaced = ({ current, built, reader }: Snapshot, marks: NamedMarks): PanelInput[] => [
  objects(
    {
      variables: [{ name: "terms", to: current }, ...(reader ? [{ name: "invoice job", to: "old" }] : [])],
      objects: [
        { id: "old", type: "Terms", fields: fields(SOLO) },
        ...(built ? [{ id: "next", type: "Terms", fields: fields(TEAM) }] : []),
      ],
    },
    marks,
  ),
];

const updating = trace(
  text("From Solo with 1 seat to Team with 5 seats", "Solo, ১টি seat থেকে Team, ৫টি seat"),
  {
    active: text("Written or created in this step", "এই ধাপে লেখা বা তৈরি হলো"),
    done: text("Valid: the three values belong together", "ঠিক আছে: তিনটি মান একে অন্যের সঙ্গে মেলে"),
    warn: text("Values that contradict each other", "যে মানগুলো একে অন্যের সঙ্গে মেলে না"),
  },
  [
    {
      id: "in-place",
      label: text("Field by field", "একটি একটি করে field"),
      frames: [
        frame(
          text("A valid subscription", "ঠিকঠাক একটি subscription"),
          text(
            "Solo for one seat costs 10. The three fields describe one fact together, so they must always match.",
            "Solo plan, একটি seat, দাম 10। তিনটি field মিলে একটিই তথ্য বলছে, তাই সব সময় মিল থাকা চাই।",
          ),
          inPlace(SOLO, { done: ["sub"] }),
        ),
        frame(
          text("The first field is written", "প্রথম field লেখা হলো"),
          text(
            "`plan` is Team now, while price and seats still describe Solo. If everything goes well, this state lasts only a moment.",
            "`plan` এখন Team, কিন্তু দাম আর seat এখনও Solo-এর। সব ঠিকঠাক চললে এই অবস্থা থাকবে এক মুহূর্ত।",
          ),
          inPlace(["Team", 10, 1], { active: ["sub.plan"] }),
        ),
        frame(
          text("The price lookup throws", "দাম খুঁজতে গিয়ে exception"),
          text(
            "The method is left at once. The third line never runs, and nothing puts the first field back.",
            "Method থেকে সঙ্গে সঙ্গে বেরিয়ে যেতে হলো। তৃতীয় লাইন আর চলল না, প্রথম field-টিও কেউ আগের মানে ফেরাল না।",
          ),
          inPlace(["Team", 10, 1], { warn: ["sub.plan", "sub.price", "sub.seats"] }),
          "error",
        ),
        frame(
          text("The caller catches it and carries on", "Caller সেটি ধরে এগিয়ে গেল"),
          text(
            "Tonight's invoice run finds a Team plan for 10. The error was handled, yet the damage is still in the object.",
            "আজ রাতে invoice বানানোর সময় দেখা যাবে Team plan, দাম 10। Exception সামলানো হয়েছে ঠিকই, কিন্তু ক্ষতিটা রয়ে গেছে object-এর ভেতরে।",
          ),
          inPlace(["Team", 10, 1], { warn: ["subscription", "sub"] }),
          "error",
        ),
      ],
    },
    {
      id: "replace",
      label: text("Build, then replace", "আগে বানানো, পরে বদল"),
      frames: [
        frame(
          text("The values live in one separate object", "মানগুলো আছে আলাদা একটি object-এ"),
          text(
            "The subscription holds a single reference, `terms`. The object behind it never changes once it is built.",
            "Subscription-এর হাতে আছে একটিমাত্র reference, `terms`। সেটি যে object-কে দেখায়, তা একবার তৈরি হলে আর বদলায় না।",
          ),
          replaced({ current: "old" }, { done: ["old"] }),
        ),
        frame(
          text("The price lookup throws again", "আবারও দাম খুঁজতে গিয়ে exception"),
          text(
            "This time it runs before anything is touched. No new object was built, and `terms` still leads to valid values.",
            "এবার কিন্তু কোনো কিছুতে হাত দেওয়ার আগেই। নতুন object তৈরিই হয়নি, আর `terms` এখনও ঠিক মানগুলোকেই দেখায়।",
          ),
          replaced({ current: "old" }, { done: ["terms", "old"] }),
        ),
        frame(
          text("A later attempt builds the new object", "পরের চেষ্টায় নতুন object তৈরি হলো"),
          text(
            "All three values are ready, but nobody can see them yet. An invoice job is just reading the old ones.",
            "তিনটি মানই তৈরি, তবে এখনও কেউ তা দেখতে পায় না। ওদিকে একটি invoice job পুরোনো মানগুলো পড়ছে।",
          ),
          replaced({ current: "old", built: true, reader: true }, { active: ["next"], done: ["old"] }),
        ),
        frame(
          text("One assignment switches everything", "একটি assignment-এই সব বদলে গেল"),
          text(
            "Storing a reference cannot fail halfway. New readers see Team, and the job that started earlier still has a complete Solo.",
            "Reference বসানোর কাজ মাঝপথে আটকায় না। নতুন যারা পড়বে তারা দেখবে Team, আর আগে শুরু হওয়া job-এর হাতে রইল পুরো Solo।",
          ),
          replaced({ current: "next", built: true, reader: true }, { active: ["terms"], done: ["old", "next"] }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "If the second update throws, the first field already has its new value and the third still has its old one. The object now describes something that never existed, and any caller that catches the exception keeps using it. My default fix is to do everything that can fail first, in local variables, and to assign the fields at the end with steps that cannot throw. When the fields belong together, I put them in one immutable object and replace it with a single assignment. That also protects other threads, which could otherwise see the middle state even when nothing fails. Undoing changes by hand is my last choice, because the undo can fail as well.",
    "দ্বিতীয় update-এ exception হলে প্রথম field ততক্ষণে নতুন মান পেয়ে গেছে, তৃতীয়টি পড়ে আছে পুরোনো মানে। Object তখন এমন কিছু বলছে যা বাস্তবে কখনও ছিলই না, আর যে caller exception-টি ধরল সে এটিই ব্যবহার করে চলে। আমি সাধারণত যা যা ব্যর্থ হতে পারে সব আগে সেরে ফেলি, local variable-এ। Field-গুলোতে মান বসাই একেবারে শেষে, এমন ধাপে যা exception দেয় না। Field-গুলো একে অন্যের সঙ্গে বাঁধা হলে সেগুলো রাখি একটি immutable object-এ, আর এক assignment-এ পুরোটা বদলে দিই। এতে অন্য thread-ও সুরক্ষা পায়, নইলে কোনো exception ছাড়াই তারা মাঝের অবস্থা দেখে ফেলতে পারে। নিজে code লিখে আগের মান ফেরানো আমার শেষ পছন্দ, কারণ ফেরানোর কাজটিও ব্যর্থ হতে পারে।",
  ),
  sections: [
    {
      id: "half-updated",
      title: text("How the object ends up half updated", "Object কীভাবে মাঝপথে আটকে যায়"),
      blocks: [
        {
          type: "code",
          language: "cpp",
          title: text("Three assignments, and the middle one can throw", "তিনটি assignment, মাঝেরটি exception দিতে পারে"),
          code: `class PriceList {
public:
    virtual ~PriceList() = default;
    virtual int priceOf(const std::string& plan, int seats) const = 0; // may throw
};

class Subscription {
public:
    void changePlan(const std::string& plan, int seats, const PriceList& prices) {
        plan_ = plan;
        price_ = prices.priceOf(plan, seats); // throws: the next line never runs
        seats_ = seats;
    }

private:
    // Invariant: price_ is the monthly price of plan_ for seats_ people.
    std::string plan_ = "Solo";
    int price_ = 10;
    int seats_ = 1;
};`,
        },
        {
          type: "text",
          text: text(
            "A rule that must hold whenever a method is not running is called an **invariant**. Here it says that the price belongs to the plan and the seats. Between the first and the last assignment the rule is broken, and an exception makes that temporary state permanent.",
            "কোনো method যখন চলছে না, তখন যে নিয়মটি সব সময় ঠিক থাকতেই হবে, তাকে বলে **invariant**। এখানে নিয়মটি হলো, দাম হবে ওই plan আর ওই কয়টি seat-এরই। প্রথম আর শেষ assignment-এর মাঝখানে নিয়মটি ভাঙা থাকে। Exception এলে সাময়িক সেই অবস্থাই স্থায়ী হয়ে যায়।",
          ),
        },
        updating,
      ],
    },
    {
      id: "prepare-commit",
      title: text("First choice: prepare, then commit", "প্রথম পছন্দ: আগে প্রস্তুতি, পরে বদল"),
      blocks: [
        {
          type: "text",
          text: text(
            "Split the method in two. The upper half may fail but touches no field. The lower half changes the fields but cannot fail.",
            "Method-টিকে দুই ভাগ করুন। উপরের ভাগ ব্যর্থ হতে পারে, কিন্তু কোনো field ছোঁয় না। নিচের ভাগ field বদলায়, কিন্তু ব্যর্থ হতে পারে না।",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("Everything risky happens above the line", "ঝুঁকির সব কাজ দাগের উপরে"),
          code: `class SafeSubscription {
public:
    void changePlan(std::string plan, int seats, const PriceList& prices) {
        if (seats < 1) throw std::invalid_argument("seats must be at least 1");
        const int price = prices.priceOf(plan, seats);
        // ---- nothing below this line can throw ----
        plan_.swap(plan);
        price_ = price;
        seats_ = seats;
    }

private:
    std::string plan_ = "Solo";
    int price_ = 10;
    int seats_ = 1;
};`,
        },
        {
          type: "text",
          text: text(
            "Look at `plan_.swap(plan)`. In C++, copying a string may need memory, so even `plan_ = plan` can throw. The parameter is taken by value, which moves that copy to before the method starts. In Java, C# or Python, storing a reference or a number in a plain field does not have this problem, but a setter with validation does.",
            "`plan_.swap(plan)` লাইনটি খেয়াল করুন। C++-এ string copy করতে memory লাগতে পারে, তাই `plan_ = plan`-ও exception দিতে পারে। Parameter-টি by value নেওয়ায় সেই copy হয়ে যায় method শুরুর আগেই। Java, C# বা Python-এ সাধারণ field-এ reference বা সংখ্যা বসাতে এ ঝামেলা নেই। তবে setter-এর ভেতরে validation থাকলে আছে।",
          ),
        },
      ],
    },
    {
      id: "other-techniques",
      title: text("Other techniques, and when they fit", "আরও কিছু উপায়, কোনটি কখন"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("One immutable object, replaced in one assignment", "একটি immutable object, বদল হয় এক assignment-এ"),
          code: `interface PriceList {
    int priceOf(String plan, int seats);
}

record Terms(String plan, int price, int seats) {
    Terms {
        if (seats < 1) throw new IllegalArgumentException("seats");
    }
}

class Subscription {
    // volatile: other threads see the new object, completely built
    private volatile Terms terms = new Terms("Solo", 10, 1);

    void changePlan(String plan, int seats, PriceList prices) {
        terms = new Terms(plan, prices.priceOf(plan, seats), seats);
    }

    Terms terms() {
        return terms;
    }
}`,
        },
        {
          type: "list",
          items: [
            text(
              "**Immutable value (above).** My choice when the fields always change together or several threads read them. The cost is one small new object per change.",
              "**Immutable value (উপরেরটি)।** Field-গুলো সব সময় একসঙ্গে বদলালে, বা কয়েকটি thread সেগুলো পড়লে, আমি এটিই নিই। খরচ বলতে প্রতি বদলে ছোট একটি নতুন object।",
            ),
            text(
              "**Copy and swap.** Copy the whole object, change the copy, and swap the two at the end with a swap that cannot throw. It suits C++ and long updates with many steps, but a large object is expensive to copy.",
              "**Copy and swap।** পুরো object copy করে copy-টি বদলান, শেষে এমন swap দিয়ে দুটি অদলবদল করুন যা exception দেয় না। C++-এ, আর অনেক ধাপের update-এ এটি মানায়। তবে object বড় হলে copy করার খরচও বেশি।",
            ),
            text(
              "**Rollback.** Remember the old values, catch, restore, and rethrow. You need it when a step reaches outside the object, such as a transfer whose deposit failed after the withdrawal. The undo can fail too, so log it and plan for repair.",
              "**Rollback।** পুরোনো মান মনে রাখুন, exception ধরুন, মান ফিরিয়ে দিন, তারপর exception-টি আবার throw করুন। কোনো ধাপের প্রভাব object-এর বাইরে গেলে এটি লাগে, যেমন টাকা তোলা হয়ে গেছে কিন্তু জমা হয়নি। ফেরানোর কাজও ব্যর্থ হতে পারে, তাই log রাখুন আর মেরামতের উপায় ভেবে রাখুন।",
            ),
          ],
        },
      ],
    },
    {
      id: "guarantees",
      title: text("Say which guarantee you give", "কতটুকু নিশ্চয়তা দিচ্ছেন, স্পষ্ট বলুন"),
      blocks: [
        {
          type: "table",
          caption: text("Exception safety levels, from weakest to strongest", "Exception safety-র স্তর, দুর্বল থেকে শক্ত"),
          headers: [text("Guarantee", "Guarantee"), text("After an exception", "Exception-এর পর"), text("In this example", "এই উদাহরণে")],
          rows: [
            [
              text("None", "কোনোটিই নয়"),
              text("The object may be unusable.", "Object আর ব্যবহারের যোগ্য না-ও থাকতে পারে।"),
              text("Team for the price of Solo", "Solo-এর দামে Team"),
            ],
            [
              text("Basic", "Basic"),
              text("The object is valid, but may have changed.", "Object ঠিক আছে, তবে মান বদলে গিয়ে থাকতে পারে।"),
              text("For example, the subscription is suspended until someone checks it", "যেমন, কেউ দেখে ঠিক করা পর্যন্ত subscription-টি suspended"),
            ],
            [
              text("Strong", "Strong"),
              text("Nothing changed, as if the call never happened.", "কিছুই বদলায়নি, যেন call-টি হয়ইনি।"),
              text("Still Solo, 10, 1 seat", "আগের মতোই Solo, 10, ১টি seat"),
            ],
            [
              text("No-throw", "No-throw"),
              text("There is no exception. The operation always succeeds.", "Exception হয়ই না, কাজ সব সময় সফল।"),
              text("The commit steps, such as `swap`", "শেষের ধাপগুলো, যেমন `swap`"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "The names come from C++, but the idea applies to every language with exceptions. Basic is the minimum for any method. Strong is what callers hope for, because they can simply try again, and here it costs almost nothing. Notice how the levels build on each other: a strong method needs no-throw steps at its end.",
            "নামগুলো এসেছে C++ থেকে, তবে exception আছে এমন সব ভাষাতেই কথাটি খাটে। যেকোনো method-এর অন্তত Basic থাকা উচিত। Caller আসলে চায় Strong, কারণ তাহলে সে নিশ্চিন্তে আবার চেষ্টা করতে পারে। এখানে সেটি পেতে খরচও প্রায় নেই। আর দেখুন, এক স্তর দাঁড়িয়ে আছে আরেকটির ওপর: Strong পেতে হলে শেষের ধাপগুলো No-throw হতে হয়।",
          ),
        },
      ],
    },
    {
      id: "who-else-sees-it",
      title: text("Who else can see the middle state?", "মাঝের অবস্থা আর কে দেখতে পারে?"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Other threads.** `SafeSubscription` survives exceptions, but another thread can still read between two of its assignments. Guard readers and writers with the same lock, or use the immutable version. If the new value depends on the old one, writers need a lock there too.",
              "**অন্য thread।** `SafeSubscription` exception সামলাতে পারে, কিন্তু তার দুটি assignment-এর মাঝখানে অন্য thread মান পড়ে ফেলতে পারে। যে পড়ে আর যে লেখে, দুজনকেই একই lock নিতে হবে, অথবা immutable version নিন। নতুন মান পুরোনো মানের ওপর নির্ভর করলে সেখানেও লেখার সময় lock লাগবে।",
            ),
            text(
              "**Listeners.** If you notify someone in the middle of the update, they see a half-changed object without any exception. Notify after the last assignment.",
              "**Listener।** Update-এর মাঝখানে কাউকে খবর দিলে সে আধা বদলানো object-ই দেখবে, কোনো exception ছাড়াই। খবর দিন শেষ assignment-এর পরে।",
            ),
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("A database rollback does not repair your object", "Database rollback আপনার object ঠিক করে না"),
          text: text(
            "A transaction is the same idea for stored rows: all changes become visible together, or none do. But it covers only the database. If the transaction rolls back after you changed the object in memory, the two disagree, so throw that object away and load it again.",
            "জমা রাখা row-এর জন্য transaction-ও একই ভাবনা: হয় সব পরিবর্তন একসঙ্গে দেখা যাবে, নয় একটিও না। তবে এটি শুধু database-এর জন্যই কাজ করে। Memory-র object বদলানোর পর transaction rollback হলে দুই জায়গায় দুই রকম মান থেকে যায়। তাই ওই object ফেলে দিয়ে নতুন করে load করুন।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "An exception between two assignments turns a temporary state into a permanent one.",
      "দুটি assignment-এর মাঝখানে exception এলে সাময়িক অবস্থাটিই স্থায়ী হয়ে যায়।",
    ),
    text(
      "Do what can fail first, with local variables. Change the fields last, with steps that cannot fail.",
      "যা ব্যর্থ হতে পারে তা আগে করুন, local variable-এ। Field বদলান সবার শেষে, এমন ধাপে যা ব্যর্থ হয় না।",
    ),
    text(
      "Fields that must match belong in one immutable object that you replace as a whole.",
      "যেসব field-এর মিল থাকতেই হবে, সেগুলো একটি immutable object-এ রাখুন, আর বদলান পুরোটা একসঙ্গে।",
    ),
    text(
      "Aim for the strong guarantee, and never give less than the basic one.",
      "Strong guarantee দেওয়ার চেষ্টা করুন, আর basic-এর কম কখনও দেবেন না।",
    ),
  ],
  references: cite("cpp-exceptions", "wiki-exception-safety", "ms-exceptions", "java-immutable-benefits", "cpp-core-guidelines"),
};
