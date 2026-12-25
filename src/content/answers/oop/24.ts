import type { AnswerInput } from "@/domain/answer";
import type { Mark } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, map, text, trace, vars } from "../builders";

type Customer = "RETAIL" | "MEMBER" | "WHOLESALE" | "EMPLOYEE";

const RULES: Record<Customer, (amount: number) => number> = {
  RETAIL: () => 0,
  MEMBER: (amount) => (amount * 5) / 100,
  WHOLESALE: (amount) => (amount >= 10_000 ? (amount * 10) / 100 : 0),
  EMPLOYEE: (amount) => (amount * 20) / 100,
};
const CAP = 500;
const FIRST: Customer[] = ["RETAIL", "MEMBER", "WHOLESALE"];
const ALL: Customer[] = [...FIRST, "EMPLOYEE"];

const money = (amount: number) => amount.toLocaleString("en-US");
const order = (type: Customer, amount: number, discount: number) =>
  vars({ type, amount: money(amount), discount: money(discount) }, ["discount"]);

const BRANCHES = {
  RETAIL: "0",
  MEMBER: "5%",
  WHOLESALE: text("10% from 10,000", "10,000 থেকে 10%"),
  EMPLOYEE: "20%",
};
const LAST_LINE = text("last line", "শেষ লাইন");
type Marks = Partial<Record<Mark, readonly (string | typeof LAST_LINE)[]>>;

/** One method with a branch for each type. `capped` adds the careless last line. */
function chain(types: Customer[], capped: boolean, type: Customer, amount: number, marks: Marks) {
  const discount = RULES[type](amount);
  return [
    map(
      text("Inside calculateDiscount", "calculateDiscount-এর ভেতরে"),
      [...types.map((name) => [name, BRANCHES[name]] as const), [LAST_LINE, capped ? "min(discount, 500)" : "discount"]],
      marks,
    ),
    order(type, amount, capped ? Math.min(discount, CAP) : discount),
  ];
}

const POLICIES: Record<Customer, string> = {
  RETAIL: "NoDiscount",
  MEMBER: "MemberDiscount",
  WHOLESALE: "WholesaleDiscount",
  EMPLOYEE: "EmployeeDiscount",
};

/** One policy object for each type. The cap lives in the employee policy. */
function policies(types: Customer[], type: Customer, amount: number, marks: Marks) {
  const discount = RULES[type](amount);
  return [
    map(text("Policy for each type", "কোন type-এর কোন policy"), types.map((name) => [name, POLICIES[name]] as const), marks),
    order(type, amount, type === "EMPLOYEE" ? Math.min(discount, CAP) : discount),
  ];
}

const addingEmployees = trace(
  text("New rule: employees get 20%, at most 500", "নতুন নিয়ম: কর্মীরা পাবেন 20%, তবে সর্বোচ্চ 500"),
  {
    active: text("The rule that decides this order", "যে নিয়মে এই order-এর হিসাব হলো"),
    muted: text("Checked and skipped", "দেখা হলো, মিলল না"),
    done: text("Newly added", "নতুন যোগ হলো"),
    warn: text("Changes a result it should not touch", "যে ফল বদলানোর কথা নয়, তা-ও বদলে দিচ্ছে"),
  },
  [
    {
      id: "chain",
      label: text("One growing chain", "একটিই লম্বা chain"),
      frames: [
        frame(
          text("A wholesale order today", "আজকের একটি wholesale order"),
          text(
            "The method tries one condition after another. The third matches, so an order of 20,000 gets 2,000 off.",
            "Method একটির পর একটি শর্ত মিলিয়ে দেখে। তৃতীয়টি মিলল, তাই 20,000-এর order-এ ছাড় 2,000।",
          ),
          chain(FIRST, false, "WHOLESALE", 20_000, { muted: ["RETAIL", "MEMBER"], active: ["WHOLESALE"] }),
        ),
        frame(
          text("Employees need a branch and a limit", "কর্মীদের জন্য শর্ত আর সীমা"),
          text(
            "Somebody adds the branch, and puts the limit of 500 on the last line of the method. An employee order of 4,000 gets 500 off, as required.",
            "একজন developer নতুন শর্তটি লিখলেন, আর 500-এর সীমাটি বসালেন method-এর শেষ লাইনে। কর্মীর 4,000-এর order-এ ছাড় এলো 500। যেমন চাওয়া হয়েছিল।",
          ),
          chain(ALL, true, "EMPLOYEE", 4_000, { done: ["EMPLOYEE", LAST_LINE] }),
        ),
        frame(
          text("The wholesale discount broke", "Wholesale-এর ছাড় ভেঙে গেল"),
          text(
            "The same wholesale order now gets 500 instead of 2,000. Its branch is unchanged, but every type passes through that last line.",
            "আগের সেই wholesale order-এ ছাড় এখন 2,000-এর বদলে 500। তার শর্তে কেউ হাত দেয়নি, কিন্তু শেষ লাইনটি পার হতে হয় সব type-কেই।",
          ),
          chain(ALL, true, "WHOLESALE", 20_000, { muted: ["RETAIL", "MEMBER"], active: ["WHOLESALE"], warn: [LAST_LINE] }),
          "error",
        ),
      ],
    },
    {
      id: "policies",
      label: text("One policy per type", "প্রতি type-এ একটি policy"),
      frames: [
        frame(
          text("Look up, then ask", "আগে policy খোঁজা, তারপর ছাড় জানতে চাওয়া"),
          text(
            "`calculateDiscount` finds the policy for the type and asks it for the discount. It contains no percentages.",
            "`calculateDiscount` type দেখে policy-টি খুঁজে নেয়, আর ছাড় কত তা তার কাছেই জানতে চায়। শতকরা হিসাবের কিছুই তার নিজের ভেতরে নেই।",
          ),
          policies(FIRST, "WHOLESALE", 20_000, { active: ["WHOLESALE"] }),
        ),
        frame(
          text("Employees arrive as a new class", "কর্মীদের নিয়ম এলো নতুন class-এ"),
          text(
            "`EmployeeDiscount` holds the 20% and the limit together, and one new line in the map registers it. An order of 4,000 gets 500 off.",
            "`EmployeeDiscount`-এর ভেতরে 20% আর সীমা, দুটিই একসঙ্গে। Map-এ একটি লাইন যোগ করে তাকে চিনিয়ে দেওয়া হলো। 4,000-এর order-এ ছাড় 500।",
          ),
          policies(ALL, "EMPLOYEE", 4_000, { done: ["EMPLOYEE"] }),
        ),
        frame(
          text("Wholesale is still right", "Wholesale আগের মতোই"),
          text(
            "Still 2,000. The employee limit has no way to reach this order, and the wholesale class was never opened.",
            "এখনও 2,000। কর্মীদের সীমা এই order পর্যন্ত আসার কোনো পথই পায় না। Wholesale-এর class কেউ খোলেওনি।",
          ),
          policies(ALL, "WHOLESALE", 20_000, { active: ["WHOLESALE"] }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "The Open/Closed Principle says you should be able to add behavior without modifying code that already works. Here every new customer type means editing `calculateDiscount`, so a change for one type can break the discount of another. I would put each rule behind a small `DiscountPolicy` interface, keep a map from customer type to policy, and let `calculateDiscount` look up the policy and call it. A new type is then a new class and one line of registration. If the rules differ only in a percentage, a lookup table is enough. And I would leave the conditional alone when there are few types, they rarely change, and the check exists in just one place.",
    "Open/Closed Principle বলে, নতুন আচরণ যোগ করতে গিয়ে যে code ঠিকঠাক চলছে তা যেন বদলাতে না হয়। এখানে নতুন customer type মানেই `calculateDiscount` খুলে হাত দেওয়া। ফলে একজনের জন্য করা বদলে আরেকজনের ছাড় নষ্ট হতে পারে। আমি প্রতিটি নিয়ম আলাদা class-এ নিয়ে যাব, সবার interface হবে `DiscountPolicy`। কোন type-এ কোন policy, তা থাকবে একটি map-এ, আর `calculateDiscount` শুধু সেখান থেকে policy নিয়ে call করবে। তখন নতুন type মানে একটি নতুন class আর map-এ একটি লাইন। নিয়মগুলোর তফাত যদি শুধু শতকরা সংখ্যায় হয়, তাহলে একটি lookup table-ই যথেষ্ট। আর type যদি অল্প হয়, খুব কম বদলায়, এবং যাচাইটি থাকে মাত্র এক জায়গায়, তাহলে conditional যেমন আছে তেমনই রাখব।",
  ),
  sections: [
    {
      id: "conflict",
      title: text("Where the chain breaks the principle", "Chain-টি নীতি ভাঙছে কোথায়"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("Every new type reopens this method", "নতুন type এলেই এই method খুলতে হয়"),
          code: `enum CustomerType { RETAIL, MEMBER, WHOLESALE, EMPLOYEE }

class PriceCalculator {
    long calculateDiscount(CustomerType type, long amount) {
        long discount;
        if (type == CustomerType.RETAIL) {
            discount = 0;
        } else if (type == CustomerType.MEMBER) {
            discount = amount * 5 / 100;
        } else if (type == CustomerType.WHOLESALE) {
            discount = amount >= 10_000 ? amount * 10 / 100 : 0;
        } else if (type == CustomerType.EMPLOYEE) {
            discount = amount * 20 / 100;
        } else {
            throw new IllegalArgumentException("Unknown type: " + type);
        }
        return Math.min(discount, 500); // meant for employees only
    }
}`,
        },
        {
          type: "text",
          text: text(
            "**Open for extension** means you can add a new case. **Closed for modification** means you can do it without editing the old ones. This method is open only by being edited. That costs more than typing: all the rules share the same variables and the same last line, so each edit puts every customer type at risk and all of them need testing again.",
            "**Open for extension** মানে নতুন case যোগ করা যাবে। **Closed for modification** মানে তা করতে পুরোনো code বদলাতে হবে না। এই method-এ নতুন কিছু যোগ করার একমাত্র উপায় একে বদলানো। খরচটা শুধু কয়েক লাইন লেখার নয়। সব নিয়ম একই variable আর একই শেষ লাইন ব্যবহার করে, তাই যেকোনো বদলে সব type-ই ঝুঁকিতে পড়ে, test-ও করতে হয় সবগুলো নতুন করে।",
          ),
        },
        addingEmployees,
      ],
    },
    {
      id: "restructure",
      title: text("One policy for each customer type", "প্রতিটি customer type-এর নিজের policy"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("The calculator no longer knows any rule", "Calculator এখন কোনো নিয়মই জানে না"),
          code: `enum CustomerType { RETAIL, MEMBER, WHOLESALE, EMPLOYEE }

interface DiscountPolicy {
    long discountFor(long amount);
}

class EmployeeDiscount implements DiscountPolicy {
    public long discountFor(long amount) {
        return Math.min(amount * 20 / 100, 500);
    }
}

class PriceCalculator {
    private final Map<CustomerType, DiscountPolicy> policies;

    PriceCalculator(Map<CustomerType, DiscountPolicy> policies) {
        this.policies = Map.copyOf(policies);
    }

    long calculateDiscount(CustomerType type, long amount) {
        DiscountPolicy policy = policies.get(type);
        if (policy == null) {
            throw new IllegalArgumentException("No discount policy: " + type);
        }
        return policy.discountFor(amount);
    }
}`,
        },
        {
          type: "text",
          text: text(
            "The other three policies look like `EmployeeDiscount`. In Java the simple ones can be a lambda, such as `amount -> 0`. This is the Strategy pattern, with the customer type choosing the strategy. To get there safely:",
            "বাকি তিনটি policy-ও `EmployeeDiscount`-এর মতোই। Java-তে সহজগুলো একটি lambda দিয়েই হয়ে যায়, যেমন `amount -> 0`। এটি আসলে Strategy pattern, কোন strategy চলবে তা ঠিক করছে customer type। নিরাপদে এখানে পৌঁছাতে হলে:",
          ),
        },
        {
          type: "list",
          ordered: true,
          items: [
            text(
              "Write a test for each existing type that records today's result, including the limits such as 9,999 and 10,000.",
              "এখনকার প্রতিটি type-এর জন্য test লিখুন, আজ যে ফল আসে সেটিই ধরে। 9,999 আর 10,000-এর মতো সীমার মানগুলোও রাখুন।",
            ),
            text(
              "Move one branch into its own policy, run the tests, then take the next.",
              "একটি শর্ত তুলে তার নিজের policy-তে নিন, test চালান, তারপর পরেরটি ধরুন।",
            ),
            text(
              "When the chain is empty, delete it and keep only the lookup.",
              "Chain খালি হয়ে গেলে মুছে দিন, থাকুক শুধু map থেকে খোঁজার অংশ।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "Be honest about what “closed” means. A new type still adds a value to the enum and a line where the map is built. And the design is closed only against the change you planned for. If discounts start to depend on the season as well, `discountFor(amount)` needs another input, and every policy is reopened.",
            "“Closed” কথাটি কতটুকু সত্যি, সেটিও বলে রাখা ভালো। নতুন type এলে enum-এ একটি মান আর map বানানোর জায়গায় একটি লাইন যোগ করতেই হয়। তা ছাড়া design-টি বন্ধ শুধু সেই ধরনের বদলের জন্য, যা আগে ভেবে রাখা হয়েছে। ছাড় যদি কাল ঋতুর ওপরও নির্ভর করে, `discountFor(amount)`-এ আরেকটি input লাগবে, তখন সব policy-ই আবার খুলতে হবে।",
          ),
        },
      ],
    },
    {
      id: "leave-it",
      title: text("When I would leave it, and the option in between", "কখন হাত দেব না, আর মাঝামাঝি পথ"),
      blocks: [
        {
          type: "table",
          caption: text("Choose by how the rules differ and how often they change", "নিয়মগুলোর তফাত কোথায় আর কত ঘন ঘন বদলায়, তা দেখে বাছুন"),
          headers: [text("Situation", "পরিস্থিতি"), text("What I would use", "যা নেব"), text("Why", "কেন")],
          rows: [
            [
              text("Two to four stable types, checked in one place", "দুই থেকে চারটি type, তেমন বদলায় না, যাচাই এক জায়গায়"),
              text("The conditional", "Conditional-ই"),
              text("You can read all the rules on one screen.", "সব নিয়ম এক পর্দাতেই পড়ে ফেলা যায়।"),
            ],
            [
              text("Many types that differ only in a number", "অনেক type, তফাত শুধু একটি সংখ্যায়"),
              text("A lookup table or configuration", "Lookup table বা configuration"),
              text("A new type is data. Ten classes that each return a number say nothing more.", "নতুন type মানে নতুন data। শুধু একটি সংখ্যা return করে এমন দশটি class বানিয়ে বাড়তি কোনো লাভ নেই।"),
            ],
            [
              text("Rules with their own logic, and new ones keep coming", "প্রতিটি নিয়মের নিজস্ব logic, আর নতুন নিয়ম আসতেই থাকে"),
              text("One policy per type", "প্রতি type-এ একটি policy"),
              text("Each rule can be written and tested without the others.", "অন্যগুলো না ছুঁয়েই একটি নিয়ম লেখা আর test করা যায়।"),
            ],
            [
              text("The same type check in several methods", "একই type যাচাই কয়েকটি method-এ"),
              text("One policy per type", "প্রতি type-এ একটি policy"),
              text("Otherwise a new type means finding every chain.", "নইলে নতুন type এলেই প্রতিটি chain খুঁজে বের করতে হয়।"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "There is one real advantage you give up. A modern Java `switch` expression over an enum does not compile when a case is missing. The map finds a missing policy only at runtime.",
            "Policy-তে গেলে একটি সত্যিকারের সুবিধা হারায়। এখনকার Java-য় enum-এর ওপর `switch` expression লিখলে কোনো case বাদ পড়লে code compile-ই হয় না। Map-এ policy বাদ পড়েছে কি না, তা জানা যায় runtime-এ।",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("A conditional worth keeping", "যে conditional রেখে দেওয়াই ভালো"),
          code: `enum CustomerType { RETAIL, MEMBER, WHOLESALE }

class PriceCalculator {
    long calculateDiscount(CustomerType type, long amount) {
        int percent = switch (type) {
            case RETAIL -> 0;
            case MEMBER -> 5;
            case WHOLESALE -> 10;
        }; // a new type without a case is a compile error
        return amount * percent / 100;
    }
}`,
        },
        {
          type: "text",
          text: text(
            "The word “growing” in the question decides it for me. If the history shows that this method has been edited for a new type again and again, that change will come once more, and I would restructure. A guess that it might grow one day is not enough.",
            "আমার কাছে সিদ্ধান্তটি ঠিক করে দেয় প্রশ্নের “growing” শব্দটি। History-তে যদি দেখি নতুন type-এর জন্য method-টি বারবার বদলানো হয়েছে, তাহলে আবারও হবে, তাই ভেঙে সাজাব। কিন্তু “একদিন হয়তো বাড়বে”, শুধু এই অনুমানে নয়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "The problem is not the `if`. It is that every new type reopens code that already works for the others.",
      "দোষ `if`-এর নয়। দোষ হলো, নতুন প্রতিটি type-এর জন্য এমন code খুলতে হয় যা অন্যদের বেলায় ঠিকঠাক চলছে।",
    ),
    text(
      "Give each type a policy and look it up. A new type becomes a class and one line of registration.",
      "প্রতিটি type-কে একটি policy দিন, আর map থেকে খুঁজে নিন। নতুন type মানে তখন একটি class আর একটি লাইন।",
    ),
    text(
      "If only the numbers differ, a table is enough.",
      "তফাত শুধু সংখ্যায় হলে একটি table-ই যথেষ্ট।",
    ),
    text(
      "Keep a short, stable conditional that lives in one place. Restructure when the history shows that it keeps growing.",
      "ছোট, স্থির আর এক জায়গায় থাকা conditional রেখে দিন। History যদি বলে এটি বাড়ছেই, তখন সাজান নতুন করে।",
    ),
  ],
  references: cite("martin-ocp", "wiki-open-closed", "rg-replace-conditional", "rg-strategy"),
};
