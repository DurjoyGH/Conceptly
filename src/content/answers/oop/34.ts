import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, vars, type NamedMarks } from "../builders";

type Method = "flat" | "weight";
const WEIGHT_KG = 3;
const ITEMS = 500;
const COST: Record<Method, number> = { flat: 60, weight: 50 + 20 * WEIGHT_KG };

const STRATEGIES = [
  { id: "flat", type: "FlatRate", fields: [{ name: "fee", value: "60" }] },
  { id: "weight", type: "WeightBased", fields: [{ name: "base", value: "50" }, { name: "perKg", value: "20" }] },
];

/** One checkout and the strategy it refers to. `quoted` says whether the total has been worked out. */
function checkout(shipping: Method, quoted: boolean, marks: NamedMarks): PanelInput[] {
  return [
    objects(
      {
        variables: [{ name: "checkout", to: "checkout" }],
        objects: [
          { id: "checkout", type: "Checkout", fields: [{ name: "weightKg", value: String(WEIGHT_KG) }, { name: "shipping", to: shipping }] },
          ...STRATEGIES,
        ],
      },
      marks,
    ),
    vars({ items: ITEMS, shipping: quoted ? COST[shipping] : "?", total: quoted ? ITEMS + COST[shipping] : "?" }, quoted ? ["shipping", "total"] : []),
  ];
}

const charged = (amount: string): PanelInput => ({ kind: "vars", items: [{ name: text("Rima pays", "রিমা দেবেন"), value: amount }] });

/** Two customers use one checkout object at the same time. */
function shared(shipping: Method, rimaPays: string, marks: NamedMarks): PanelInput[] {
  return [
    objects(
      {
        variables: [{ name: "rima", to: "checkout" }, { name: "karim", to: "checkout" }],
        objects: [{ id: "checkout", type: "Checkout", fields: [{ name: "shipping", to: shipping }] }, ...STRATEGIES],
      },
      marks,
    ),
    charged(rimaPays),
  ];
}

/** The repaired version: each request keeps its own choice. */
const separate = (marks: NamedMarks): PanelInput[] => [
  objects(
    {
      variables: [{ name: "checkout", to: "checkout" }, { name: "rimaChoice", to: "weight" }, { name: "karimChoice", to: "flat" }],
      objects: [{ id: "checkout", type: "Checkout", fields: [] }, ...STRATEGIES],
    },
    marks,
  ),
  charged(String(ITEMS + COST.weight)),
];

const switching = trace(
  text("Changing the calculation while the program runs", "Program চলতে চলতেই হিসাব বদল"),
  {
    active: text("Runs or changes in this step", "এই ধাপে চলছে বা বদলাচ্ছে"),
    window: text("The reference being followed", "যে reference ধরে এগোচ্ছে"),
    warn: text("Wrong for this customer", "এই ক্রেতার জন্য ভুল"),
  },
  [
    {
      id: "switch-method",
      label: text("One customer changes the method", "একজন ক্রেতা মত বদলালেন"),
      frames: [
        frame(
          text("The checkout holds a strategy", "Checkout-এর হাতে একটি strategy"),
          text(
            "The `shipping` field refers to a `FlatRate` object. `Checkout` has no idea what kind of calculation it is holding.",
            "`shipping` field দেখাচ্ছে একটি `FlatRate` object-কে। ভেতরে কোন হিসাব আছে, `Checkout` তা জানে না।",
          ),
          checkout("flat", false, { window: ["checkout.shipping"] }),
        ),
        frame(
          text("The total asks the strategy", "মোট দাম বের করতে strategy-কে প্রশ্ন"),
          text(
            "`total` calls `this.shipping.cost(...)`. The flat rate ignores the weight and answers 60.",
            "`total` call করে `this.shipping.cost(...)`। Flat rate ওজন দেখেই না, সোজা জানায় 60।",
          ),
          checkout("flat", true, { window: ["checkout.shipping"], active: ["flat", "flat.fee"] }),
        ),
        frame(
          text("The customer picks weight-based shipping", "ক্রেতা বাছলেন ওজন ধরে হিসাব"),
          text(
            "`chooseShipping` points the field at another object. No class changed and no branch was taken inside `Checkout`.",
            "`chooseShipping` field-টিকে ঘুরিয়ে দিল আরেকটি object-এর দিকে। কোনো class বদলায়নি, `Checkout`-এর ভেতরে কোনো শর্তও যাচাই করতে হয়নি।",
          ),
          checkout("weight", false, { active: ["checkout.shipping"] }),
        ),
        frame(
          text("The same line gives a new answer", "একই লাইন, নতুন উত্তর"),
          text(
            "The call in `total` is unchanged, but it now reaches `WeightBased`: 50 + 20 × 3 = 110.",
            "`total`-এর call-টি যেমন ছিল তেমনই আছে, কিন্তু এবার পৌঁছাল `WeightBased`-এ: 50 + 20 × 3 = 110।",
          ),
          checkout("weight", true, { window: ["checkout.shipping"], active: ["weight", "weight.base", "weight.perKg"] }),
        ),
      ],
    },
    {
      id: "shared-checkout",
      label: text("Two customers share one object", "এক object, ক্রেতা দুজন"),
      frames: [
        frame(
          text("Rima chooses weight-based shipping", "রিমা বাছলেন ওজন ধরে হিসাব"),
          text(
            "On this server a single `Checkout` serves every request. Rima's request stores her choice in its field, then waits for the database.",
            "এই server-এ সব request সামলায় একটিই `Checkout`। রিমার request নিজের পছন্দটি তার field-এ রেখে database-এর উত্তরের অপেক্ষায় রইল।",
          ),
          shared("weight", "?", { window: ["rima"], active: ["checkout.shipping"] }),
        ),
        frame(
          text("Karim's request arrives", "এর মধ্যে এলো করিমের request"),
          text(
            "It sets the flat rate on the same object. Rima's choice is overwritten.",
            "সে একই object-এ বসিয়ে দিল flat rate। রিমার পছন্দটি মুছে গেল।",
          ),
          shared("flat", "?", { window: ["karim"], active: ["checkout.shipping"] }),
        ),
        frame(
          text("Rima gets Karim's price", "রিমার হিসাব হলো করিমের দরে"),
          text(
            "Her request continues and follows the field. She is charged 560 instead of 610, and no error appears anywhere.",
            "রিমার request আবার চলতে শুরু করল, আর field ধরে পৌঁছাল ভুল জায়গায়। 610-এর বদলে দাম হলো 560, অথচ কোথাও কোনো error নেই।",
          ),
          shared("flat", String(ITEMS + COST.flat), { warn: ["rima", "checkout.shipping"], active: ["flat"] }),
          "error",
        ),
        frame(
          text("Keep the choice with the request", "পছন্দ থাকুক request-এর সঙ্গেই"),
          text(
            "Pass the strategy as an argument, or create one `Checkout` per request. The strategies themselves never change, so sharing them is safe.",
            "Strategy-টি argument হিসেবে পাঠান, অথবা প্রতি request-এ আলাদা `Checkout` বানান। Strategy-গুলো নিজেরা বদলায় না, তাই সেগুলো share করলে সমস্যা নেই।",
          ),
          separate({ window: ["rimaChoice", "karimChoice"], active: ["weight"] }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "I would define one small interface, such as `ShippingStrategy` with a `cost(parcel)` method, and write each calculation as its own implementation. The checkout holds a reference to one of them and calls it without knowing which one it has, so the customer can switch methods while the program runs. The choice does not disappear: some code still has to turn “weight” into the right strategy. Compared with a conditional, you gain separate, testable calculations with their own data, and you pay with more types and more jumping between files. For two or three one-line formulas used in one place, I would keep a `switch` or a table of functions.",
    "আমি ছোট একটি interface রাখব, যেমন `ShippingStrategy`, যার method একটিই: `cost(parcel)`। প্রতিটি হিসাব হবে তার আলাদা implementation। Checkout-এর হাতে থাকবে যেকোনো একটির reference। সেটি আসলে কোনটি তা না জেনেই সে call করবে, তাই program চলার মধ্যেই ক্রেতা পদ্ধতি বদলাতে পারবেন। বাছাইয়ের কাজটি অবশ্য থেকেই যায়: “weight” লেখাটি দেখে ঠিক strategy-টি কাউকে না কাউকে বের করতে হবে। Conditional-এর তুলনায় লাভ হলো, প্রতিটি হিসাব আলাদা থাকে, নিজের data নিয়ে চলে, আলাদা করে test-ও করা যায়। দাম হলো বাড়তি type আর এক file থেকে আরেক file-এ দৌড়। এক লাইনের দু-তিনটি সূত্র যদি একটিমাত্র জায়গায় লাগে, আমি `switch` বা function-এর একটি table-ই রাখব।",
  ),
  sections: [
    {
      id: "model",
      title: text("From a conditional to a strategy", "Conditional থেকে strategy"),
      blocks: [
        {
          type: "text",
          text: text("Here is the conditional we are comparing with. Prices are in taka.", "তুলনার জন্য আগে conditional-টি দেখে নিন। দাম টাকায়।"),
        },
        {
          type: "code",
          language: "typescript",
          title: text("All rules in one function", "সব নিয়ম এক function-এ"),
          code: `type Method = "flat" | "weight" | "express";

interface Parcel {
  weightKg: number;
}

function shippingCost(method: Method, parcel: Parcel): number {
  switch (method) {
    case "flat":
      return 60;
    case "weight":
      return 50 + 20 * parcel.weightKg;
    case "express":
      return 150 + 35 * parcel.weightKg;
  }
}`,
        },
        {
          type: "text",
          text: text(
            "Strategy turns each branch into an object with the same method. The class that uses them, here `Checkout`, is called the **context**.",
            "Strategy-তে প্রতিটি branch হয়ে যায় একটি object, আর সবার method একই। যে class এগুলো ব্যবহার করে, এখানে `Checkout`, তাকে বলে **context**।",
          ),
        },
        {
          type: "code",
          language: "typescript",
          title: text("Each rule is an object", "প্রতিটি নিয়ম একটি object"),
          code: `interface ShippingStrategy {
  cost(parcel: Parcel): number;
}

class FlatRate implements ShippingStrategy {
  constructor(private readonly fee: number) {}
  cost(): number {
    return this.fee;
  }
}

class WeightBased implements ShippingStrategy {
  constructor(private readonly base: number, private readonly perKg: number) {}
  cost(parcel: Parcel): number {
    return this.base + this.perKg * parcel.weightKg;
  }
}

class Checkout {
  constructor(private readonly parcel: Parcel, private shipping: ShippingStrategy) {}

  chooseShipping(strategy: ShippingStrategy): void {
    this.shipping = strategy;
  }
  total(items: number): number {
    return items + this.shipping.cost(this.parcel); // no branch here
  }
}`,
        },
        {
          type: "text",
          text: text(
            "Express needs no class of its own. It is `new WeightBased(150, 35)`: the same formula with other numbers.",
            "Express-এর জন্য আলাদা class লাগে না। `new WeightBased(150, 35)` লিখলেই হয়, কারণ সূত্র একই, শুধু সংখ্যা আলাদা।",
          ),
        },
        switching,
      ],
    },
    {
      id: "choice",
      title: text("Where the choice still lives", "বাছাইটা তাহলে হয় কোথায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "The browser sends a string, not an object. So one place must map names to strategies. In a language where functions are values, that table can be the whole pattern:",
            "Browser থেকে আসে একটি string, object নয়। তাই কোন নামের জন্য কোন strategy, তা এক জায়গায় লেখা থাকতেই হবে। যেসব ভাষায় function-কে value-র মতো রাখা যায়, সেখানে এই table-টিই পুরো pattern হয়ে উঠতে পারে:",
          ),
        },
        {
          type: "code",
          language: "typescript",
          title: text("Strategies as plain functions", "Strategy যখন সাধারণ function"),
          code: `type ShippingCost = (parcel: Parcel) => number;

const byWeight = (base: number, perKg: number): ShippingCost =>
  (parcel) => base + perKg * parcel.weightKg;

const METHODS: Record<Method, ShippingCost> = {
  flat: () => 60,
  weight: byWeight(50, 20),
  express: byWeight(150, 35),
};

function findMethod(name: string): ShippingCost {
  if (!Object.hasOwn(METHODS, name)) throw new Error(\`Unknown method: \${name}\`);
  return METHODS[name as Method];
}`,
        },
        {
          type: "text",
          text: text(
            "If you add `\"pickup\"` to `Method` and forget the table, `Record` makes the compiler complain. With `strict` on, the `switch` above is checked in the same way, because a missing case would leave the function without a return value. So “the compiler catches a forgotten case” is not a reason to prefer either one in TypeScript.",
            "`Method`-এ `\"pickup\"` যোগ করে table-এ বসাতে ভুলে গেলে `Record`-এর কারণে compiler আটকে দেবে। `strict` চালু থাকলে উপরের `switch`-ও একইভাবে ধরা পড়ে, কারণ একটি case বাদ পড়লে function কিছু return না করেই শেষ হয়ে যেতে পারে। কাজেই “ভুলে গেলে compiler ধরবে”, TypeScript-এ এই যুক্তিতে কোনোটিই এগিয়ে থাকে না।",
          ),
        },
      ],
    },
    {
      id: "trade-offs",
      title: text("An honest comparison", "দুটির খোলামেলা তুলনা"),
      blocks: [
        {
          type: "table",
          caption: text("Conditional or Strategy", "Conditional নাকি Strategy"),
          headers: [text("What you care about", "কী দেখছেন"), text("Conditional", "Conditional"), text("Strategy", "Strategy")],
          rows: [
            [
              text("Reading the rules", "নিয়মগুলো পড়া"),
              text("All on one screen.", "সব এক পর্দায়।"),
              text("Spread out. You must also find where the choice is made.", "ছড়িয়ে থাকে। কোথায় বাছাই হচ্ছে সেটিও খুঁজতে হয়।"),
            ],
            [
              text("Rules with their own data", "নিয়মের নিজের data থাকলে"),
              text("Every rate and client becomes a parameter of one function.", "সব rate আর client এসে জমে একই function-এর parameter-এ।"),
              text("Each object receives what it needs in its constructor.", "যার যা লাগে, সে নিজের constructor-এ নেয়।"),
            ],
            [
              text("Testing", "Test"),
              text("Fine while branches are short.", "Branch ছোট থাকলে সমস্যা নেই।"),
              text("Each rule alone, and the checkout with a fake one.", "প্রতিটি নিয়ম আলাদাভাবে, আর checkout একটি নকল strategy দিয়ে।"),
            ],
            [
              text("Adding a method", "নতুন পদ্ধতি যোগ"),
              text("Edit the function.", "Function-টি খুলে বদলাতে হয়।"),
              text("Add an implementation and one line in the table.", "নতুন implementation, আর table-এ একটি লাইন।"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "I would start with the `switch` or the function table, and move to strategy objects when one of these becomes true:",
            "আমি শুরু করব `switch` বা function-এর table দিয়ে। Strategy object-এ যাব যখন নিচের কোনো একটি সত্যি হয়ে দাঁড়ায়:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "A calculation has its own dependency, such as a courier's rate API that must be called and can fail.",
              "কোনো হিসাবের নিজের dependency আছে, যেমন courier-এর rate API, যা call করতে হয় আর যা ব্যর্থও হতে পারে।",
            ),
            text(
              "Each shop configures its own rates, so the set of methods is data, not code.",
              "প্রতিটি দোকান নিজের rate ঠিক করে। তখন কী কী পদ্ধতি আছে তা আর code-এর বিষয় থাকে না, হয়ে যায় data।",
            ),
            text(
              "The same choice shows up again, for the delivery estimate or the label. One strategy can answer all of these questions together.",
              "একই বাছাই আবার দরকার পড়ছে, delivery-র সময় বা label-এর জন্য। তখন একটি strategy-ই সব প্রশ্নের উত্তর একসঙ্গে দিতে পারে।",
            ),
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("Watch the shared interface", "Interface যেন ফুলে না ওঠে"),
          text: text(
            "Distance-based shipping needs a route, which the other methods do not. Adding a `distanceKm` parameter for everyone makes the flat rate accept data it ignores. If the parcel can carry its destination, let the distance strategy look the distance up through a service it gets in its constructor.",
            "দূরত্ব ধরে হিসাব করতে route লাগে, অন্যদের লাগে না। সবার জন্য একটি `distanceKm` parameter জুড়ে দিলে flat rate-কেও এমন জিনিস নিতে হয় যা তার কোনো কাজে আসে না। এর চেয়ে parcel-এ গন্তব্যের ঠিকানা রাখুন, আর দূরত্বের strategy নিজের constructor-এ পাওয়া service দিয়ে দূরত্ব বের করে নিক।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "The context calls one method on whatever strategy it holds. Changing the reference changes the behavior.",
      "Context-এর হাতে যে strategy থাকে, সে শুধু তার method-টি call করে। Reference বদলালেই আচরণ বদলায়।",
    ),
    text(
      "Strategy moves the conditional to the place that chooses. It does not delete it.",
      "Strategy conditional-কে মুছে দেয় না, সরিয়ে নেয় বাছাইয়ের জায়গায়।",
    ),
    text(
      "In TypeScript or Python a function is often all the strategy you need.",
      "TypeScript বা Python-এ অনেক সময় একটি function-ই strategy হিসেবে যথেষ্ট।",
    ),
    text(
      "Never store one customer's choice in an object that serves everyone.",
      "যে object সবার কাজ করে, তাতে কখনও একজন ক্রেতার পছন্দ জমা রাখবেন না।",
    ),
  ],
  references: cite("rg-strategy", "fowler-feature-toggles", "ts-narrowing", "rg-replace-conditional"),
};
