import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import { cite } from "../../sources";
import { classes, frame, text, trace, vars, type ClassSpecs, type NamedMarks } from "../builders";

const CLASSES: ClassSpecs = {
  printer: { name: "Printer", at: [0, 0], methods: ["print(Document)", "print(Invoice)"] },
  document: { name: "Document", at: [1, 0], methods: ["kind()"] },
  invoice: { name: "Invoice", at: [1, 1], methods: ["kind()"] },
};
const LINKS = ["printer depends document", "invoice inherits document"];

const UNKNOWN = text("not known yet", "এখনও অজানা");
const NOTHING = text("nothing yet", "এখনও কিছু নেই");

interface Known {
  declared: "Document" | "Invoice";
  object?: "Invoice";
  output?: string;
  changed?: string[];
}

function step({ declared, object, output, changed }: Known, marks: NamedMarks) {
  const known: Record<string, string | LocalizedText> = {
    "declared type": declared,
    object: object ?? UNKNOWN,
    output: output ?? NOTHING,
  };
  return [classes(CLASSES, LINKS, marks), vars(known, changed)];
}

const twoDecisions = trace(
  text("One line, decided in two steps", "একটিই লাইন, সিদ্ধান্ত দুই ধাপে"),
  {
    window: text("Still a candidate", "এখনও বাছাইয়ে আছে"),
    active: text("Chosen, or running now", "বাছাই হলো, বা এখন চলছে"),
    muted: text("Ruled out", "বাদ পড়ল"),
  },
  [
    {
      id: "as-document",
      label: text("Declared as Document", "Document হিসেবে declare করা"),
      frames: [
        frame(
          text("Compiling: two methods match the name", "Compile-এর সময়: এক নামে দুই method"),
          text(
            "The compiler reaches `printer.print(doc)` and finds two overloads. All it knows about `doc` is the type written in its declaration.",
            "Compiler `printer.print(doc)` লাইনে এসে দুটি overload পেল। `doc` নিয়ে তার জানা শুধু এটুকুই, declaration-এ কোন type লেখা আছে।",
          ),
          step({ declared: "Document" }, { window: ["printer.print(Document)", "printer.print(Invoice)"] }),
        ),
        frame(
          text("The declared type picks the overload", "Overload বাছল declared type"),
          text(
            "Not every `Document` is an `Invoice`, so the second method is out. The choice is written into the compiled code and will not be reconsidered.",
            "সব `Document` তো আর `Invoice` নয়, তাই দ্বিতীয় method-টি বাদ। এই বাছাই compiled code-এ লেখা হয়ে গেল, পরে আর কেউ নতুন করে ভাববে না।",
          ),
          step(
            { declared: "Document", changed: ["declared type"] },
            { active: ["printer.print(Document)"], muted: ["printer.print(Invoice)"] },
          ),
        ),
        frame(
          text("Running: the object shows up", "এবার program চলছে, object সামনে এলো"),
          text(
            "`print(Document)` runs and calls `d.kind()`. The object turns out to be an `Invoice`, but it is too late to switch to the other `print`.",
            "`print(Document)` চলতে চলতে `d.kind()` call করল। দেখা গেল object-টি আসলে `Invoice`। কিন্তু অন্য `print`-এ যাওয়ার সুযোগ আর নেই।",
          ),
          step(
            { declared: "Document", object: "Invoice", changed: ["object"] },
            { active: ["printer.print(Document)"], window: ["document.kind()", "invoice.kind()"], muted: ["printer.print(Invoice)"] },
          ),
        ),
        frame(
          text("The object picks the override", "Override বাছল object"),
          text(
            "`kind()` is overridden, so the search starts at the class of the object. `Invoice` has its own version, and that one runs.",
            "`kind()` override করা method, তাই খোঁজ শুরু হয় object-এর নিজের class থেকে। `Invoice`-এর নিজস্ব version আছে, চলল সেটিই।",
          ),
          step(
            { declared: "Document", object: "Invoice", output: "plain page, invoice", changed: ["output"] },
            { active: ["invoice", "invoice.kind()"], muted: ["printer.print(Invoice)", "document.kind()"] },
          ),
        ),
      ],
    },
    {
      id: "as-invoice",
      label: text("Declared as Invoice", "Invoice হিসেবে declare করা"),
      frames: [
        frame(
          text("Now both overloads fit", "এবার দুটি overload-ই খাপ খায়"),
          text(
            "The object is the same, but the variable is declared as `Invoice`. An `Invoice` is also a `Document`, so either method could take it.",
            "Object সেই একই, শুধু variable-টি declare করা `Invoice` হিসেবে। `Invoice` নিজেও একটি `Document`, তাই দুই method-ই তাকে নিতে পারত।",
          ),
          step({ declared: "Invoice" }, { window: ["printer.print(Document)", "printer.print(Invoice)"] }),
        ),
        frame(
          text("The more specific one wins", "যেটি বেশি নির্দিষ্ট, জিতল সেটিই"),
          text(
            "When several overloads fit, the compiler takes the closest match. If none is clearly closer, it reports an ambiguous call.",
            "একাধিক overload মিললে compiler সবচেয়ে কাছের type-টি নেয়। কোনোটিকেই স্পষ্ট করে কাছের বলা না গেলে ambiguous call বলে error দেয়।",
          ),
          step(
            { declared: "Invoice", changed: ["declared type"] },
            { active: ["printer.print(Invoice)"], muted: ["printer.print(Document)"] },
          ),
        ),
        frame(
          text("A different page for the same object", "একই object, কিন্তু অন্য পাতা"),
          text(
            "The override is chosen from the object exactly as before. Only the overload changed, because only the declared type changed.",
            "Override বাছাই হলো আগের মতোই, object দেখে। বদলেছে শুধু overload, কারণ বদলেছে শুধু declared type।",
          ),
          step(
            { declared: "Invoice", object: "Invoice", output: "page with total, invoice", changed: ["object", "output"] },
            { active: ["printer.print(Invoice)", "invoice", "invoice.kind()"], muted: ["printer.print(Document)", "document.kind()"] },
          ),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Overloading means several methods share a name but take different parameters. Overriding means a subclass gives its own version of a method it inherited, with the same name and parameters. An overload is chosen by the compiler, from the declared types of the arguments. An override is chosen while the program runs, from the class of the object that receives the call. One call can involve both steps: the compiler first fixes which signature is meant, then the object decides whose version of it runs.",
    "একই নামে কয়েকটি method, কিন্তু parameter আলাদা, এটি overloading। আর subclass যখন inherit করা একটি method একই নাম ও একই parameter রেখে নিজের মতো করে আবার লেখে, সেটি overriding। কোন overload চলবে তা ঠিক করে compiler, argument-গুলোর declared type দেখে। কোন override চলবে তা ঠিক হয় program চলার সময়, যে object call-টি পেল তার class দেখে। একই call-এ দুটিই ঘটতে পারে: compiler আগে ঠিক করে কোন signature-এর কথা বলা হচ্ছে, তারপর object ঠিক করে সেই signature-এর কার version চলবে।",
  ),
  sections: [
    {
      id: "difference",
      title: text("Both in one small program", "ছোট একটি program-এ দুটিই"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("print is overloaded, kind is overridden", "print হলো overload, kind হলো override"),
          code: `class Document {
    String kind() { return "document"; }
}

class Invoice extends Document {
    @Override
    String kind() { return "invoice"; }        // same signature: override
}

class Printer {
    // two overloads: same name, different parameter types
    String print(Document d) { return "plain page, " + d.kind(); }
    String print(Invoice i) { return "page with total, " + i.kind(); }
}

class PrintDemo {
    public static void main(String[] args) {
        Invoice invoice = new Invoice();
        Document doc = invoice;                 // same object, wider type
        Printer printer = new Printer();
        System.out.println(printer.print(invoice)); // page with total, invoice
        System.out.println(printer.print(doc));     // plain page, invoice
    }
}`,
        },
        {
          type: "table",
          caption: text("The two side by side", "পাশাপাশি রাখলে"),
          headers: [text("Question", "প্রশ্ন"), text("Overloading", "Overloading"), text("Overriding", "Overriding")],
          rows: [
            [
              text("Where are the methods?", "Method-গুলো কোথায় থাকে?"),
              text("Usually in one class. A subclass can add an overload too.", "সাধারণত একই class-এ। Subclass-ও নতুন overload যোগ করতে পারে।"),
              text("One in the base type, one in the subclass.", "একটি base type-এ, আরেকটি subclass-এ।"),
            ],
            [
              text("What about the parameters?", "Parameter কেমন হয়?"),
              text("They must differ in number or type.", "সংখ্যায় বা type-এ আলাদা হতেই হবে।"),
              text("They must be the same.", "হুবহু একই।"),
            ],
            [
              text("What about the return type?", "Return type?"),
              text("It may differ, but that alone is not enough.", "আলাদা হতে পারে, তবে শুধু এটি আলাদা হলে চলবে না।"),
              text("The same, or a subtype of the original.", "একই, অথবা মূলটির কোনো subtype।"),
            ],
            [
              text("When is it decided?", "সিদ্ধান্ত হয় কখন?"),
              text("At compile time, from the declared argument types.", "Compile time-এ, argument-এর declared type দেখে।"),
              text("At runtime, from the object before the dot.", "Runtime-এ, dot-এর আগের object-টি দেখে।"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "The return type cannot separate two overloads because a caller may ignore the result. In `save(order);` nothing tells the compiler which one you meant, so Java and C++ reject such a pair when you declare it.",
            "শুধু return type দিয়ে দুটি overload আলাদা করা যায় না, কারণ caller ফেরত আসা মানটি না-ও নিতে পারে। `save(order);` লিখলে আপনি কোনটি চাইলেন, compiler তা বুঝবে কী দেখে? তাই Java আর C++ এমন জোড়া declare করতেই দেয় না।",
          ),
        },
      ],
    },
    {
      id: "when-decided",
      title: text("When each choice is made", "কোন সিদ্ধান্ত কখন হয়"),
      blocks: [
        {
          type: "text",
          text: text(
            "The last line of the program is the interesting one. The object is an invoice, yet it gets the plain page. Follow the call:",
            "Program-এর শেষ লাইনটিই মজার। Object একটি invoice, অথচ ছাপা হলো সাদামাটা পাতা। Call-টি ধাপে ধাপে দেখুন:",
          ),
        },
        twoDecisions,
        {
          type: "text",
          text: text(
            "So the receiver, the object before the dot, is examined at runtime. The arguments inside the brackets are not: only their declared types count, and only at compile time. If the page should depend on what the document really is, do not overload on it. Put the behavior in an overridden method of `Document`, such as `printOn(printer)`, and let the object choose.",
            "মানে, dot-এর আগে যে object, runtime-এ শুধু তাকেই দেখা হয়। Bracket-এর ভেতরের argument-গুলোকে আর দেখা হয় না। তাদের বেলায় হিসাব শেষ compile time-এই, declared type দেখে। কোন পাতা ছাপা হবে তা যদি document-টি আসলে কী তার ওপর নির্ভর করে, তাহলে overload করবেন না। কাজটি `Document`-এর একটি method-এ রাখুন, যেমন `printOn(printer)`, আর subclass-এ override করুন। তখন object নিজেই বেছে নেবে।",
          ),
        },
      ],
    },
    {
      id: "trap",
      title: text("The overload you wrote by accident", "ভুল করে লেখা overload"),
      blocks: [
        {
          type: "text",
          text: text(
            "The confusion costs real time when you mean to override but write an overload. This class compiles without a complaint:",
            "সবচেয়ে ভোগায় সেই ভুলটি, যেখানে আপনি override করতে চেয়েছিলেন, কিন্তু লিখে ফেলেছেন overload। নিচের class-টি নির্বিঘ্নে compile হয়:",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("equals(Money) does not replace equals(Object)", "equals(Money) কিন্তু equals(Object)-এর জায়গা নেয় না"),
          code: `class Money {
    final int amount;
    Money(int amount) { this.amount = amount; }

    // @Override here would be a compile error, and that is the point
    public boolean equals(Money other) { return amount == other.amount; }
}

class MoneyDemo {
    public static void main(String[] args) {
        Money fifty = new Money(50);
        System.out.println(fifty.equals(new Money(50)));            // true
        System.out.println(List.of(fifty).contains(new Money(50))); // false
    }
}`,
        },
        {
          type: "text",
          text: text(
            "The direct call sees a `Money` argument and picks your method. The list was compiled long ago against `equals(Object)`, which you never overrode, so it still compares identity. The fix is to take an `Object` parameter, and to override `hashCode` along with it. Write `@Override` every time (`override` in C++ and C#), and the compiler reports this mistake for you.",
            "সরাসরি call-এ argument-এর type `Money`, তাই আপনার method-টিই বাছাই হয়। কিন্তু list-এর code বহু আগে compile হয়েছে `equals(Object)` ধরে। সেটি আপনি override করেননি, তাই সেখানে এখনও মিলিয়ে দেখা হয় দুটি একই object কি না। ঠিক করতে হলে parameter নিন `Object`, সঙ্গে `hashCode`-ও override করুন। আর প্রতিবার `@Override` লিখুন (C++ আর C#-এ `override`), তাহলে ভুলটি compiler-ই ধরিয়ে দেবে।",
          ),
        },
      ],
    },
    {
      id: "languages",
      title: text("Not every language has both", "সব ভাষায় দুটি নেই"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Java:** instance methods can be overridden by default. `static` and `private` methods cannot, so those calls are settled at compile time. A `final` method cannot be overridden any further.",
              "**Java:** instance method এমনিতেই override করা যায়। `static` আর `private` method যায় না, তাই এসব call-এর সিদ্ধান্ত compile time-এই হয়ে যায়। কোনো method `final` হলে তাকে এর নিচে আর override করা যায় না।",
            ),
            text(
              "**C++ and C#:** a method can be overridden only if the base declares it so, usually with `virtual`. C# has one exception for overloads: with a `dynamic` argument the choice moves to runtime.",
              "**C++ আর C#:** base class আগে থেকে অনুমতি দিলে, সাধারণত `virtual` লিখে, তবেই method-টি override করা যায়। C#-এ overload নিয়ে একটি ব্যতিক্রম আছে: argument `dynamic` হলে বাছাইটি runtime-এ চলে যায়।",
            ),
            text(
              "**Python and JavaScript:** overriding works, overloading by type does not exist. A second method with the same name in a class silently replaces the first. People use default values or check the argument inside one method.",
              "**Python আর JavaScript:** overriding আছে, type দেখে overloading নেই। এক class-এ একই নামে দ্বিতীয় method লিখলে প্রথমটি চুপচাপ মুছে যায়। সেখানে তাই default মান দেওয়া হয়, নয়তো এক method-এর ভেতরেই argument যাচাই করা হয়।",
            ),
            text(
              "**TypeScript:** you may declare several signatures, but there is one body behind them. They guide the type checker and disappear when the code runs.",
              "**TypeScript:** কয়েকটি signature লেখা যায়, তবে সবার পেছনে body একটিই। এগুলো type checker-এর জন্য, code চলার সময় আর থাকে না।",
            ),
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("When should you overload?", "Overload কখন করবেন?"),
          text: text(
            "When every version means the same thing and the reader does not care which one runs, as with `print(int)` and `print(String)`. If the versions behave differently, give them different names. `printWithTotal` would have prevented the surprise above.",
            "সব version-এর অর্থ যখন এক, আর কোনটি চলল তা নিয়ে পাঠকের মাথা ঘামাতে হয় না, যেমন `print(int)` আর `print(String)`। আচরণ আলাদা হলে নামও আলাদা দিন। উপরে method-টির নাম `printWithTotal` হলে ওই বিভ্রান্তি তৈরিই হতো না।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Overload: same name, different parameters. Override: same signature, new version in a subclass.",
      "Overload মানে একই নাম, আলাদা parameter। Override মানে একই signature, subclass-এ নতুন version।",
    ),
    text(
      "The compiler picks the overload from declared types. The object picks the override at runtime.",
      "Overload বাছে compiler, declared type দেখে। Override বাছে object, runtime-এ।",
    ),
    text(
      "Passing a subclass object through a base type variable can select a different overload.",
      "Subclass-এর object-কে base type-এর variable দিয়ে পাঠালে অন্য overload বাছাই হতে পারে।",
    ),
    text(
      "Always write `@Override` or `override`, so an accidental overload becomes a compile error.",
      "সবসময় `@Override` বা `override` লিখুন। তাহলে ভুল করে overload লিখে ফেললে compile-ই হবে না।",
    ),
  ],
  references: cite("jls-methods", "java-overloading", "java-override", "cpp-virtual", "gfg-overloading-overriding", "ms-dynamic"),
};
