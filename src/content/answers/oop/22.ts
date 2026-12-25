import type { AnswerInput } from "@/domain/answer";
import type { Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, stack, text, trace } from "../builders";

const NAMES = ["Rina", "Tariq", "Mita"];

interface Moment {
  /** Calls that are still running, the first one at the bottom. */
  calls: string[];
  added: number;
  stored: number;
  mark?: Mark;
  /** Marks the counter as well as the top call. */
  counted?: boolean;
}

const moment = ({ calls, added, stored, mark = "active", counted = false }: Moment): PanelInput[] => [
  stack(text("Running calls", "যে call-গুলো চলছে"), calls, { [mark]: [calls.length - 1] }),
  array(NAMES.slice(0, stored), { label: text("Names in the set", "Set-এ থাকা নাম"), showIndex: false }),
  {
    kind: "vars",
    items: [
      { name: "added", value: String(added), ...(counted && { mark }) },
      { name: "size()", value: String(stored) },
    ],
  },
];

const LIBRARY = ["GuestList.addAll", "HashSet.addAll"];

const counting = trace(
  text("addAll with three names", "তিনটি নাম দিয়ে addAll"),
  {
    active: text("Runs or changes in this step", "এই ধাপে চলছে বা বদলাচ্ছে"),
    warn: text("Our code called back by the library, and the count it spoils", "Library আমাদের code আবার ডাকল, আর তাতে গোলমাল হওয়া হিসাব"),
    done: text("Correct result", "সঠিক ফল"),
  },
  [
    {
      id: "inherit",
      label: text("GuestList extends HashSet", "GuestList extends HashSet"),
      frames: [
        frame(
          text("addAll counts three", "addAll তিনটি গুনল"),
          text(
            "Our override adds `names.size()` to the counter before it does anything else.",
            "আমাদের override শুরুতেই counter-এ `names.size()` যোগ করে নিল।",
          ),
          moment({ calls: LIBRARY.slice(0, 1), added: 3, stored: 0, counted: true }),
        ),
        frame(
          text("The parent takes over", "এবার parent-এর পালা"),
          text(
            "`super.addAll(names)` runs the library's code. So far the counter is right, and it should not move again.",
            "`super.addAll(names)` লিখে কাজ দেওয়া হলো library-র code-কে। Counter এখন পর্যন্ত ঠিক আছে, আর বদলানোর কথা নয়।",
          ),
          moment({ calls: LIBRARY, added: 3, stored: 0 }),
        ),
        ...NAMES.map((name, index) =>
          frame(
            index === 0
              ? text("The parent calls back into our class", "Parent আবার ডাকল আমাদের class-কেই")
              : text(`${name} is counted again`, `${name}-কেও আবার গোনা হলো`),
            index === 0
              ? text(
                  "`HashSet.addAll` stores names by calling `add` on the same object. That object is a `GuestList`, so our override runs and counts Rina a second time.",
                  "`HashSet.addAll` নাম রাখে ওই একই object-এর `add` ডেকে। Object-টি তো `GuestList`, তাই চলল আমাদের override। Rina দ্বিতীয়বার গোনা হয়ে গেল।",
                )
              : text(
                  `The same detour through our \`add\`. The counter is now ${4 + index}, although only ${1 + index} names are stored.`,
                  `এটিও আমাদের \`add\` হয়ে ঘুরে গেল। Counter এখন ${4 + index}, অথচ set-এ নাম আছে ${1 + index}টি।`,
                ),
            moment({ calls: [...LIBRARY, "GuestList.add"], added: 4 + index, stored: 1 + index, mark: "warn", counted: true }),
          ),
        ),
        frame(
          text("Six counted, three stored", "গোনা হলো 6, আছে 3"),
          text(
            "Neither class has a bug when you read it alone. The error comes from how the parent happens to call its own methods.",
            "আলাদা করে পড়লে দুই class-এর একটিতেও ভুল পাবেন না। গোলমালটা এসেছে parent ভেতরে নিজের method কীভাবে ডাকে, সেখান থেকে।",
          ),
          moment({ calls: [], added: 6, stored: 3, mark: "warn", counted: true }),
          "error",
        ),
      ],
    },
    {
      id: "compose",
      label: text("GuestList has a HashSet", "GuestList-এর ভেতরে HashSet"),
      frames: [
        frame(
          text("addAll counts three", "addAll তিনটি গুনল"),
          text(
            "The first step is the same. This time `GuestList` extends no other class. It has a private field that holds a set.",
            "শুরুটা একই। তবে এবার `GuestList` কাউকে extend করেনি, তার আছে শুধু একটি private field, যেখানে একটি set রাখা।",
          ),
          moment({ calls: LIBRARY.slice(0, 1), added: 3, stored: 0, counted: true }),
        ),
        frame(
          text("The set does the storing", "রাখার কাজ set-এর"),
          text(
            "`names.addAll(more)` is a call to another object, which knows nothing about guests or counters.",
            "`names.addAll(more)` হলো আলাদা একটি object-কে করা call। অতিথি বা counter-এর কথা সে জানেই না।",
          ),
          moment({ calls: LIBRARY, added: 3, stored: 0 }),
        ),
        frame(
          text("It calls its own add", "সে ডাকল নিজের add"),
          text(
            "Internally the set still calls `add` for each name. It is a plain `HashSet`, so its own version runs and our counter is out of reach.",
            "ভেতরে ভেতরে set এখনও প্রতিটি নামের জন্য `add` ডাকে। কিন্তু সে সাধারণ একটি `HashSet`, তাই চলে তার নিজের version। আমাদের counter পর্যন্ত সে পৌঁছাতেই পারে না।",
          ),
          moment({ calls: [...LIBRARY, "HashSet.add"], added: 3, stored: 3 }),
        ),
        frame(
          text("Three counted, three stored", "গোনা 3, আছেও 3"),
          text(
            "The library may rewrite `addAll` tomorrow, and this result stays the same.",
            "Library কাল `addAll` নতুন করে লিখলেও এই ফল বদলাবে না।",
          ),
          moment({ calls: [], added: 3, stored: 3, mark: "done", counted: true }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "With inheritance you reuse a class by becoming it. You take its whole public interface, you depend on how its methods call each other inside, and the choice is fixed in the class definition. With composition you keep the other object in a private field and call only the methods you need, so its internals stay its own business and you can swap it. That makes composition the safer default when all you want is reuse. Inheritance is still right when the subclass truly is a kind of the parent and the parent was designed to be extended. A custom exception is a good example: it must be an exception to be thrown and caught, and it inherits its message, cause and stack trace unchanged.",
    "Inheritance-এ code পেতে হলে আপনার class-কে ওই class-এরই একটি ধরন হতে হয়। তার পুরো public interface সঙ্গে চলে আসে, ভেতরে method-গুলো একে অপরকে কীভাবে ডাকে তার ওপরও নির্ভর করতে হয়, আর সম্পর্কটি class লেখার সময়ই স্থির হয়ে যায়। Composition-এ অন্য object-টি থাকে একটি private field-এ, আপনি ডাকেন শুধু দরকারি method। সেটি ভেতরে কীভাবে কাজ করে তা আপনাকে জানতে হয় না, চাইলে বদলে অন্যটিও বসানো যায়। তাই উদ্দেশ্য যদি শুধু code আবার ব্যবহার করা হয়, আগে composition ভাবুন। তবু inheritance ঠিক সেখানে, যেখানে subclass সত্যিই parent-এর একটি ধরন আর parent-কে বানানোই হয়েছে extend করার জন্য। ভালো উদাহরণ নিজের বানানো exception: throw আর catch করতে হলে তাকে exception হতেই হবে, আর message, cause, stack trace সে হুবহু parent থেকেই পায়।",
  ),
  sections: [
    {
      id: "small-counter",
      title: text("A counter that is wrong by a factor of two", "যে counter দ্বিগুণ গোনে"),
      blocks: [
        {
          type: "text",
          text: text(
            "An event app needs a set of guest names, and also wants to know how many names were ever submitted. `HashSet` already does nearly everything, so extending it looks like a bargain:",
            "একটি অনুষ্ঠানের app-এ অতিথিদের নামের set দরকার, সঙ্গে জানা চাই মোট কতগুলো নাম জমা পড়েছে। `HashSet` প্রায় সবই করে দেয়, তাই তাকে extend করাটা বেশ লাভজনক মনে হয়:",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("Reuse by inheritance", "Inheritance দিয়ে reuse"),
          code: `class GuestList extends HashSet<String> {
    int added = 0;

    @Override
    public boolean add(String name) {
        added++;
        return super.add(name);
    }

    @Override
    public boolean addAll(Collection<? extends String> names) {
        added += names.size();
        return super.addAll(names);
    }
}`,
        },
        {
          type: "text",
          text: text(
            "Call `addAll` with three names, and `added` is 6 on Java 21. The steps show why:",
            "তিনটি নাম দিয়ে `addAll` ডাকলে Java 21-এ `added` হয় 6। কেন, ধাপে ধাপে দেখুন:",
          ),
        },
        counting,
        {
          type: "text",
          text: text(
            "You could delete the `addAll` override, and the count would be right today. But that relies on an internal detail nobody promised you. Extend `ArrayList` with the same two methods and the counter shows 3, because its `addAll` does not call `add`. This is the **fragile base class** problem: a parent can change its insides without changing its contract, and still break its children.",
            "`addAll`-এর override মুছে দিলে আজ হিসাব মিলবে। কিন্তু তখন ভরসা করতে হবে এমন এক ভেতরের আচরণে, যার নিশ্চয়তা কেউ দেয়নি। একই দুটি method লিখে `ArrayList` extend করলে counter দেখায় 3, কারণ তার `addAll` ভেতরে `add` ডাকে না। একেই বলে **fragile base class** সমস্যা: parent বাইরের চুক্তি ঠিক রেখে শুধু ভেতরটা বদলালেও child ভেঙে যেতে পারে।",
          ),
        },
      ],
    },
    {
      id: "composition",
      title: text("What composition changes", "Composition-এ কী বদলায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "Here composition simply means that one object keeps another in a field and passes work to it.",
            "এখানে composition বলতে সোজা কথায় বোঝায়: এক object আরেকটিকে নিজের field-এ রাখে, আর কাজ তার হাতে তুলে দেয়।",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("Reuse by holding an object", "Object-টি ভেতরে রেখে reuse"),
          code: `class GuestList {
    private final Set<String> names;
    private int added = 0;

    GuestList(Set<String> names) {
        this.names = names; // a HashSet, or a TreeSet for sorted names
    }

    boolean addAll(Collection<String> more) {
        added += more.size();
        return names.addAll(more);
    }

    int added() {
        return added;
    }
}`,
        },
        {
          type: "list",
          items: [
            text(
              "**It depends only on the public contract.** How the set works inside no longer matters.",
              "**নির্ভরতা শুধু public চুক্তির ওপর।** Set ভেতরে কীভাবে কাজ করে, তাতে আর কিছু যায় আসে না।",
            ),
            text(
              "**It exposes only what makes sense.** The subclass also offered `remove`, `clear` and every method `HashSet` may gain later. One call to `clear()` would empty the guest list, and nobody decided that this app should allow that.",
              "**যেটুকু মানায়, বাইরে দেখা যায় শুধু সেটুকু।** Subclass-টির সঙ্গে `remove`, `clear` আর ভবিষ্যতে `HashSet`-এ যা যোগ হবে সবই চলে আসত। একবার `clear()` ডাকলেই পুরো তালিকা খালি, অথচ এই app-এ তেমন সুযোগ রাখার কথা কেউ ভাবেইনি।",
            ),
            text(
              "**The part is chosen when the object is built.** You can pass a sorted set, or a prepared one in a test. Whoever passes it in should not keep using it. A Java class can extend only one class, but it can hold as many helpers as it needs.",
              "**কোন set বসবে, তা ঠিক হয় object বানানোর সময়।** সাজানো set দিতে পারেন, test-এ আগে থেকে তৈরি একটিও দিতে পারেন। যিনি দিচ্ছেন, তিনি যেন পরে সেটি নিজে আর না বদলান। Java-তে extend করা যায় একটিই class, কিন্তু field-এ রাখা যায় যত খুশি।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "It has a price. You write a small forwarding method for everything you do want to expose, and the new class cannot be passed where a `Set` is expected, unless it implements that interface too. If you find yourself forwarding nearly every method of the inner object, that is a hint to look at inheritance again.",
            "এর দামও আছে। যা যা বাইরে দিতে চান তার প্রতিটির জন্য ছোট একটি forwarding method লিখতে হয়। আর যেখানে `Set` চাওয়া হয়, সেখানে নতুন class-টি দেওয়া যায় না, যদি না সে নিজেও ওই interface implement করে। ভেতরের object-এর প্রায় সব method-ই যদি forward করতে হয়, তাহলে inheritance-এর কথা আরেকবার ভাবুন।",
          ),
        },
      ],
    },
    {
      id: "inheritance-fits",
      title: text("When inheritance is the right choice", "যেখানে inheritance-ই ঠিক"),
      blocks: [
        {
          type: "text",
          text: text(
            "Suppose an online shop needs its own error for a product that has run out:",
            "ধরুন একটি online shop-এ পণ্য ফুরিয়ে গেলে নিজেদের আলাদা একটি error দরকার:",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("A subclass that really is its parent", "যে subclass সত্যিই তার parent-এর একটি ধরন"),
          code: `class OutOfStockException extends RuntimeException {
    private final String product;

    OutOfStockException(String product) {
        super("Out of stock: " + product);
        this.product = product;
    }

    String product() {
        return product;
    }
}`,
        },
        {
          type: "text",
          text: text(
            "Composition cannot do this job. `throw` accepts only a `Throwable`, and a general handler that catches `RuntimeException` must catch this one too. Every inherited method makes sense here, the class only adds a field, and `RuntimeException` exists to be extended. Two more cases have the same shape:",
            "এ কাজ composition দিয়ে হয় না। `throw` নেয় শুধু `Throwable`, আর যে সাধারণ handler `RuntimeException` ধরে, তাকে এটিও ধরতে হবে। Inherit করা প্রতিটি method এখানে মানানসই, নতুন যোগ হয়েছে কেবল একটি field, আর `RuntimeException` আছেই extend করার জন্য। একই রকম আরও দুটি জায়গা আছে:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Extension points of a framework.** `AbstractList` asks you for `get` and `size` and builds iteration and searching on top. Its documentation says what subclasses must provide.",
              "**Framework যেখানে extend করতে বলে।** `AbstractList` আপনার কাছে চায় শুধু `get` আর `size`, তার ওপর ভর করে iteration আর খোঁজার কাজ সে নিজেই করে দেয়। Subclass-কে কী দিতে হবে, তা documentation-এ লেখা থাকে।",
            ),
            text(
              "**A small family you own completely.** A few variants in one module, perhaps `sealed`, where parent and children are changed and tested together.",
              "**ছোট একটি পরিবার, যার সবটাই আপনার।** একই module-এ গোটা কয়েক variant, চাইলে `sealed`। Parent আর child সেখানে একসঙ্গেই বদলায়, test-ও হয় একসঙ্গে।",
            ),
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("One question before you write extends", "extends লেখার আগে একটি প্রশ্ন"),
          text: text(
            "Would you be happy to offer every public method of the parent, including the ones added next year, on your own class? If yes, and each would behave as callers expect, inherit. If you only want some of its code, use a field. In your own classes, either write down how they may be extended or make them `final`. Not everyone goes that far: Martin Fowler would rather discourage such inheritance than forbid it.",
            "Parent-এর প্রতিটি public method, এমনকি আগামী বছর যেগুলো যোগ হবে সেগুলোও, নিজের class-এ দিতে আপনি রাজি? রাজি হলে, আর সেগুলো caller-এর প্রত্যাশামতো চললে, inherit করুন। শুধু কিছু code দরকার হলে field ব্যবহার করুন। নিজের class-এর বেলায় হয় লিখে দিন কীভাবে extend করা যাবে, নয়তো `final` করে দিন। সবাই অবশ্য এতটা কড়া নন। Martin Fowler এমন inheritance নিষেধ না করে শুধু নিরুৎসাহিত করার পক্ষে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "A subclass depends on how its parent works inside. A class that holds an object depends only on its public methods.",
      "Subclass নির্ভর করে parent-এর ভেতরের কাজের ধরনের ওপর। Object-টি field-এ রাখলে নির্ভরতা থাকে শুধু তার public method-এ।",
    ),
    text(
      "Inheriting brings the whole interface, including methods that make no sense for your class.",
      "Inherit করলে পুরো interface-ই আসে, আপনার class-এ যেসব method মানায় না সেগুলোও।",
    ),
    text(
      "If you only want the code, use composition. Forwarding methods are the price.",
      "শুধু code দরকার হলে composition নিন। দাম হিসেবে কিছু forwarding method লিখতে হবে।",
    ),
    text(
      "Inherit when the subclass is a true kind of the parent and the parent is meant to be extended, as with exceptions.",
      "Subclass যদি সত্যিই parent-এর একটি ধরন হয় আর parent যদি extend করার জন্যই বানানো, তখন inherit করুন, যেমন exception।",
    ),
  ],
  references: cite("tw-composition", "wiki-composition", "rg-replace-inheritance", "fowler-designed-inheritance"),
};
