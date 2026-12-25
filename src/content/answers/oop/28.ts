import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, type NamedMarks } from "../builders";

/** The four objects behind the chain. A pickup customer has no address, so the walk ends early. */
function graph(address: boolean, marks: NamedMarks): PanelInput[] {
  return [
    objects(
      {
        variables: [{ name: "order", to: "order" }],
        objects: [
          { id: "order", type: "Order", fields: [{ name: "total", value: "1000" }, { name: "customer", to: "customer" }] },
          { id: "customer", type: "Customer", fields: [{ name: "address", to: address ? "address" : null }] },
          ...(address
            ? [
                { id: "address", type: "Address", fields: [{ name: "city", to: "city" }] },
                { id: "city", type: "City", fields: [{ name: "taxRate", value: "0.15" }] },
              ]
            : []),
        ],
      },
      marks,
    ),
  ];
}

/** The redesign. The rate is read once, when the order is placed, and kept in the order. */
function placed(order: boolean, marks: NamedMarks): PanelInput[] {
  return [
    objects(
      {
        variables: [{ name: "shipTo", to: "address" }, ...(order ? [{ name: "order", to: "order" }] : [])],
        objects: [
          ...(order ? [{ id: "order", type: "Order", fields: [{ name: "total", value: "1000" }, { name: "taxRate", value: "0.15" }] }] : []),
          { id: "address", type: "Address", fields: [{ name: "city", to: "city" }] },
          { id: "city", type: "City", fields: [{ name: "taxRate", value: "0.15" }] },
        ],
      },
      marks,
    ),
  ];
}

const walking = trace(
  text("How far does the caller have to walk?", "একটি সংখ্যার জন্য caller-কে কত দূর যেতে হয়?"),
  {
    active: text("Reached or created in this step", "এই ধাপে পৌঁছাল বা তৈরি হলো"),
    window: text("Structure the caller had to know", "ভেতরের যে গঠন caller-কে জানতে হলো"),
    warn: text("The walk ends here", "পথ এখানেই শেষ"),
  },
  [
    {
      id: "chain",
      label: text("The chain", "লম্বা chain"),
      frames: [
        frame(
          text("getCustomer()", "getCustomer()"),
          text(
            "The caller has an order, which is reasonable. Its first step already leaves the order and enters the customer.",
            "Caller-এর হাতে একটি order, এ পর্যন্ত ঠিকই আছে। কিন্তু প্রথম ধাপেই সে order ছেড়ে customer-এর ভেতরে ঢুকে গেল।",
          ),
          graph(true, { window: ["order.customer"], active: ["customer"] }),
        ),
        frame(
          text("getAddress()", "getAddress()"),
          text(
            "Now it relies on a second fact: a customer has exactly one address. That is a detail of `Customer`, not of orders.",
            "এবার সে আরেকটি তথ্যের ওপর নির্ভর করল: customer-এর ঠিকানা একটিই। এটি `Customer`-এর নিজের ব্যাপার, order-এর নয়।",
          ),
          graph(true, { window: ["order.customer", "customer.address"], active: ["address"] }),
        ),
        frame(
          text("getCity().getTaxRate()", "getCity().getTaxRate()"),
          text(
            "Three arrows later it has the number 0.15. Every class with this line knows four types and how they are connected.",
            "তিনটি তির পেরিয়ে তবে মিলল 0.15। এই লাইন যত class-এ আছে, প্রতিটিকেই চারটি type আর তাদের সম্পর্ক জানতে হচ্ছে।",
          ),
          graph(true, { window: ["order.customer", "customer.address", "address.city"], active: ["city", "city.taxRate"] }),
        ),
      ],
    },
    {
      id: "pickup",
      label: text("No address", "ঠিকানা নেই"),
      frames: [
        frame(
          text("A customer who picks up the order", "ক্রেতা দোকান থেকেই নিয়ে যাবেন"),
          text(
            "The first step works as before. The customer never entered an address, because nothing has to be delivered.",
            "প্রথম ধাপ আগের মতোই গেল। তবে জিনিস কোথাও পাঠাতে হবে না বলে এই ক্রেতা ঠিকানাই দেননি।",
          ),
          graph(false, { window: ["order.customer"], active: ["customer"] }),
        ),
        frame(
          text("NullPointerException", "NullPointerException"),
          text(
            "`getAddress()` returns null and `getCity()` is called on it. Each class that copied the chain fails, or needs its own null checks.",
            "`getAddress()` দিল null, আর `getCity()` call হলো তার ওপরেই। Chain-টি যত class-এ copy করা, সবগুলোই ভাঙবে, নয়তো প্রতিটিতে আলাদা null check লাগবে।",
          ),
          graph(false, { window: ["order.customer"], warn: ["customer", "customer.address"] }),
          "error",
        ),
      ],
    },
    {
      id: "redesign",
      label: text("Redesigned", "নতুন design"),
      frames: [
        frame(
          text("Checkout reads the rate once", "Checkout-এর সময় rate একবারই পড়া হয়"),
          text(
            "When the order is placed, `TaxPolicy` receives the delivery address and finds the rate. It is the only class that looks inside.",
            "Order নেওয়ার সময় `TaxPolicy`-র হাতে delivery-র ঠিকানা দেওয়া হয়, সে rate বের করে। ঠিকানার ভেতরটা দেখে শুধু এই একটি class।",
          ),
          placed(false, { window: ["shipTo", "address.city"], active: ["city.taxRate"] }),
        ),
        frame(
          text("The order keeps its own rate", "Order নিজের কাছেই rate রেখে দেয়"),
          text(
            "The rate becomes part of the order. If the customer moves next month, this order keeps the tax it was sold with.",
            "Rate হয়ে গেল order-এরই অংশ। ক্রেতা আগামী মাসে বাসা বদলালেও এই order-এর tax যা ছিল তা-ই থাকবে।",
          ),
          placed(true, { active: ["order", "order.taxRate"] }),
        ),
        frame(
          text("Everyone else asks the order", "বাকিরা জিজ্ঞেস করে order-কেই"),
          text(
            "`order.taxRate()` answers from one object. The caller never learns that addresses or cities exist.",
            "`order.taxRate()`-এর উত্তর আসে একটি object থেকেই। Address বা City বলে কিছু আছে, caller সেটি জানেই না।",
          ),
          placed(true, { window: ["order"], active: ["order.taxRate"] }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "The line shows that the caller knows the internal structure of three other objects just to get one number. If `Address` changes, every class with this chain breaks, and a missing address means a null error in all of them. It also hints that the tax rule has no home, since several classes work it out for themselves. I would ask the closest object for the result, `order.taxRate()`, and give the lookup to a `TaxPolicy` that receives the delivery address. I would not simply add a delegating getter to every class along the way, because that hides the chain without removing it.",
    "একটিমাত্র সংখ্যার জন্য caller-কে আরও তিনটি object-এর ভেতরের গঠন জানতে হচ্ছে, লাইনটি আসলে এটিই ধরিয়ে দেয়। `Address` বদলালে এই chain যত class-এ আছে সব ভাঙবে। আর ঠিকানা না থাকলে সবগুলোতেই null error হবে। আরেকটি ইঙ্গিতও আছে: tax-এর নিয়মের নিজস্ব কোনো জায়গা নেই, তাই কয়েকটি class যে যার মতো বের করে নিচ্ছে। আমি সবচেয়ে কাছের object-টির কাছেই ফল চাইতাম, `order.taxRate()`। আর rate খুঁজে বের করার দায়িত্ব দিতাম `TaxPolicy`-কে, যে delivery-র ঠিকানাটি হাতে পাবে। পথের প্রতিটি class-এ একটি করে delegating getter বসিয়ে দিতাম না, কারণ তাতে chain আড়াল হয়, দূর হয় না।",
  ),
  sections: [
    {
      id: "reveals",
      title: text("What the line tells you", "লাইনটি পড়ে যা বোঝা যায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "This pattern is called a **message chain** or a train wreck. It goes against the **Law of Demeter**, a guideline that says a method should talk only to its close collaborators: its own object and fields, its parameters, and objects it creates itself. `order` is a close collaborator. Its customer's address's city is a stranger.",
            "এর নাম **message chain**, অনেকে মজা করে বলেন train wreck। এখানে **Law of Demeter** মানা হয়নি। এই guideline বলে, একটি method কাজ করবে শুধু কাছের কয়েকটি object নিয়ে: নিজের object ও তার field, হাতে পাওয়া parameter, আর নিজে যে object বানিয়েছে। `order` তেমনই কাছের object। কিন্তু order-এর customer-এর address-এর city তার কাছে একেবারেই অচেনা।",
          ),
        },
        walking,
        {
          type: "table",
          caption: text("One change in the model, and who has to be edited", "Model-এ একটি বদল হলে কোথায় কোথায় হাত পড়ে"),
          headers: [text("Change", "কী বদলাল"), text("With the chain", "Chain থাকলে"), text("After the redesign", "নতুন design-এ")],
          rows: [
            [
              text("`Address` stores a region instead of a city.", "`Address`-এ city-র বদলে region রাখা হলো।"),
              text("Every class that contains the chain.", "Chain আছে এমন প্রতিটি class-এ।"),
              text("`TaxPolicy`", "`TaxPolicy`-তে"),
            ],
            [
              text("A customer can have several addresses.", "একজন customer-এর কয়েকটি ঠিকানা থাকতে পারে।"),
              text("Every class, and each may pick a different one.", "প্রতিটি class-এ, আর একেকটি একেক ঠিকানা বেছে নিতে পারে।"),
              text("The checkout, which chooses the delivery address.", "Checkout-এ, delivery-র ঠিকানা বাছা হয় সেখানেই।"),
            ],
            [
              text("Pickup orders have no address.", "দোকান থেকে নেওয়া order-এ ঠিকানা নেই।"),
              text("A null check in every class.", "প্রতিটি class-এ null check।"),
              text("One decision in `TaxPolicy`", "`TaxPolicy`-তে একটি সিদ্ধান্ত"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "There may be a real bug in here as well. The chain reads the customer's address **as it is today**. Print an old invoice after the customer has moved, and the tax changes. Ask the business which address counts and when the rate is fixed. Usually it is the delivery address, at the moment of sale.",
            "এখানে সত্যিকারের একটি bug-ও লুকিয়ে থাকতে পারে। Chain পড়ে customer-এর **আজকের** ঠিকানা। ক্রেতা বাসা বদলানোর পর পুরোনো invoice আবার print করলে tax-ই পাল্টে যাবে। তাই ব্যবসার লোকজনকে জিজ্ঞেস করুন, কোন ঠিকানা ধরা হবে আর rate ঠিক হবে কখন। সাধারণত উত্তর হয়: delivery-র ঠিকানা, বিক্রির মুহূর্তে।",
          ),
        },
      ],
    },
    {
      id: "fix",
      title: text("Removing the dependency", "নির্ভরতা কমাবেন যেভাবে"),
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: text("Ask why the caller wants it", "Caller এটি চায় কেন, সেটি দেখুন"),
              text: text(
                "Nobody wants a city here. They want a tax rate, or more often the tax itself.",
                "এখানে city কারও দরকার নেই। দরকার tax rate, আর বেশির ভাগ সময় তা-ও না, দরকার শুধু tax-এর পরিমাণ।",
              ),
            },
            {
              title: text("Give the rule one home", "নিয়মটিকে একটি জায়গা দিন"),
              text: text(
                "`TaxPolicy` receives the address it needs as a parameter, so it does not have to dig through an order.",
                "`TaxPolicy` ঠিকানাটি সরাসরি parameter হিসেবে পায়, তাই তাকে order ঘেঁটে বের করতে হয় না।",
              ),
            },
            {
              title: text("Let the order answer", "উত্তর দিক order নিজেই"),
              text: text(
                "The order stores the rate it was sold with, and callers use `taxRate()` or `tax()`.",
                "যে rate-এ বিক্রি হয়েছে, order সেটি রেখে দেয়। Caller-রা ডাকে `taxRate()` বা `tax()`।",
              ),
            },
          ],
        },
        {
          type: "code",
          language: "java",
          title: text("The path is known in one place", "পথটি চেনে শুধু একটি জায়গা"),
          code: `record City(String name, BigDecimal taxRate) {}
record Address(String street, City city) {}

class TaxPolicy {
    BigDecimal rateFor(Address deliveryAddress) {
        return deliveryAddress.city().taxRate(); // only here
    }
}

class Order {
    private final BigDecimal total;
    private final BigDecimal taxRate; // fixed when the order is placed

    Order(BigDecimal total, Address shipTo, TaxPolicy policy) {
        this.total = total;
        this.taxRate = policy.rateFor(shipTo);
    }

    BigDecimal taxRate() { return taxRate; }
    BigDecimal tax() { return total.multiply(taxRate); }
}

class InvoicePrinter {
    String taxLine(Order order) {
        return "Tax: " + order.tax(); // total 1000, rate 0.15: "Tax: 150.00"
    }
}`,
        },
        {
          type: "text",
          text: text(
            "One short chain is left, inside `TaxPolicy`. That is acceptable: finding a rate from an address is its job, and it is one line to change instead of ten.",
            "`TaxPolicy`-র ভেতরে ছোট একটি chain কিন্তু রয়ে গেছে। তাতে আপত্তি নেই। ঠিকানা থেকে rate বের করাই তার কাজ, আর বদলাতে হলে দশ জায়গায় নয়, হাত দিতে হবে এই একটি লাইনে।",
          ),
        },
      ],
    },
    {
      id: "false-fixes",
      title: text("Fixes that change little", "যেসব সমাধানে তেমন লাভ হয় না"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**A delegating getter at every stop.** `order.getTaxRate()` calls `customer.getTaxRate()`, which calls `address.getTaxRate()`. Now `Customer` has a tax method it has no use for, and the next question, say the city name, adds three more. This smell is called Middle Man.",
              "**প্রতিটি ধাপে একটি করে delegating getter।** `order.getTaxRate()` ডাকে `customer.getTaxRate()`-কে, সে আবার `address.getTaxRate()`-কে। ফলে `Customer`-এ এমন একটি tax-এর method চলে আসে, যা তার কোনো কাজে লাগে না। কাল কেউ শহরের নাম চাইলে যোগ হবে আরও তিনটি। এই সমস্যার নাম Middle Man।",
            ),
            text(
              "**Local variables.** Splitting the line into `customer`, `address` and `city` removes the dots, but the class still depends on the same four types.",
              "**Local variable-এ ভাগ করা।** লাইনটি ভেঙে `customer`, `address` আর `city` নামে variable বানালে dot কমে, কিন্তু class-টি আগের সেই চারটি type-এর ওপরেই নির্ভর করে।",
            ),
            text(
              "**Null-safe operators.** `?.` in C#, Kotlin or TypeScript stops the crash. It can also turn a missing address into a missing tax without anyone noticing.",
              "**Null-safe operator।** C#, Kotlin বা TypeScript-এর `?.` দিলে program আর ভাঙে না। তবে ঠিকানা না থাকার ভুলটি তখন চুপচাপ tax না থাকার ভুলে বদলে যেতে পারে, কেউ টেরও পায় না।",
            ),
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("Do not count dots", "Dot গুনবেন না"),
          text: text(
            "`builder.name(\"Rima\").city(\"Dhaka\").build()` has several dots and no problem, because each call returns the same builder. Reading nested data such as a parsed JSON response is also fine: its structure is its public purpose. Count the types whose inner structure you had to know.",
            "`builder.name(\"Rima\").city(\"Dhaka\").build()`-এ dot অনেকগুলো, তবু সমস্যা নেই, কারণ প্রতিটি call সেই একই builder-ই ফেরত দেয়। JSON response-এর মতো nested data পড়াও দোষের নয়, ওটির গঠন সবাইকে দেখানোর জন্যই। গুনতে হলে গুনুন, কয়টি type-এর ভেতরের খবর আপনাকে জানতে হলো।",
          ),
        },
        {
          type: "text",
          text: text(
            "If the chain appears once, in a report script, I would leave it alone. Here it is in several classes, and it carries a money rule. That makes it worth fixing.",
            "Chain-টি যদি থাকত শুধু একটি report script-এ, একবার, আমি হাতই দিতাম না। কিন্তু এখানে এটি কয়েকটি class-এ ছড়ানো, তার ওপর টাকার হিসাব এর সঙ্গে জড়িয়ে। এটুকুই ঠিক করার জন্য যথেষ্ট কারণ।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "A chain of getters makes the caller depend on every class along the path, not only on the last one.",
      "Getter-এর chain লিখলে caller নির্ভর করে পথের প্রতিটি class-এর ওপর, শুধু শেষেরটির ওপর নয়।",
    ),
    text(
      "Ask the nearest object for the result, and pass the rule only the data it needs.",
      "ফল চান সবচেয়ে কাছের object-এর কাছে, আর যে নিয়মটি হিসাব করবে তাকে দিন শুধু তার দরকারি data।",
    ),
    text(
      "The same chain in several classes usually means that a business rule has no home.",
      "একই chain কয়েকটি class-এ দেখলে ধরে নিন, ব্যবসার কোনো একটি নিয়মের নিজস্ব জায়গা নেই।",
    ),
    text(
      "Count types, not dots. Builders and plain data are not violations.",
      "Dot নয়, type গুনুন। Builder বা সাধারণ data-র বেলায় এ নিয়ম খাটে না।",
    ),
  ],
  references: cite("rg-message-chains", "wiki-demeter", "demeter-neu", "fowler-tell-dont-ask"),
};
