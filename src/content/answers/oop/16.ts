import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, type NamedMarks } from "../builders";

interface Memory {
  /** What the caller's own list holds. */
  caller: string;
  /** What `order.items` refers to. No entry means the order does not exist yet. */
  items?: "caller" | "copy" | "view";
  /** A second order made by `withItem`. */
  bigger?: boolean;
}

function memory({ caller, items, bigger }: Memory, marks: NamedMarks = {}): PanelInput[] {
  return [
    objects(
      {
        variables: [
          { name: "items", to: "caller" },
          ...(items ? [{ name: "order", to: "order1" }] : []),
          ...(bigger ? [{ name: "bigger", to: "order2" }] : []),
        ],
        objects: [
          { id: "caller", type: "ArrayList", fields: [{ name: "values", value: caller }] },
          ...(items ? [{ id: "order1", type: "Order", fields: [{ name: "items", to: items }] }] : []),
          ...(items === "copy" ? [{ id: "copy", type: "List", fields: [{ name: "values", value: "pen" }] }] : []),
          ...(items === "view" ? [{ id: "view", type: "Read-only view", fields: [{ name: "list", to: "caller" }] }] : []),
          ...(bigger
            ? [
                { id: "order2", type: "Order", fields: [{ name: "items", to: "copy2" }] },
                { id: "copy2", type: "List", fields: [{ name: "values", value: "pen, book" }] },
              ]
            : []),
        ],
      },
      marks,
    ),
  ];
}

const ownership = trace(
  text("What happens when the caller keeps using the list", "Order বানানোর পরেও caller যদি list-টি ব্যবহার করে"),
  {
    active: text("Created or changed in this step", "এই ধাপে তৈরি হলো বা বদলাল"),
    window: text("The reference to follow", "যে reference ধরে এগোতে হবে"),
    done: text("Did not change", "বদলায়নি"),
    warn: text("Changed behind the order's back", "Order-এর অজান্তে বদলে গেল"),
  },
  [
    {
      id: "stored",
      label: text("Store the list", "List-টিই রাখা"),
      frames: [
        frame(
          text("The caller builds a list", "Caller একটি list বানাল"),
          text("It holds one item, a pen. No order exists yet.", "ভেতরে একটিই item, pen। Order এখনও হয়নি।"),
          memory({ caller: "pen" }, { active: ["items", "caller"] }),
        ),
        frame(
          text("this.items = items", "this.items = items"),
          text(
            "The field is `private final`, and still it refers to the caller's list. `final` fixes where the arrow points, not what is at the other end.",
            "Field-টি `private final`, তবু সে দেখছে caller-এর list-টিকেই। `final` ঠিক করে দেয় তির কোন দিকে যাবে, ওপারে কী আছে তা নয়।",
          ),
          memory({ caller: "pen", items: "caller" }, { active: ["order", "order1"], window: ["items", "order1.items"] }),
        ),
        frame(
          text("The caller reuses its list", "Caller তার list-এ আরও কিছু যোগ করল"),
          text(
            "`items.add(book)` is a normal thing for the caller to do. The “immutable” order now contains a book, and its total has changed.",
            "`items.add(book)`, caller-এর দিক থেকে খুবই স্বাভাবিক কাজ। কিন্তু “immutable” order-এর ভেতরে এখন একটি book, মোট দামও বদলে গেছে।",
          ),
          memory({ caller: "pen, book", items: "caller" }, { active: ["caller.values"], warn: ["order", "order1", "order1.items"] }),
        ),
      ],
    },
    {
      id: "wrapped",
      label: text("Wrap the list", "List মুড়ে রাখা"),
      frames: [
        frame(
          text("Collections.unmodifiableList(items)", "Collections.unmodifiableList(items)"),
          text(
            "This looks safe, because calling `add` on the result throws. But it is a view: a thin object in front of the same list.",
            "দেখে নিরাপদ মনে হয়, কারণ এর ওপর `add` ডাকলে exception আসে। কিন্তু এটি একটি view, মানে ওই একই list-এর সামনে বসানো পাতলা একটি আবরণ।",
          ),
          memory({ caller: "pen", items: "view" }, { active: ["order", "order1", "view"], window: ["view.list"] }),
        ),
        frame(
          text("The back door is still open", "Caller-এর পথ তবু খোলা"),
          text(
            "Nobody can change the list through the order. The caller changes it directly, and the view faithfully shows the new book.",
            "Order-এর ভেতর দিয়ে list বদলানো যায় না ঠিকই। কিন্তু caller বদলাচ্ছে সরাসরি, আর view-তেও নতুন book-টি দেখা যাচ্ছে।",
          ),
          memory({ caller: "pen, book", items: "view" }, { active: ["caller.values"], warn: ["order1", "view", "view.list"] }),
        ),
      ],
    },
    {
      id: "copied",
      label: text("Copy the list", "List copy করা"),
      frames: [
        frame(
          text("List.copyOf(items)", "List.copyOf(items)"),
          text(
            "The constructor makes a list of its own, and that list has no working `add`. Nobody outside has ever seen it.",
            "Constructor নিজের জন্য আলাদা একটি list বানিয়ে নিল, যেটিতে `add` কাজই করে না। বাইরের কেউ এই list কখনও হাতে পায়নি।",
          ),
          memory({ caller: "pen", items: "copy" }, { active: ["order", "order1", "copy"], window: ["order1.items"] }),
        ),
        frame(
          text("The caller adds a book", "Caller book যোগ করল"),
          text(
            "Only the caller's list changes. The order still says pen, and always will.",
            "বদলাল শুধু caller-এর list। Order-এ এখনও pen, আর সব সময় তা-ই থাকবে।",
          ),
          memory({ caller: "pen, book", items: "copy" }, { active: ["caller.values"], done: ["order1", "copy"] }),
        ),
        frame(
          text("“Changing” the order makes a new one", "Order “বদলানো” মানে নতুন একটি order"),
          text(
            "`order.withItem(book)` returns a second order with its own list. Code that holds the first one notices nothing.",
            "`order.withItem(book)` ফেরত দেয় দ্বিতীয় একটি order, তার list-ও নিজের। প্রথমটি যাদের হাতে, তারা কিছুই টের পায় না।",
          ),
          memory(
            { caller: "pen, book", items: "copy", bigger: true },
            { active: ["bigger", "order2", "copy2"], done: ["order1", "copy"] },
          ),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "An immutable object never changes after its constructor finishes. You can share it between methods and threads without copies or locks, it stays valid once it has been checked, and it works safely as a map key. For an immutable `Order`, I would make the class and its fields final, offer no setters, and copy the caller's list in the constructor, for example with `List.copyOf`. A final field alone is not enough, because the caller still holds the original list and can change it. The items must be immutable as well. An operation such as adding an item returns a new `Order`.",
    "Immutable object মানে constructor শেষ হওয়ার পর যার আর কিছুই বদলায় না। তাই copy বা lock ছাড়াই নানা method আর thread-এর মধ্যে share করা যায়, একবার যাচাই হয়ে গেলে ঠিকই থাকে, map-এর key হিসেবেও নিশ্চিন্তে চলে। Immutable `Order` বানাতে আমি class আর field-গুলো final করি, setter রাখি না, আর constructor-এ caller-এর list copy করে নিই, যেমন `List.copyOf` দিয়ে। শুধু final field-এ কাজ হয় না, কারণ আসল list তো caller-এর হাতেই, সে চাইলেই বদলাতে পারে। ভেতরের item-গুলোও immutable হওয়া চাই। Item যোগ করার মতো কাজ হলে ফেরত আসে নতুন একটি `Order`।",
  ),
  sections: [
    {
      id: "benefits",
      title: text("What you gain when nothing changes", "কিছুই না বদলালে কী লাভ"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Sharing is free.** Pass the order to billing, to the email service and to another thread. None of them can surprise the others, so no lock and no copy is needed.",
              "**নিশ্চিন্তে share করা যায়।** Order-টি billing-কে দিন, email service-কে দিন, আরেকটি thread-এও পাঠান। একজনের কাজে আরেকজনের data বদলে যাবে না, তাই lock বা copy কিছুই লাগে না।",
            ),
            text(
              "**Valid once, valid always.** The constructor checks the rules. After that no method has to ask whether the order still has items.",
              "**একবার ঠিক তো সব সময় ঠিক।** নিয়ম যাচাই হয় constructor-এ। এরপর order-এ item আছে কি না, কোনো method-কে আর তা জিজ্ঞেস করতে হয় না।",
            ),
            text(
              "**Easier debugging.** If the total is wrong, it was wrong at creation. You look at one constructor call instead of every line that touched the object.",
              "**Bug খোঁজা সহজ।** মোট দাম ভুল মানে তৈরির সময় থেকেই ভুল। Object-টি যত লাইনে ব্যবহার হয়েছে, সব না ঘেঁটে দেখতে হয় শুধু একটি constructor call।",
            ),
            text(
              "**Safe as a key.** Its hash code cannot change while it sits in a map or a set.",
              "**Key হিসেবে নিরাপদ।** Map বা set-এ থাকা অবস্থায় এর hash code বদলে যাওয়ার ভয় নেই।",
            ),
          ],
        },
      ],
    },
    {
      id: "callers-list",
      title: text("The caller still holds the list", "List-টি কিন্তু caller-এর হাতেই আছে"),
      blocks: [
        {
          type: "text",
          text: text(
            "The hard part of this question is the words “caller-supplied list”. Your class can be perfectly strict and still change, because the list was created outside it. Compare three constructors:",
            "প্রশ্নের কঠিন অংশ “caller-supplied list” কথাটি। Class-টি আপনি যত কড়া করেই লিখুন, তবু সেটি বদলে যেতে পারে, কারণ list তৈরি হয়েছে বাইরে। তিন রকম constructor মিলিয়ে দেখুন:",
          ),
        },
        ownership,
      ],
    },
    {
      id: "design",
      title: text("The complete design", "পুরো design-টি"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("An Order that really cannot change", "যে Order সত্যিই বদলায় না"),
          code: `record OrderItem(String product, int quantity, long price) {}

final class Order { // final: no subclass can add changing state
    private final String id;
    private final List<OrderItem> items;

    Order(String id, List<OrderItem> items) {
        this.id = Objects.requireNonNull(id);
        this.items = List.copyOf(items); // copy first
        if (this.items.isEmpty()) {      // then check the copy
            throw new IllegalArgumentException("An order needs an item");
        }
    }

    String id() { return id; }

    List<OrderItem> items() { return items; } // unmodifiable, safe to share

    long total() {
        long sum = 0;
        for (OrderItem item : items) sum += item.quantity() * item.price();
        return sum;
    }

    Order withItem(OrderItem item) {
        List<OrderItem> next = new ArrayList<>(items);
        next.add(item);
        return new Order(id, next);
    }
}`,
        },
        {
          type: "text",
          text: text(
            "Three details are worth saying aloud in an interview. The check runs on the copy, so another thread cannot empty the caller's list between the check and the copy. The getter needs no second copy, because `List.copyOf` returns a list that refuses changes. With a plain `new ArrayList<>(items)` you would have to wrap or copy it on the way out too. And `OrderItem` is a record with only a string and numbers. If an item had a `setQuantity`, the list would be fixed but the order would not.",
            "Interview-তে তিনটি খুঁটিনাটি মুখে বলার মতো। এক, যাচাই হচ্ছে copy-র ওপর, তাই যাচাই আর copy-র ফাঁকে অন্য thread এসে caller-এর list খালি করে দিতে পারে না। দুই, getter-এ আবার copy লাগছে না, কারণ `List.copyOf` যে list দেয় তা বদলানোই যায় না। সাধারণ `new ArrayList<>(items)` হলে বেরোনোর সময়ও মুড়ে বা copy করে দিতে হতো। তিন, `OrderItem` একটি record, ভেতরে শুধু string আর সংখ্যা। Item-এ `setQuantity` থাকলে list হয়তো স্থির থাকত, order থাকত না।",
          ),
        },
        {
          type: "note",
          tone: "tip",
          title: text("Not only in Java", "শুধু Java-র কথা নয়"),
          text: text(
            "TypeScript's `readonly` is checked by the compiler and gone at runtime, and `Object.freeze` in JavaScript protects one level only. You still have to copy the caller's array. In C++, a `std::vector` taken by value is already a separate copy. `List.copyOf` also rejects null elements with an exception, which is usually what you want.",
            "TypeScript-এর `readonly` দেখে শুধু compiler, runtime-এ এটি আর থাকে না। JavaScript-এর `Object.freeze` আগলে রাখে মাত্র এক স্তর। তাই caller-এর array copy করতেই হয়। C++-এ `std::vector` value হিসেবে নিলে সেটি এমনিতেই আলাদা copy। আর `List.copyOf` null element পেলে exception দেয়, সাধারণত আপনি সেটিই চাইবেন।",
          ),
        },
      ],
    },
    {
      id: "costs",
      title: text("What it costs", "এর দাম কী"),
      blocks: [
        {
          type: "text",
          text: text(
            "Every change creates a new object and copies the list of references. For an order with twenty items that is nothing to worry about. Adding 10,000 items one at a time through `withItem` is different, because each step copies everything so far. That adds up to more than 50 million copied references. Collect the items in an ordinary list or a builder first, then create the order once.",
            "প্রতিটি পরিবর্তনে নতুন object তৈরি হয়, আর reference-এর list-টিও copy হয়। বিশটি item-এর order-এ এ নিয়ে ভাবার কিছু নেই। কিন্তু `withItem` দিয়ে একটি একটি করে ১০,০০০ item যোগ করলে ব্যাপার আলাদা। প্রতি ধাপে আগের সবকিছু আবার copy হয়, সব মিলিয়ে ৫ কোটিরও বেশি reference। তার চেয়ে আগে সাধারণ list বা builder-এ item জড়ো করুন, তারপর order বানান একবারে।",
          ),
        },
        {
          type: "text",
          text: text(
            "Immutability also fits some things better than others. A placed order, a price or a date is a fact, so it suits them well. A shopping cart that changes on every click, or an entity that your database library loads and updates in place, is often simpler as a mutable object with a well-guarded interface.",
            "সব জিনিসে immutability সমান মানায়ও না। Place হয়ে যাওয়া order, দাম বা তারিখ একবার ঠিক হলে আর বদলায় না, তাই এদের বেলায় immutable object ভালো মানায়। কিন্তু প্রতি click-এ বদলায় এমন shopping cart, কিংবা যে entity-কে database library তুলে এনে জায়গাতেই update করে, সেগুলো mutable রাখাই অনেক সময় সহজ। শুধু interface-টি যেন class-এর নিয়মগুলো রক্ষা করে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "`final` stops the reference from changing. It does not stop the list from changing.",
      "`final` আটকায় reference বদলানো। List-এর ভেতরে বদল সে আটকায় না।",
    ),
    text(
      "Copy the caller's list on the way in, then validate the copy.",
      "ঢোকার সময়ই caller-এর list copy করুন, তারপর যাচাই করুন copy-টিকে।",
    ),
    text(
      "`Collections.unmodifiableList` is a view of the original. `List.copyOf` is independent of it.",
      "`Collections.unmodifiableList` আসল list-এরই একটি view। `List.copyOf`-এর list আসলটির সঙ্গে বাঁধা নয়।",
    ),
    text(
      "The object is only as immutable as the things inside it.",
      "Object ততটাই immutable, যতটা immutable তার ভেতরের জিনিসগুলো।",
    ),
    text(
      "To change it, return a new object. For many changes at once, use a builder.",
      "বদলাতে হলে নতুন object ফেরত দিন। একসঙ্গে অনেক বদল থাকলে builder নিন।",
    ),
  ],
  references: cite("java-immutable", "java-immutable-benefits", "java-list", "fowler-value-object", "mdn-freeze"),
};
