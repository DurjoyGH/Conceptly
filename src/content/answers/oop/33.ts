import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, text, trace, type ClassSpecs, type NamedMarks } from "../builders";

const CALLERS: ClassSpecs = {
  upload: { name: "UploadPage", at: [0.5, 0] },
  nightly: { name: "NightlyJob", at: [1.5, 0] },
};

/** Callers above, importers below, with room for the factory between them. */
function importers(row: number, withJson: boolean): ClassSpecs {
  return {
    csv: { name: "CsvImporter", at: [0, row] },
    excel: { name: "ExcelImporter", at: [1, row] },
    ...(withJson && { json: { name: "JsonImporter", at: [2, row] } }),
  };
}

const REPEATED = ["upload", "nightly"].flatMap((caller) => [`${caller} depends csv`, `${caller} depends excel`]);
const repeated = (withJson: boolean, marks: NamedMarks) => [
  classes({ ...CALLERS, ...importers(1, withJson) }, [...REPEATED, ...(withJson ? ["upload depends json"] : [])], marks),
];

const FACTORY: ClassSpecs = { factory: { name: "ImporterFactory", at: [1, 1], methods: ["forFile(file)"] } };
const central = (withJson: boolean, marks: NamedMarks) => [
  classes(
    { ...CALLERS, ...FACTORY, ...importers(2, withJson) },
    [
      "upload depends factory",
      "nightly depends factory",
      "factory depends csv",
      "factory depends excel",
      ...(withJson ? ["factory depends json"] : []),
    ],
    marks,
  ),
];

const whoChooses = trace(
  text("Who decides which importer to create?", "কোন importer তৈরি হবে, ঠিক করে কে?"),
  {
    active: text("Runs in this step", "এই ধাপে চলছে"),
    window: text("Classes this code has to know", "এই code-কে যাদের চিনতে হয়"),
    done: text("Added in this step", "এই ধাপে যোগ হলো"),
    warn: text("Forgotten", "যেটি বাদ পড়ে গেছে"),
  },
  [
    {
      id: "repeated-new",
      label: text("Every caller chooses", "প্রতি caller নিজে বাছে"),
      frames: [
        frame(
          text("Two callers, the same choice twice", "দুই caller, একই বাছাই দুবার"),
          text(
            "Both classes look at the file name, pick an importer and call its constructor. Each has to know every importer.",
            "দুটি class-ই file-এর নাম দেখে importer বাছে, তারপর তার constructor call করে। ফলে সব importer-কে চিনতে হয় দুজনকেই।",
          ),
          repeated(false, {
            active: ["upload", "nightly"],
            window: ["csv", "excel", "upload>csv", "upload>excel", "nightly>csv", "nightly>excel"],
          }),
        ),
        frame(
          text("JSON arrives through the upload page", "Upload page-এ JSON এলো"),
          text(
            "A developer writes `JsonImporter` and adds a branch to `UploadPage`. The feature works in the browser, so the ticket is closed.",
            "একজন developer `JsonImporter` লিখলেন আর `UploadPage`-এ একটি branch যোগ করলেন। Browser-এ সব ঠিকঠাক চলল, ticket-ও বন্ধ হলো।",
          ),
          repeated(true, { done: ["json", "upload>json"], active: ["upload"] }),
        ),
        frame(
          text("At night, the other caller fails", "রাতে আটকে গেল অন্য caller"),
          text(
            "`NightlyJob` receives a `.json` file and has no branch for it. Nothing in the code said that the two choices belonged together.",
            "`NightlyJob`-এর হাতে এলো একটি `.json` file, অথচ তার কোনো branch-ই নেই। দুই জায়গার বাছাই যে আসলে একই জিনিস, code দেখে তা বোঝার উপায় ছিল না।",
          ),
          repeated(true, { warn: ["nightly"] }),
          "error",
        ),
      ],
    },
    {
      id: "factory",
      label: text("One factory", "একটি factory"),
      frames: [
        frame(
          text("The callers know only the factory", "Caller-রা চেনে শুধু factory-কে"),
          text(
            "They call `forFile(file)` and get back something of type `Importer`. No importer class is named here any more.",
            "তারা `forFile(file)` call করে, আর হাতে পায় `Importer` type-এর কিছু একটা। কোনো importer class-এর নাম তাদের code-এ আর নেই।",
          ),
          central(false, { active: ["upload", "nightly"], window: ["upload>factory", "nightly>factory", "factory"] }),
        ),
        frame(
          text("The constructor call has moved", "Constructor call সরে এসেছে"),
          text(
            "For `contacts.csv` it creates a `CsvImporter` with the right separator. The constructor call did not disappear. It moved to one place.",
            "`contacts.csv` পেয়ে factory ঠিক separator দিয়ে একটি `CsvImporter` বানাল। Constructor call উধাও হয়নি, শুধু এক জায়গায় এসে জড়ো হয়েছে।",
          ),
          central(false, { active: ["factory", "factory.forFile(file)", "factory>csv", "csv"] }),
        ),
        frame(
          text("JSON is one more branch, once", "JSON মানে একটিমাত্র নতুন branch"),
          text(
            "The new class is written and the factory learns about it. Neither caller is opened.",
            "নতুন class লেখা হলো, factory-কে তার কথা জানানো হলো। দুই caller-এর কোনোটিই খুলতে হয়নি।",
          ),
          central(true, { done: ["json", "factory>json"] }),
        ),
        frame(
          text("The nightly job reads JSON too", "রাতের job-ও এখন JSON পড়ে"),
          text(
            "Nobody touched `NightlyJob`. It asked the same question and got a new answer.",
            "`NightlyJob`-এ কেউ হাত দেয়নি। সে আগের মতোই চেয়েছে, শুধু পেয়েছে নতুন জিনিস।",
          ),
          central(true, { active: ["nightly", "nightly>factory", "factory", "factory>json", "json"] }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Calling a constructor ties your code to one exact class and to everything that class needs to be set up. A factory moves that decision and that setup into one place, so callers say what they need and receive an object behind a common type. It can also do things a constructor cannot: have a meaningful name, choose between classes, or return an object that already exists. You do not need one when there is a single class, a simple constructor and no choice to make. In that case `new` is shorter and clearer, and you can introduce a factory later when a real choice appears.",
    "সরাসরি constructor call করলে আপনার code দুটি জিনিসের সঙ্গে বাঁধা পড়ে: নির্দিষ্ট একটি class, আর সেটিকে দাঁড় করাতে যা যা লাগে। Factory এই বাছাই আর প্রস্তুতি এক জায়গায় নিয়ে আসে। Caller শুধু বলে তার কী দরকার, বদলে পায় একটি সাধারণ type-এর object। Constructor পারে না এমন কাজও factory পারে: অর্থপূর্ণ নাম রাখা, কয়েকটি class থেকে একটি বাছা, কিংবা আগে থেকে তৈরি object-ই ফেরত দেওয়া। কিন্তু class যদি একটিই হয়, constructor সহজ হয় আর বাছাইয়ের কিছু না থাকে, তাহলে factory-র দরকার নেই। সেখানে `new` ছোট, পরিষ্কারও। সত্যিকারের বাছাই যেদিন আসবে, factory সেদিন আনলেই চলবে।",
  ),
  sections: [
    {
      id: "problem",
      title: text("What goes wrong with constructor calls everywhere", "সব জায়গায় constructor call থাকলে সমস্যা কোথায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "There is nothing wrong with `new` itself. The problem starts when creating the object involves a **decision**, and several callers have to repeat it. Take an application that imports contacts from CSV and Excel files, from a web page and from a job that runs at night.",
            "`new` জিনিসটি খারাপ নয়। ঝামেলা শুরু হয় যখন object বানানোর সঙ্গে একটি **সিদ্ধান্ত** জড়িয়ে থাকে, আর সেই সিদ্ধান্ত কয়েক জায়গায় বারবার নিতে হয়। ধরুন একটি application CSV আর Excel file থেকে contact import করে। কাজটি হয় দুই জায়গা থেকে: একটি web page, আর রাতে চলা একটি job।",
          ),
        },
        whoChooses,
      ],
    },
    {
      id: "factory",
      title: text("The same choice, made once", "বাছাই একবারই, এক জায়গায়"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("A simple factory", "সাদামাটা একটি factory"),
          code: `interface Importer {
    int run(Path file); // returns the number of contacts
}

record CsvImporter(char separator) implements Importer {
    public int run(Path file) { return 0; } // parsing left out
}

record ExcelImporter(int sheet) implements Importer {
    public int run(Path file) { return 0; }
}

class ImporterFactory {
    Importer forFile(Path file) {
        String name = file.getFileName().toString().toLowerCase();
        if (name.endsWith(".csv")) return new CsvImporter(',');
        if (name.endsWith(".xlsx")) return new ExcelImporter(0);
        throw new IllegalArgumentException("Unsupported file: " + name);
    }
}

class UploadPage {
    private final ImporterFactory importers;

    UploadPage(ImporterFactory importers) { this.importers = importers; }

    int upload(Path file) { return importers.forFile(file).run(file); }
}`,
        },
        {
          type: "text",
          text: text(
            "The page no longer knows which class it uses, nor that CSV needs a separator. Because the factory is passed in, a test can hand over one that returns a fake importer. A static call such as `ImporterFactory.forFile(file)` inside `upload` would not give you that. It is as hard to replace as `new`.",
            "Page-টি এখন জানেই না কোন class কাজ করছে, কিংবা CSV-র জন্য যে separator লাগে। Factory-টি বাইরে থেকে দেওয়া হচ্ছে, তাই test-এ এমন একটি factory দেওয়া যায় যা নকল importer ফেরায়। `upload`-এর ভেতরে `ImporterFactory.forFile(file)`-এর মতো static call থাকলে এ সুবিধা মিলত না। সেটিও `new`-এর মতোই শক্ত করে বাঁধা, test থেকে সহজে বদলানো যায় না।",
          ),
        },
        {
          type: "text",
          text: text(
            "Choosing a class is only one reason. In Java, a constructor also has no name of its own, and `new` always produces a new object. A factory method has neither limit, and you use such methods all the time:",
            "Class বাছাই অবশ্য একমাত্র কারণ নয়। Java-তে constructor-এর নিজের কোনো নাম নেই, আর `new` প্রতিবার নতুন object-ই বানায়। Factory method-এ এই দুই সীমা নেই। এমন method আপনি রোজই ব্যবহার করেন:",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("What a constructor cannot offer", "Constructor যা দিতে পারে না"),
          code: `class BuiltInFactories {
    Duration wait = Duration.ofMinutes(5);  // the name states the unit
    List<String> empty = List.of();         // the real class stays hidden
    Integer cached = Integer.valueOf(100);  // an existing object, not a new one
}`,
        },
      ],
    },
    {
      id: "kinds",
      title: text("Four things people call a factory", "Factory বলতে লোকে চারটি জিনিস বোঝায়"),
      blocks: [
        {
          type: "table",
          caption: text("Same word, different ideas", "শব্দ এক, মানে আলাদা"),
          headers: [text("Name", "নাম"), text("What it is", "জিনিসটি কী"), text("Fits when", "কখন মানায়")],
          rows: [
            [
              text("Static factory method", "Static factory method"),
              text("A static method that returns an instance, such as `Duration.ofMinutes`.", "একটি static method, যা instance ফেরত দেয়। যেমন `Duration.ofMinutes`।"),
              text("You want a name, a check or a cached object.", "নাম চাই, আগে যাচাই চাই, অথবা cache করা object চাই।"),
            ],
            [
              text("Simple factory", "Simple factory"),
              text("One class or function that picks the class, like `ImporterFactory`.", "একটি class বা function, যা ঠিক করে কোন class লাগবে। যেমন `ImporterFactory`।"),
              text("The choice depends on data and is needed in several places.", "বাছাই data দেখে হয়, আর লাগে একাধিক জায়গায়।"),
            ],
            [
              text("Factory Method", "Factory Method"),
              text("A base class runs the process. Subclasses override the one step that creates the object.", "Base class পুরো কাজটি চালায়। শুধু object বানানোর ধাপটুকু subclass override করে।"),
              text("You already have such a class hierarchy, as in a framework.", "এমন class hierarchy আগে থেকেই আছে, যেমন framework-এ।"),
            ],
            [
              text("Abstract Factory", "Abstract Factory"),
              text("One object with several creation methods whose results belong together.", "একটি object, বানানোর method কয়েকটি, আর সেগুলোর ফলাফল একসঙ্গে মানানসই।"),
              text("You switch whole families, such as cloud storage with a cloud queue, or local disk with a local queue.", "পুরো set একসঙ্গে বদলাতে হয়, যেমন cloud storage-এর সঙ্গে cloud queue, আর local disk-এর সঙ্গে local queue।"),
            ],
          ],
        },
        {
          type: "code",
          language: "java",
          title: text("Factory Method: a subclass fills in the creation step", "Factory Method: বানানোর ধাপটি পূরণ করে subclass"),
          code: `abstract class ImportJob {
    protected abstract Importer createImporter(); // the factory method

    int execute(Path file) {
        return createImporter().run(file);
    }
}

class BankContactsJob extends ImportJob {
    @Override
    protected Importer createImporter() { return new CsvImporter(';'); }
}`,
        },
        {
          type: "note",
          tone: "tip",
          title: text("Say which one you mean", "কোনটির কথা বলছেন, খুলে বলুন"),
          text: text(
            "Only the last two rows are among the 23 patterns of the classic book. Authors also disagree on names: many call the first row a “static factory method”, while others avoid that name because a static method cannot be overridden.",
            "বিখ্যাত বইটির ২৩টি pattern-এর মধ্যে আছে শুধু শেষ দুটি। নাম নিয়েও মতভেদ আছে: প্রথমটিকে অনেকেই “static factory method” বলেন, আবার কেউ কেউ নামটি এড়িয়ে চলেন, কারণ static method override করা যায় না।",
          ),
        },
      ],
    },
    {
      id: "unnecessary",
      title: text("When a factory is unnecessary", "Factory যেখানে বাড়তি"),
      blocks: [
        {
          type: "text",
          text: text("`new` should be your default. Skip the factory when:", "শুরুতে `new`-ই ধরে রাখুন। Factory লাগবে না যদি:"),
        },
        {
          type: "list",
          items: [
            text(
              "**There is one class and a plain constructor.** `new Address(street, city)` says everything. An `AddressFactory` that passes on the same two arguments adds a file and no information.",
              "**Class একটি, constructor-ও সরল।** `new Address(street, city)` দেখলেই সব বোঝা যায়। ওই দুটি argument-ই শুধু এগিয়ে দেয় এমন একটি `AddressFactory` মানে একটি বাড়তি file, নতুন কোনো তথ্য নয়।",
            ),
            text(
              "**The caller really means that class.** When you want an `ArrayList`, write `new ArrayList<>()`.",
              "**Caller ঠিক ওই class-টিই চায়।** `ArrayList` দরকার হলে `new ArrayList<>()` লিখুন।",
            ),
            text(
              "**The second variant is only a guess.** Within your own code, replacing a constructor call with a factory later is a small refactoring.",
              "**দ্বিতীয় রূপটি এখনও শুধু অনুমান।** নিজের codebase-এ constructor call সরিয়ে পরে factory বসানো ছোট একটি refactoring মাত্র।",
            ),
            text(
              "**A dependency injection container already creates it.** You still need a factory if the choice depends on something known only at runtime, such as the uploaded file.",
              "**Dependency injection container-ই object-টি বানিয়ে দিচ্ছে।** তবে বাছাই যদি এমন কিছুর ওপর নির্ভর করে যা runtime-এর আগে জানা যায় না, যেমন upload করা file, তখন factory লাগবেই।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "The exception is a class whose creation is work in itself: it validates input, needs several objects assembled in the right order, or could be confused by two arguments of the same type. Even with a single class, a named factory method makes that safer.",
            "ব্যতিক্রমও আছে। কখনও object বানানোটাই একটি আলাদা কাজ: input যাচাই করতে হয়, ঠিক ক্রমে কয়েকটি object জুড়তে হয়, কিংবা একই type-এর দুটি argument উল্টে যাওয়ার ভয় থাকে। তখন class একটি হলেও, ভালো নামের একটি factory method কাজটিকে নিরাপদ করে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "A factory does not remove `new`. It keeps the decision and the setup in one place.",
      "Factory `new`-কে সরিয়ে দেয় না। সিদ্ধান্ত আর প্রস্তুতিটুকু এক জায়গায় রাখে।",
    ),
    text(
      "In languages such as Java, a constructor has no name and always gives you a new object of its own class. A factory method can do better on all three.",
      "Java-র মতো ভাষায় constructor-এর আলাদা নাম নেই, আর সে প্রতিবার নিজের class-এরই নতুন object দেয়। Factory method এই তিন জায়গাতেই স্বাধীন।",
    ),
    text(
      "Simple factory, Factory Method and Abstract Factory are three different designs.",
      "Simple factory, Factory Method আর Abstract Factory তিনটি আলাদা design।",
    ),
    text(
      "One class, simple constructor, no choice: use `new`.",
      "একটি class, সরল constructor, বাছাইয়ের কিছু নেই? তাহলে `new`-ই যথেষ্ট।",
    ),
  ],
  references: cite("rg-factory-method", "rg-factory-comparison", "google-new-operator", "ms-di-guidelines", "fowler-yagni"),
};
