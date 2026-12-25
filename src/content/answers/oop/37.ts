import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, text, trace, type ClassSpecs, type NamedMarks } from "../builders";

const EXPECTED: ClassSpecs = {
  login: { name: "LoginService", at: [0.5, 0], methods: ["send_code(phone)"] },
  sender: { name: "SmsSender", type: "interface", at: [0.5, 1], methods: ["send(phone, text)"] },
};
const VENDOR: ClassSpecs = { client: { name: "QuickSmsClient", at: [0, 3], methods: ["submit(message)"] } };
const ADAPTER: ClassSpecs = { adapter: { name: "QuickSmsAdapter", at: [0, 2], methods: ["send(phone, text)"] } };
const SECOND: ClassSpecs = {
  other: { name: "BulkSmsAdapter", at: [1, 2], methods: ["send(phone, text)"] },
  bulk: { name: "BulkSmsApi", at: [1, 3], methods: ["push(to, body)"] },
};
const USES = "login depends sender";
const ADAPTS = [USES, "adapter implements sender", "adapter association client"];

const mismatch = (marks: NamedMarks) => [classes({ ...EXPECTED, ...VENDOR }, [USES], marks)];
const adapted = (marks: NamedMarks) => [classes({ ...EXPECTED, ...ADAPTER, ...VENDOR }, ADAPTS, marks)];
const twoVendors = (marks: NamedMarks) => [
  classes(
    { ...EXPECTED, ...ADAPTER, ...VENDOR, ...SECOND },
    [...ADAPTS, "other implements sender", "other association bulk"],
    marks,
  ),
];

const parts = (row: number): ClassSpecs => ({
  warehouse: { name: "Warehouse", at: [0, row], methods: ["pack(order)", "attach(label)"] },
  courier: { name: "Courier", at: [1, row], methods: ["book(weight)", "label(id)"] },
  sms: { name: "SmsSender", type: "interface", at: [2, row], methods: ["send(phone, text)"] },
});
const CHECKOUT: ClassSpecs = { checkout: { name: "Checkout", at: [1, 0] } };
const FACADE: ClassSpecs = { ...CHECKOUT, facade: { name: "Fulfilment", at: [1, 1], methods: ["ship(order)"] }, ...parts(2) };
const FACADE_LINKS = ["checkout depends facade", "facade association warehouse", "facade association courier", "facade association sms"];

const scattered = (marks: NamedMarks) => [
  classes({ ...CHECKOUT, ...parts(1) }, ["checkout depends warehouse", "checkout depends courier", "checkout depends sms"], marks),
];
const behindFacade = (marks: NamedMarks) => [classes(FACADE, FACADE_LINKS, marks)];
const withDirectUse = (marks: NamedMarks) => [
  classes({ ...FACADE, report: { name: "StockReport", at: [0, 0] } }, [...FACADE_LINKS, "report depends warehouse"], marks),
];

const sideBySide = trace(
  text("The same shop, two different problems", "একই shop, সমস্যা দুই রকম"),
  {
    active: text("Runs in this step", "এই ধাপে চলছে"),
    window: text("What the caller knows", "Caller যতটুকু চেনে"),
    done: text("Added in this step", "এই ধাপে যোগ হলো"),
    warn: text("The problem", "সমস্যা এখানে"),
  },
  [
    {
      id: "adapter",
      label: text("Adapter: SMS gateway", "Adapter: SMS gateway"),
      frames: [
        frame(
          text("The shapes do not match", "দুই দিকের গড়ন মেলে না"),
          text(
            "Our code expects `send(phone, text)`. The vendor's client offers `submit(message)` with its own field names, and we cannot edit it.",
            "আমাদের code চায় `send(phone, text)`। Vendor-এর client দেয় `submit(message)`, field-এর নামও তার নিজের মতো। আর ওই code বদলানোর উপায় আমাদের নেই।",
          ),
          mismatch({ window: ["login", "login>sender", "sender"], warn: ["client", "client.submit(message)"] }),
        ),
        frame(
          text("The adapter takes the expected shape", "Code যেমন চায়, adapter ঠিক তেমন"),
          text(
            "It implements `SmsSender`, so `LoginService` can call it without knowing that a vendor exists.",
            "সে `SmsSender` implement করে। তাই `LoginService` তাকে অনায়াসে call করতে পারে, পেছনে যে একটি vendor আছে তা না জেনেই।",
          ),
          adapted({ window: ["login", "login>sender"], active: ["adapter", "adapter.send(phone, text)", "adapter>sender"] }),
        ),
        frame(
          text("Translate the call, then the reply", "আগে call অনুবাদ, পরে উত্তর"),
          text(
            "It removes the `+` from the number, fills the vendor's field names and calls `submit`. A reply with an error code comes back as our own `SmsFailed`.",
            "Number থেকে `+` বাদ দেয়, vendor-এর নামে field সাজায়, তারপর `submit` call করে। উত্তরে error code এলে আমাদের দিকে সেটি ফেরে `SmsFailed` হয়ে।",
          ),
          adapted({ active: ["adapter", "adapter>client", "client", "client.submit(message)"] }),
        ),
        frame(
          text("A second vendor is a second adapter", "দ্বিতীয় vendor মানে দ্বিতীয় adapter"),
          text(
            "Another gateway has yet another shape. One new class translates it, and `LoginService` stays as it is.",
            "আরেকটি gateway, তার গড়ন আবার অন্য রকম। একটি নতুন class সেটি অনুবাদ করে, `LoginService` যেমন ছিল তেমনই থাকে।",
          ),
          twoVendors({ done: ["other", "bulk", "other>sender", "other>bulk"], window: ["login", "login>sender"] }),
        ),
      ],
    },
    {
      id: "facade",
      label: text("Facade: shipping an order", "Facade: order পাঠানো"),
      frames: [
        frame(
          text("Every part is fine, together they are a lot", "আলাদা করে সবাই ঠিক, একসঙ্গে অনেক"),
          text(
            "To ship an order, checkout must make five calls to three parts in the right order. The admin page would have to repeat them all.",
            "একটি order পাঠাতে checkout-কে তিনটি অংশে মোট পাঁচটি call করতে হয়, তা-ও ঠিক ক্রমে। Admin page-এও আবার সবটা লিখতে হতো।",
          ),
          scattered({ window: ["checkout"], warn: ["checkout>warehouse", "checkout>courier", "checkout>sms"] }),
        ),
        frame(
          text("One new, simpler entry", "সহজ একটি নতুন entry point"),
          text(
            "`Fulfilment` offers `ship(order)`. No existing interface asked for this method. We invented it because it is what callers want to say.",
            "`Fulfilment` দেয় `ship(order)`। এই method আগের কোনো interface-এ চাওয়া ছিল না। Caller আসলে এটুকুই বলতে চায়, তাই আমরা বানিয়ে নিয়েছি।",
          ),
          behindFacade({ done: ["facade", "facade.ship(order)"], window: ["checkout", "checkout>facade"] }),
        ),
        frame(
          text("Inside, it runs the steps", "ভেতরে সে ধাপগুলো চালায়"),
          text(
            "Pack, book the courier, fetch the label, attach it, send the SMS. The order of the steps is now written in one place.",
            "Pack করা, courier book করা, label আনা, লাগানো, SMS পাঠানো। কোনটির পর কোনটি, তা এখন লেখা আছে এক জায়গায়।",
          ),
          behindFacade({
            active: ["facade", "facade>warehouse", "facade>courier", "facade>sms", "warehouse", "courier", "sms"],
          }),
        ),
        frame(
          text("The parts are still open", "অংশগুলো তবু খোলাই আছে"),
          text(
            "`StockReport` needs something the facade does not offer, so it talks to `Warehouse` directly. A facade is a shortcut, not a wall.",
            "`StockReport`-এর যা দরকার, facade-এ তা নেই। তাই সে সোজা `Warehouse`-এর সঙ্গে কথা বলে। Facade একটি সহজ পথ, দেয়াল নয়।",
          ),
          withDirectUse({ active: ["report", "report>warehouse", "warehouse"], window: ["checkout", "checkout>facade"] }),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Both put a class between your code and something else, but for different reasons. An Adapter converts an interface you have into the interface your code already expects. For example, it makes an SMS vendor's `submit(message)` usable wherever the app calls `send(phone, text)`. A Facade gives several parts one simpler entry point. For example, `ship(order)` packs the parcel, books the courier and informs the customer. So an adapter is about compatibility and usually wraps one thing, while a facade is about convenience and usually stands in front of several. They work well together: the facade runs the steps, and adapters hide each vendor behind it.",
    "দুটিই আপনার code আর অন্য কিছুর মাঝখানে একটি class বসায়, তবে উদ্দেশ্য আলাদা। Adapter হাতে থাকা একটি interface-কে বদলে দেয় সেই interface-এ, যা আপনার code আগে থেকেই আশা করে। যেমন SMS vendor দেয় `submit(message)`, আর app call করে `send(phone, text)`; মাঝের অনুবাদটুকু করে adapter। Facade-এর কাজ কয়েকটি অংশের সামনে সহজ একটি entry point রাখা। যেমন `ship(order)` বললেই parcel pack হয়, courier book হয়, ক্রেতাও খবর পান। মানে adapter দেখে মিল হচ্ছে কি না, আর সাধারণত একটি জিনিসকেই wrap করে। Facade দেখে ব্যবহার সহজ হচ্ছে কি না, আর সাধারণত কয়েকটি জিনিসের সামনে দাঁড়ায়। দুটি একসঙ্গেও ভালো চলে: ধাপগুলো চালায় facade, আর তার পেছনে প্রতিটি vendor-কে আড়াল করে adapter।",
  ),
  sections: [
    {
      id: "difference",
      title: text("Fit an interface, or simplify one", "মেলানো, নাকি সহজ করা"),
      blocks: [
        {
          type: "text",
          text: text(
            "Picture an online shop that depends on outside companies: one sends its SMS messages, another delivers its parcels. Each integration raises its own problem, and each pattern answers one of them.",
            "ধরুন একটি online shop, যাকে বাইরের company-র ওপর ভরসা করতে হয়। একজন SMS পাঠায়, আরেকজন parcel পৌঁছে দেয়। দুই জায়গায় সমস্যা দুই রকম, আর এক একটি pattern তার একটির উত্তর।",
          ),
        },
        sideBySide,
        {
          type: "table",
          caption: text("How to tell them apart", "চেনার উপায়"),
          headers: [text("Ask yourself", "নিজেকে জিজ্ঞেস করুন"), text("Adapter", "Adapter"), text("Facade", "Facade")],
          rows: [
            [
              text("What hurts?", "সমস্যা কোথায়?"),
              text("The interface is the wrong shape.", "Interface-এর গড়ন মেলে না।"),
              text("There are too many parts and steps.", "অংশ আর ধাপ অনেক বেশি।"),
            ],
            [
              text("Where does the new interface come from?", "নতুন interface এলো কোথা থেকে?"),
              text("The caller already expects it.", "Caller আগে থেকেই এটি আশা করে।"),
              text("You design it to be easy.", "সহজ করার জন্য আপনি নিজে বানান।"),
            ],
            [
              text("How much does it cover?", "কতটা জিনিস ঢাকে?"),
              text("Usually one class or client.", "সাধারণত একটি class বা client।"),
              text("Usually a group of them.", "সাধারণত কয়েকটি একসঙ্গে।"),
            ],
            [
              text("Can implementations be swapped?", "একটির জায়গায় আরেকটি বসানো যায়?"),
              text("Yes, that is often the reason for it.", "যায়, অনেক সময় সেটিই আসল কারণ।"),
              text("Possible, but not the point.", "যায়, তবে উদ্দেশ্য সেটি নয়।"),
            ],
          ],
        },
      ],
    },
    {
      id: "adapter",
      title: text("Adapter: a login code by SMS", "Adapter: SMS-এ login code"),
      blocks: [
        {
          type: "code",
          language: "python",
          title: text("Translate in both directions", "দুই দিকেই অনুবাদ"),
          code: `from typing import Protocol


class SmsSender(Protocol):  # what our code expects
    def send(self, phone: str, text: str) -> None: ...


class SmsFailed(Exception):
    pass


class QuickSmsClient:  # the vendor's SDK, which we cannot edit
    def submit(self, message: dict[str, str]) -> dict[str, str]:
        return {"code": "1000", "info": "accepted"}


class QuickSmsAdapter:  # has the methods of SmsSender
    def __init__(self, client: QuickSmsClient) -> None:
        self._client = client

    def send(self, phone: str, text: str) -> None:
        message = {"msisdn": phone.removeprefix("+"), "body": text}
        reply = self._client.submit(message)
        if reply["code"] != "1000":
            raise SmsFailed(reply["info"])`,
        },
        {
          type: "text",
          text: text(
            "The last two lines matter as much as the call. This vendor reports failure in a dictionary. If the raw reply went back to `LoginService`, the code `\"1000\"` would spread through the application, and the adapter would have hidden only half of the vendor.",
            "শেষ দুটি লাইনের গুরুত্ব call-টির চেয়ে কম নয়। এই vendor ব্যর্থতার খবর দেয় একটি dictionary-তে। সেটি যেমন আছে তেমনই `LoginService`-এ ফিরে গেলে `\"1000\"` লেখাটি পুরো application-এ ছড়িয়ে পড়ত। তাহলে vendor-এর কেবল অর্ধেকটা আড়াল হতো।",
          ),
        },
      ],
    },
    {
      id: "facade",
      title: text("Facade: shipping an order", "Facade: একটি order পাঠানো"),
      blocks: [
        {
          type: "code",
          language: "python",
          title: text("Several calls behind one method", "এক method-এর পেছনে কয়েকটি call"),
          code: `class Warehouse(Protocol):
    def pack(self, order_id: str) -> float: ...  # weight in kg
    def attach(self, order_id: str, label: bytes) -> None: ...


class Courier(Protocol):
    def book(self, weight_kg: float) -> str: ...  # tracking number
    def label(self, tracking: str) -> bytes: ...


class Fulfilment:
    def __init__(
        self, warehouse: Warehouse, courier: Courier, sms: SmsSender
    ) -> None:
        self._warehouse = warehouse
        self._courier = courier
        self._sms = sms

    def ship(self, order_id: str, phone: str) -> str:
        weight = self._warehouse.pack(order_id)
        tracking = self._courier.book(weight)
        self._warehouse.attach(order_id, self._courier.label(tracking))
        self._sms.send(phone, f"Your parcel is on its way: {tracking}")
        return tracking`,
        },
        {
          type: "text",
          text: text(
            "Notice the last argument of the constructor. The facade receives an `SmsSender`, which in production is the adapter from above.",
            "Constructor-এর শেষ argument-টি খেয়াল করুন। Facade হাতে পায় একটি `SmsSender`, আর production-এ সেটি উপরের ওই adapter-ই।",
          ),
        },
        {
          type: "text",
          text: text(
            "Because the facade owns the sequence, it also owns the awkward question: what if a step fails halfway? A failed SMS should not undo a shipment that is already booked, so catch and log it. A failed booking should put the packed order back on the shelf. The short version above does neither yet, and a facade that stays that way only moves the mess out of sight.",
            "ধাপগুলোর দায়িত্ব যখন facade-এর, তখন কঠিন প্রশ্নটিও তার: মাঝপথে একটি ধাপ ব্যর্থ হলে কী হবে? Courier book হয়ে যাওয়ার পর SMS না গেলে shipment বাতিল করার মানে হয় না। সেখানে error ধরে log করুন। কিন্তু booking-ই না হলে pack করা জিনিস আবার তাকে তুলে রাখতে হবে। উপরের ছোট code-এ এর কোনোটিই এখনও নেই। এভাবেই রেখে দিলে ঝামেলা কমে না, শুধু চোখের আড়ালে যায়।",
          ),
        },
      ],
    },
    {
      id: "limits",
      title: text("Costs and the grey area", "খরচ, আর যেখানে সীমা ঝাপসা"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**An adapter can only translate what exists.** If a vendor has no delivery reports, no adapter can add them. Do not promise in `SmsSender` what one vendor cannot do.",
              "**যা আছে, adapter শুধু তা-ই অনুবাদ করতে পারে।** কোনো vendor যদি delivery report না দেয়, adapter সেটি বানিয়ে দিতে পারবে না। তাই সব vendor পারে না এমন কিছু `SmsSender`-এ রাখবেন না।",
            ),
            text(
              "**A facade tends to grow.** When `Fulfilment` also handles refunds and invoices, everything depends on it. Split it by task.",
              "**Facade সহজেই বড় হয়ে যায়।** `Fulfilment` যদি refund আর invoice-ও সামলাতে শুরু করে, তাহলে সবকিছু ওর ওপর নির্ভর করতে থাকবে। কাজ ধরে ভাগ করে ফেলুন।",
            ),
            text(
              "**Sometimes you need neither.** If the vendor's client is already clean and used in one place, a wrapper is one more file to maintain.",
              "**কখনও কোনোটিই লাগে না।** Vendor-এর client যদি এমনিতেই পরিষ্কার হয় আর ব্যবহার হয় একটিমাত্র জায়গায়, তাহলে wrapper মানে সামলানোর জন্য আরও একটি file।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "In real projects the names blur. Often you invent the expected interface while you wrap the vendor. Strictly speaking that is neither pattern, and Martin Fowler calls it a **gateway**, yet most teams say “adapter”. In an interview, explain the reason for your wrapper, and the label becomes a detail.",
            "বাস্তব project-এ নামগুলো মিলেমিশে যায়। অনেক সময় vendor-কে মোড়ানোর সঙ্গে সঙ্গেই interface-টিও আপনি নিজে ভেবে নেন। সংজ্ঞা ধরে বললে সেটি এ দুটির কোনোটিই নয়। Martin Fowler একে বলেন **gateway**, তবে বেশির ভাগ team “adapter”-ই বলে। Interview-তে wrapper-টি কেন দরকার হলো সেটি বুঝিয়ে বলুন, নাম তখন আর বড় কথা থাকে না।",
          ),
        },
        {
          type: "analogy",
          title: text("Planning a trip abroad", "বিদেশে বেড়াতে যাওয়া"),
          text: text(
            "You meet both patterns on one journey.",
            "একই সফরে দুটি pattern-এরই দেখা মেলে।",
          ),
          pairs: [
            {
              real: text("The plug adapter in your bag", "ব্যাগে রাখা plug adapter"),
              concept: text("Adapter", "Adapter"),
              why: text(
                "Your charger and the hotel's socket both work. They only have different shapes, and neither will change for you.",
                "আপনার charger ঠিক আছে, hotel-এর socket-ও ঠিক আছে। শুধু গড়ন আলাদা, আর কোনোটিই আপনার জন্য বদলাবে না।",
              ),
            },
            {
              real: text("The travel agent", "Travel agent"),
              concept: text("Facade", "Facade"),
              why: text(
                "You ask for “three days in Kathmandu”. The agent deals with the airline, the hotel and the car.",
                "আপনি বললেন, “কাঠমান্ডুতে তিন দিন”। বিমান, hotel, গাড়ি, সব সামলান agent।",
              ),
            },
            {
              real: text("Calling the hotel yourself", "নিজেই hotel-এ ফোন করা"),
              concept: text("Direct access to a part", "সরাসরি একটি অংশ ব্যবহার"),
              why: text(
                "For a special request you can still go past the agent.",
                "বিশেষ কিছু দরকার হলে agent-কে পাশ কাটিয়ে নিজেও কথা বলা যায়।",
              ),
            },
          ],
          limit: text(
            "A good agent makes decisions for you. A facade only runs the steps you programmed, and a plug adapter never has to translate errors, while one in code does.",
            "ভালো agent আপনার হয়ে সিদ্ধান্তও নেন। Facade শুধু আপনার লিখে দেওয়া ধাপগুলো চালায়। আর plug adapter কখনও error-এর অনুবাদ করে না, code-এর adapter-কে সেটিও করতে হয়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Adapter: the interface is wrong, so convert it to the one the caller expects.",
      "Adapter: interface মিলছে না, তাই caller যেটি চায় সেটিতে বদলে দিন।",
    ),
    text(
      "Facade: the interface is too much, so offer a simpler one in front of several parts.",
      "Facade: সামলানোর জিনিস বেশি, তাই কয়েকটি অংশের সামনে সহজ একটি interface রাখুন।",
    ),
    text(
      "An adapter must translate replies and errors too, not only calls.",
      "Adapter-কে শুধু call নয়, উত্তর আর error-ও অনুবাদ করতে হয়।",
    ),
    text(
      "A facade that runs several steps must decide what happens when one of them fails.",
      "Facade কয়েকটি ধাপ চালালে, একটি ব্যর্থ হলে কী হবে সেই সিদ্ধান্তও তাকেই নিতে হয়।",
    ),
  ],
  references: cite("rg-adapter", "rg-facade", "fowler-gateway", "ms-anti-corruption"),
};
