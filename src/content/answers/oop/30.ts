import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, text, trace, type ClassSpecs, type NamedMarks } from "../builders";

const TREE: ClassSpecs = {
  employee: { name: "Employee", at: [1, 0], methods: ["pay()"] },
  manager: { name: "Manager", at: [0.5, 1], methods: ["approve()"] },
  "part-time": { name: "PartTimeEmployee", at: [2, 1], methods: ["pay()"] },
  "part-time-manager": { name: "PartTimeManager", at: [1, 2], methods: ["pay()"] },
  "contract-manager": { name: "ContractManager", at: [0, 2], methods: ["pay()"] },
  remote: { name: "RemoteContractManager", at: [0, 3], methods: ["worksAt()"] },
};
const PARENTS: Record<string, string> = {
  manager: "employee",
  "part-time": "employee",
  "part-time-manager": "manager",
  "contract-manager": "manager",
  remote: "contract-manager",
};
/** The hierarchy as it looked when it had only these classes. */
function tree(ids: string[], marks: NamedMarks) {
  const specs = Object.fromEntries(ids.map((id) => [id, TREE[id]]));
  return [classes(specs, ids.filter((id) => PARENTS[id]).map((id) => `${id} inherits ${PARENTS[id]}`), marks)];
}

const PARTS: ClassSpecs = {
  employee: { name: "Employee", at: [1, 0], methods: ["pay()", "canApprove()"] },
  role: { name: "Role", at: [0, 1], fields: ["staff", "manager"] },
  employment: { name: "Employment", type: "interface", at: [1, 1], methods: ["pay()"] },
  workplace: { name: "Workplace", at: [2, 1], fields: ["office", "remote"] },
  "full-time": { name: "FullTime", at: [0, 2], methods: ["pay()"] },
  "part-time": { name: "PartTime", at: [1, 2], methods: ["pay()"] },
  contract: { name: "Contract", at: [2, 2], methods: ["pay()"] },
};
const WITH_HYBRID: ClassSpecs = { ...PARTS, workplace: { ...PARTS.workplace, fields: ["office", "remote", "hybrid"] } };
const PART_LINKS = [
  "employee association role",
  "employee association employment",
  "employee association workplace",
  "full-time implements employment",
  "part-time implements employment",
  "contract implements employment",
];
const parts = (marks: NamedMarks, specs = PARTS) => [classes(specs, PART_LINKS, marks)];
const HOLDS = ["employee>role", "employee>employment", "employee>workplace"];

const restructuring = trace(
  text("A class per combination, or a part per choice", "প্রতি combination-এ class, নাকি প্রতি পছন্দে একটি অংশ"),
  {
    active: text("In use in this step", "এই ধাপে কাজে লাগছে"),
    window: text("What an employee holds", "Employee যা যা ধরে রাখে"),
    done: text("Newly added", "নতুন যোগ হলো"),
    warn: text("Copied or forced code", "Copy করা বা জোর করে বসানো code"),
  },
  [
    {
      id: "inheritance",
      label: text("Inheritance", "Inheritance"),
      frames: [
        frame(
          text("Two subclasses, no problem yet", "দুটি subclass, এখনও সমস্যা নেই"),
          text(
            "`Manager` adds approvals. `PartTimeEmployee` changes how pay is calculated. Each answers a different question about a person.",
            "`Manager`-এ যোগ হলো অনুমোদনের ক্ষমতা, `PartTimeEmployee`-তে বদলাল বেতনের হিসাব। খেয়াল করুন, দুটি class দুই রকম প্রশ্নের উত্তর দিচ্ছে।",
          ),
          tree(["employee", "manager", "part-time"], { done: ["manager", "part-time", "manager.approve()", "part-time.pay()"] }),
        ),
        frame(
          text("Someone is both", "একজন একসঙ্গে দুটিই"),
          text(
            "`PartTimeManager` can extend only one parent. It takes `Manager`, so the part-time pay rule has to be copied.",
            "`PartTimeManager` parent নিতে পারে একটিই। সে নিল `Manager`-কে, ফলে part-time বেতনের হিসাবটি copy করে আনতে হলো।",
          ),
          tree(["employee", "manager", "part-time", "part-time-manager"], {
            done: ["part-time-manager", "part-time-manager>manager"],
            warn: ["part-time.pay()", "part-time-manager.pay()"],
          }),
        ),
        frame(
          text("A third question arrives", "এলো তৃতীয় প্রশ্ন"),
          text(
            "Contract work and remote work each add a class. Where someone sits is now part of the class name, for one kind of manager only.",
            "Contract আর remote, দুটির জন্য আরও দুটি class। কে কোথায় বসে কাজ করেন, তা-ও এখন class-এর নামে, তা-ও শুধু একধরনের manager-এর বেলায়।",
          ),
          tree(["employee", "manager", "part-time", "part-time-manager", "contract-manager", "remote"], {
            done: ["contract-manager", "remote", "contract-manager>manager", "remote>contract-manager"],
            warn: ["remote.worksAt()"],
          }),
          "error",
        ),
      ],
    },
    {
      id: "composition",
      label: text("Composition", "Composition"),
      frames: [
        frame(
          text("One Employee, three parts", "Employee একটিই, অংশ তিনটি"),
          text(
            "Each question became its own part. `Employee` holds one role, one employment and one workplace, and has no subclasses.",
            "প্রতিটি প্রশ্ন এখন আলাদা একটি অংশ। `Employee`-র কাছে থাকে একটি role, একটি employment আর একটি workplace। কোনো subclass নেই।",
          ),
          parts({ window: ["employee", ...HOLDS] }),
        ),
        frame(
          text("The remote contract manager", "Remote contract manager"),
          text(
            "No special class is needed. The same `Employee` is given the manager role, a `Contract` and the remote workplace.",
            "আলাদা class লাগছে না। সেই একই `Employee`-কে দেওয়া হলো manager role, একটি `Contract` আর remote workplace।",
          ),
          parts({ window: HOLDS, active: ["employee", "role.manager", "contract", "contract.pay()", "workplace.remote"] }),
        ),
        frame(
          text("The part-time manager", "Part-time manager"),
          text(
            "Swap two parts. `PartTime` holds the only copy of the part-time pay rule, for staff and managers alike.",
            "দুটি অংশ বদলে দিলেই হলো। Part-time বেতনের হিসাব লেখা আছে শুধু `PartTime`-এ, staff বা manager সবার জন্য ওই একটিই।",
          ),
          parts({ window: HOLDS, active: ["employee", "role.manager", "part-time", "part-time.pay()", "workplace.office"] }),
        ),
        frame(
          text("Hybrid work is one new value", "Hybrid মানে নতুন একটি মান"),
          text(
            "Every role and every employment can now be hybrid. With inheritance, each combination would have needed a class.",
            "এখন যেকোনো role আর যেকোনো employment-এর মানুষ hybrid হতে পারেন। Inheritance থাকলে প্রতিটি combination-এর জন্য class লাগত।",
          ),
          parts({ window: HOLDS, done: ["workplace", "workplace.hybrid"] }, WITH_HYBRID),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "The hierarchy mixes three independent questions in one tree: what someone's role is, how they are employed and where they work. With inheritance every combination needs its own class, so the number of classes is the product of the options. I would keep a single `Employee` class that holds a role, an employment type and a workplace. A remote contract manager is then an `Employee` with three particular parts. A new option is one more part or value, and a promotion replaces a part instead of the whole object.",
    "এই hierarchy একটি tree-তেই তিনটি আলাদা প্রশ্ন মিশিয়ে ফেলেছে: মানুষটির role কী, চাকরির ধরন কী, আর কাজ করেন কোথায় বসে। Inheritance দিয়ে চললে প্রতিটি combination-এর জন্য আলাদা class লাগে, তাই class-এর সংখ্যা দাঁড়ায় option-গুলোর গুণফল। আমি রাখতাম একটিই `Employee` class, যার কাছে থাকবে একটি role, একটি employment type আর একটি workplace। Remote contract manager তখন নির্দিষ্ট তিনটি অংশওয়ালা একজন `Employee`, এর বেশি কিছু নয়। নতুন option মানে নতুন একটি অংশ বা মান। আর promotion হলে বদলায় একটি অংশ, পুরো object নয়।",
  ),
  sections: [
    {
      id: "problem",
      title: text("What the class names give away", "Class-এর নামেই সমস্যার ইঙ্গিত"),
      blocks: [
        {
          type: "text",
          text: text(
            "Read `RemoteContractManager` aloud. The name is made of three words, and each one answers a different question. These questions are called **dimensions**, and they vary independently: any role can go with any contract in any place. When you find such names, you are looking at a **class explosion**.",
            "`RemoteContractManager` নামটি একটু ভেঙে পড়ুন। তিনটি শব্দ, আর প্রতিটি উত্তর দিচ্ছে আলাদা প্রশ্নের। এমন প্রশ্নকে বলে **dimension**। এরা একে অন্যের ওপর নির্ভর করে না: যেকোনো role-এর সঙ্গে যেকোনো ধরনের চাকরি, যেকোনো জায়গা মিলতে পারে। Class-এর নাম এভাবে জোড়া লেগে লম্বা হতে থাকলে বুঝবেন, **class explosion** শুরু হয়ে গেছে।",
          ),
        },
        restructuring,
        {
          type: "table",
          caption: text("How many pieces you have to define", "মোট কয়টি জিনিস বানাতে হয়"),
          headers: [
            text("Options (role × employment × workplace)", "Option (role × employment × workplace)"),
            text("One class per combination", "প্রতি combination-এ class"),
            text("`Employee` plus parts", "`Employee` আর তার অংশ"),
          ],
          rows: [
            [text("2 × 3 × 2, the case above", "2 × 3 × 2, উপরের অবস্থা"), text("12", "12"), text("8 (1+2+3+2)", "8 (1+2+3+2)")],
            [text("Add hybrid work: 2 × 3 × 3", "Hybrid যোগ হলে: 2 × 3 × 3"), text("18", "18"), text("9", "9")],
            [text("Add a team lead: 3 × 3 × 3", "Team lead যোগ হলে: 3 × 3 × 3"), text("27", "27"), text("10", "10")],
          ],
        },
        {
          type: "text",
          text: text(
            "The count is only half of the trouble. Shared rules get copied between branches, so a change in part-time pay must be made twice. And in most languages an object cannot change its class: when a part-time employee is promoted, you have to build a new `PartTimeManager`, copy the data and update everything that pointed to the old object. Multiple inheritance, as in C++ or Python, avoids some of the copying, but you still write a class per combination.",
            "সংখ্যা তবু সমস্যার অর্ধেক। একই নিয়ম দুই শাখায় copy হয়ে যায়, তাই part-time বেতনের হিসাব বদলালে হাত দিতে হয় দুই জায়গায়। তার ওপর, বেশির ভাগ ভাষায় object নিজের class বদলাতে পারে না। Part-time কর্মী promotion পেলে নতুন একটি `PartTimeManager` বানাতে হবে, data copy করতে হবে, আর পুরোনো object-টিকে যারা ধরে রেখেছিল তাদের সবাইকে নতুনটি ধরিয়ে দিতে হবে। C++ বা Python-এর multiple inheritance-এ copy কিছুটা কমে, কিন্তু প্রতি combination-এ একটি করে class লেখা থেকেই যায়।",
          ),
        },
      ],
    },
    {
      id: "structure",
      title: text("The structure I would propose", "আমি যেভাবে সাজাতাম"),
      blocks: [
        {
          type: "code",
          language: "typescript",
          title: text("One field per dimension", "প্রতি dimension-এর জন্য একটি field"),
          code: `interface Employment {
  monthlyPay(): number;
}
class FullTime implements Employment {
  constructor(private readonly salary: number) {}
  monthlyPay(): number { return this.salary; }
}
class PartTime implements Employment {
  constructor(private readonly hourRate: number,
              private readonly hours: number) {}
  monthlyPay(): number { return this.hourRate * this.hours; }
}
class Contract implements Employment {
  constructor(private readonly dayRate: number,
              private readonly days: number) {}
  monthlyPay(): number { return this.dayRate * this.days; }
}

interface Role { title: string; approvalLimit: number }
const STAFF: Role = { title: "Staff", approvalLimit: 0 };
const MANAGER: Role = { title: "Manager", approvalLimit: 5000 };

type Workplace = "office" | "remote";

class Employee {
  constructor(readonly name: string, private role: Role,
              private employment: Employment,
              readonly workplace: Workplace) {}

  monthlyPay(): number { return this.employment.monthlyPay(); }
  canApprove(amount: number): boolean {
    return amount <= this.role.approvalLimit;
  }
  changeRole(role: Role): void { this.role = role; }
  changeEmployment(next: Employment): void { this.employment = next; }
}

const rima = new Employee("Rima", MANAGER, new Contract(300, 20), "remote");
console.log(rima.monthlyPay(), rima.canApprove(4000)); // 6000 true

const karim = new Employee("Karim", STAFF, new PartTime(15, 80), "office");
karim.changeRole(MANAGER); // promoted: same object, same history
console.log(karim.monthlyPay(), karim.canApprove(4000)); // 1200 true`,
        },
        {
          type: "text",
          text: text(
            "The three dimensions are deliberately not built the same way. Ask what really differs in each:",
            "তিনটি dimension কিন্তু একইভাবে বানানো হয়নি, আর সেটি ইচ্ছা করেই। প্রতিটির বেলায় দেখুন, আসলে কী আলাদা:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Employment differs in behavior.** Each type calculates pay in its own way, so it gets an interface with one class per type.",
              "**Employment-এ আলাদা হয় আচরণ।** একেক ধরনে বেতনের হিসাব একেক রকম। তাই একটি interface, আর প্রতি ধরনের জন্য একটি class।",
            ),
            text(
              "**Role differs in data.** A manager and a team lead have different limits but the same rule, so objects of one type are enough.",
              "**Role-এ আলাদা হয় data।** Manager আর team lead-এর সীমা আলাদা, নিয়ম একই। তাই একই type-এর কয়েকটি object-ই যথেষ্ট।",
            ),
            text(
              "**Workplace is only a label for now.** A fixed set of values will do. It can become a class on the day it has rules of its own.",
              "**Workplace আপাতত একটি label মাত্র।** নির্দিষ্ট কয়েকটি মান থাকলেই চলে। যেদিন এর নিজের কোনো নিয়ম আসবে, সেদিন class বানানো যাবে।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "Turning all three into class hierarchies would replace one kind of clutter with another.",
            "তিনটির জন্যই class hierarchy বানালে এক জটিলতার জায়গায় আরেক জটিলতা চলে আসত।",
          ),
        },
      ],
    },
    {
      id: "costs",
      title: text("What the new structure does not solve", "নতুন design যা সামলায় না"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Forbidden combinations.** If contractors may never approve expenses, inheritance simply had no such class. Now any mix can be created, so check the rule in the constructor and in `changeRole`.",
              "**নিষিদ্ধ combination।** ধরুন নিয়ম হলো, contractor কখনও খরচ অনুমোদন করতে পারবেন না। Inheritance-এ ওই class-টি না বানালেই চলত। এখন যেকোনো কিছুর সঙ্গে যেকোনো কিছু জোড়া যায়, তাই constructor আর `changeRole`-এ নিয়মটি যাচাই করুন।",
            ),
            text(
              "**Rules that need two dimensions.** A bonus for remote managers belongs to neither `Role` nor `Workplace`. Put it in `Employee` or in a separate bonus policy that looks at both.",
              "**যে নিয়মে দুটি dimension লাগে।** Remote manager-দের bonus না `Role`-এর, না `Workplace`-এর। রাখুন `Employee`-তে, কিংবা আলাদা একটি bonus policy-তে, যে দুটিই দেখতে পায়।",
            ),
            text(
              "**A little forwarding.** `monthlyPay()` in `Employee` only passes the call on. That is a fair price here.",
              "**কিছু call শুধু এগিয়ে দেওয়া।** `Employee`-র `monthlyPay()` নিজে কিছু করে না, call-টি পার করে দেয়। এখানে এটুকু মেনে নেওয়াই যায়।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "You do not need a big rewrite to get there. Take one dimension at a time, starting with the one whose code is copied most, here employment. Give `Employee` that field, move the pay code into it, and delete the subclasses that have become empty.",
            "এর জন্য সব একবারে নতুন করে লেখার দরকার নেই। একেকবারে একটি dimension ধরুন। শুরু করুন যেটির code সবচেয়ে বেশি copy হয়েছে সেটি দিয়ে, এখানে employment। `Employee`-তে ওই field যোগ করুন, বেতনের code সেখানে সরান, তারপর যে subclass-গুলো ফাঁকা হয়ে গেল সেগুলো মুছে দিন।",
          ),
        },
        {
          type: "note",
          tone: "tip",
          title: text("When a hierarchy is still right", "Hierarchy কখন ঠিকই আছে"),
          text: text(
            "If there is one dimension only, and an object never moves from one type to another, subclasses are fine. The small `Employment` family above is exactly that. The problem was never inheritance itself, but using one tree for several questions.",
            "Dimension যদি একটিই হয়, আর object কখনও এক ধরন থেকে অন্য ধরনে না যায়, তাহলে subclass-এ দোষ নেই। উপরের ছোট `Employment` পরিবারটি ঠিক তেমনই। দোষ inheritance-এর ছিল না, ছিল একটি tree দিয়ে কয়েকটি প্রশ্নের উত্তর দেওয়ার চেষ্টায়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Class names built from several adjectives point to several dimensions in one hierarchy.",
      "কয়েকটি বিশেষণ জুড়ে class-এর নাম হলে ধরে নিন, এক hierarchy-তে কয়েকটি dimension মিশে গেছে।",
    ),
    text(
      "Inheritance multiplies the options, composition adds them.",
      "Inheritance-এ option-গুলো গুণ হয়, composition-এ যোগ হয়।",
    ),
    text(
      "What can change during an object's life, such as a role, should be a part and not its class.",
      "Object বেঁচে থাকতেই যা বদলাতে পারে, যেমন role, সেটি class না হয়ে একটি অংশ হওয়া উচিত।",
    ),
    text(
      "Use classes where behavior differs, and plain data or values where it does not.",
      "আচরণ আলাদা হলে class বানান। শুধু data আলাদা হলে সাধারণ object বা মানই যথেষ্ট।",
    ),
  ],
  references: cite("rg-bridge", "cpp-faq-multiple", "wiki-composition", "tw-composition"),
};
