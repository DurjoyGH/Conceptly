import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { classes, frame, text, trace, type ClassSpecs, type NamedMarks } from "../builders";

const POWER = ["turnOn()", "isOn()"];

/** The diamond as the source code describes it, with one Device. */
function shared(on: boolean, marks: NamedMarks): PanelInput[] {
  const specs: ClassSpecs = {
    device: { name: "Device", at: [1, 0], fields: [`on = ${on}`], methods: POWER },
    printer: { name: "Printer", at: [0, 1] },
    scanner: { name: "Scanner", at: [2, 1] },
    copier: { name: "Copier", at: [1, 2] },
  };
  return [classes(specs, ["printer inherits device", "scanner inherits device", "copier inherits printer", "copier inherits scanner"], marks)];
}

/** What a C++ Copier object really contains without virtual inheritance. */
function doubled(printerOn: boolean, marks: NamedMarks): PanelInput[] {
  const specs: ClassSpecs = {
    left: { name: "Device", at: [0, 0], fields: [`on = ${printerOn}`], methods: POWER },
    right: { name: "Device", at: [2, 0], fields: ["on = false"], methods: POWER },
    printer: { name: "Printer", at: [0, 1] },
    scanner: { name: "Scanner", at: [2, 1] },
    copier: { name: "Copier", at: [1, 2] },
  };
  return [classes(specs, ["printer inherits left", "scanner inherits right", "copier inherits printer", "copier inherits scanner"], marks)];
}

/** Every class but Copier has its own version of the method. */
function methods(marks: NamedMarks): PanelInput[] {
  const specs: ClassSpecs = {
    device: { name: "Device", at: [1, 0], methods: ["start()"] },
    printer: { name: "Printer", at: [0, 1], methods: ["start()"] },
    scanner: { name: "Scanner", at: [2, 1], methods: ["start()"] },
    copier: { name: "Copier", at: [1, 2] },
  };
  return [classes(specs, ["printer inherits device", "scanner inherits device", "copier inherits printer", "copier inherits scanner"], marks)];
}

const diamond = trace(
  text("One copier, how many devices?", "Copier একটি, device কয়টি?"),
  {
    active: text("Used in this step", "এই ধাপে যা ব্যবহার হচ্ছে"),
    window: text("On the path to it", "সেখানে পৌঁছানোর পথ"),
    done: text("Already ran", "চলা শেষ"),
    warn: text("Conflict", "সংঘর্ষ"),
  },
  [
    {
      id: "two-copies",
      label: text("C++ by default", "C++ এমনিতে"),
      frames: [
        frame(
          text("The shape we had in mind", "মনে মনে যা এঁকেছিলাম"),
          text(
            "`Printer` and `Scanner` are both devices, and `Copier` is both of them. Drawn like this, the classes form a diamond.",
            "`Printer` আর `Scanner` দুটিই device, আর `Copier` একসঙ্গে দুটিই। এভাবে আঁকলে class-গুলো হীরার আকার নেয়, নামটিও সেখান থেকে।",
          ),
          shared(false, { window: ["copier>printer", "copier>scanner", "printer>device", "scanner>device"] }),
        ),
        frame(
          text("What the object really contains", "Object-এর ভেতরে আসলে যা থাকে"),
          text(
            "C++ follows each path separately. The printer part brings a `Device`, and so does the scanner part. One copier has two `on` fields.",
            "C++ দুটি পথ ধরে আলাদা করে এগোয়। Printer অংশ একটি `Device` আনে, scanner অংশ আনে আরেকটি। তাই এক copier-এ `on` field দুটি।",
          ),
          doubled(false, { warn: ["left", "right"] }),
        ),
        frame(
          text("Turn it on through the printer", "Printer-এর দিক দিয়ে চালু করি"),
          text(
            "`copier.turnOn()` does not compile, because the compiler cannot tell which device you mean. `copier.Printer::turnOn()` names one.",
            "`copier.turnOn()` compile-ই হয় না, কারণ কোন device-এর কথা বলছেন compiler তা জানে না। `copier.Printer::turnOn()` লিখলে একটি নির্দিষ্ট হয়।",
          ),
          doubled(true, { window: ["copier>printer", "printer>left"], active: ["left", "left.turnOn()", "left.on = true"] }),
        ),
        frame(
          text("Ask through the scanner", "Scanner-এর দিক দিয়ে জিজ্ঞেস করি"),
          text(
            "`copier.Scanner::isOn()` reads the other device and answers false. One machine is on and off at the same time.",
            "`copier.Scanner::isOn()` পড়ল অন্য device-টি, আর উত্তর দিল false। একই যন্ত্র একই সঙ্গে চালু, আবার বন্ধও।",
          ),
          doubled(true, { window: ["copier>scanner", "scanner>right"], warn: ["left.on = true", "right", "right.on = false"] }),
        ),
      ],
    },
    {
      id: "virtual",
      label: text("Virtual inheritance", "Virtual inheritance"),
      frames: [
        frame(
          text("Both parents agree to share", "দুই parent-এর জন্য একটিই Device"),
          text(
            "Now it says `class Printer : public virtual Device`, and the same for `Scanner`. The copier receives one `Device`.",
            "এবার লেখা হলো `class Printer : public virtual Device`, `Scanner`-এর বেলাতেও তা-ই। Copier পেল একটিমাত্র `Device`।",
          ),
          shared(false, { window: ["printer>device", "scanner>device"], active: ["device"] }),
        ),
        frame(
          text("Turning it on needs no path", "চালু করতে পথ বলে দিতে হয় না"),
          text(
            "`copier.turnOn()` compiles, since both paths lead to the same place.",
            "`copier.turnOn()` এবার compile হয়, কারণ দুই পথই গেছে একই জায়গায়।",
          ),
          shared(true, { window: ["copier", "copier>printer", "printer>device"], active: ["device", "device.turnOn()", "device.on = true"] }),
        ),
        frame(
          text("The scanner sees the same state", "Scanner-ও দেখে একই অবস্থা"),
          text(
            "`copier.Scanner::isOn()` answers true. There is one field, so there is nothing to disagree about.",
            "`copier.Scanner::isOn()` বলল true। Field একটিই, তাই গরমিলের সুযোগ নেই।",
          ),
          shared(true, { window: ["copier>scanner", "scanner>device"], active: ["device", "device.isOn()", "device.on = true"] }),
        ),
      ],
    },
    {
      id: "python",
      label: text("Python's order", "Python-এর ক্রম"),
      frames: [
        frame(
          text("Two versions of start()", "start()-এর version দুটি"),
          text(
            "This is the other half of the problem. `Printer` and `Scanner` each define `start()`, and `class Copier(Printer, Scanner)` does not.",
            "সমস্যার বাকি অর্ধেক এটি। `Printer` আর `Scanner` দুজনেরই নিজের `start()` আছে, কিন্তু `class Copier(Printer, Scanner)`-এর নেই।",
          ),
          methods({ window: ["copier"], warn: ["printer.start()", "scanner.start()"] }),
        ),
        frame(
          text("Printer comes first", "আগে Printer"),
          text(
            "Python puts the classes in one line: Copier, Printer, Scanner, Device, and at the end `object`. The first one with a `start()` wins, and that is `Printer`.",
            "Python সব class-কে এক লাইনে সাজায়: Copier, Printer, Scanner, Device, সবার শেষে `object`। যার কাছে প্রথম `start()` মেলে সে-ই চলে, এখানে `Printer`।",
          ),
          methods({ window: ["copier>printer"], active: ["printer", "printer.start()"] }),
        ),
        frame(
          text("super() goes sideways", "super() গেল পাশের দিকে"),
          text(
            "`super().start()` in `Printer` means “next in the line”, and next is `Scanner`, not the parent `Device`. This surprises many people.",
            "`Printer`-এর ভেতরে `super().start()` মানে “লাইনে এর পরের জন”। পরের জন `Scanner`, parent `Device` নয়। অনেকেই এটি আশা করেন না।",
          ),
          methods({ done: ["printer", "printer.start()"], active: ["scanner", "scanner.start()"] }),
        ),
        frame(
          text("Device runs once", "Device চলল একবারই"),
          text(
            "The last `super()` reaches `Device`. Each `start()` ran exactly once, although two paths lead to the top.",
            "শেষ `super()` পৌঁছাল `Device`-এ। উপরে ওঠার পথ দুটি হলেও প্রতিটি `start()` চলেছে ঠিক একবার।",
          ),
          methods({
            done: ["printer", "printer.start()", "scanner", "scanner.start()"],
            window: ["scanner>device"],
            active: ["device", "device.start()"],
          }),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "The diamond problem appears when a class inherits from two classes that share a common parent. Two things become unclear: does the object contain the parent's data once or twice, and if both middle classes override a method, which version is inherited? C++ keeps two copies unless you use virtual inheritance. Java and C# allow only one parent class. If the diamond is made of interfaces and both middle ones override the same default method, your own class has to supply the version to use. Python orders all classes in one line and takes the first match. In most designs I would avoid the shape altogether, by implementing small interfaces and holding the shared parts as fields.",
    "একটি class যখন এমন দুটি class থেকে inherit করে যাদের parent আবার একই, তখনই diamond problem দেখা দেয়। দুটি প্রশ্নের উত্তর তখন আর পরিষ্কার থাকে না। Parent-এর data object-এ একবার থাকবে, নাকি দুবার? আর মাঝের দুই class একই method override করলে নিচের class পাবে কোনটি? C++ দুটি copy রাখে, যদি না virtual inheritance ব্যবহার করেন। Java আর C#-এ parent class একটিই হয়। Diamond-টি যদি interface দিয়ে তৈরি হয়, আর মাঝের দুটিই একই default method override করে, তাহলে কোনটি চলবে তা আপনার নিজের class-কেই লিখে দিতে হয়। Python সব class-কে এক লাইনে সাজিয়ে প্রথম যেটি পায় সেটি নেয়। বেশির ভাগ design-এ আমি এই আকারেই যাই না। ছোট ছোট interface implement করি, আর সবার লাগে এমন অংশ রাখি field হিসেবে।",
  ),
  sections: [
    {
      id: "problem",
      title: text("One shape, two separate problems", "আকার একটি, সমস্যা দুটি"),
      blocks: [
        {
          type: "text",
          text: text(
            "Take an office copier that prints and scans. Both a printer and a scanner are devices that can be turned on, so this C++ looks reasonable:",
            "অফিসের একটি copier-এর কথা ভাবুন, যেটি print-ও করে, scan-ও করে। Printer আর scanner দুটিই device, দুটিই চালু করা যায়। তাই নিচের C++ code দেখে আপত্তির কিছু মনে হয় না:",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("A copier that is on and off", "যে copier একই সঙ্গে চালু আর বন্ধ"),
          code: `class Device {
public:
    void turnOn() { on = true; }
    bool isOn() const { return on; }

private:
    bool on = false;
};

class Printer : public Device {};
class Scanner : public Device {};
class Copier : public Printer, public Scanner {};

int main() {
    Copier copier;
    // copier.turnOn(); // error: request for member 'turnOn' is ambiguous
    copier.Printer::turnOn();
    std::cout << copier.Printer::isOn() << '\\n'; // 1
    std::cout << copier.Scanner::isOn() << '\\n'; // 0
}`,
        },
        diamond,
        {
          type: "text",
          text: text(
            "Keep the two problems apart, because they have different solutions. **Duplicated state** is about data: how many `on` fields are there? **Ambiguous behavior** is about methods: whose `start()` runs? The diamond shape alone is harmless. If the types above have no fields and only declare methods, neither question comes up.",
            "দুটি সমস্যা আলাদা করে ভাবুন, কারণ সমাধানও আলাদা। প্রথমটি data নিয়ে, **একই state দুবার**: `on` field কয়টি? দ্বিতীয়টি method নিয়ে, **কোন আচরণটি আসবে**: কার `start()` চলবে? শুধু diamond আকার হলেই কিন্তু ক্ষতি নেই। উপরের type-গুলোতে যদি কোনো field না থাকে, থাকে শুধু method-এর ঘোষণা, তাহলে এ দুটি প্রশ্নের কোনোটিই ওঠে না।",
          ),
        },
      ],
    },
    {
      id: "languages",
      title: text("How languages resolve it", "কোন ভাষা কীভাবে সামলায়"),
      blocks: [
        {
          type: "table",
          caption: text("Two problems, four approaches", "সমস্যা দুটি, পথ চারটি"),
          headers: [text("Language", "ভাষা"), text("Parent's data", "Parent-এর data"), text("Conflicting methods", "Method-এর সংঘর্ষ")],
          rows: [
            [
              text("C++", "C++"),
              text("Two copies, or one with `virtual` inheritance.", "দুটি copy, `virtual` inheritance হলে একটি।"),
              text("Compile error until you name one or override it.", "একটির নাম বলে না দিলে বা override না করলে compile error।"),
            ],
            [
              text("Java", "Java"),
              text("One parent class only. Interfaces have no instance fields.", "Parent class একটিই। Interface-এ instance field থাকে না।"),
              text("Compile error until your class overrides the method.", "আপনার class method-টি override না করা পর্যন্ত compile error।"),
            ],
            [
              text("C#", "C#"),
              text("Same as Java.", "Java-র মতোই।"),
              text("In a diamond, compile error until your class implements the method. With two unrelated interfaces, call each version through its interface.", "Diamond হলে আপনার class method-টি না লেখা পর্যন্ত compile error। Interface দুটির মধ্যে সম্পর্ক না থাকলে যেটির version চান, সেই interface-এর মাধ্যমে call করুন।"),
            ],
            [
              text("Python", "Python"),
              text("One object with one set of attributes.", "একটিই object, attribute-ও এক সেট।"),
              text("The first match in the method resolution order (MRO).", "Method resolution order (MRO)-তে প্রথম যেটি মেলে।"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "In Java, the class that joins both sides makes the decision, and it can still reuse either version. (If both interfaces extend the same parent and only one of them overrides its method, there is no error, and that version is used.)",
            "Java-তে সিদ্ধান্ত নেয় সেই class, যেখানে দুই দিক এসে মিলেছে। চাইলে সে দুই দিকের version-ই কাজে লাগাতে পারে। (দুই interface-এর parent যদি একই হয়, আর method-টি override করে শুধু একটি, তাহলে কোনো error নেই, ওই version-টিই চলে।)",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("The compiler makes you choose", "Compiler আপনাকে দিয়েই বাছাই করায়"),
          code: `interface Printer {
    default String status() { return "ink ok"; }
}

interface Scanner {
    default String status() { return "lamp ok"; }
}

class Copier implements Printer, Scanner {
    @Override // without this method, Copier does not compile
    public String status() {
        return Printer.super.status() + ", " + Scanner.super.status();
    }
}`,
        },
        {
          type: "text",
          text: text(
            "Virtual inheritance in C++ solves only the first problem. If `Printer` and `Scanner` both override a virtual method, `Copier` still has to provide its own. It also has two costs. `Printer` and `Scanner` must be written with `virtual` before anyone needs a `Copier`, and the constructor of `Device` is called by the most derived class, not by its direct children.",
            "C++-এর virtual inheritance মেটায় শুধু প্রথম সমস্যাটি। `Printer` আর `Scanner` দুজনেই একটি virtual method override করলে `Copier`-কে তবু নিজেরটি লিখতে হয়। এর দামও আছে দুই রকম। `Copier` দরকার হওয়ার আগেই `Printer` আর `Scanner`-এ `virtual` লিখে রাখতে হয়। আবার `Device`-এর constructor ডাকে একদম নিচের class, তার সরাসরি child-রা নয়।",
          ),
        },
        {
          type: "text",
          text: text(
            "Python's order keeps two promises: a class comes before its parents, and parents keep the order in which you listed them. If no order can satisfy both, creating the class fails with a `TypeError`. You can print the result with `Copier.__mro__`.",
            "Python-এর ক্রম দুটি কথা রাখে: class আসে তার parent-দের আগে, আর parent-রা থাকে আপনি যে ক্রমে লিখেছেন সেই ক্রমে। দুটি একসঙ্গে রাখা অসম্ভব হলে class বানানোর সময়ই `TypeError` আসে। ক্রমটি দেখতে চাইলে `Copier.__mro__` print করুন।",
          ),
        },
      ],
    },
    {
      id: "avoid",
      title: text("Design it away", "Design-এই এড়িয়ে যান"),
      blocks: [
        {
          type: "text",
          text: text(
            "The question “one device or two?” is really about the machine, not about the language. With composition you answer it in plain code. Here there is visibly one `Power`, and both units use it:",
            "“Device একটি, না দুটি?” প্রশ্নটি আসলে যন্ত্র নিয়ে, ভাষা নিয়ে নয়। Composition-এ উত্তরটি সাদামাটা code-এই লেখা থাকে। নিচে চোখেই দেখা যাচ্ছে `Power` একটি, আর দুটি unit সেটিই ব্যবহার করছে:",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("The copier has units, it is not a unit", "Copier-এর ভেতরে unit আছে, copier নিজে unit নয়"),
          code: `class Power {
    private boolean on;
    void turnOn() { on = true; }
    boolean isOn() { return on; }
}

record PrintUnit(Power power) {
    String print(String page) { return power.isOn() ? page : "off"; }
}

record ScanUnit(Power power) {
    String scan() { return power.isOn() ? "scanned page" : "off"; }
}

class OfficeCopier {
    private final Power power = new Power();
    private final PrintUnit printer = new PrintUnit(power);
    private final ScanUnit scanner = new ScanUnit(power); // the same power

    void turnOn() { power.turnOn(); }
    String copy() { return printer.print(scanner.scan()); }
}`,
        },
        {
          type: "text",
          text: text(
            "A sensible order of preference is composition for shared data, several small interfaces when callers need both types, and inheritance from several classes only when the extra parents hold no state. There are good exceptions. In the C++ standard library, `std::iostream` is a real diamond: it is both an input and an output stream, and virtual inheritance gives it a single `std::ios` base.",
            "বাছার সময় এই ক্রমে ভাবতে পারেন। Data share করতে হলে composition। Caller-এর দুটি type-ই লাগলে কয়েকটি ছোট interface। আর একাধিক class থেকে inherit তখনই, যখন বাড়তি parent-গুলোর নিজের কোনো state নেই। ভালো ব্যতিক্রমও আছে। C++ standard library-র `std::iostream` সত্যিকারের একটি diamond। সে একই সঙ্গে input আর output stream, আর virtual inheritance-এর কারণে তার `std::ios` base একটিই।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Two paths to one ancestor raise two questions: how many copies of its data, and whose method?",
      "একই base class-এ দুই পথে পৌঁছালে প্রশ্ন ওঠে দুটি: তার data কয় copy, আর method কার?",
    ),
    text(
      "C++ needs `virtual` inheritance to share the ancestor. Conflicting overrides must still be resolved by hand.",
      "C++-এ ওই base class একটিই রাখতে `virtual` inheritance লাগে। Override-এর সংঘর্ষ তবু নিজেকেই মেটাতে হয়।",
    ),
    text(
      "Java and C# remove the data problem with single class inheritance and leave method conflicts to you.",
      "Java আর C#-এ parent class একটিই, তাই data-র সমস্যা নেই। Method-এর সংঘর্ষ মেটানোর ভার আপনার।",
    ),
    text(
      "Python follows the MRO, and `super()` means the next class in that order.",
      "Python চলে MRO ধরে, আর `super()` মানে ওই ক্রমের পরের class।",
    ),
    text(
      "With composition, the number of shared parts is visible in the code.",
      "Composition-এ shared অংশ কয়টি, তা code পড়েই দেখা যায়।",
    ),
  ],
  references: cite("cpp-faq-multiple", "cpp-derived", "java-override", "cs-spec-interfaces", "py-classes", "wiki-multiple"),
};
