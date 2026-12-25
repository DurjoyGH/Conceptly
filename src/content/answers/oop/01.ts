import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, type NamedMarks } from "../builders";

/** A plain record that both functions reach directly. */
const record = (sold: number, marks: NamedMarks = {}): PanelInput[] => [
  objects(
    {
      variables: [
        { name: "sell()", to: "event" },
        { name: "vip_import()", to: "event" },
      ],
      objects: [
        { id: "event", type: "dict", fields: [{ name: "capacity", value: "3" }, { name: "sold", value: String(sold) }] },
      ],
    },
    marks,
  ),
];

/** The same numbers inside an object, with the rule beside them. */
const guarded = (sold: number, marks: NamedMarks = {}): PanelInput[] => [
  objects(
    {
      variables: [
        { name: "web_page()", to: "event" },
        { name: "vip_import()", to: "event" },
      ],
      objects: [
        {
          id: "event",
          type: "Event",
          fields: [
            { name: "sell()", value: text("the rule", "নিয়মটি") },
            { name: "_capacity", value: "3" },
            { name: "_sold", value: String(sold) },
          ],
        },
      ],
    },
    marks,
  ),
];

const whoGuards = trace(
  text("Three seats, two ways to sell them", "আসন তিনটি, বিক্রির পথ দুটি"),
  {
    active: text("Runs or changes in this step", "এই ধাপে চলছে বা বদলাচ্ছে"),
    window: text("Where to look in this step", "এই ধাপে নজর এখানে"),
    done: text("The rule held", "নিয়ম টিকে আছে"),
    warn: text("The rule is broken", "নিয়ম ভেঙেছে"),
  },
  [
    {
      id: "procedural",
      label: text("Functions around a record", "Record-এর চারপাশে function"),
      frames: [
        frame(
          text("The rule lives in one function", "নিয়মটি আছে একটি function-এ"),
          text(
            "The event is a plain record with 2 of 3 seats sold. `sell()` knows the rule “never above capacity”. The record itself knows nothing.",
            "Event এখানে সাদামাটা একটি record, ৩টি আসনের ২টি বিক্রি হয়েছে। Capacity পেরোনো যাবে না, এ কথা জানে শুধু `sell()`। Record নিজে কিছুই জানে না।",
          ),
          record(2, { window: ["sell()"] }),
        ),
        frame(
          text("A sale through the function", "Function হয়ে একটি বিক্রি"),
          text("`sell(event, 1)` checks first, then adds. Three of three seats are sold, which is fine.", "`sell(event, 1)` আগে যাচাই করল, তারপর যোগ করল। ৩টির ৩টিই বিক্রি, কোনো সমস্যা নেই।"),
          record(3, { active: ["sell()", "event.sold"] }),
        ),
        frame(
          text("A script goes around it", "একটি script পাশ কাটিয়ে গেল"),
          text(
            "Months later someone writes a VIP import. It adds 2 to `sold` directly, because it can. No check runs.",
            "কয়েক মাস পরে কেউ একটি VIP import লিখলেন। সেটি `sold`-এ সরাসরি ২ যোগ করে দিল, বাধা দেওয়ার কেউ তো নেই। কোনো যাচাই চলল না।",
          ),
          record(5, { active: ["vip_import()"], warn: ["event.sold"] }),
          "error",
        ),
        frame(
          text("Where is the bug?", "ভুলটি কোথায়?"),
          text(
            "Five seats sold out of three. To find the cause you must read every piece of code that can reach the record.",
            "আসন ৩টি, অথচ বিক্রি ৫টি। কারণ খুঁজতে হলে যত code এই record-এর নাগাল পায়, সব পড়ে দেখতে হবে।",
          ),
          record(5, { window: ["sell()", "vip_import()"], warn: ["event.sold"] }),
          "error",
        ),
      ],
    },
    {
      id: "object",
      label: text("Data and rule in one object", "Data আর নিয়ম এক object-এ"),
      frames: [
        frame(
          text("The rule moves in with the data", "নিয়ম এখন data-র সঙ্গেই"),
          text(
            "The numbers are the same, but now they belong to an `Event` object. Other code holds the object and asks it to sell.",
            "সংখ্যাগুলো আগের মতোই, তবে এখন এগুলো একটি `Event` object-এর নিজের। বাকি code-এর হাতে থাকে object-টি, বিক্রি করতে হলে তাকেই বলতে হয়।",
          ),
          guarded(2, { window: ["event.sell()"] }),
        ),
        frame(
          text("The web page sells one seat", "Web page একটি আসন বেচল"),
          text("`event.sell(1)` checks and adds, exactly as before.", "`event.sell(1)` যাচাই করে যোগ করল, ঠিক আগের মতোই।"),
          guarded(3, { active: ["web_page()", "event.sell()", "event._sold"] }),
        ),
        frame(
          text("The import meets the same rule", "Import-ও পড়ল একই নিয়মের সামনে"),
          text(
            "The import calls `event.sell(2)` and gets a `ValueError`. The author never had to know the rule for the rule to work.",
            "Import `event.sell(2)` call করে পেল `ValueError`। যিনি script-টি লিখেছেন তিনি নিয়মটি না জানলেও নিয়ম কাজ করেছে।",
          ),
          guarded(3, { active: ["vip_import()", "event.sell()"], done: ["event._sold"] }),
        ),
        frame(
          text("One place to look", "খোঁজার জায়গা একটাই"),
          text(
            "If `_sold` is ever wrong, the cause is in the methods of `Event`. That smaller search area is the real gain.",
            "`_sold` কখনও ভুল হলে কারণটি `Event`-এর method-গুলোর ভেতরেই পাওয়া যাবে। খোঁজার জায়গা এতটা ছোট হয়ে আসাটাই আসল লাভ।",
          ),
          guarded(3, { window: ["event.sell()"], done: ["event._sold"] }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Object-oriented programming tries to keep large programs changeable. It puts data together with the code that is allowed to change it, so a rule lives in one place and the inside of an object can change without breaking its callers. Procedural programming organizes a program as functions that receive data, work on it and pass it on. The data is usually open to every function that can reach it. Neither is better everywhere. For a one-off job such as converting a CSV file, or a pure calculation, a plain function is shorter, easier to read and easier to test.",
    "Program বড় হলে তাতে হাত দেওয়া কঠিন হয়ে যায়, object-oriented programming মূলত এই সমস্যাটি সামলাতে চায়। Data আর যে code সেটি বদলাতে পারে, দুটিকে সে এক জায়গায় রাখে। ফলে নিয়ম লেখা থাকে একবার, আর object-এর ভেতরটা বদলালেও caller-রা টের পায় না। Procedural programming-এ program সাজানো হয় function দিয়ে: function data নেয়, কাজ করে, পরের function-কে দেয়। সেই data সাধারণত যার হাতে পৌঁছায় সে-ই বদলাতে পারে। কোনোটিই সব জায়গায় সেরা নয়। একবার চালানোর মতো CSV convert করার কাজ বা একটি সাধারণ হিসাবের জন্য সোজা একটি function-ই ছোট, পড়তে সহজ, test করতেও সহজ।",
  ),
  sections: [
    {
      id: "same-problem",
      title: text("The same small problem in both styles", "একই ছোট সমস্যা, দুইভাবে লেখা"),
      blocks: [
        {
          type: "text",
          text: text(
            "A concert has a fixed number of seats, and you must never sell more than that. In the procedural style, the event is a record and the rule is a function:",
            "একটি concert-এ আসন নির্দিষ্ট, তার বেশি টিকিট বেচা যাবে না। Procedural ধাঁচে লিখলে event হয় একটি record, আর নিয়মটি থাকে একটি function-এ:",
          ),
        },
        {
          type: "code",
          language: "python",
          title: text("Procedural: open data, separate functions", "Procedural: data খোলা, function আলাদা"),
          code: `event = {"name": "Boishakhi Concert", "capacity": 3, "sold": 2}

def sell(event, count):
    if not 1 <= count <= event["capacity"] - event["sold"]:
        raise ValueError("Not enough seats")
    event["sold"] += count

sell(event, 1)      # checked
event["sold"] += 2  # also runs, and nobody checks`,
        },
        {
          type: "text",
          text: text(
            "`sell` is good code. The weak spot is the last line: the rule protects only the callers who choose to use it. In the object-oriented style, the numbers and the rule move into one unit:",
            "`sell` function-টিতে কোনো দোষ নেই। দুর্বল জায়গাটি শেষ লাইনে: যে নিজে থেকে `sell` ব্যবহার করবে, নিয়ম শুধু তাকেই বাঁচায়। Object-oriented ধাঁচে সংখ্যা আর নিয়ম দুটিই এক জায়গায় চলে আসে:",
          ),
        },
        {
          type: "code",
          language: "python",
          title: text("Object-oriented: the data comes with its rule", "Object-oriented: data-র সঙ্গেই তার নিয়ম"),
          code: `class Event:
    def __init__(self, name, capacity):
        self.name = name
        self._capacity = capacity
        self._sold = 0

    def seats_left(self):
        return self._capacity - self._sold

    def sell(self, count):
        if not 1 <= count <= self.seats_left():
            raise ValueError("Not enough seats")
        self._sold += count`,
        },
        whoGuards,
        {
          type: "text",
          text: text(
            "One honest detail: in Python the underscore in `_sold` is only an agreement that outsiders keep away. In Java or C#, `private` makes the compiler refuse.",
            "একটি কথা পরিষ্কার থাকা দরকার: Python-এ `_sold`-এর সামনের underscore কেবল একটি বোঝাপড়া, বাইরের কেউ এতে হাত দেবে না। Java বা C#-এ `private` লিখলে compiler নিজেই আটকে দেয়।",
          ),
        },
      ],
    },
    {
      id: "problems",
      title: text("What OOP is trying to solve", "OOP কোন সমস্যাগুলো সমাধান করতে চায়"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Rules scattered around shared data.** When anyone can write to a record, every writer has to remember the rules. An object gives the data an owner.",
              "**Data shared, কিন্তু নিয়ম ছড়িয়ে আছে নানা জায়গায়।** Record-এ যে কেউ লিখতে পারলে নিয়মগুলোও সবাইকে মনে রাখতে হয়। Object থাকলে data-র একজন মালিক থাকে।",
            ),
            text(
              "**Changes that spread.** If fifty places read `event[\"sold\"]`, replacing that number with a list of bookings touches fifty places. If they call `seats_left()`, it touches one class.",
              "**এক বদলের ধাক্কা সবখানে।** পঞ্চাশ জায়গায় `event[\"sold\"]` পড়া হলে, ওই সংখ্যার বদলে booking-এর list রাখতে গেলে পঞ্চাশ জায়গাতেই হাত দিতে হবে। সবাই `seats_left()` call করলে বদলাবে শুধু একটি class।",
            ),
            text(
              "**The same `if` in many functions.** When every function asks “is this a seated or a standing event?”, a third kind means editing them all. Separate classes with the same methods remove that question.",
              "**অনেক function-এ একই `if`।** সব function-কেই যদি জিজ্ঞেস করতে হয় “event-টি বসে দেখার, নাকি দাঁড়িয়ে?”, তাহলে তৃতীয় একটি ধরন এলে সবগুলো খুলতে হবে। একই method-ওয়ালা আলাদা class থাকলে প্রশ্নটিই আর লাগে না।",
            ),
          ],
        },
      ],
    },
    {
      id: "difference",
      title: text("How the two differ in daily work", "রোজকার কাজে তফাতটা কোথায়"),
      blocks: [
        {
          type: "table",
          caption: text("Each style makes something cheap and something else expensive", "প্রতিটি ধাঁচে কিছু কাজ সস্তা, কিছু কাজ দামি"),
          headers: [text("Question", "প্রশ্ন"), text("Procedural", "Procedural"), text("Object-oriented", "Object-oriented")],
          rows: [
            [
              text("What do you design first?", "আগে কী ভাবেন?"),
              text("The steps, as functions", "কাজের ধাপ, মানে function"),
              text("The things that hold state, and what each may be asked", "কার কাছে কোন state থাকবে, আর তাকে কী বলা যাবে"),
            ],
            [
              text("Who may change the data?", "Data কে বদলাতে পারে?"),
              text("Usually any function that has it", "সাধারণত যে function সেটি হাতে পায়"),
              text("The object's own methods", "শুধু object-এর নিজের method"),
            ],
            [
              text("Add a new operation", "নতুন একটি কাজ যোগ করা"),
              text("Cheap: one new function", "সস্তা: একটি নতুন function"),
              text("A new method, in every class that needs it", "নতুন method, যত class-এ লাগে সবখানে"),
            ],
            [
              text("Add a new kind of thing", "নতুন একটি ধরন যোগ করা"),
              text("Edit every function that checks the kind", "যত function ধরন দেখে, সব বদলানো"),
              text("Cheap: one new class", "সস্তা: একটি নতুন class"),
            ],
            [
              text("Follow what happens", "কী হচ্ছে তা অনুসরণ করা"),
              text("Often read from top to bottom", "প্রায়ই উপর থেকে নিচে পড়লেই হয়"),
              text("Often jump between classes", "প্রায়ই এক class থেকে আরেকটিতে যেতে হয়"),
            ],
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("Do not oversell it", "বাড়িয়ে বলবেন না"),
          text: text(
            "You will read that procedural code has no data hiding and no reuse. That is too strong. In C, you call `fopen` and `fclose` on a `FILE*` and are not supposed to touch what is inside, and the Linux kernel, a huge program, is mostly C. Good modules and small functions also keep code in order. Most languages today let you mix both styles, and most real programs do.",
            "অনেক জায়গায় পড়বেন, procedural code-এ data লুকানো যায় না, code পুনরায় ব্যবহারও করা যায় না। কথাটি বাড়াবাড়ি। C-তে `FILE*` নিয়ে আপনি `fopen` আর `fclose` call করেন, ভেতরে কী আছে তাতে হাত দেওয়ার কথা নয়। Linux kernel-এর মতো বিশাল program-ও বেশিরভাগটা C-তে লেখা। গোছানো module আর ছোট ছোট function দিয়েও code পরিপাটি রাখা যায়। এখনকার বেশিরভাগ ভাষায় দুই ধাঁচই চলে, বাস্তবের program-গুলোও দুটি মিলিয়েই লেখা।",
          ),
        },
      ],
    },
    {
      id: "procedural-wins",
      title: text("When a plain function wins", "যখন সোজা একটি function-ই ভালো"),
      blocks: [
        {
          type: "text",
          text: text(
            "You are moving customers to a new system. Once, tonight, you need to turn `old.csv` into a cleaned file with two columns.",
            "ধরুন customer-দের নতুন একটি system-এ নিচ্ছেন। আজ রাতে একবারই `old.csv` থেকে দুটি column নিয়ে একটি পরিষ্কার file বানাতে হবে।",
          ),
        },
        {
          type: "code",
          language: "python",
          title: text("The whole job fits on one screen", "পুরো কাজটি এক screen-এই ধরে যায়"),
          code: `import csv

def convert(source, target):
    with open(source, newline="") as src, open(target, "w", newline="") as out:
        writer = csv.writer(out)
        writer.writerow(["email", "city"])
        for row in csv.DictReader(src):
            writer.writerow([row["email"].strip().lower(), row["city"].strip()])

if __name__ == "__main__":
    convert("old.csv", "new.csv")`,
        },
        {
          type: "text",
          text: text(
            "Classes named `CsvReader`, `RowCleaner` and `CsvExporter` would add names and files, but nothing to protect. No state survives between calls, no rule has to hold over time, and there is only one kind of input. The same goes for a pure calculation such as `price_with_vat(net, rate)`: data goes in, a result comes out, and a test needs no setup.",
            "এখানে `CsvReader`, `RowCleaner` আর `CsvExporter` নামে তিনটি class বানালে নাম আর file বাড়বে, কিন্তু আগলে রাখার মতো কিছু মিলবে না। এক call থেকে আরেক call-এ কোনো state থাকে না, সময়ের সঙ্গে ধরে রাখার মতো নিয়ম নেই, input-ও এক রকমেরই। `price_with_vat(net, rate)`-এর মতো হিসাবের বেলায়ও তা-ই: data দিলেন, ফল পেলেন, test করতে আগে থেকে কিছু সাজাতে হয় না।",
          ),
        },
        {
          type: "text",
          text: text(
            "Start with functions, and move to a class when one of these signs appears: the same three or four values travel together through every function, a rule must stay true between calls, or a second kind of the same thing arrives.",
            "শুরুটা function দিয়েই করুন। Class আনুন এসব লক্ষণের কোনো একটি দেখলে: একই তিন-চারটি মান একসঙ্গে সব function-এ পাঠাতে হচ্ছে, এক call থেকে পরের call পর্যন্ত কোনো নিয়ম ঠিক রাখতে হচ্ছে, কিংবা একই জিনিসের দ্বিতীয় একটি ধরন এসে গেছে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "OOP gives data an owner. The rule sits beside the data, so callers cannot forget it.",
      "OOP-তে data-র একজন মালিক থাকে। নিয়ম থাকে data-র পাশেই, তাই caller-এর ভুলে যাওয়ার সুযোগ নেই।",
    ),
    text(
      "Procedural code organizes steps. It is direct and easy to follow while the data is simple and short-lived.",
      "Procedural code সাজানো হয় কাজের ধাপ ধরে। Data যতক্ষণ সরল আর অল্প সময়ের, ততক্ষণ এটি সোজাসাপটা, অনুসরণ করাও সহজ।",
    ),
    text(
      "New operations are cheap in one style, new kinds are cheap in the other.",
      "এক ধাঁচে নতুন কাজ যোগ করা সস্তা, অন্যটিতে সস্তা নতুন ধরন যোগ করা।",
    ),
    text(
      "No state to protect and no variants to model? Write a function.",
      "আগলে রাখার মতো state নেই, আলাদা আলাদা ধরনও নেই? তাহলে একটি function লিখুন।",
    ),
  ],
  references: cite("mdn-oop", "wiki-oop", "gfg-pop-vs-oop", "cpp-core-guidelines", "fowler-tell-dont-ask"),
};
