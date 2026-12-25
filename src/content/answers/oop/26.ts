import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, text, trace, type ClassSpecs, type NamedMarks } from "../builders";

const WIDE: ClassSpecs = {
  report: { name: "ReportJob", at: [0, 0], methods: ["run(Machine)"] },
  fax: { name: "FaxDesk", at: [2, 0], methods: ["send(Machine)"] },
  machine: { name: "Machine", type: "interface", at: [1, 1], methods: ["print()", "scan()", "fax()"] },
  office: { name: "OfficeMachine", at: [0, 2], methods: ["print()", "scan()", "fax()"] },
  basic: { name: "BasicPrinter", at: [2, 2], methods: ["print()", "scan()", "fax()"] },
};
const WIDE_LINKS = ["report depends machine", "fax depends machine", "office implements machine", "basic implements machine"];
const FAX_CHANGED: ClassSpecs = {
  ...WIDE,
  machine: { ...WIDE.machine, methods: ["print()", "scan()", "fax(number)"] },
  office: { ...WIDE.office, methods: ["print()", "scan()", "fax(number)"] },
  basic: { ...WIDE.basic, methods: ["print()", "scan()", "fax(number)"] },
};

const ROLES: ClassSpecs = {
  report: { name: "ReportJob", at: [0, 0], methods: ["run(Printer)"] },
  desk: { name: "FaxDesk", at: [2, 0], methods: ["send(Fax)"] },
  printer: { name: "Printer", type: "interface", at: [0, 1], methods: ["print()"] },
  scanner: { name: "Scanner", type: "interface", at: [1, 1], methods: ["scan()"] },
  fax: { name: "Fax", type: "interface", at: [2, 1], methods: ["fax()"] },
  basic: { name: "BasicPrinter", at: [0, 2], methods: ["print()"] },
  office: { name: "OfficeMachine", at: [1.5, 2], methods: ["print()", "scan()", "fax()"] },
};
const ROLE_LINKS = [
  "report depends printer",
  "desk depends fax",
  "basic implements printer",
  "office implements printer",
  "office implements scanner",
  "office implements fax",
];
const ROLES_FAX_CHANGED: ClassSpecs = {
  ...ROLES,
  fax: { ...ROLES.fax, methods: ["fax(number)"] },
  office: { ...ROLES.office, methods: ["print()", "scan()", "fax(number)"] },
};

const wide = (marks: NamedMarks, specs = WIDE) => [classes(specs, WIDE_LINKS, marks)];
const roles = (marks: NamedMarks, specs = ROLES) => [classes(specs, ROLE_LINKS, marks)];

const splitting = trace(
  text("Who is affected by a method they never use?", "যে method লাগেই না, তার কারণে কার ওপর প্রভাব পড়ে?"),
  {
    active: text("Really used or really changed", "সত্যিই ব্যবহার হয়, বা সত্যিই বদলেছে"),
    done: text("Not affected", "কোনো প্রভাব পড়েনি"),
    warn: text("Affected for no good reason", "অকারণে প্রভাব পড়েছে"),
  },
  [
    {
      id: "one-interface",
      label: text("One wide Machine", "একটি বড় Machine"),
      frames: [
        frame(
          text("The office machine fits", "OfficeMachine-এর বেলায় সমস্যা নেই"),
          text(
            "`OfficeMachine` really can print, scan and fax. The interface was probably written with this one device in mind.",
            "`OfficeMachine` সত্যিই print, scan, fax তিনটিই পারে। Interface-টি লেখার সময় সম্ভবত এই একটি device-ই মাথায় ছিল।",
          ),
          wide({ active: ["office", "office>machine"] }),
        ),
        frame(
          text("The basic printer has to pretend", "BasicPrinter-কে ভান করতে হয়"),
          text(
            "To be a `Machine`, it must also have `scan()` and `fax()`. It has no scanner and no phone line, so those bodies are empty or throw.",
            "`Machine` হতে গেলে তারও `scan()` আর `fax()` থাকা চাই। অথচ scanner বা phone line কিছুই নেই। তাই method দুটির ভেতর হয় ফাঁকা, নয়তো exception।",
          ),
          wide({ active: ["basic.print()"], warn: ["basic", "basic.scan()", "basic.fax()"] }),
        ),
        frame(
          text("The fax desk cannot tell", "FaxDesk-এর বোঝার উপায় নেই"),
          text(
            "`FaxDesk` accepts any `Machine`, so handing it a `BasicPrinter` compiles. The mistake shows up when someone sends a fax.",
            "`FaxDesk` যেকোনো `Machine` নেয়, তাই `BasicPrinter` ধরিয়ে দিলেও compile হয়ে যায়। ভুল ধরা পড়ে কেউ fax পাঠাতে গেলে।",
          ),
          wide({ warn: ["fax", "fax>machine", "basic", "basic.fax()"] }),
          "error",
        ),
        frame(
          text("A fax change reaches everyone", "বদলাল fax, প্রভাব পড়ল সবার ওপর"),
          text(
            "`fax` now needs a number. `BasicPrinter` must be edited although it cannot fax, and `ReportJob` is recompiled although it only prints.",
            "`fax`-এ এখন number লাগবে। Fax না পারলেও `BasicPrinter`-এর code বদলাতে হলো, আর শুধু print করলেও `ReportJob` আবার compile হলো।",
          ),
          wide(
            {
              active: ["machine", "machine.fax(number)", "office", "office.fax(number)", "fax"],
              warn: ["basic", "basic.fax(number)", "report", "report>machine"],
            },
            FAX_CHANGED,
          ),
        ),
      ],
    },
    {
      id: "roles",
      label: text("One interface per role", "কাজ ধরে আলাদা interface"),
      frames: [
        frame(
          text("Each device signs what it can do", "যে যা পারে, সে শুধু সেটিই মেনে নেয়"),
          text(
            "`BasicPrinter` implements `Printer` and nothing else. No empty methods are left to write.",
            "`BasicPrinter` শুধু `Printer` implement করে, আর কিছু না। ফাঁকা method লেখার দরকারই পড়ে না।",
          ),
          roles({ active: ["basic", "basic.print()", "basic>printer"] }),
        ),
        frame(
          text("One device can play three roles", "একই device, তিনটি ভূমিকা"),
          text(
            "`OfficeMachine` implements all three. Splitting the interfaces does not split the class.",
            "`OfficeMachine` তিনটি interface-ই implement করে। Interface ভাগ হয়েছে বলে class-ও ভাগ করতে হবে, তা নয়।",
          ),
          roles({ active: ["office", "office>printer", "office>scanner", "office>fax"] }),
        ),
        frame(
          text("The wrong device no longer compiles", "ভুল device দিলে এবার compile-ই হবে না"),
          text(
            "`FaxDesk` asks for a `Fax`. A `BasicPrinter` is not one, so the compiler rejects it before anything runs.",
            "`FaxDesk` চায় একটি `Fax`। `BasicPrinter` তা নয়, তাই program চালানোর আগেই compiler আটকে দেয়।",
          ),
          roles({ active: ["desk", "desk>fax", "fax"] }),
          "success",
        ),
        frame(
          text("The same fax change stays local", "একই বদল, এবার জায়গাতেই আটকে গেল"),
          text(
            "Only `Fax`, `OfficeMachine` and `FaxDesk` change. The printing side does not even mention `Fax`.",
            "বদলায় শুধু `Fax`, `OfficeMachine` আর `FaxDesk`। Print-এর দিকের কোনো code-এ `Fax`-এর নামই নেই।",
          ),
          roles(
            {
              active: ["fax", "fax.fax(number)", "office", "office.fax(number)", "desk"],
              done: ["report", "printer", "basic"],
            },
            ROLES_FAX_CHANGED,
          ),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "`Machine` is too wide. A basic printer that implements it has to fill `scan` and `fax` with empty bodies or exceptions, so the type claims abilities the object does not have. The error moves from compile time to runtime, and code that only prints is tied to changes in faxing. This is what the Interface Segregation Principle warns about: nobody should depend on methods they do not use. I would split it by role into `Printer`, `Scanner` and `Fax`. The basic printer implements one of them, a multifunction device implements all three, and each caller asks only for the role it needs.",
    "`Machine` interface-টি প্রয়োজনের চেয়ে বড়। সাধারণ একটি printer এটি implement করলে `scan` আর `fax`-এর জায়গায় ফাঁকা method বা exception বসাতে হয়। মানে type বলছে সে তিনটি কাজই পারে, অথচ object পারে একটি। ফলে যে ভুল compile করার সময়ই ধরা পড়ত, তা ধরা পড়ে runtime-এ। আর যে code শুধু print করে, সে-ও fax-এর বদলের সঙ্গে বাঁধা পড়ে যায়। Interface Segregation Principle ঠিক এখানেই সাবধান করে: যে method কারও লাগে না, তার ওপর তাকে নির্ভর করাবেন না। আমি কাজ ধরে ভাগ করতাম: `Printer`, `Scanner` আর `Fax`। সাধারণ printer implement করবে একটি, multifunction device তিনটিই, আর caller চাইবে শুধু তার যেটি লাগে।",
  ),
  sections: [
    {
      id: "problems",
      title: text("What goes wrong", "সমস্যাগুলো কোথায়"),
      blocks: [
        {
          type: "code",
          language: "cpp",
          title: text("A printer forced to promise a fax", "Fax নেই, তবু fax-এর কথা দিতে হচ্ছে"),
          code: `class Machine {
public:
    virtual ~Machine() = default;
    virtual void print(const std::string& document) = 0;
    virtual std::string scan() = 0;
    virtual void fax(const std::string& document) = 0;
};

class BasicPrinter : public Machine {
public:
    void print(const std::string& document) override {
        std::cout << "Printing " << document << '\\n';
    }
    std::string scan() override { return ""; } // a blank page, or a lie?
    void fax(const std::string&) override {
        throw std::logic_error("This printer cannot fax");
    }
};`,
        },
        {
          type: "text",
          text: text("Three different people pay for this interface:", "এই একটি interface-এর দাম দিতে হয় তিন পক্ষকে:"),
        },
        {
          type: "list",
          items: [
            text(
              "**The author of `BasicPrinter`** writes code that has no meaning. Of the two usual choices, the empty body is worse: `scan()` returns `\"\"` and the caller takes it for an empty document. An exception at least fails loudly.",
              "**যিনি `BasicPrinter` লেখেন**, তাঁকে অর্থহীন code লিখতে হয়। দুটি উপায়ের মধ্যে ফাঁকা method-ই বেশি বিপজ্জনক। `scan()` থেকে `\"\"` ফিরলে caller ভাববে কাগজটাই বুঝি সাদা ছিল। Exception অন্তত ভুলটা চাপা দেয় না।",
            ),
            text(
              "**The caller** can no longer trust the type. Any `Machine` may refuse half of its own methods, so callers add checks such as “is this a `BasicPrinter`?”. That also breaks the Liskov Substitution Principle.",
              "**যিনি call করেন**, তিনি type দেখে আর নিশ্চিন্ত হতে পারেন না। যেকোনো `Machine` নিজেরই অর্ধেক method-এ না বলে দিতে পারে। তাই code-এ ঢুকতে থাকে “এটি কি `BasicPrinter`?” ধরনের check। এতে Liskov Substitution Principle-ও ভাঙে।",
            ),
            text(
              "**Whoever maintains it** sees changes spread. When the parameters of `fax` change, every implementing class must be edited, whatever the language. In C++ every file that includes the header of `Machine` is also compiled again, even if it only prints. In Python that build cost is gone, but the misleading type remains.",
              "**যিনি দেখাশোনা করেন**, তিনি দেখেন ছোট একটি বদল ছড়িয়ে পড়ছে। `fax`-এর parameter বদলালে যেকোনো ভাষাতেই প্রতিটি implementing class-এ হাত দিতে হয়। C++-এ তার ওপর `Machine`-এর header যত file-এ include করা, সব আবার compile হয়, যে file শুধু print করে সেটিও। Python-এ build-এর এই খরচ নেই, তবে ভুল বোঝানো type-টি থেকেই যায়।",
            ),
          ],
        },
        splitting,
      ],
    },
    {
      id: "redesign",
      title: text("Splitting by role", "কাজ ধরে ভাগ করা"),
      blocks: [
        {
          type: "text",
          text: text(
            "Do not start from the devices. Look at the callers and ask what each of them does with the object. A report job prints. A fax desk faxes. An archive scans. Those are the roles, and each gets its own interface.",
            "Device দিয়ে শুরু করবেন না। তাকান caller-দের দিকে, দেখুন object-টি হাতে নিয়ে কে কী করে। Report-এর কাজ print করা, fax desk-এর কাজ fax পাঠানো, archive-এর কাজ scan করা। ভূমিকা এই তিনটিই, আর প্রতিটির জন্য একটি করে interface।",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("Each type promises only what it can do", "যে যতটুকু পারে, কথাও দেয় ততটুকু"),
          code: `struct Printer {
    virtual ~Printer() = default;
    virtual void print(const std::string& document) = 0;
};
struct Scanner {
    virtual ~Scanner() = default;
    virtual std::string scan() = 0;
};
struct Fax {
    virtual ~Fax() = default;
    virtual void fax(const std::string& document) = 0;
};

class BasicPrinter : public Printer {
public:
    void print(const std::string& document) override {
        std::cout << "Printing " << document << '\\n';
    }
};

class OfficeMachine : public Printer, public Scanner, public Fax {
public:
    void print(const std::string& document) override {
        std::cout << "Printing " << document << '\\n';
    }
    std::string scan() override { return "scanned page"; }
    void fax(const std::string& document) override {
        std::cout << "Faxing " << document << '\\n';
    }
};

void printReport(Printer& printer) { printer.print("sales report"); }
void sendContract(Fax& line) { line.fax("contract"); }

// BasicPrinter basic;
// sendContract(basic); // does not compile: BasicPrinter is not a Fax`,
        },
        {
          type: "text",
          text: text(
            "The last comment is the real gain. A mistake that used to be an exception in front of a user is now a compile error in front of you. `OfficeMachine` inherits from three bases, which is harmless here because they are pure interfaces with no data. In Java or C# the same class would implement three interfaces.",
            "আসল লাভ শেষের ওই comment-এ। যে ভুল আগে user-এর সামনে exception হয়ে দেখা দিত, এখন তা আপনার সামনেই compile error হয়ে ধরা পড়ে। `OfficeMachine` তিনটি base থেকে inherit করছে, তবে তাতে সমস্যা নেই। এগুলো pure interface, ভেতরে কোনো data নেই। Java বা C#-এ একই class তিনটি interface implement করত।",
          ),
        },
        {
          type: "text",
          text: text(
            "What if a caller needs two roles, such as a copier that scans and then prints? Give it two parameters, `Scanner&` and `Printer&`. It then also works with two separate devices. If that pair appears everywhere, name it: an interface `Copier` that extends both.",
            "কোনো caller-এর যদি দুটি কাজই লাগে? যেমন photocopy, আগে scan, তারপর print। তাকে দুটি parameter দিন, `Scanner&` আর `Printer&`। তাহলে দুটি আলাদা device দিয়েও সে চলবে। এই জোড়া যদি সবখানে ঘুরেফিরে আসে, তখন একটি নাম দিন: `Copier`, যে interface ওই দুটিকেই extend করে।",
          ),
        },
      ],
    },
    {
      id: "how-far",
      title: text("How far to split", "কত দূর ভাঙবেন"),
      blocks: [
        {
          type: "text",
          text: text(
            "The rule is not “one method per interface”. `Printer` could also hold `cancel()` and `paperLevel()`, if whoever prints needs them and every printer can answer them. Split when one of these is true:",
            "নিয়মটি কিন্তু “প্রতি interface-এ একটি method” নয়। `Printer`-এ `cancel()` আর `paperLevel()`-ও থাকতে পারে, যদি print করতে গিয়ে সেগুলো লাগে আর সব printer-ই তার উত্তর দিতে পারে। ভাঙবেন এগুলোর কোনোটি সত্যি হলে:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "A real implementation cannot support a method and has to fake it.",
              "কোনো class একটি method সত্যিই পারে না, তাই নামমাত্র কিছু একটা লিখে রাখতে হচ্ছে।",
            ),
            text(
              "Different callers use separate groups of methods, and those groups change at different times.",
              "একেক caller-এর লাগে method-এর একেকটি group, আর group-গুলো বদলায়ও আলাদা সময়ে।",
            ),
            text(
              "A test double needs ten methods although the test calls one.",
              "Test-এ লাগে একটি method, অথচ fake object বানাতে লিখতে হচ্ছে দশটি।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "If every device in your system prints, scans and faxes, and every caller uses all three, `Machine` is fine as it is. Splitting has a price: more names to learn, more parameters to pass, and roles that are hard to choose before you have seen the callers.",
            "আপনার system-এর সব device যদি তিনটি কাজই পারে, আর সব caller তিনটিই ব্যবহার করে, তাহলে `Machine` যেমন আছে তেমনই থাক। ভাগ করারও দাম আছে: মনে রাখার মতো নাম বাড়ে, parameter বাড়ে, আর caller-দের না দেখে আগেভাগে ঠিক ভূমিকা বেছে নেওয়াও কঠিন।",
          ),
        },
        {
          type: "note",
          tone: "tip",
          title: text("When you cannot change Machine", "Machine যদি আপনার হাতে না থাকে"),
          text: text(
            "If `Machine` comes from a library, define your own small `Printer` interface and write an adapter that holds a `Machine` and forwards `print`. Your callers then depend on the small one, and the wide interface is mentioned in one place.",
            "`Machine` যদি কোনো library থেকে আসে, নিজের ছোট একটি `Printer` interface বানান। তারপর একটি adapter লিখুন, যার ভেতরে থাকবে একটি `Machine`। `print` call এলে adapter সেটি তার কাছে পৌঁছে দেবে। আপনার caller-রা চিনবে শুধু ছোটটিকে, বড় interface-এর নাম থাকবে এক জায়গায়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "An empty or throwing method is a sign that the interface promises more than the class can do.",
      "ফাঁকা method বা exception throw করা method দেখলে বুঝবেন, class যা পারে interface তার চেয়ে বেশি কথা দিয়ে ফেলেছে।",
    ),
    text(
      "Find the roles by looking at callers, not at devices.",
      "ভূমিকা খুঁজুন caller-দের দেখে, device দেখে নয়।",
    ),
    text(
      "Small interfaces turn “this printer cannot fax” from a runtime exception into a compile error.",
      "Interface ছোট হলে “এই printer fax পারে না” কথাটি runtime exception না হয়ে compile error হয়ে ধরা পড়ে।",
    ),
    text(
      "One class may implement many roles. Keep methods together when the same callers need them together.",
      "একটি class অনেক ভূমিকা নিতে পারে। যেসব method একই caller-দের একসঙ্গে লাগে, সেগুলো একসঙ্গেই রাখুন।",
    ),
  ],
  references: cite("wiki-isp", "fowler-role-interface", "martin-solid", "fcc-solid"),
};
