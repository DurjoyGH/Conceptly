import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, text, trace, vars, type ClassSpecs, type NamedMarks } from "../builders";

const REFUNDS: ClassSpecs = {
  desk: { name: "RefundDesk", at: [1, 0], methods: ["total(items)"] },
  ticket: { name: "Ticket", type: "abstract", at: [0, 1], fields: ["seat"] },
  refundable: { name: "Refundable", type: "interface", at: [1, 1], methods: ["refundAmount()"] },
  concert: { name: "ConcertTicket", at: [0, 2], methods: ["refundAmount()"] },
  order: { name: "ShopOrder", at: [1, 2], methods: ["refundAmount()"] },
};
const REFUND_LINKS = ["desk depends refundable", "concert inherits ticket", "order implements refundable"];

const refunds = (marks: NamedMarks) => [classes(REFUNDS, [...REFUND_LINKS, "concert implements refundable"], marks)];
/** The design that Java rejects: `ConcertTicket` with two parent classes. */
const twoParents = (marks: NamedMarks) => [
  classes(
    { ...REFUNDS, refundable: { ...REFUNDS.refundable, type: "abstract" } },
    ["desk depends refundable", "concert inherits ticket", "order inherits refundable", "concert inherits refundable"],
    marks,
  ),
];

const IMPORTERS: ClassSpecs = {
  base: {
    name: "SalesImporter",
    type: "abstract",
    at: [0.5, 0],
    fields: ["total", "rejected"],
    methods: ["run(lines)", "amountOf(line)"],
  },
  csv: { name: "CsvImporter", at: [0, 1], methods: ["amountOf(line)"] },
  pipe: { name: "PipeImporter", at: [1, 1], methods: ["amountOf(line)"] },
};

function importing(line: string, total: number, rejected: number, marks: NamedMarks, changed: string[] = []) {
  return [
    classes(IMPORTERS, ["csv inherits base", "pipe inherits base"], marks),
    vars({ line, total, rejected }, changed),
  ];
}

const bothDesigns = trace(
  text("What each design gives you", "কোন design থেকে কী পাওয়া যায়"),
  {
    active: text("Code or field used in this step", "এই ধাপে যে code বা field কাজে লাগছে"),
    window: text("What that code relies on", "সেই code যার ওপর নির্ভর করছে"),
    warn: text("Not allowed", "এটি করা যায় না"),
  },
  [
    {
      id: "interface",
      label: text("Interface: refunds", "Interface: refund"),
      frames: [
        frame(
          text("The desk needs one ability", "Desk-এর দরকার একটিমাত্র ক্ষমতা"),
          text(
            "`RefundDesk` adds up refunds. It does not care what the items are, as long as each one can answer `refundAmount()`.",
            "`RefundDesk` refund-এর টাকা যোগ করে। জিনিসগুলো কী, তা নিয়ে তার মাথাব্যথা নেই। প্রত্যেকে `refundAmount()`-এর উত্তর দিতে পারলেই হলো।",
          ),
          refunds({ active: ["desk", "desk.total(items)"], window: ["refundable", "desk>refundable"] }),
        ),
        frame(
          text("Two unrelated classes qualify", "সম্পর্কহীন দুটি class-ই চলে"),
          text(
            "An order returns the full amount, a ticket returns half. They share no code and no parent, only the promise.",
            "Order ফেরত দেয় পুরো টাকা, ticket দেয় অর্ধেক। দুজনের মধ্যে code বা parent class কিছুই এক নয়, এক শুধু প্রতিশ্রুতিটি।",
          ),
          refunds({
            active: ["concert", "concert.refundAmount()", "order", "order.refundAmount()"],
            window: ["concert>refundable", "order>refundable"],
          }),
        ),
        frame(
          text("The ticket already has a parent", "Ticket-এর parent আগে থেকেই আছে"),
          text(
            "`ConcertTicket` extends `Ticket` to get the seat. That uses up its only parent class, but it can still add any number of interfaces.",
            "Seat-এর অংশটুকু পেতে `ConcertTicket` আগেই `Ticket`-কে extend করেছে। Parent class নেওয়ার একটিই সুযোগ, সেটি শেষ। Interface কিন্তু যত খুশি নেওয়া যায়।",
          ),
          refunds({ active: ["concert"], window: ["ticket", "concert>ticket", "concert>refundable"] }),
        ),
        frame(
          text("As an abstract class it would not fit", "Abstract class হলে আটকে যেত"),
          text(
            "If `Refundable` were an abstract class, the ticket would need two parents. Java, C# and TypeScript refuse to compile that.",
            "`Refundable` যদি abstract class হতো, ticket-এর লাগত দুটি parent। Java, C# বা TypeScript-এ তা compile-ই হয় না।",
          ),
          twoParents({ warn: ["concert", "concert>refundable"], window: ["concert>ticket"] }),
          "error",
        ),
      ],
    },
    {
      id: "abstract-class",
      label: text("Abstract class: imports", "Abstract class: import"),
      frames: [
        frame(
          text("run lives in the base class", "run থাকে base class-এ"),
          text(
            "You call `run(lines)` on a `CsvImporter`. That class has no `run` of its own, so the shared one in the base executes.",
            "`CsvImporter`-এর object-এ `run(lines)` call করলেন। এই class-এ নিজের কোনো `run` নেই, তাই চলছে base class-এর সবার জন্য লেখা code।",
          ),
          importing("pen,50", 0, 0, { active: ["base.run(lines)"], window: ["csv", "csv>base"] }, ["line"]),
        ),
        frame(
          text("The base asks the subclass", "Base প্রশ্ন করে subclass-কে"),
          text(
            "Only one step differs per format: finding the amount. The base left it abstract, so the call goes down to the CSV version, which returns 50.",
            "Format ভেদে বদলায় একটিই ধাপ, টাকার অঙ্কটি খুঁজে বের করা। Base সেটি abstract রেখেছে। তাই call নেমে গেল CSV-র version-এ, উত্তর এলো 50।",
          ),
          importing("pen,50", 0, 0, { active: ["csv", "csv.amountOf(line)"], window: ["base.amountOf(line)"] }),
        ),
        frame(
          text("The result goes into shared state", "ফল জমা হয় base-এর field-এ"),
          text(
            "Back in `run`, the base adds 50 to its own field `total`. An interface could not do this, because it has no instance fields.",
            "`run`-এ ফিরে base নিজের `total` field-এ 50 যোগ করল। Interface দিয়ে এটি হতো না, কারণ তার কোনো instance field থাকে না।",
          ),
          importing("pen,50", 50, 0, { active: ["base.total"], window: ["base.run(lines)"] }, ["total"]),
        ),
        frame(
          text("Bad lines are handled once", "ভুল লাইনের হিসাব এক জায়গাতেই"),
          text(
            "`abc` is not a number, so the CSV version throws. The base catches it and counts one rejection, for every format there will ever be.",
            "`abc` কোনো সংখ্যা নয়, তাই CSV-র version exception throw করল। Base সেটি ধরে rejected এক বাড়াল। ভবিষ্যতের সব format-ও এই সুবিধা পাবে।",
          ),
          importing("book,abc", 50, 1, { active: ["base.rejected"], window: ["base.run(lines)", "csv.amountOf(line)"] }, [
            "line",
            "rejected",
          ]),
        ),
        frame(
          text("A new format writes one method", "নতুন format মানে একটিমাত্র method"),
          text(
            "`PipeImporter` splits on another character and inherits the rest. Its object starts with its own counters at 0.",
            "`PipeImporter` শুধু অন্য একটি চিহ্ন ধরে লাইন ভাঙে, বাকি সব inherit করে পাওয়া। তার object-এর নিজের counter শুরু হয় 0 থেকে।",
          ),
          importing("pen|50", 0, 0, { active: ["pipe", "pipe.amountOf(line)"], window: ["base.run(lines)", "pipe>base"] }, [
            "line",
            "total",
            "rejected",
          ]),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "An interface says what a class can do. An abstract class is a partly written class: it can hold fields, constructors and finished methods, and it leaves some methods for subclasses. A class can implement many interfaces but, in Java, C# and TypeScript, extend only one class. Choose an interface when unrelated classes need to be used in the same way, such as anything that can be refunded. Choose an abstract class when closely related classes share state and a fixed sequence of steps, such as importers that differ only in how they read a line. If you are unsure, start with the interface, because it commits you to less.",
    "Interface বলে একটি class কী করতে পারে। Abstract class হলো অর্ধেক লেখা একটি class: তাতে field, constructor আর পুরোপুরি লেখা method থাকতে পারে, আর কিছু method সে ছেড়ে দেয় subclass-এর জন্য। একটি class অনেক interface implement করতে পারে, কিন্তু Java, C# আর TypeScript-এ extend করতে পারে মাত্র একটি class। পরস্পর সম্পর্কহীন class-কে একইভাবে ব্যবহার করতে হলে interface নিন, যেমন refund দেওয়া যায় এমন সবকিছু। কাছাকাছি ধরনের class যখন একই state রাখে আর একই ধাপে কাজ করে, তখন abstract class, যেমন এমন কিছু importer যাদের তফাত শুধু লাইন পড়ার ধরনে। দ্বিধা থাকলে interface দিয়ে শুরু করুন, কারণ তাতে বাঁধা পড়তে হয় কম।",
  ),
  sections: [
    {
      id: "difference",
      title: text("The difference that matters", "আসল তফাতটা কোথায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "You cannot create an object of either one directly, and both can leave methods unwritten. The old rule “an interface has no code” stopped being true with Java 8 and C# 8, which allow default methods. What remains is **state**: an abstract class can store data in every object, an interface cannot.",
            "দুটির কোনোটি থেকেই সরাসরি object বানানো যায় না, আর দুটিতেই না-লেখা method থাকতে পারে। “Interface-এ কোনো code থাকে না” কথাটি আর খাটে না, কারণ Java 8 আর C# 8 থেকে default method লেখা যায়। যে তফাত এখনও আছে, সেটি **state**-এর। Abstract class প্রতিটি object-এ data রাখতে পারে, interface পারে না।",
          ),
        },
        {
          type: "table",
          caption: text("In Java. C# is almost the same", "Java-র হিসাবে, C#-ও প্রায় একই"),
          headers: [text("What it can have", "কী থাকতে পারে"), text("Interface", "Interface"), text("Abstract class", "Abstract class")],
          rows: [
            [
              text("Instance fields", "Instance field"),
              text("None, only constants", "নেই, শুধু constant"),
              text("Yes, of any kind", "আছে, যেকোনো ধরনের"),
            ],
            [
              text("Constructor", "Constructor"),
              text("None", "নেই"),
              text("Yes, called by the subclass", "আছে, subclass call করে"),
            ],
            [
              text("Finished methods", "পুরো লেখা method"),
              text("Default methods, but they have no instance fields to use", "Default method, তবে ব্যবহার করার মতো instance field নেই"),
              text("Yes, and they can use the fields", "আছে, field-ও ব্যবহার করতে পারে"),
            ],
            [
              text("Protected members", "Protected member"),
              text("No in Java, yes since C# 8", "Java-তে নেই, C#-এ আছে version 8 থেকে"),
              text("Yes", "আছে"),
            ],
            [
              text("How many per class", "এক class-এ কয়টি"),
              text("As many as you need", "যত দরকার"),
              text("One", "একটি"),
            ],
          ],
        },
      ],
    },
    {
      id: "designs",
      title: text("One good design for each", "দুটির জন্য দুটি design"),
      blocks: [
        { type: "heading", text: text("Interface: anything that can be refunded", "Interface: refund দেওয়া যায় এমন সবকিছু") },
        {
          type: "text",
          text: text(
            "A shop sells goods and concert tickets. Both can be refunded, but by different rules, and nothing else about them is alike.",
            "একটি দোকান পণ্য বেচে, concert-এর টিকিটও বেচে। দুটিরই টাকা ফেরত দেওয়া যায়, তবে নিয়ম আলাদা। এর বাইরে দুটির মধ্যে আর কোনো মিল নেই।",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("An ability that unrelated classes share", "সম্পর্কহীন class-এর একই ক্ষমতা"),
          code: `interface Refundable {
    int refundAmount();
}

abstract class Ticket {
    private final String seat;
    Ticket(String seat) { this.seat = seat; }
    String seat() { return seat; }
}

class ConcertTicket extends Ticket implements Refundable {
    private final int price;
    ConcertTicket(String seat, int price) { super(seat); this.price = price; }
    @Override public int refundAmount() { return price / 2; }
}

class ShopOrder implements Refundable {
    private final int paid;
    ShopOrder(int paid) { this.paid = paid; }
    @Override public int refundAmount() { return paid; }
}

class RefundDesk {
    int total(List<Refundable> items) {
        return items.stream().mapToInt(Refundable::refundAmount).sum();
    }
}`,
        },
        { type: "heading", text: text("Abstract class: importers that share the work", "Abstract class: যে importer-গুলোর বেশিরভাগ কাজ একই") },
        {
          type: "text",
          text: text(
            "Sales files arrive in several formats. Every importer walks through the lines, adds up amounts and counts bad lines. Only the reading of a line differs.",
            "বিক্রির file আসে নানা format-এ। সব importer-ই লাইন ধরে ধরে এগোয়, টাকা যোগ করে, ভুল লাইন গোনে। তফাত শুধু একটি লাইন পড়ার নিয়মে।",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("The base keeps the steps and the counters", "ধাপ আর counter থাকে base-এ"),
          code: `abstract class SalesImporter {
    private int total;
    private int rejected;

    final void run(List<String> lines) {          // the fixed steps
        for (String line : lines) {
            try {
                total += amountOf(line);
            } catch (NumberFormatException | IndexOutOfBoundsException e) {
                rejected++;
            }
        }
    }

    protected abstract int amountOf(String line); // the one gap

    String summary() { return total + " sold, " + rejected + " rejected"; }
}

class CsvImporter extends SalesImporter {
    @Override protected int amountOf(String line) {
        return Integer.parseInt(line.split(",")[1]);
    }
}

class PipeImporter extends SalesImporter {
    @Override protected int amountOf(String line) {
        return Integer.parseInt(line.split("\\\\|")[1]);
    }
}`,
        },
        {
          type: "text",
          text: text(
            "Fixed steps with one gap for the subclass is known as the **Template Method** pattern. Step through both designs:",
            "ধাপগুলো বাঁধা, শুধু একটি ফাঁকা জায়গা পূরণ করে subclass, এর নাম **Template Method** pattern। দুটি design-ই ধাপে ধাপে দেখুন:",
          ),
        },
        bothDesigns,
      ],
    },
    {
      id: "choose",
      title: text("How to decide", "সিদ্ধান্ত নেবেন কীভাবে"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Start with an interface** when callers only need to use the thing. It is also the easier one to replace with a fake in a test.",
              "**Interface দিয়ে শুরু করুন**, যদি caller-এর দরকার হয় শুধু জিনিসটি ব্যবহার করা। Test-এ এর জায়গায় একটি fake বসানোও সহজ।",
            ),
            text(
              "**Move to an abstract class** when you notice the same fields and the same steps in several implementations. Shared code alone is a weak reason: a small helper object can hold it without spending the only parent slot.",
              "**Abstract class-এ যান** তখন, যখন দেখবেন কয়েকটি implementation-এ একই field আর একই ধাপ ঘুরে ফিরে আসছে। শুধু কিছু code মিলে যাওয়া যথেষ্ট কারণ নয়। ওই code ছোট একটি helper object-এও রাখা যায়, তাতে একমাত্র parent-এর জায়গাটি খরচ হয় না।",
            ),
            text(
              "**Use both** in a library. Java's `Map` is the interface callers see, and `AbstractMap` is optional help for those who implement it.",
              "**Library-তে দুটিই রাখুন।** Java-তে caller দেখে `Map` interface-টি, আর যারা নিজের map বানাতে চায় তাদের বাড়তি সুবিধা দেয় `AbstractMap`।",
            ),
            text(
              "**Plan for growth.** A new abstract method breaks every existing implementation, in both cases. A default method in the interface, or a finished method in the abstract class, does not.",
              "**পরে বড় হবে, সেটিও ভাবুন।** নতুন abstract method দিলে পুরোনো সব implementation ভেঙে যায়, দুই ক্ষেত্রেই। কিন্তু interface-এ default method, বা abstract class-এ পুরো লেখা method যোগ করলে ভাঙে না।",
            ),
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("Other languages draw the line elsewhere", "সব ভাষায় সীমারেখা এক নয়"),
          text: text(
            "C++ has no `interface` keyword. You write a class with only pure virtual functions, no data and a virtual destructor, and a class may inherit from several. A TypeScript interface exists only for the type checker and leaves nothing at runtime, while an abstract class is a real class there. Python uses `abc.ABC` for abstract classes, or `typing.Protocol` when having the right methods should be enough.",
            "C++-এ `interface` নামে কোনো keyword নেই। সেখানে এমন class লেখা হয় যাতে শুধু pure virtual function আর একটি virtual destructor থাকে, কোনো data থাকে না। একটি class এমন কয়েকটি থেকে inherit করতে পারে। TypeScript-এর interface শুধু type checker-এর জন্য, runtime-এ তার চিহ্ন থাকে না, তবে abstract class সেখানে সত্যিকারের class। Python-এ abstract class হয় `abc.ABC` দিয়ে, আর ঠিক method থাকলেই যথেষ্ট হলে `typing.Protocol`।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Interface: a promise that unrelated classes can keep. Abstract class: a half-finished class for close relatives.",
      "Interface হলো এমন প্রতিশ্রুতি, যা সম্পর্কহীন class-ও রাখতে পারে। Abstract class হলো কাছের class-দের জন্য অর্ধেক লেখা একটি class।",
    ),
    text(
      "Default methods blurred the line, but only the abstract class can hold data per object.",
      "Default method এসে তফাত কমিয়েছে, তবে প্রতি object-এ data রাখতে পারে শুধু abstract class।",
    ),
    text(
      "You get one parent class and many interfaces, so spend the parent slot on purpose.",
      "Parent class একটিই, interface অনেক। তাই parent-এর জায়গাটি ভেবেচিন্তে খরচ করুন।",
    ),
    text(
      "When in doubt, give callers an interface. A shared base can be added behind it later.",
      "দ্বিধায় থাকলে caller-কে interface দিন। পেছনে একটি base class পরেও যোগ করা যায়।",
    ),
  ],
  references: cite("java-abstract", "java-multiple-inheritance", "java-default-methods", "ms-inheritance", "cpp-core-guidelines", "ms-interface"),
};
