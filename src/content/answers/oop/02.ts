import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, type NamedMarks } from "../builders";

type Status = "in transit" | "delivered";
const NAMES = ["first", "second", "alias"] as const;

/** `statuses` holds one entry per parcel. `alias` is another name for the first parcel. */
function shelf(statuses: readonly Status[], hasAlias: boolean, marks: NamedMarks = {}): PanelInput[] {
  return [
    objects(
      {
        variables: NAMES.slice(0, hasAlias ? 3 : statuses.length).map((name) => ({
          name,
          to: name === "second" ? "parcel2" : "parcel1",
        })),
        objects: statuses.map((status, index) => ({
          id: `parcel${index + 1}`,
          type: "Parcel",
          fields: [
            { name: "to", value: '"Rima"' },
            { name: "grams", value: "500" },
            { name: "status", value: `"${status}"` },
          ],
        })),
      },
      marks,
    ),
  ];
}

const twoParcels = trace(
  text("One class, two parcels, three names", "Class একটি, parcel দুটি, নাম তিনটি"),
  {
    active: text("Created or used in this step", "এই ধাপে তৈরি হলো বা ব্যবহার হলো"),
    window: text("Compared by state", "State মিলিয়ে দেখা হচ্ছে"),
    done: text("The same object", "একই object"),
    warn: text("The object refused the call", "Object কাজটি করতে রাজি হয়নি"),
  },
  [
    {
      id: "identity",
      label: text("State, behavior, identity", "State, behavior, identity"),
      frames: [
        frame(
          text("`new` builds the first object", "`new` বানাল প্রথম object"),
          text(
            "The class says a parcel has `to`, `grams` and `status`. The object is where actual values for them are stored.",
            "Parcel-এর `to`, `grams` আর `status` থাকবে, এটুকু বলে class। আসল মানগুলো থাকে object-এর ভেতরে।",
          ),
          shelf(["in transit"], false, { active: ["first", "parcel1"] }),
        ),
        frame(
          text("A second one, equal in every field", "দ্বিতীয়টি, হুবহু একই রকম"),
          text(
            "The same class is used again. Compare the fields and you find no difference, yet there are two parcels to carry.",
            "একই class থেকে আরেকটি বানানো হলো। Field মিলিয়ে কোনো তফাত পাবেন না, তবু বয়ে নেওয়ার parcel কিন্তু দুটি।",
          ),
          shelf(["in transit", "in transit"], false, { window: ["parcel1", "parcel2"] }),
        ),
        frame(
          text("A new name is not a new object", "নতুন নাম মানে নতুন object নয়"),
          text(
            "`const alias = first` copies the reference. No `new`, so no third parcel. Two names now lead to one object.",
            "`const alias = first` শুধু reference-টি copy করে। `new` নেই, তাই তৃতীয় parcel-ও নেই। দুটি নাম এখন একই object-এর দিকে।",
          ),
          shelf(["in transit", "in transit"], true, { active: ["alias"], done: ["first", "parcel1"] }),
        ),
        frame(
          text("Behavior changes the state", "Behavior বদলে দিল state"),
          text(
            "`alias.deliver()` runs the method from the class on this one object. Its status changes. The second parcel is still on the road.",
            "`alias.deliver()` class-এর method-টি চালাল শুধু এই object-এর ওপর। তার status বদলাল। দ্বিতীয় parcel তখনও রাস্তায়।",
          ),
          shelf(["delivered", "in transit"], true, { active: ["alias", "parcel1.status"] }),
        ),
        frame(
          text("Its state changed, its identity did not", "State বদলেছে, identity বদলায়নি"),
          text(
            "`first === alias` is still true. `first === second` is false, and it was false even while all their fields matched.",
            "`first === alias` এখনও true। আর `first === second` false, সব field যখন মিলছিল তখনও false-ই ছিল।",
          ),
          shelf(["delivered", "in transit"], true, { done: ["first", "alias", "parcel1"] }),
        ),
        frame(
          text("State decides what behavior does", "Behavior কী করবে তা state-এর ওপর"),
          text(
            "`first.deliver()` throws, because this very parcel is already delivered. The same call on `second` would work.",
            "`first.deliver()` এবার error দিল, কারণ ঠিক এই parcel-টি পৌঁছে গেছে। একই call `second`-এর ওপর করলে ঠিকই চলত।",
          ),
          shelf(["delivered", "in transit"], true, { active: ["first"], warn: ["parcel1.status"] }),
          "error",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "A class is a definition: it says which data its objects hold and which methods they have. An object is one concrete thing created from that definition while the program runs, and one class can produce any number of them. State is the values an object holds right now. Behavior is what it can do, meaning its methods, which often read or change that state. Identity is what makes it this object and no other, so two objects with exactly the same state are still two objects. State can change during an object's life. Identity never does.",
    "Class হলো বর্ণনা: এর object-গুলোর কাছে কী কী data থাকবে আর কোন কোন method থাকবে, তা লেখা থাকে এখানে। Program চলার সময় সেই বর্ণনা ধরে যে আসল জিনিসটি তৈরি হয়, সেটি object। একটি class থেকে যত খুশি object বানানো যায়। State মানে এই মুহূর্তে object-এর ভেতরে থাকা মানগুলো। Behavior মানে সে কী কী পারে, অর্থাৎ তার method, যেগুলো প্রায়ই state পড়ে বা বদলায়। আর identity হলো সেই পরিচয়, যার জন্য এটি এই object-ই, অন্য কোনোটি নয়। তাই দুটি object-এর state হুবহু এক হলেও তারা দুটি আলাদা object। Object যতদিন আছে, তার state বদলাতে পারে, identity কখনও বদলায় না।",
  ),
  sections: [
    {
      id: "class-and-object",
      title: text("The definition and the thing", "বর্ণনা আর আসল জিনিস"),
      blocks: [
        {
          type: "analogy",
          scene: "blueprint",
          title: text("A house plan and the houses", "বাড়ির নকশা আর বাড়ি"),
          text: text(
            "A housing company draws one plan and builds a whole street from it. You cannot sleep in the plan. You can sleep in a house, and painting one house does not paint its neighbor.",
            "একটি housing company নকশা আঁকে একটিই, সেটি দেখে বানায় পুরো এক সারি বাড়ি। নকশার ভেতরে তো আর ঘুমানো যায় না, ঘুমাতে হয় বাড়িতে। একটি বাড়ি রং করলে পাশেরটির রংও বদলায় না।",
          ),
          pairs: [
            {
              real: text("The plan", "নকশা"),
              concept: text("Class", "Class"),
              why: text("Describes every house, but is not one of them.", "সব বাড়ির বর্ণনা দেয়, নিজে কোনো বাড়ি নয়।"),
            },
            {
              real: text("The houses", "বাড়িগুলো"),
              concept: text("Objects", "Object"),
              why: text("Same shape, each with its own paint and people, which is its state.", "গড়ন এক, কিন্তু রং আর বাসিন্দা যার যার নিজের। এটাই state।"),
            },
            {
              real: text("The house number", "বাড়ির নম্বর"),
              concept: text("Identity", "Identity"),
              why: text("Tells two identical houses apart, whatever color they are.", "দেখতে এক হলেও দুটি বাড়িকে আলাদা করে চেনায়, রং যা-ই হোক।"),
            },
          ],
          limit: text(
            "A builder puts the plan away once the house stands. A program keeps using the class: every time you call a method on an object, the code comes from its class.",
            "বাড়ি তৈরি হয়ে গেলে নকশা আর লাগে না। Program-এ class-এর কাজ কিন্তু ফুরোয় না: object-এর method যতবার call করবেন, তার code ততবার class থেকেই আসে।",
          ),
        },
        {
          type: "text",
          text: text(
            "In code, the plan and the houses are easy to tell apart. `Parcel` is the class. Every `new Parcel(...)` creates one more object from it.",
            "Code-এ দুটি চেনা সহজ। `Parcel` হলো class, আর প্রতিটি `new Parcel(...)` তা থেকে আরও একটি object বানায়।",
          ),
        },
        {
          type: "code",
          language: "typescript",
          title: text("One class, two objects", "একটি class, দুটি object"),
          code: `class Parcel {
  private status: "in transit" | "delivered" = "in transit";

  constructor(readonly to: string, readonly grams: number) {}

  deliver(): void {
    if (this.status === "delivered") throw new Error("Already delivered");
    this.status = "delivered";
  }

  label(): string {
    return \`\${this.to}, \${this.grams} g, \${this.status}\`;
  }
}

const first = new Parcel("Rima", 500);
const second = new Parcel("Rima", 500);
const alias = first; // no new parcel, only a second name

alias.deliver();
console.log(first.label());    // Rima, 500 g, delivered
console.log(second.label());   // Rima, 500 g, in transit
console.log(first === alias);  // true
console.log(first === second); // false`,
        },
      ],
    },
    {
      id: "three-properties",
      title: text("State, behavior and identity in the parcel", "Parcel-এর state, behavior আর identity"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**State** is the current value of the fields: `to`, `grams` and `status`. Every object has its own copy, so delivering one parcel leaves the other alone.",
              "**State** হলো field-গুলোর এখনকার মান: `to`, `grams` আর `status`। প্রতিটি object-এর মান তার নিজের, তাই একটি parcel পৌঁছে দিলে অন্যটির কিছু হয় না।",
            ),
            text(
              "**Behavior** is what you can ask for: `deliver()` and `label()`. The code is written once, in the class, but it works on the state of the object you call it on. That is why one call can succeed on `second` and fail on `first`.",
              "**Behavior** হলো তাকে দিয়ে যা করানো যায়: `deliver()` আর `label()`। Code একবারই লেখা, class-এর ভেতরে, কিন্তু যে object-এর ওপর call করবেন কাজ হবে তার state নিয়ে। তাই একই call `second`-এ সফল হয়, আবার `first`-এ আটকে যায়।",
            ),
            text(
              "**Identity** answers “which one?”. It is fixed when the object is created. It does not depend on any field, and it stays the same when every field changes.",
              "**Identity** উত্তর দেয় “কোনটি?” প্রশ্নের। Object তৈরির সময়ই এটি ঠিক হয়ে যায়। কোনো field-এর ওপর এটি নির্ভর করে না, সব field বদলে গেলেও একই থাকে।",
            ),
          ],
        },
        twoParcels,
      ],
    },
    {
      id: "same",
      title: text("What do you mean by “the same”?", "“একই” বলতে ঠিক কী বোঝাচ্ছেন?"),
      blocks: [
        {
          type: "text",
          text: text(
            "Identity stops being theory when you have to compare. Three questions sound alike and need different code:",
            "দুটি জিনিস মেলাতে গেলেই identity আর শুধু theory থাকে না। তিনটি প্রশ্ন শুনতে একই রকম, অথচ code লাগে আলাদা:",
          ),
        },
        {
          type: "table",
          caption: text("Three kinds of “same”", "তিন রকমের “একই”"),
          headers: [text("Question", "প্রশ্ন"), text("How you ask it", "যেভাবে জানবেন"), text("When it fits", "কখন মানায়")],
          rows: [
            [
              text("Is it the same object?", "এটি কি একই object?"),
              text("`===` in TypeScript, `is` in Python, `==` between references in Java", "TypeScript-এ `===`, Python-এ `is`, Java-তে দুটি reference-এর মাঝে `==`"),
              text("Will a change through one name show through the other?", "এক নামে বদলালে অন্য নামেও দেখা যাবে কি না, তা জানতে"),
            ],
            [
              text("Do they hold the same values?", "দুটির মান কি এক?"),
              text("Compare the fields, or call an `equals` method", "Field মেলান, বা `equals` method call করুন"),
              text("Amounts, dates, coordinates. Nobody asks which 500 grams it is.", "টাকার অঙ্ক, তারিখ, coordinate। কোন ৫০০ গ্রাম, তা কেউ জানতে চায় না।"),
            ],
            [
              text("Is it the same real parcel?", "বাস্তবের একই parcel কি?"),
              text("Compare a key, such as a tracking number", "Tracking number-এর মতো কোনো key মেলান"),
              text("Two requests load one database row into two different objects", "দুটি request একই database row পড়ে দুটি আলাদা object বানালে"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "The third row is the one that surprises people. Object identity lasts only while the object is in memory. When a parcel must be recognized tomorrow, or on another server, give the class a field for that, for example `trackingNumber`.",
            "অনেকে হোঁচট খান তিন নম্বর সারিতে। Object-এর identity টেকে শুধু memory-তে object-টি থাকা পর্যন্ত। Parcel-টিকে কাল বা অন্য server-এ বসে চিনতে হলে class-এ আলাদা একটি field দিন, যেমন `trackingNumber`।",
          ),
        },
        {
          type: "note",
          tone: "warning",
          title: text("Identity is not simply the memory address", "Identity মানেই memory address নয়"),
          text: text(
            "In C++ you do compare addresses to ask whether two references mean the same object. In Java, C# and JavaScript the garbage collector may move an object, and it is still the same object. In CPython `id(x)` is the address, but once an object is gone, a new one can get the same number. So never store `id()` as a lasting key.",
            "C++-এ দুটি reference একই object-এর কি না জানতে address-ই মেলানো হয়। কিন্তু Java, C# বা JavaScript-এ garbage collector object-কে memory-র অন্য জায়গায় সরিয়ে নিতে পারে, তাতে object বদলে যায় না। CPython-এ `id(x)` হলো address, তবে একটি object মুছে গেলে নতুন আরেকটি ঠিক সেই নম্বরই পেয়ে যেতে পারে। তাই `id()`-কে স্থায়ী key হিসেবে কোথাও জমা রাখবেন না।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "A class describes. An object exists, with values of its own.",
      "Class বর্ণনা দেয়। Object সত্যিই থাকে, নিজের মান নিয়ে।",
    ),
    text(
      "State can change, behavior reads and changes it, identity stays fixed for the object's whole life.",
      "State বদলাতে পারে, behavior তা পড়ে আর বদলায়, identity থাকে শুরু থেকে শেষ পর্যন্ত একই।",
    ),
    text(
      "Assigning an object to another variable gives it a second name. It does not create a second object.",
      "এক variable-এর object আরেক variable-এ রাখলে তার আরেকটি নাম হয়, আরেকটি object হয় না।",
    ),
    text(
      "Before you compare, decide: same object, same values, or same real-world thing?",
      "মেলানোর আগে ঠিক করুন কী জানতে চান: একই object, একই মান, নাকি বাস্তবের একই জিনিস?",
    ),
  ],
  references: cite("java-object", "ms-objects", "py-datamodel", "fowler-value-object", "ms-gc"),
};
