import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import { cite } from "../../sources";
import { frame, objects, text, trace, vars, type NamedMarks } from "../builders";

const UNDECIDED = text("not decided", "ঠিক হয়নি");

interface Lookup {
  /** The name the caller uses, and the type it was declared with. */
  name: "parcel" | "box";
  declared: "Parcel" | "FragileParcel";
  runs?: string;
  changed?: string[];
}

function lookup({ name, declared, runs, changed }: Lookup, marks: NamedMarks = {}) {
  const known: Record<string, string | LocalizedText> = { "declared type": declared, runs: runs ?? UNDECIDED };
  return [
    objects(
      {
        variables: [{ name, to: "object" }],
        objects: [
          { id: "object", type: "FragileParcel", fields: [{ name: "vtable", to: "table" }] },
          {
            id: "table",
            type: text("Table of FragileParcel", "FragileParcel-এর table"),
            fields: [{ name: "price()", value: "FragileParcel::price" }],
          },
        ],
      },
      marks,
    ),
    vars(known, changed),
  ];
}

const twoLookups = trace(
  text("How each call finds its code", "কোন call কীভাবে তার code খুঁজে পায়"),
  {
    active: text("What decides in this step", "এই ধাপে যে সিদ্ধান্ত নিচ্ছে"),
    window: text("The path being followed", "যে পথ ধরে এগোনো হচ্ছে"),
    muted: text("Never asked", "একে জিজ্ঞেসই করা হয় না"),
  },
  [
    {
      id: "override",
      label: text("price: overridden", "price: override করা"),
      frames: [
        frame(
          text("Two types meet in one line", "এক লাইনে দুটি type"),
          text(
            "`parcel` is declared as `Parcel&`, but the object it refers to was created as a `FragileParcel`. The call is `parcel.price()`.",
            "`parcel` declare করা হয়েছে `Parcel&` হিসেবে, কিন্তু যে object-কে দেখাচ্ছে সেটি তৈরি `FragileParcel` থেকে। Call হলো `parcel.price()`।",
          ),
          lookup({ name: "parcel", declared: "Parcel" }, { window: ["parcel"] }),
        ),
        frame(
          text("The compiler leaves the choice open", "Compiler সিদ্ধান্ত নেয় না"),
          text(
            "It finds `price` in `Parcel` and sees `virtual`. So it does not write “run `Parcel::price`” into the program. It writes “ask the object”.",
            "`Parcel`-এ `price` পাওয়া গেল, সঙ্গে লেখা `virtual`। তাই compiler program-এ “`Parcel::price` চালাও” লেখে না। লেখে, “object-কে জিজ্ঞেস করো”।",
          ),
          lookup({ name: "parcel", declared: "Parcel", changed: ["declared type"] }, { window: ["parcel"] }),
        ),
        frame(
          text("The object points to its table", "Object দেখিয়ে দেয় তার table"),
          text(
            "Each object of a class with virtual functions carries a hidden pointer to a table of its own class. The call follows it.",
            "Virtual function আছে এমন class-এর প্রতিটি object-এ লুকানো একটি pointer থাকে, নিজের class-এর table-এর দিকে। Call সেটি ধরেই এগোয়।",
          ),
          lookup({ name: "parcel", declared: "Parcel" }, { window: ["parcel", "object.vtable"], active: ["object"] }),
        ),
        frame(
          text("The derived version runs", "চলল derived version"),
          text(
            "The entry for `price` holds the version from `FragileParcel`, so the result is 160. The declared type only allowed the call. The object chose the code.",
            "Table-এ `price`-এর ঘরে আছে `FragileParcel`-এর version, তাই উত্তর 160। Declared type শুধু call করার অনুমতি দিয়েছে। কোন code চলবে তা বেছেছে object।",
          ),
          lookup(
            { name: "parcel", declared: "Parcel", runs: "FragileParcel::price", changed: ["runs"] },
            { window: ["object.vtable"], active: ["table", "table.price()"] },
          ),
        ),
      ],
    },
    {
      id: "hide",
      label: text("label: hidden", "label: hide করা"),
      frames: [
        frame(
          text("The same start, another method", "শুরুটা একই, method আলাদা"),
          text(
            "Now the call is `parcel.label()`. Both classes define `label`, but the base did not mark it `virtual`.",
            "এবার call হলো `parcel.label()`। `label` দুই class-এই আছে, কিন্তু base class-এ সেটি `virtual` নয়।",
          ),
          lookup({ name: "parcel", declared: "Parcel" }, { window: ["parcel"] }),
        ),
        frame(
          text("The compiler decides on the spot", "Compiler তখনই ঠিক করে ফেলল"),
          text(
            "It looks in the declared type, finds `Parcel::label` and fixes the call to it. There is no `label` entry in the table, and nobody looks at the object.",
            "Declared type-এ খুঁজে `Parcel::label` পেল, আর call-টি তাতেই বেঁধে দিল। Table-এ `label`-এর কোনো ঘরই নেই, object-এর দিকেও কেউ তাকায় না।",
          ),
          lookup(
            { name: "parcel", declared: "Parcel", runs: "Parcel::label", changed: ["declared type", "runs"] },
            { muted: ["object", "table"] },
          ),
        ),
        frame(
          text("Another name, another answer", "অন্য নামে ডাকলে অন্য উত্তর"),
          text(
            "`box` names the same object but is declared as `FragileParcel`. The search starts there, so `box.label()` runs the derived version.",
            "`box` নামটিও ওই একই object-এর, তবে declare করা `FragileParcel` হিসেবে। খোঁজ শুরু হয় সেখান থেকেই, তাই `box.label()` চালায় derived version।",
          ),
          lookup(
            { name: "box", declared: "FragileParcel", runs: "FragileParcel::label", changed: ["declared type", "runs"] },
            { muted: ["object", "table"] },
          ),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "If the method is overridden, the derived version runs. The type of the variable decides which calls are allowed, but the object decides which code runs, and that happens at runtime. If the derived class only hides the method, the compiler decides from the declared type of the variable, so the base version runs, even though the object is a derived one. The same object can then behave in two ways, depending on the type of the variable you use to reach it. In C++ and C# you get overriding by writing `virtual` and `override`. In Java, instance methods are overridden, while static methods and fields are hidden.",
    "Method-টি override করা হলে derived version চলে। Variable-এর type ঠিক করে কোন call করা যাবে, কিন্তু কোন code চলবে তা ঠিক করে object, আর সেটি হয় runtime-এ। Derived class যদি method-টি শুধু hide করে, তাহলে সিদ্ধান্ত নেয় compiler, variable-এর declared type দেখে। তাই object derived হলেও চলে base version। ফলে একই object দুই রকম আচরণ করতে পারে, কোন type-এর variable দিয়ে তাকে ধরলেন তার ওপর নির্ভর করে। C++ আর C#-এ override পেতে `virtual` আর `override` লিখতে হয়। Java-তে instance method override হয়, আর static method ও field হয় hide।",
  ),
  sections: [
    {
      id: "two-calls",
      title: text("Two calls through the same variable", "একই variable দিয়ে দুটি call"),
      blocks: [
        {
          type: "text",
          text: text(
            "There are two types in play. The **declared type** is what you wrote in front of the variable, and the compiler knows it. The **runtime type** is the class the object was created from. Below, `price` is overridden and `label` is hidden:",
            "এখানে type আছে দুটি। Variable-এর আগে যা লিখেছেন সেটি **declared type**, compiler এটি জানে। আর object যে class থেকে তৈরি, সেটি **runtime type**। নিচের code-এ `price` override করা, `label` শুধু hide করা:",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("One object, two kinds of lookup", "একটি object, দুই রকম খোঁজ"),
          code: `class Parcel {
public:
    virtual ~Parcel() = default;
    virtual int price() const { return 100; }
    std::string label() const { return "STANDARD"; } // not virtual
};

class FragileParcel : public Parcel {
public:
    int price() const override { return 160; }
    std::string label() const { return "FRAGILE"; }  // hides Parcel::label
};

int main() {
    FragileParcel box;
    Parcel& parcel = box; // declared as Parcel, refers to a FragileParcel

    std::cout << parcel.price() << "\\n"; // 160
    std::cout << parcel.label() << "\\n"; // STANDARD
    std::cout << box.label() << "\\n";    // FRAGILE
}`,
        },
        twoLookups,
        {
          type: "text",
          text: text(
            "The table in the picture is called a vtable. The C++ standard only defines the behavior, but this is how common compilers produce it. Java and C# runtimes use a similar idea.",
            "ছবির table-টির নাম vtable। C++ standard শুধু আচরণটুকু বলে দেয়, তবে প্রচলিত compiler-গুলো কাজটি এভাবেই করে। Java আর C#-এর runtime-ও কাছাকাছি কৌশল নেয়।",
          ),
        },
      ],
    },
    {
      id: "bug",
      title: text("Why hiding is usually a bug", "Hide হলে সাধারণত bug হয় কেন"),
      blocks: [
        {
          type: "text",
          text: text(
            "Look at the output again. The customer pays the fragile price of 160, and the box travels with a STANDARD sticker. Nothing crashed. A test that uses a `FragileParcel` variable passes, because there the hidden method works. The shipping code, which handles all parcels as `Parcel`, gets the wrong one.",
            "Output-টি আবার দেখুন। ক্রেতা দিলেন fragile-এর দাম 160, অথচ বাক্সে লাগল STANDARD লেখা sticker। কোথাও crash নেই। Test-এ `FragileParcel` type-এর variable থাকলে সেটিও পাস করবে, কারণ সেখানে derived version-ই চলে। ভুল লেখাটি পায় আসল shipping code, যেটি সব বাক্সকে `Parcel` হিসেবে ধরে।",
          ),
        },
        {
          type: "text",
          text: text(
            "It usually happens by accident, in one of these ways:",
            "সাধারণত কেউ ইচ্ছে করে hide করে না। এভাবে হয়ে যায়:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**The base method is not `virtual`.** In C++ the derived version then hides it without a word from the compiler by default.",
              "**Base-এর method `virtual` নয়।** C++-এ তখন derived version সেটিকে hide করে, আর compiler এমনিতে কোনো warning-ও দেয় না।",
            ),
            text(
              "**The keyword is missing.** In C#, leaving out `override` hides even a `virtual` method. You get a warning, and the program behaves as if you had written `new`.",
              "**Keyword বাদ পড়েছে।** C#-এ `override` না লিখলে `virtual` method-ও hide হয়ে যায়। একটি warning আসে, আর program চলে এমনভাবে যেন আপনি `new` লিখেছেন।",
            ),
            text(
              "**The parameters differ slightly.** In C++, `price(int)` in the derived class does not override `price()`. It hides it, so `box.price()` no longer compiles, while `parcel.price()` runs the base version.",
              "**Parameter একটু আলাদা।** C++-এ derived class-এর `price(int)` কিন্তু `price()`-কে override করে না, hide করে। ফলে `box.price()` আর compile হয় না, আর `parcel.price()` চালায় base version।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "One habit catches all three. Write `override` (or `@Override` in Java) whenever you mean to replace a method, and the compiler refuses if there is nothing to override.",
            "একটি অভ্যাসেই তিনটি ভুল ধরা পড়ে। Method বদলানোর ইচ্ছা থাকলে সবসময় `override` লিখুন (Java-তে `@Override`)। Override করার মতো কিছু না থাকলে compiler আটকে দেবে।",
          ),
        },
      ],
    },
    {
      id: "languages",
      title: text("What hides in your language", "আপনার ভাষায় কোনটি hide হয়"),
      blocks: [
        {
          type: "table",
          caption: text("Decided by the object, or by the declared type", "সিদ্ধান্ত object-এর, নাকি declared type-এর"),
          headers: [
            text("Language", "ভাষা"),
            text("The object decides", "Object ঠিক করে"),
            text("The declared type decides", "Declared type ঠিক করে"),
          ],
          rows: [
            [
              text("C++", "C++"),
              text("`virtual` functions, called through a reference or pointer", "`virtual` function, যখন reference বা pointer দিয়ে call হয়"),
              text("Every other function, and data members", "বাকি সব function, আর data member"),
            ],
            [
              text("C#", "C#"),
              text("`virtual` with `override`", "`virtual`, সঙ্গে `override`"),
              text("Methods marked `new`, non-virtual methods, fields", "`new` লেখা method, non-virtual method, field"),
            ],
            [
              text("Java", "Java"),
              text("Instance methods that are not `private`", "`private` নয় এমন instance method"),
              text("`static` methods and all fields", "`static` method আর সব field"),
            ],
            [
              text("Python, TypeScript", "Python, TypeScript"),
              text("Methods, always. The lookup starts at the object.", "Method হলে সবসময়ই, কারণ খোঁজ শুরু হয় object থেকে।"),
              text("Nothing. Type annotations do not affect the call.", "কিছুই না। Type annotation call-এ প্রভাব ফেলে না।"),
            ],
          ],
        },
        {
          type: "code",
          language: "java",
          title: text("In Java, fields and static methods are hidden", "Java-তে field আর static method hide হয়"),
          code: `class Parcel {
    String size = "any";
    static String carrier() { return "Post"; }
    int price() { return 100; }
}

class FragileParcel extends Parcel {
    String size = "small";
    static String carrier() { return "Courier"; }
    @Override int price() { return 160; }
}

class HidingDemo {
    public static void main(String[] args) {
        Parcel parcel = new FragileParcel();
        System.out.println(parcel.price());     // 160
        System.out.println(parcel.size);        // any
        System.out.println(parcel.carrier());   // Post, and a lint warning
        System.out.println(((FragileParcel) parcel).size); // small
    }
}`,
        },
        {
          type: "text",
          text: text(
            "The last line shows a quick test. A cast changes the type the compiler sees, never the object. If a cast changes the result, the member is hidden. If it does not, the member is overridden.",
            "শেষ লাইনটি থেকে চেনার একটি সহজ উপায় মেলে। Cast করলে compiler অন্য type ধরে হিসাব করে, কিন্তু object একই থাকে। Cast-এর পর ফল বদলে গেলে বুঝবেন member-টি hide হয়েছে। না বদলালে override।",
          ),
        },
      ],
    },
    {
      id: "judgement",
      title: text("Is hiding ever right?", "ইচ্ছে করে hide করা কি কখনও ঠিক?"),
      blocks: [
        {
          type: "text",
          text: text(
            "Rarely. The honest case is C#: a library you inherit from adds a method whose name your class already uses. Marking yours `new` states that the two are unrelated and keeps old callers working. If you own both classes, rename one instead.",
            "খুব কম। C#-এ একটি যুক্তিসঙ্গত ঘটনা আছে: যে library-র class থেকে inherit করেছেন, তার নতুন version-এ এমন একটি method এলো যার নাম আপনার class-এ আগে থেকেই আছে। নিজেরটিতে `new` লিখলে জানিয়ে দেওয়া হয় যে দুটির মধ্যে সম্পর্ক নেই, পুরোনো caller-রাও আগের মতো চলে। দুটি class-ই যদি আপনার হয়, তাহলে বরং একটির নাম বদলান।",
          ),
        },
        {
          type: "note",
          tone: "warning",
          title: text("In C++, check that it really refers", "C++-এ দেখে নিন, সত্যিই reference তো?"),
          text: text(
            "`Parcel copy = box;` does not refer to the box. It copies only the `Parcel` part, which is called slicing, and `copy.price()` returns 100. There is no derived object left to ask.",
            "`Parcel copy = box;` লিখলে কিন্তু box-কে দেখানো হয় না। শুধু `Parcel` অংশটুকু copy হয়, একে বলে slicing। তখন `copy.price()` দেয় 100, কারণ জিজ্ঞেস করার মতো derived object আর সেখানে নেই।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Overridden: the object decides at runtime. Hidden: the declared type decides at compile time.",
      "Override হলে runtime-এ ঠিক করে object। Hide হলে compile time-এ ঠিক করে declared type।",
    ),
    text(
      "With hiding, one object gives different answers through different variables.",
      "Hide হলে একই object আলাদা type-এর variable দিয়ে আলাদা উত্তর দেয়।",
    ),
    text(
      "In Java, fields and static methods are never overridden, only hidden.",
      "Java-তে field আর static method কখনও override হয় না, শুধু hide হয়।",
    ),
    text(
      "Write `override` or `@Override` every time, and hiding by accident becomes a compile error.",
      "প্রতিবার `override` বা `@Override` লিখুন। তাহলে ভুল করে hide করলে compile-ই হবে না।",
    ),
  ],
  references: cite("cpp-virtual", "ms-override-new", "ms-polymorphism", "java-override", "java-hiding"),
};
