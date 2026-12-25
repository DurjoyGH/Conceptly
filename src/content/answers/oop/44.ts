import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import { cite } from "../../sources";
import { classes, frame, text, trace, vars, type ClassSpecs, type NamedMarks } from "../builders";

const ALL: ClassSpecs = {
  cart: { name: "Cart", at: [1, 0], methods: ["add()", "addDiscount()", "total()"] },
  item: { name: "CartItem", at: [0, 1], fields: ["quantity"], methods: ["subtotal()"] },
  discount: { name: "Discount", type: "interface", at: [1.5, 1], fields: ["stage"], methods: ["amountOff()"] },
  product: { name: "Product", at: [0, 2], fields: ["name", "price"] },
  percent: { name: "PercentageOff", at: [1, 2], fields: ["percent"], methods: ["amountOff()"] },
  coupon: { name: "FixedCoupon", at: [2, 2], fields: ["value"], methods: ["amountOff()"] },
};
const LINKS = [
  "cart composition item: 0..*",
  "item association product: 1",
  "cart aggregation discount: 0..*",
  "percent implements discount",
  "coupon implements discount",
];

function part(ids: readonly string[], marks: NamedMarks = {}) {
  const specs = Object.fromEntries(Object.entries(ALL).filter(([id]) => ids.includes(id)));
  const links = LINKS.filter((link) => {
    const [from, , to] = link.split(": ")[0].split(" ");
    return ids.includes(from) && ids.includes(to);
  });
  return classes(specs, links, marks);
}
const everything = Object.keys(ALL);

/** 100000 poisha is shown as "1,000.00" taka. */
const taka = (poisha: number) => (poisha / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });

type Kind = "percent" | "coupon";
const amountOff: Record<Kind, (amount: number, value: number) => number> = {
  percent: (amount, value) => Math.round((amount * value) / 100),
  coupon: (_, value) => value,
};
const SUBTOTAL = 2 * 35000 + 30000;

/** Runs the calculation from the answer in the given order, one frame for each step. */
function calculate(steps: { kind: Kind; value: number; title: FrameInput["title"]; text: FrameInput["text"] }[]): FrameInput[] {
  const values = (amount: number, off: number, active: string[]) =>
    vars({ subtotal: taka(SUBTOTAL), off: taka(off), amount: taka(amount) }, active);
  let amount = SUBTOTAL;
  const frames = [
    frame(
      text("Ask each item first", "আগে প্রতিটি item-এর হিসাব"),
      text(
        "Two notebooks at 350.00 and one pen box at 300.00. Each `CartItem` multiplies its own price and quantity, and the cart adds them up: 1,000.00.",
        "350.00 করে 2টি খাতা, আর 300.00-এর একটি কলমের বাক্স। দাম গুণ পরিমাণ, এটুকু প্রতিটি `CartItem` নিজেই করে। Cart শুধু যোগ করে: 1,000.00।",
      ),
      [part(everything, { active: ["cart", "cart.total()"], window: ["item", "item.subtotal()", "cart>item"] }), values(amount, 0, ["subtotal", "amount"])],
    ),
  ];
  steps.forEach((step, index) => {
    const off = Math.min(amount, amountOff[step.kind](amount, step.value));
    amount -= off;
    const last = index === steps.length - 1;
    frames.push(
      frame(
        step.title,
        step.text,
        [
          part(everything, { active: ["cart", "cart.total()"], window: [step.kind, `${step.kind}.amountOff()`, "cart>discount"] }),
          values(amount, off, ["off", "amount"]),
        ],
        last ? "success" : undefined,
      ),
    );
  });
  return frames;
}

const pricing = trace(
  text("The cart's classes, and how a total is built", "Cart-এর class-গুলো, আর total যেভাবে বের হয়"),
  {
    active: text("Added, or in charge of this step", "এই ধাপে যোগ হলো, বা কাজটি চালাচ্ছে"),
    window: text("Asked for its part of the answer", "নিজের অংশের হিসাব দিচ্ছে"),
  },
  [
    {
      id: "classes",
      label: text("The classes", "Class-গুলো"),
      frames: [
        frame(
          text("A cart owns its items", "Cart-এর ভেতরে থাকে item"),
          text(
            "Quantity has no place in `Product`, because the same product is in many carts. It belongs to `CartItem`, the line that says how many of it are in this cart.",
            "একই product অনেকের cart-এ থাকে, তাই পরিমাণটি `Product`-এ রাখা চলে না। সেটি থাকে `CartItem`-এ। এটি cart-এর একটি লাইন, যেখানে লেখা থাকে জিনিসটি কয়টি।",
          ),
          [part(["cart", "item", "product"], { active: ["cart", "item", "product", "cart>item", "item>product"] })],
        ),
        frame(
          text("Discounts share one interface", "সব ছাড়ের একটিই interface"),
          text(
            "The cart needs one answer from any discount: how much do you take off this amount? The field `stage` says when it is asked.",
            "যে ছাড়ই হোক, cart তার কাছে একটি কথাই জানতে চায়: এই টাকা থেকে কত কমবে? আর কার পালা কখন, তা বলে `stage`।",
          ),
          [part(["cart", "item", "product", "discount"], { active: ["discount", "discount.stage", "discount.amountOff()", "cart>discount"] })],
        ),
        frame(
          text("Two kinds of discount", "দুই রকমের ছাড়"),
          text(
            "`PercentageOff` depends on the amount it is given. `FixedCoupon` always answers with its own value. A third kind would be a new class.",
            "`PercentageOff`-এর উত্তর নির্ভর করে হাতে পাওয়া টাকার ওপর। `FixedCoupon` প্রতিবার নিজের মূল্যটিই বলে। তৃতীয় কোনো ধরন এলে সেটি হবে নতুন একটি class।",
          ),
          [part(everything, { active: ["percent", "coupon", "percent>discount", "coupon>discount"] })],
        ),
      ],
    },
    {
      id: "percent-first",
      label: text("10% first, then the coupon", "আগে 10%, পরে coupon"),
      frames: calculate([
        {
          kind: "percent",
          value: 10,
          title: text("10% of 1,000.00", "1,000.00-এর 10%"),
          text: text(
            "The percentage sees the full subtotal, so it takes off 100.00 and leaves 900.00.",
            "Percentage হিসাব হলো পুরো subtotal-এর ওপর। কমল 100.00, রইল 900.00।",
          ),
        },
        {
          kind: "coupon",
          value: 20000,
          title: text("Then the 200.00 coupon", "এবার 200.00-এর coupon"),
          text: text(
            "The coupon is worth exactly what is printed on it. The total is 700.00.",
            "Coupon-এ যত লেখা, ঠিক ততই কমল। Total দাঁড়াল 700.00।",
          ),
        },
      ]),
    },
    {
      id: "coupon-first",
      label: text("The coupon first, then 10%", "আগে coupon, পরে 10%"),
      frames: calculate([
        {
          kind: "coupon",
          value: 20000,
          title: text("The coupon comes first", "এবার coupon আগে"),
          text: text(
            "Same cart, same discounts, but suppose the shop had chosen the opposite rule. The coupon leaves 800.00.",
            "একই cart, একই দুটি ছাড়। শুধু ধরুন দোকানের নিয়মটি উল্টো। Coupon বাদ দিয়ে রইল 800.00।",
          ),
        },
        {
          kind: "percent",
          value: 10,
          title: text("10% of a smaller amount", "এবার কম টাকার 10%"),
          text: text(
            "The percentage now sees 800.00 and takes off only 80.00. The total is 720.00, which is 20.00 more than before.",
            "এখন 10% হিসাব হচ্ছে 800.00-এর ওপর, তাই কমল মোটে 80.00। Total হলো 720.00, আগের চেয়ে 20.00 বেশি।",
          ),
        },
      ]),
    },
    {
      id: "large-coupon",
      label: text("A coupon larger than the cart", "Cart-এর চেয়ে বড় coupon"),
      frames: calculate([
        {
          kind: "coupon",
          value: 150000,
          title: text("A 1,500.00 coupon stops at zero", "1,500.00-এর coupon, কিন্তু থামে শূন্যে"),
          text: text(
            "The cart takes off the smaller of the two: the coupon's value or the amount left. The total is 0.00, never -500.00.",
            "Coupon-এর মূল্য আর বাকি টাকা, এই দুইয়ের মধ্যে যেটি কম সেটিই cart বাদ দেয়। তাই total হয় 0.00, কখনও -500.00 নয়।",
          ),
        },
      ]),
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "A `Cart` owns a list of `CartItem` objects, and each item knows its `Product` and quantity. Percentage discounts and fixed coupons are two classes behind one `Discount` interface. I would put the calculation in `Cart.total()`, because the cart is the only object that has all the items and all the discounts, and I would recalculate it from them each time instead of storing it. The order of discounts changes the result, so the rule must be written down: here percentages first, then coupons, never below zero. Money is kept as whole numbers of the smallest unit. The browser may show the total, but the server decides it.",
    "একটি `Cart`-এর ভেতরে থাকে `CartItem`-এর list, আর প্রতিটি item জানে তার `Product` কোনটি আর পরিমাণ কত। Percentage ছাড় আর fixed coupon হবে দুটি class, দুটিই একই `Discount` interface মেনে চলে। Total-এর হিসাব আমি রাখব `Cart.total()`-এ, কারণ সব item আর সব ছাড় একসঙ্গে আছে একমাত্র cart-এর কাছেই। হিসাবটি জমা রাখব না, দরকার হলে প্রতিবার নতুন করে করব। কোন ছাড় আগে বসবে তাতে ফল বদলে যায়, তাই নিয়মটি স্পষ্ট লেখা থাকতে হবে: এখানে আগে percentage, পরে coupon, আর total কখনও শূন্যের নিচে নামবে না। টাকার অঙ্ক রাখব সবচেয়ে ছোট এককে, পূর্ণসংখ্যা হিসেবে। Browser total দেখাতে পারে, কিন্তু দাম ঠিক করবে server।",
  ),
  sections: [
    {
      id: "requirements",
      title: text("What I would ask first", "আগে যা জিজ্ঞেস করতাম"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Can discounts be combined, and in what order?** I assume yes: percentages first, then coupons.",
              "**একাধিক ছাড় কি একসঙ্গে চলে, আর কোনটি আগে?** ধরে নিচ্ছি চলে: আগে percentage, তারপর coupon।",
            ),
            text(
              "**Do they apply to the whole cart or to one product?** I assume the whole cart.",
              "**ছাড় কি পুরো cart-এ, নাকি নির্দিষ্ট product-এ?** ধরে নিচ্ছি পুরো cart-এ।",
            ),
            text(
              "**How many currencies?** One. Tax and delivery come after the discounts and are left out here.",
              "**কয়টি মুদ্রা?** একটি। Tax আর delivery-র খরচ বসে ছাড়ের পরে, এখানে সেগুলো ধরছি না।",
            ),
          ],
        },
      ],
    },
    {
      id: "classes",
      title: text("The classes and one calculation", "Class-গুলো, আর একটি হিসাব"),
      blocks: [
        pricing,
        {
          type: "code",
          language: "typescript",
          title: text("Items and discounts", "Item আর ছাড়"),
          code: `/** Every amount is a whole number of poisha: 35000 is 350.00 taka. */
interface Product {
  readonly id: string;
  readonly name: string;
  readonly price: number;
}

class CartItem {
  constructor(readonly product: Product, readonly quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new RangeError("Quantity must be a whole number, 1 or more");
    }
  }
  subtotal() {
    return this.product.price * this.quantity;
  }
}

interface Discount {
  /** The order is a business rule: 1 = percentages, 2 = coupons. */
  readonly stage: 1 | 2;
  amountOff(amount: number): number;
}

class PercentageOff implements Discount {
  readonly stage = 1;
  constructor(private readonly percent: number) {}
  amountOff(amount: number) {
    return Math.round((amount * this.percent) / 100);
  }
}

class FixedCoupon implements Discount {
  readonly stage = 2;
  constructor(private readonly value: number) {}
  amountOff() {
    return this.value;
  }
}`,
        },
        {
          type: "code",
          language: "typescript",
          title: text("The cart puts them together", "Cart সব মিলিয়ে হিসাব করে"),
          code: `class Cart {
  private readonly items = new Map<string, CartItem>();
  private readonly discounts: Discount[] = [];

  add(product: Product, quantity = 1) {
    const added = new CartItem(product, quantity); // rejects 0, -1 and 1.5
    const before = this.items.get(product.id)?.quantity ?? 0;
    this.items.set(product.id, new CartItem(product, before + added.quantity));
  }

  addDiscount(discount: Discount) {
    this.discounts.push(discount);
  }

  total(): number {
    let amount = 0;
    for (const item of this.items.values()) amount += item.subtotal();

    const inOrder = [...this.discounts].sort((a, b) => a.stage - b.stage);
    for (const discount of inOrder) {
      amount -= Math.min(amount, discount.amountOff(amount)); // never below 0
    }
    return amount;
  }
}`,
        },
        {
          type: "text",
          text: text(
            "Adding the same product twice raises the quantity instead of creating a second line. The list is private, so nobody can slip in an item or a discount without passing these methods.",
            "একই product দুবার যোগ করলে নতুন লাইন হয় না, পরিমাণ বাড়ে। আর list দুটি private, তাই এই method-গুলো এড়িয়ে কেউ item বা ছাড় ঢুকিয়ে দিতে পারে না।",
          ),
        },
      ],
    },
    {
      id: "total",
      title: text("Where the total belongs", "Total-এর হিসাব থাকবে কোথায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "In `Cart`. Its parts help: an item knows its subtotal, a discount knows its rule. But only the cart sees all of them, so only the cart can add them up in the right order. Any other place would first have to pull the lists out of it.",
            "`Cart`-এ। অংশগুলো অবশ্য সাহায্য করে: item জানে তার subtotal, ছাড় জানে তার নিয়ম। কিন্তু সবাইকে একসঙ্গে দেখে কেবল cart, তাই ঠিক ক্রমে মিলিয়ে নেওয়ার কাজও তারই। অন্য কোথাও করতে গেলে আগে cart-এর ভেতর থেকে list-গুলো বের করে আনতে হতো।",
          ),
        },
        {
          type: "text",
          text: text(
            "**Calculate it, do not store it.** A `total` field is a second copy of facts that are already in the items. Sooner or later some method changes a quantity and forgets the field. The sum over a few dozen items costs nothing noticeable. An `Order` is different: once the customer pays, store the prices and the total that were charged, because next week's price must not change last week's receipt.",
            "**হিসাব করুন, জমা রাখবেন না।** Item-গুলোতে যে তথ্য আছে, `total` নামের field সেটিরই দ্বিতীয় কপি। আজ হোক কাল হোক, কোনো method পরিমাণ বদলাবে কিন্তু field-টি বদলাতে ভুলে যাবে। কয়েক ডজন item যোগ করতে সময়ও লাগে না বললেই চলে। তবে `Order`-এর কথা আলাদা। টাকা দেওয়া হয়ে গেলে তখনকার দাম আর total লিখে রাখুন, কারণ আগামী সপ্তাহে দাম বাড়লেও গত সপ্তাহের রসিদ বদলানো চলে না।",
          ),
        },
        {
          type: "text",
          text: text(
            "**Move it to a `PricingService` when the rules look beyond the cart.** Member prices, campaigns that end at midnight or tax by district need data that a cart should not fetch. Then the cart keeps its items and subtotals, and the service takes the cart plus that data and returns a price. Starting there for two simple discounts only leaves you with a cart that does nothing but hold data.",
            "**নিয়মে cart-এর বাইরের তথ্য লাগলে হিসাবটি `PricingService`-এ নিন।** সদস্যদের আলাদা দাম, রাত বারোটায় শেষ হওয়া offer, জেলা ধরে tax: এসব তথ্য জোগাড় করা cart-এর কাজ নয়। তখন cart রাখবে item আর subtotal, আর service cart-এর সঙ্গে ওই তথ্য মিলিয়ে দাম জানাবে। কিন্তু সাধারণ দুটি ছাড়ের জন্য শুরুতেই এটি করলে cart হয়ে যায় নিছক data রাখার একটি বাক্স।",
          ),
        },
        {
          type: "note",
          tone: "warning",
          title: text("The browser does not decide the price", "দাম ঠিক করার ভার browser-এর নয়"),
          text: text(
            "The page can show a total so that it reacts quickly, but anyone can edit what a browser sends. At checkout, accept only product ids, quantities and coupon codes. The server loads the prices, checks the coupons and calls `total()` itself. If the result differs from what was shown, tell the customer before charging.",
            "দ্রুত সাড়া দেওয়ার জন্য page নিজে total দেখাতে পারে। কিন্তু browser যা পাঠায় তা যে কেউ বদলে দিতে পারেন। তাই checkout-এ নেবেন শুধু product-এর id, পরিমাণ আর coupon code। দাম তোলা, coupon যাচাই আর `total()` call করা, সবই server-এর কাজ। Page-এ দেখানো অঙ্কের সঙ্গে না মিললে টাকা কাটার আগেই ক্রেতাকে জানান।",
          ),
        },
      ],
    },
    {
      id: "money",
      title: text("Order and rounding are rules too", "ক্রম আর rounding-ও নিয়মের অংশ"),
      blocks: [
        {
          type: "text",
          text: text(
            "The same cart cost 700.00 or 720.00 depending on the order. Neither is wrong. The gap is 10% of the coupon, and the business has to choose. I put percentages first, so the percentage is worked out on the full price and the coupon then takes off its printed value. Two percentages also follow each other: 10% and then 10% leaves 810.00 of 1,000.00, not 800.00.",
            "ক্রম বদলাতেই একই cart-এর দাম হলো কখনও 700.00, কখনও 720.00। কোনোটিই ভুল নয়। ফারাকটুকু হলো coupon-এর 10%, আর কোনটি চলবে সে সিদ্ধান্ত ব্যবসার। আমি percentage আগে রেখেছি। তাতে percentage হিসাব হয় পুরো দামের ওপর, আর coupon-এ যত লেখা তারপর ঠিক ততই কমে। দুটি percentage থাকলেও একটির পরে আরেকটি বসে: 1,000.00 থেকে 10%, তারপর আবার 10% গেলে থাকে 810.00, 800.00 নয়।",
          ),
        },
        {
          type: "table",
          caption: text("Small choices that change a bill", "ছোট সিদ্ধান্ত, কিন্তু বিল বদলে যায়"),
          headers: [text("Choice", "সিদ্ধান্ত"), text("What happens", "কী ঘটে"), text("What I would do", "আমি যা করতাম")],
          rows: [
            [
              text("Decimals such as `19.99` in a `number`", "`number`-এ `19.99`-এর মতো দশমিক"),
              text("`19.99 * 100` gives `1998.9999999999998`.", "`19.99 * 100` করলে আসে `1998.9999999999998`।"),
              text("Store 1999 poisha. In a language with a decimal type, that works too.", "1999 পয়সা রাখুন। ভাষায় decimal type থাকলে সেটিও চলে।"),
            ],
            [
              text("10% off three items of 3.35 each", "3.35 দামের তিনটি item-এ 10% ছাড়"),
              text("Rounded per item it is 1.02 off. Rounded once it is 1.01.", "প্রতিটিতে আলাদা round করলে কমে 1.02, শেষে একবার করলে 1.01।"),
              text("Round once for each discount, on the whole amount.", "প্রতিটি ছাড়ের বেলায় একবার, পুরো টাকার ওপর round করুন।"),
            ],
            [
              text("Assuming 100 small units in every currency", "সব মুদ্রায় 100 ভাগ ধরে নেওয়া"),
              text("The yen has no smaller unit, so 500 means 500 yen.", "ইয়েনের ছোট কোনো একক নেই, সেখানে 500 মানে 500 ইয়েনই।"),
              text("With a second currency, add a `Money` class.", "দ্বিতীয় মুদ্রা এলে একটি `Money` class বানান।"),
            ],
          ],
        },
      ],
    },
    {
      id: "next",
      title: text("What I would add next", "এরপর যা যোগ করতাম"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Coupon conditions**, such as an expiry date, a minimum amount or one use per customer. Marking a coupon as used belongs in the same transaction as creating the order.",
              "**Coupon-এর শর্ত**, যেমন মেয়াদ, ন্যূনতম কেনাকাটা বা একজনের একবারই ব্যবহার। Coupon খরচ হয়েছে, এই চিহ্ন দেওয়া আর order তৈরি করা একই transaction-এ রাখুন।",
            ),
            text(
              "**A breakdown instead of one number**: subtotal, each discount, total. The receipt needs it, and so does whoever answers “why did I pay this much?”",
              "**একটি সংখ্যার বদলে পুরো হিসাব**: subtotal, প্রতিটি ছাড়, total। রসিদে এটি লাগে, “এত টাকা কাটল কেন?” প্রশ্নের উত্তর দিতেও লাগে।",
            ),
            text(
              "**A share of the discount for each item**, so that returning one product refunds the right amount.",
              "**প্রতিটি item-এর ভাগে কতটুকু ছাড়**, যাতে একটি product ফেরত এলে ঠিক অঙ্কের টাকা ফেরত দেওয়া যায়।",
            ),
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "`Cart.total()` is the default place, because only the cart has all the items and all the discounts.",
      "Total-এর স্বাভাবিক জায়গা `Cart.total()`, কারণ সব item আর সব ছাড় একসঙ্গে আছে শুধু cart-এর কাছে।",
    ),
    text(
      "Recalculate the total for a cart. Store it for a paid order.",
      "Cart-এর total প্রতিবার হিসাব করুন। টাকা দেওয়া order-এর total লিখে রাখুন।",
    ),
    text(
      "Percentage and coupon in a different order give a different price, so write the order down and test it.",
      "Percentage আর coupon-এর ক্রম বদলালে দাম বদলায়। তাই ক্রমটি code-এ স্পষ্ট লিখুন, test-ও রাখুন।",
    ),
    text(
      "Keep money in whole small units, and let the server have the last word on the price.",
      "টাকা রাখুন ছোট এককের পূর্ণসংখ্যায়, আর চূড়ান্ত দাম ঠিক করুক server।",
    ),
  ],
  references: cite("fowler-money", "stripe-zero-decimal", "ms-ddd-domain-model", "ms-ddd-validations", "fowler-anemic"),
};
