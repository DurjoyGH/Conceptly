import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, text, trace, vars, type ClassSpecs, type NamedMarks } from "../builders";

const PARTS: ClassSpecs = {
  checkout: { name: "Checkout", at: [0.5, 0], methods: ["pay(order)"] },
  gateway: { name: "PaymentGateway", type: "interface", at: [0.5, 1], methods: ["charge(...)"] },
  alpha: { name: "AlphaGateway", at: [0, 2], methods: ["charge(...)"] },
  beta: { name: "BetaGateway", at: [1, 2], methods: ["charge(...)"] },
  "alpha-sdk": { name: "Alpha SDK", at: [0, 3], methods: ["create_charge()"] },
  "beta-sdk": { name: "Beta SDK", at: [1, 3], methods: ["executePayment()"] },
};
const LINKS = [
  "checkout depends gateway",
  "alpha implements gateway",
  "beta implements gateway",
  "alpha depends alpha-sdk",
  "beta depends beta-sdk",
];

/** The classes, with what the application holds and what the provider sees below them. */
const border = (marks: NamedMarks, app: string, provider: string, changed: string[]) => [
  classes(PARTS, LINKS, marks),
  vars({ app, provider }, changed),
];
const FORINTS = 'Money(100000, "HUF")';

const translation = trace(
  text("Two vocabularies, and the line between them", "দুই পক্ষের দুই ভাষা, মাঝখানে সীমানা"),
  {
    active: text("Works in this step", "এই ধাপে কাজ করছে"),
    window: text("Our side of the border", "সীমানার এপারে, আমাদের দিক"),
    warn: text("Where the mistake happens", "ভুলটি যেখানে হয়"),
  },
  [
    {
      id: "charge",
      label: text("Charge 1,000 forints", "১,০০০ forint নেওয়া"),
      frames: [
        frame(
          text("The application uses its own words", "Application কথা বলে নিজের ভাষায়"),
          text(
            "`Checkout` asks for 100,000 of the smallest unit of `HUF`, which is 1,000 forints. It does not know which provider will do it.",
            "`Checkout` চাইল `HUF`-এর সবচেয়ে ছোট এককে 100,000, মানে ১,০০০ forint। কোন provider কাজটি করবে, তা সে জানে না।",
          ),
          border({ window: ["gateway"], active: ["checkout", "checkout>gateway"] }, FORINTS, "-", ["app"]),
        ),
        frame(
          text("Alpha wants whole small units", "Alpha চায় ছোট এককের পূর্ণসংখ্যা"),
          text(
            "The adapter passes the number on and lowercases the code. Alpha counts forints with two decimals, just as we do.",
            "Adapter সংখ্যাটি যেমন ছিল তেমনই পাঠাল, শুধু code-টি ছোট হাতের করে দিল। Alpha আমাদের মতোই forint-এ দুই ঘর দশমিক ধরে।",
          ),
          border(
            { window: ["checkout", "gateway"], active: ["alpha", "alpha>alpha-sdk", "alpha-sdk"] },
            FORINTS,
            'amount=100000, currency="huf"',
            ["provider"],
          ),
        ),
        frame(
          text("Beta wants a decimal string", "Beta চায় string, দশমিকে লেখা"),
          text(
            "Beta accepts no decimals for forints, so the adapter sends `1000`. The application made the same call as before.",
            "Forint-এ Beta কোনো দশমিক নেয় না, তাই adapter পাঠাল `1000`। Application-এর call কিন্তু একটুও বদলায়নি।",
          ),
          border(
            { window: ["checkout", "gateway"], active: ["beta", "beta>beta-sdk", "beta-sdk"] },
            FORINTS,
            'value="1000", code="HUF"',
            ["provider"],
          ),
        ),
        frame(
          text("Without the conversion", "রূপান্তরটি বাদ পড়লে"),
          text(
            "An adapter that forwards our number as it is asks for 100,000 forints, a hundred times too much. Nothing crashes.",
            "Adapter যদি আমাদের সংখ্যাটি সরাসরি পাঠিয়ে দেয়, কাটতে চাওয়া হবে 100,000 forint, মানে একশো গুণ বেশি। অথচ কোথাও কোনো error নেই।",
          ),
          border({ window: ["checkout", "gateway"], warn: ["beta", "beta>beta-sdk"] }, FORINTS, 'value="100000", code="HUF"', ["provider"]),
          "error",
        ),
      ],
    },
    {
      id: "declined",
      label: text("The card is declined", "Card-এ টাকা নেই"),
      frames: [
        frame(
          text("Alpha raises an exception", "Alpha exception throw করে"),
          text(
            "The customer has too little money. Alpha's SDK says so with an exception class of its own.",
            "Customer-এর account-এ যথেষ্ট টাকা নেই। Alpha-র SDK সেটি জানায় নিজের বানানো একটি exception দিয়ে।",
          ),
          border({ active: ["alpha-sdk", "alpha>alpha-sdk"] }, "-", "AlphaCardError", ["provider"]),
        ),
        frame(
          text("The adapter translates it", "Adapter সেটি অনুবাদ করে"),
          text(
            "`AlphaGateway` catches it and raises our `Declined`. Alpha's class goes no further than this file.",
            "`AlphaGateway` সেটি ধরে আমাদের `Declined` throw করল। Alpha-র class এই file পেরিয়ে আর এগোতে পারল না।",
          ),
          border(
            { window: ["checkout", "gateway"], active: ["alpha"] },
            'Declined("no-funds")',
            "AlphaCardError",
            ["app"],
          ),
        ),
        frame(
          text("Beta does not raise anything", "Beta কিছুই throw করে না"),
          text(
            "Beta returns a normal reply with a status inside. An adapter that forgets to read it reports a payment that never happened.",
            "Beta স্বাভাবিক একটি reply ফেরত দেয়, status লেখা থাকে তার ভেতরে। Adapter সেটি না পড়লে এমন payment-এর খবর দেবে, যা হয়ইনি।",
          ),
          border({ active: ["beta-sdk"], warn: ["beta", "beta>beta-sdk"] }, "-", 'status="DENIED", why="FUNDS_LOW"', ["provider"]),
          "error",
        ),
        frame(
          text("Both end as the same answer", "দুটিরই শেষ এক জায়গায়"),
          text(
            "Read correctly, Beta's reply also becomes `Declined`. `Checkout` needs one reaction: ask for another card.",
            "ঠিকমতো পড়লে Beta-র reply-ও হয়ে যায় `Declined`। `Checkout`-কে তাই একটিই কাজ করতে হয়: অন্য card চাওয়া।",
          ),
          border(
            { window: ["gateway"], active: ["beta", "checkout"] },
            'Declined("no-funds")',
            'status="DENIED", why="FUNDS_LOW"',
            ["app"],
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
    "I would let the application own a small `PaymentGateway` interface, written in its own words: our `Money`, our payment result and a short list of our errors. Each provider gets one adapter that implements the interface and translates in both directions. Nothing that belongs to a provider may pass through it: SDK types, exceptions, status strings, amount formats or webhook payloads. A provider's payment id may be stored, but only as a labelled reference. The same set of contract tests runs against both adapters. Features that only one provider has stay out of the shared interface.",
    "`PaymentGateway` নামে ছোট একটি interface রাখব, যার মালিক application নিজে। সেটি লেখা হবে আমাদের ভাষায়: আমাদের `Money`, আমাদের payment result আর আমাদের গোনা কয়েকটি error। প্রতিটি provider-এর জন্য থাকবে একটি adapter। সে interface-টি implement করে আর দুই দিকেই অনুবাদের কাজ করে। Provider-এর নিজস্ব কিছু এই সীমানা পেরোবে না: SDK-র type, exception, status string, টাকার format বা webhook-এর payload। Provider-এর দেওয়া payment id রাখা যায়, তবে কার id তা লিখে, শুধু reference হিসেবে। একই contract test চলবে দুই adapter-এর ওপরেই। আর যে সুবিধা শুধু এক provider-এর আছে, তা সবার interface-এ ঢুকবে না।",
  ),
  sections: [
    {
      id: "interface",
      title: text("Start from what checkout needs", "শুরু করুন checkout-এর প্রয়োজন থেকে"),
      blocks: [
        {
          type: "text",
          text: text(
            "Do not begin by comparing the two SDKs and merging their methods. Ask what your application wants to say: “charge this amount, for this order, once”. Call the providers Alpha and Beta. This is the whole surface the rest of the code may see:",
            "দুই SDK পাশাপাশি রেখে method মেলাতে বসবেন না। আগে ভাবুন, আপনার application আসলে কী বলতে চায়: “এই order-এর জন্য এই টাকাটা নাও, একবারই”। Provider দুটির নাম ধরা যাক Alpha আর Beta। বাকি code শুধু এটুকুই দেখতে পাবে:",
          ),
        },
        {
          type: "code",
          language: "python",
          title: text("Everything here belongs to the application", "এখানকার সবকিছু application-এর নিজের"),
          code: `from dataclasses import dataclass
from typing import Protocol

@dataclass(frozen=True)
class Money:
    minor: int     # whole number of the smallest unit, never a float
    currency: str  # ISO code: "USD", "HUF", "JPY"

@dataclass(frozen=True)
class Payment:
    provider: str   # "alpha" or "beta"
    reference: str  # the provider's id, kept for refunds and support
    amount: Money

class Declined(Exception):
    """The customer must act. The reason is one of our own words."""
    def __init__(self, reason: str):
        super().__init__(reason)
        self.reason = reason

class TryAgainLater(Exception):
    """Nothing was charged. The same call may work in a minute."""

class OutcomeUnknown(Exception):
    """The money may have moved. Ask again with the same key."""

class PaymentGateway(Protocol):
    def charge(self, amount: Money, token: str, key: str) -> Payment: ...`,
        },
        {
          type: "text",
          text: text(
            "The error list is short because it follows **reactions**, not causes. Providers have dozens of codes, but checkout can only do a few things: ask for another card, wait, or find out what happened. An invalid API key is none of these. It is our bug, so let it fail loudly and alert someone.",
            "Error-এর তালিকা এত ছোট, কারণ ভাগটি করা হয়েছে **কী করতে হবে** তা দেখে, কেন হলো তা দেখে নয়। Provider-এর error code থাকে ডজন ডজন, কিন্তু checkout-এর হাতে কাজ মোটে কয়েকটি: অন্য card চাওয়া, একটু অপেক্ষা করা, কিংবা আসলে কী হলো তা জেনে নেওয়া। API key ভুল হলে এর কোনোটিই খাটে না। সেটি আমাদের bug, তাই চাপা না দিয়ে সোজা fail করতে দিন, যেন কেউ খবর পায়।",
          ),
        },
      ],
    },
    {
      id: "adapters",
      title: text("One adapter per provider", "প্রতি provider-এর জন্য একটি adapter"),
      blocks: [
        translation,
        {
          type: "code",
          language: "python",
          title: text("Alpha: whole numbers and exceptions", "Alpha: পূর্ণসংখ্যা আর exception"),
          code: `class AlphaGateway:
    REASONS = {"insufficient_funds": "no-funds", "expired_card": "expired"}

    def __init__(self, sdk):
        self._sdk = sdk

    def charge(self, amount: Money, token: str, key: str) -> Payment:
        try:
            result = self._sdk.create_charge(
                amount=amount.minor,
                currency=amount.currency.lower(),
                source=token,
                idempotency_key=key,
            )
        except AlphaCardError as error:
            raise Declined(self.REASONS.get(error.code, "other")) from error
        except AlphaBusy as error:
            raise TryAgainLater() from error
        except AlphaTimeout as error:
            raise OutcomeUnknown() from error
        return Payment("alpha", result.id, amount)`,
        },
        {
          type: "code",
          language: "python",
          title: text("Beta: decimal strings and status words", "Beta: দশমিক string আর status"),
          code: `from decimal import Decimal

OUR_DIGITS = {"JPY": 0}                       # every other currency here: 2
BETA_DIGITS = {"JPY": 0, "HUF": 0, "TWD": 0}  # from Beta's own currency page

def beta_value(amount: Money) -> str:
    value = Decimal(amount.minor).scaleb(-OUR_DIGITS.get(amount.currency, 2))
    digits = BETA_DIGITS.get(amount.currency, 2)
    if value != round(value, digits):
        raise ValueError(f"Beta cannot charge {value} {amount.currency}")
    return f"{value:.{digits}f}"

class BetaGateway:
    REASONS = {"FUNDS_LOW": "no-funds", "CARD_EXPIRED": "expired"}

    def __init__(self, sdk):
        self._sdk = sdk

    def charge(self, amount: Money, token: str, key: str) -> Payment:
        money = {"value": beta_value(amount), "code": amount.currency}
        try:
            reply = self._sdk.executePayment(money, token, requestId=key)
        except (ConnectionError, TimeoutError) as error:
            raise OutcomeUnknown() from error
        if reply["status"] == "DENIED":
            raise Declined(self.REASONS.get(reply["why"], "other"))
        if reply["status"] == "THROTTLED":
            raise TryAgainLater()
        if reply["status"] != "DONE":  # a status we have never seen
            raise OutcomeUnknown()
        return Payment("beta", reply["txn"], amount)`,
        },
        {
          type: "text",
          text: text(
            "Alpha and Beta are invented, but this difference is not. Stripe expects an integer in the smallest unit: `1000` for 10 US dollars, `500` for 500 yen, and forint charges with two decimals. PayPal's API takes the amount as a string, and rejects decimals for yen, forints and Taiwan dollars. “How many digits does this currency have?” therefore has a different answer per provider, and it belongs in the adapter.",
            "Alpha আর Beta বানানো নাম, কিন্তু তফাতটি বাস্তব। Stripe চায় সবচেয়ে ছোট এককের পূর্ণসংখ্যা: 10 US dollar-এর জন্য `1000`, 500 yen-এর জন্য `500`, আর forint নেওয়ার সময় দুই ঘর দশমিক ধরে। PayPal-এর API টাকার অঙ্ক নেয় string হিসেবে, আর yen, forint ও Taiwan dollar-এ দশমিক দিলে error দেয়। তাই “এই currency-তে দশমিকের পরে কয় ঘর?” প্রশ্নের উত্তর provider ভেদে আলাদা। উত্তরটি রাখার জায়গা adapter।",
          ),
        },
      ],
    },
    {
      id: "leaks",
      title: text("What must not leak through", "যা সীমানা পেরোতে দেবেন না"),
      blocks: [
        {
          type: "table",
          caption: text("Common leaks and what to pass instead", "যা প্রায়ই বেরিয়ে আসে, আর তার বদলে কী দেবেন"),
          headers: [text("Leak", "কী বেরোয়"), text("What goes wrong", "তাতে সমস্যা কী"), text("Instead", "তার বদলে")],
          rows: [
            [
              text("SDK classes in parameters or results", "Parameter বা result-এ SDK-র class"),
              text("An SDK upgrade reaches every file that imports them.", "SDK upgrade করলেই যত file সেগুলো import করে, সব জায়গায় হাত দিতে হয়।"),
              text("`Money` and `Payment`", "`Money` আর `Payment`"),
            ],
            [
              text("Provider exceptions", "Provider-এর exception"),
              text("Checkout catches Alpha's error and misses Beta's.", "Checkout Alpha-র error ধরে, Beta-রটি ধরা পড়ে না।"),
              text("Our three errors, with the original as the cause for the logs", "আমাদের তিনটি error। আসলটি cause হিসেবে log-এ থাকুক"),
            ],
            [
              text("Status strings such as `DONE`", "`DONE`-এর মতো status string"),
              text("They end up in your database and in `if` statements everywhere.", "Database-এ ঢুকে পড়ে, আর চারদিকের `if`-এ ছড়িয়ে যায়।"),
              text("Our own small set of states", "আমাদের নিজের অল্প কয়েকটি state"),
            ],
            [
              text("Provider ids used as our order or payment id", "Provider-এর id-কেই আমাদের order বা payment id বানানো"),
              text("A second provider has another format, and old rows cannot move.", "দ্বিতীয় provider-এর id-র ধরন আলাদা, আর পুরোনো row সরানোও যায় না।"),
              text("Our id, plus `provider` and `reference` columns", "আমাদের id, পাশে `provider` আর `reference` column"),
            ],
            [
              text("Raw webhook payloads", "Webhook-এর কাঁচা payload"),
              text("Order code starts parsing Alpha's JSON.", "Order-এর code-কে বসে Alpha-র JSON parse করতে হয়।"),
              text("An endpoint per provider that checks the signature and emits our event", "প্রতি provider-এর আলাদা endpoint, যা signature মিলিয়ে আমাদের event পাঠায়"),
            ],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("Card data stays out completely", "Card-এর তথ্য একেবারেই ঢুকবে না"),
          text: text(
            "Let the browser send the card number straight to the provider, so that you only receive a token. Never accept, store or log the number or the security code, not even in a debug log of an SDK request. The token itself is tied to one provider: a customer's saved card at Alpha cannot be charged through Beta.",
            "Card number browser থেকে সরাসরি provider-এর কাছে যেতে দিন, আপনার হাতে আসুক শুধু একটি token। Card number বা security code কখনও নেবেন না, জমাবেন না, log-ও করবেন না, SDK request-এর debug log-এও নয়। আর token-টি একজন provider-এরই: Alpha-তে save করা card দিয়ে Beta-র মাধ্যমে টাকা নেওয়া যায় না।",
          ),
        },
      ],
    },
    {
      id: "once",
      title: text("Charge once, even after a timeout", "Timeout হলেও টাকা কাটবে একবারই"),
      blocks: [
        {
          type: "text",
          text: text(
            "The `key` parameter is an **idempotency key**: a unique value we create and save for each payment attempt before calling. If the reply is lost, we repeat the call with the same key, and the provider recognizes it instead of charging again. Two limits matter. Providers forget old keys, and a key means nothing to the other provider. So after `OutcomeUnknown`, never fall back to Beta until you know what Alpha did.",
            "`key` parameter-টি হলো **idempotency key**: প্রতিটি payment-এর চেষ্টার জন্য আমাদের বানানো একটি আলাদা মান, call করার আগেই যা save করে রাখি। উত্তর হারিয়ে গেলে একই key দিয়ে আবার call করি। Provider তখন চিনে ফেলে, দ্বিতীয়বার টাকা কাটে না। দুটি সীমা মাথায় রাখুন। পুরোনো key provider একসময় ভুলে যায়, আর এক provider-এর key অন্যজনের কাছে অর্থহীন। তাই `OutcomeUnknown` পেলে Alpha কী করেছে না জেনে Beta-র দিকে যাবেন না।",
          ),
        },
      ],
    },
    {
      id: "contract",
      title: text("Prove that both adapters behave the same", "দুই adapter একই রকম চলে তো?"),
      blocks: [
        {
          type: "code",
          language: "python",
          title: text("One contract, run against each adapter", "একই contract, দুই adapter-এর জন্যই"),
          code: `def check_contract(gateway: PaymentGateway):
    price = Money(100000, "HUF")
    first = gateway.charge(price, "tok_ok", key="order-7")
    second = gateway.charge(price, "tok_ok", key="order-7")
    assert first == second  # same key, one payment

    try:
        gateway.charge(price, "tok_no_funds", key="order-8")
    except Declined as error:
        assert error.reason == "no-funds"
    else:
        raise AssertionError("a declined card must not look paid")`,
        },
        {
          type: "text",
          text: text(
            "Run it on every build with a fake SDK, and regularly against each provider's sandbox, because a fake only repeats what you believed about the SDK. Checkout's own tests need neither. They use a fake `PaymentGateway`.",
            "প্রতিটি build-এ এটি চালান নকল SDK দিয়ে, আর নিয়মিত বিরতিতে provider-এর sandbox-এর সঙ্গেও। কারণ নকল SDK কেবল আপনার ধারণাটুকুই ফিরিয়ে বলে। Checkout-এর নিজের test-এ এ দুটির কোনোটিই লাগে না, সেখানে একটি নকল `PaymentGateway` থাকলেই চলে।",
          ),
        },
      ],
    },
    {
      id: "limits",
      title: text("Where the abstraction stops", "Abstraction যেখানে গিয়ে থামে"),
      blocks: [
        {
          type: "text",
          text: text(
            "Suppose only Beta offers payment in installments. Adding `installments` to `charge` makes Alpha lie or throw. Hiding the feature gives up something you pay for. I would give it a separate interface, `InstallmentPlans`, that only `BetaGateway` implements, and let the screen show the option when it is available. An `options` dictionary passed through to the SDK is the worst choice, because it is a leak with a neutral name.",
            "ধরুন, কিস্তিতে টাকা নেওয়ার সুবিধা আছে শুধু Beta-র। `charge`-এ `installments` যোগ করলে Alpha-কে হয় মিথ্যা বলতে হবে, নয় exception throw করতে হবে। আবার সুবিধাটি লুকিয়ে রাখলে যে জিনিসের দাম দিচ্ছেন তা কাজে লাগছে না। আমি এর জন্য আলাদা একটি interface রাখব, `InstallmentPlans`, যা implement করবে কেবল `BetaGateway`। সুবিধাটি থাকলে তবেই screen-এ option দেখা যাবে। সবচেয়ে খারাপ উপায় হলো `options` নামে একটি dictionary সোজা SDK পর্যন্ত পাঠিয়ে দেওয়া। নামটি নিরীহ, কিন্তু আসলে সেটিও একটি leak।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "The application owns the interface and its vocabulary. Adapters do the translating, in both directions.",
      "Interface আর তার ভাষা দুটিরই মালিক application। দুই দিকের অনুবাদ করে adapter।",
    ),
    text(
      "Group errors by what the caller will do next: ask the customer, wait, or check what happened.",
      "Error ভাগ করুন caller এরপর কী করবে তা ভেবে: customer-কে বলা, অপেক্ষা করা, নাকি কী ঘটেছে খোঁজ নেওয়া।",
    ),
    text(
      "Keep money as whole minor units plus a currency, and let each adapter apply its provider's digits.",
      "টাকা রাখুন ছোট এককের পূর্ণসংখ্যায়, সঙ্গে currency। দশমিকের কয় ঘর লাগবে, সে হিসাব করুক প্রতিটি adapter নিজে।",
    ),
    text(
      "If a second provider would force a change in checkout code, something has leaked.",
      "নতুন provider আনতে গিয়ে checkout-এর code বদলাতে হলে বুঝবেন, provider-এর কিছু একটা কোথাও সীমানা পেরিয়ে গেছে।",
    ),
  ],
  references: cite("stripe-errors", "stripe-zero-decimal", "paypal-amount", "fowler-gateway", "rg-adapter", "paypal-orders-spec"),
};
