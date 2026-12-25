import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, text, trace, type ClassSpecs, type NamedMarks } from "../builders";

const BEFORE: ClassSpecs = {
  service: { name: "ReportService", at: [1, 0], methods: ["send(exporter)"] },
  exporter: { name: "Exporter", type: "interface", at: [1, 1], methods: ["export(report)"] },
  csv: { name: "CsvExporter", at: [0, 2], methods: ["export(report)"] },
  pdf: { name: "PdfExporter", at: [1, 2], methods: ["export(report)"] },
};
const AFTER: ClassSpecs = { ...BEFORE, excel: { name: "ExcelExporter", at: [2, 2], methods: ["export(report)"] } };
const LINKS = ["service depends exporter", "csv implements exporter", "pdf implements exporter"];

const before = (marks: NamedMarks) => [classes(BEFORE, LINKS, marks)];
const after = (marks: NamedMarks) => [classes(AFTER, [...LINKS, "excel implements exporter"], marks)];

const addingAType = trace(
  text("One call, and a new class joins later", "একটিই call, পরে যোগ হলো নতুন class"),
  {
    active: text("Code that runs in this step", "এই ধাপে যে code চলছে"),
    window: text("What the caller knows about", "Caller যতটুকু চেনে"),
    done: text("Newly added code", "নতুন যোগ করা code"),
  },
  [
    {
      id: "export",
      label: text("Adding Excel", "Excel যোগ করা"),
      frames: [
        frame(
          text("The caller knows only the interface", "Caller চেনে শুধু interface-টিকে"),
          text(
            "`ReportService` holds something it calls an `Exporter`. It has no idea which class is behind it, and there is no line from it to the CSV or PDF class.",
            "`ReportService`-এর হাতে একটি `Exporter` আছে, এর বেশি সে জানে না। পেছনে আসলে কোন class, সে খবর তার কাছে নেই। CSV বা PDF class-এর দিকে তার কোনো রেখাও যায়নি।",
          ),
          before({ window: ["service", "exporter", "service>exporter"] }),
        ),
        frame(
          text("With a CSV object, the CSV method runs", "হাতে CSV object, তাই চলে CSV-র method"),
          text(
            "The service calls `export(report)`. The object it received was created from `CsvExporter`, so that version runs. The object decides, not the variable's type.",
            "Service শুধু বলল `export(report)`। হাতের object-টি `CsvExporter` থেকে বানানো, তাই ওই class-এর version-টিই চলল। কোনটি চলবে তা ঠিক করে object, variable-এর type নয়।",
          ),
          before({ window: ["service>exporter"], active: ["service", "csv", "csv.export(report)"] }),
        ),
        frame(
          text("Same line, a PDF this time", "একই লাইন, এবার PDF"),
          text(
            "Nothing changed in the service. It was handed a different object, so the very same call produces a PDF.",
            "Service-এর code এক অক্ষরও বদলায়নি। শুধু অন্য একটি object দেওয়া হয়েছে, তাই হুবহু একই call থেকে এবার PDF বেরোল।",
          ),
          before({ window: ["service>exporter"], active: ["service", "pdf", "pdf.export(report)"] }),
        ),
        frame(
          text("Excel arrives as one new class", "Excel এলো নতুন একটি class হয়ে"),
          text(
            "`ExcelExporter` keeps the same promise, so it fits wherever an `Exporter` is expected. No existing class had to be opened.",
            "`ExcelExporter` একই প্রতিশ্রুতি রাখে, তাই যেখানে `Exporter` চাওয়া হয় সেখানেই সে বসে যায়। পুরোনো কোনো class খুলতে হয়নি।",
          ),
          after({ done: ["excel", "excel>exporter"] }),
        ),
        frame(
          text("Old code now runs new code", "পুরোনো code-ই এবার নতুন code চালাচ্ছে"),
          text(
            "The service was written before Excel existed, yet it can export to it. That is the whole point of polymorphism.",
            "Service যখন লেখা হয়, তখন Excel-এর class-টি ছিলই না। তবু সে এখন Excel-এ export করছে। Polymorphism-এর আসল লাভ এখানেই।",
          ),
          after({ window: ["service>exporter"], active: ["service", "excel", "excel.export(report)"] }),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Polymorphism means that one call can run different code, depending on the object that receives it. The calling code is written against a common type, such as an interface `Exporter`, and never names the concrete classes. At runtime the actual object decides whether the CSV or the PDF version runs. So when you add an Excel version, you write one new class that implements the interface, and the code that calls `export()` stays exactly as it was. Only the place that creates the objects has to know about the new class.",
    "Polymorphism মানে একই call, কিন্তু কোন code চলবে তা নির্ভর করে call-টি কোন object-এর কাছে গেল তার ওপর। যে code call করে, সে শুধু একটি সাধারণ type চেনে, যেমন `Exporter` নামের interface। আসল class-গুলোর নাম সে কোথাও লেখে না। CSV-র version চলবে নাকি PDF-এর, তা ঠিক হয় runtime-এ, object দেখে। তাই Excel যোগ করতে চাইলে ওই interface মেনে একটি নতুন class লিখলেই হয়, `export()` যারা call করে তাদের code যেমন ছিল তেমনই থাকে। নতুন class-টির কথা জানতে হয় শুধু সেই জায়গাকে, যেখানে object বানানো হয়।",
  ),
  sections: [
    {
      id: "one-call",
      title: text("One call, many behaviors", "একই call, আচরণ আলাদা"),
      blocks: [
        {
          type: "text",
          text: text(
            "The word comes from Greek and means “many forms”. In code, the many forms are different classes that can all answer the same request. Here the request is “turn this report into a file”, and each class answers in its own way.",
            "শব্দটি গ্রিক, মানে “অনেক রূপ”। Code-এ এই রূপগুলো হলো আলাদা আলাদা class, যারা সবাই একই অনুরোধে সাড়া দিতে পারে, তবে নিজের মতো করে। নিচের উদাহরণে অনুরোধটি হলো “এই report-টি file বানিয়ে দাও”।",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("The caller never names CSV or PDF", "Caller কোথাও CSV বা PDF-এর নাম নেয় না"),
          code: `record Report(String title, int total) {}

interface Exporter {
    String export(Report report);
}

class CsvExporter implements Exporter {
    @Override
    public String export(Report report) {
        return "title,total\\n" + report.title() + "," + report.total();
    }
}

class PdfExporter implements Exporter {
    @Override
    public String export(Report report) {
        return "%PDF " + report.title() + ": " + report.total();
    }
}

class ReportService {
    String send(Report report, Exporter exporter) {
        return exporter.export(report); // which export? the object decides
    }
}`,
        },
        {
          type: "text",
          text: text(
            "Two things make this work. The compiler checks that whatever you pass in really has an `export` method, because it must be an `Exporter`. The choice of which `export` runs is made later, while the program is running, by looking at the object. This late choice is called **dynamic dispatch**.",
            "এখানে দুটি কাজ দুই সময়ে হয়। Compiler আগেই দেখে নেয় যে আপনি যা পাঠাচ্ছেন তার `export` method আছে, কারণ সেটি `Exporter` হতেই হবে। কিন্তু কোন class-এর `export` চলবে, সে সিদ্ধান্ত হয় পরে, program চলার সময়, object-টি দেখে। শেষ মুহূর্তের এই বাছাইকে বলে **dynamic dispatch**।",
          ),
        },
      ],
    },
    {
      id: "adding-a-type",
      title: text("What happens when a new type arrives", "নতুন type এলে কী হয়"),
      blocks: [
        addingAType,
        {
          type: "text",
          text: text(
            "Compare that with a caller that asks “what are you?” before doing anything:",
            "এবার এমন একটি caller দেখুন, যে কাজ শুরুর আগেই জিজ্ঞেস করে, “তুমি কোন ধরনের?”",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("The version that must be edited every time", "যে version প্রতিবারই খুলে বদলাতে হয়"),
          code: `class ConditionalService {
    String send(Report report, String format) {
        if (format.equals("csv")) {
            return "title,total\\n" + report.title() + "," + report.total();
        } else if (format.equals("pdf")) {
            return "%PDF " + report.title() + ": " + report.total();
        }
        // Excel: another branch here, and in every other method that checks format
        throw new IllegalArgumentException("Unknown format: " + format);
    }
}`,
        },
        {
          type: "text",
          text: text(
            "One `if` chain is not a disaster. The trouble starts when the same question is asked in several places: one method picks the file extension, another the content type, a third the icon. A new format then means finding every chain, and the one you miss fails in production. With polymorphism, those answers live together in the new class, and the compiler complains if one is missing.",
            "একটি `if` chain থাকলেই বড় কোনো সমস্যা হয় না। ঝামেলা বাধে যখন একই প্রশ্ন অনেক জায়গায় করতে হয়: এক method ঠিক করছে file extension, আরেকটি content type, তৃতীয়টি icon। তখন নতুন format মানেই প্রতিটি chain খুঁজে বের করা, আর যেটি চোখ এড়িয়ে গেল সেটি ভাঙবে production-এ গিয়ে। Polymorphism-এ এসব উত্তর নতুন class-টির ভেতরে একসঙ্গে থাকে, আর একটি বাদ পড়লে compiler নিজেই আটকে দেয়।",
          ),
        },
      ],
    },
    {
      id: "what-still-changes",
      title: text("What still has to change", "তবু যেটুকু বদলাতে হয়"),
      blocks: [
        {
          type: "text",
          text: text(
            "“Without changing any code” is a slight exaggeration, and a good interviewer may push on it. Be ready with these three points:",
            "“কোনো code বদলাতে হয় না” কথাটি একটু বাড়িয়ে বলা, আর ভালো interviewer এখানেই চেপে ধরতে পারেন। তিনটি কথা মাথায় রাখুন:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Something creates the object.** A factory, a configuration file or a registration list has to mention `ExcelExporter` once. The gain is that it is one known place, not every caller.",
              "**Object-টি কাউকে না কাউকে বানাতে হয়।** কোনো factory, configuration file বা registration list-এ `ExcelExporter`-এর নাম একবার লিখতেই হবে। লাভ হলো, সেটি একটিমাত্র চেনা জায়গা, প্রতিটি caller নয়।",
            ),
            text(
              "**The new class must keep the promise.** If `export` returns null for an empty report while the others return a valid file, callers break even though everything compiles.",
              "**নতুন class-কে কথা রাখতে হয়।** খালি report পেলে অন্যদের `export` যদি ঠিকঠাক file দেয় আর নতুনটির দেয় null, তাহলে সব compile হবে ঠিকই, কিন্তু caller ভেঙে পড়বে।",
            ),
            text(
              "**New operations are the expensive direction.** Adding a type is cheap, but adding a method such as `preview` to the interface means touching every class that implements it. If your types are fixed and the operations keep growing, a `switch` over the types can be the better design.",
              "**নতুন কাজ যোগ করাটা বরং খরচের।** নতুন type আনা সস্তা, কিন্তু interface-এ `preview`-র মতো নতুন method দিলে সব class-এ হাত দিতে হয়। আপনার type যদি মোটামুটি স্থির থাকে আর কাজের সংখ্যা বাড়তে থাকে, তখন type ধরে একটি `switch`-ই ভালো design হতে পারে।",
            ),
          ],
        },
      ],
    },
    {
      id: "in-languages",
      title: text("How it looks in different languages", "ভাষাভেদে কেমন দেখায়"),
      blocks: [
        {
          type: "table",
          caption: text("What you need for dynamic dispatch", "Dynamic dispatch পেতে কী লাগে"),
          headers: [text("Language", "ভাষা"), text("What you write", "কী লিখতে হয়"), text("Watch out for", "যেখানে ভুল হয়")],
          rows: [
            [
              text("Java", "Java"),
              text("Nothing special. Instance methods are overridable by default.", "আলাদা কিছু না। Instance method এমনিতেই override করা যায়।"),
              text("`static`, `private` and `final` methods are not overridden.", "`static`, `private` আর `final` method override হয় না।"),
            ],
            [
              text("C++, C#", "C++, C#"),
              text("`virtual` in the base type, `override` in the derived one. A C# interface method needs neither: a public method with the same name, return type and parameters implements it.", "Base type-এ `virtual`, derived type-এ `override`। C#-এ interface-এর method implement করতে দুটির কোনোটিই লাগে না: নাম, return type আর parameter মিলে এমন একটি public method থাকলেই হয়।"),
              text("For a class method without `virtual`, the declared type of the variable decides. In C#, a subclass can override the class's version of an interface method only if the class marked it `virtual`.", "Class-এর method-এ `virtual` না থাকলে সিদ্ধান্ত নেয় variable-এর declared type। C#-এ class যে method দিয়ে interface implement করেছে, subclass সেটি override করতে পারে শুধু class তাতে `virtual` লিখে রাখলে।"),
            ],
            [
              text("TypeScript, Python", "TypeScript, Python"),
              text("Only the right method. A shared base class is optional.", "ঠিক method-টি থাকলেই চলে। একই base class থাকা জরুরি নয়।"),
              text("In plain Python a missing method shows up only when it is called.", "সাধারণ Python-এ method না থাকলে তা ধরা পড়ে call করার সময়।"),
            ],
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("The word covers more than overriding", "শব্দটির মানে শুধু overriding নয়"),
          text: text(
            "What this answer describes is subtype polymorphism, the kind interviewers usually mean. Generics (`List<T>`) and method overloading are also called polymorphism, but the compiler resolves those from the types it sees in the code, not from the object at runtime.",
            "এখানে যেটি বলা হলো তার পুরো নাম subtype polymorphism, interview-তে সাধারণত এটিই জানতে চাওয়া হয়। Generics (`List<T>`) আর method overloading-কেও polymorphism বলে, তবে সেগুলোর হিসাব compiler আগেই মিটিয়ে ফেলে, code-এ লেখা type দেখে। Runtime-এর object সেখানে কোনো ভূমিকা রাখে না।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "The caller depends on a common type. The object it receives decides which code runs.",
      "Caller নির্ভর করে একটি সাধারণ type-এর ওপর। কোন code চলবে তা ঠিক করে হাতে পাওয়া object।",
    ),
    text(
      "A new type is a new class. Existing callers do not change, only the place that creates the object does.",
      "নতুন type মানে নতুন একটি class। পুরোনো caller-রা বদলায় না, বদলায় শুধু object বানানোর জায়গাটি।",
    ),
    text(
      "It pays off when the same type check would otherwise be repeated in several places.",
      "একই type যাচাই যখন নানা জায়গায় বারবার লিখতে হতো, polymorphism-এর লাভ তখনই সবচেয়ে বেশি।",
    ),
    text(
      "New types become cheap, new operations become expensive. Choose with that in mind.",
      "এতে নতুন type আনা সস্তা হয়, কিন্তু নতুন কাজ যোগ করার খরচ বাড়ে। Design বাছার সময় দুটিই ভাবুন।",
    ),
  ],
  references: cite("ms-polymorphism", "cs-spec-interfaces", "java-polymorphism", "rg-replace-conditional", "wiki-late-binding"),
};
