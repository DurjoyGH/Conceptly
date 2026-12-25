import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, text, trace, type ClassSpecs, type NamedMarks } from "../builders";

/** Where each extracted class appears, in the order the pieces leave `OrderManager`. */
const PARTS: ClassSpecs = {
  prices: { name: "PriceCalculator", at: [0, 2], methods: ["totalFor()"] },
  rules: { name: "OrderValidator", at: [0, 1], methods: ["check()"] },
  invoices: { name: "InvoiceWriter", at: [1, 2], methods: ["write()"] },
  mails: { name: "OrderMailer", at: [2, 1], methods: ["confirm()"] },
  orders: { name: "OrderRepository", type: "interface", at: [2, 2], methods: ["save()"] },
};
type PartId = "prices" | "rules" | "invoices" | "mails" | "orders";
const INSIDE: [PartId, string][] = [
  ["rules", "validate()"],
  ["prices", "price()"],
  ["orders", "saveSql()"],
  ["invoices", "invoice()"],
  ["mails", "email()"],
];

/** `OrderManager` keeps every method whose part has not been extracted yet. */
function step(extracted: PartId[], marks: NamedMarks) {
  const left = INSIDE.filter(([id]) => !extracted.includes(id)).map(([, method]) => method);
  const specs: ClassSpecs = {
    checkout: { name: "CheckoutPage", at: [0.5, 0] },
    admin: { name: "AdminPage", at: [1.5, 0] },
    manager: { name: "OrderManager", at: [1, 1], methods: left.length === 5 ? left : ["place()", ...left] },
    ...Object.fromEntries(extracted.map((id) => [id, PARTS[id]])),
  };
  const links = ["checkout depends manager", "admin depends manager", ...extracted.map((id) => `manager depends ${id}`)];
  return [classes(specs, links, marks)];
}

const CALLERS = ["checkout>manager", "admin>manager"];

const shrinking = trace(
  text("OrderManager gets smaller, its callers do not notice", "OrderManager ছোট হচ্ছে, caller-দের কিছু বদলাতে হচ্ছে না"),
  {
    active: text("Moved in this step", "এই ধাপে সরানো হলো"),
    window: text("Protected by characterization tests", "Characterization test দিয়ে ঘেরা"),
    done: text("Already moved, with tests of its own", "আগেই সরানো, নিজের test আছে"),
    warn: text("Risky to change now", "এখন হাত দেওয়া ঝুঁকির"),
  },
  [
    {
      id: "shrink",
      label: text("Step by step", "ধাপে ধাপে"),
      frames: [
        frame(
          text("Everything in one class", "সব এক class-এ"),
          text(
            "Five jobs share the same fields and the same file. A change to the email text can break a price, and no test would tell you.",
            "পাঁচটি কাজ, অথচ field আর file একটাই। Email-এর লেখা বদলাতে গিয়ে দাম ভুল হয়ে যেতে পারে, আর কোনো test তা ধরবে না।",
          ),
          step([], { warn: ["manager"] }),
        ),
        frame(
          text("Pin down what callers see", "Caller যা পায়, আগে তা test-এ ধরে রাখা"),
          text(
            "Tests now run whole orders through the public method and record the result. Nothing has moved yet.",
            "Test এখন public method দিয়ে আস্ত order পাঠায় আর কী ফল এলো তা লিখে রাখে। কোনো code এখনও সরেনি।",
          ),
          step([], { window: CALLERS }),
        ),
        frame(
          text("Pricing leaves first", "প্রথমে বেরোল দাম হিসাব"),
          text(
            "Pricing takes an order and returns a number. It needs no database, so it is easy to move and easy to test.",
            "দাম হিসাবে ঢোকে একটি order, বেরোয় একটি সংখ্যা। Database লাগে না, তাই সরানোও সহজ, test করাও সহজ।",
          ),
          step(["prices"], { window: CALLERS, active: ["prices", "manager>prices"] }),
        ),
        frame(
          text("Validation follows", "তারপর validation"),
          text(
            "The same kind of code, the same kind of step: one small merge. Both pages still call `OrderManager`.",
            "একই ধরনের code, একই ধরনের ধাপ: ছোট একটি merge। Page দুটি এখনও `OrderManager`-কেই call করছে।",
          ),
          step(["prices", "rules"], { window: CALLERS, active: ["rules", "manager>rules"], done: ["prices"] }),
        ),
        frame(
          text("A feature picks the next piece", "পরের টুকরো ঠিক করে দিল feature"),
          text(
            "Product asks for a new tax line on invoices. The invoice code moves out first, and the feature is then written in `InvoiceWriter`.",
            "Invoice-এ নতুন একটি tax-এর লাইন চাই। আগে invoice-এর code বাইরে এলো, তারপর feature-টি লেখা হলো `InvoiceWriter`-এ।",
          ),
          step(["prices", "rules", "invoices"], {
            window: CALLERS,
            active: ["invoices", "manager>invoices"],
            done: ["prices", "rules"],
          }),
        ),
        frame(
          text("Side effects go last", "বাইরের জগতের কাজ সবার শেষে"),
          text(
            "Email and database code get their own classes. `OrderRepository` is an interface, so the old SQL and a newer version can live side by side.",
            "Email আর database-এর code পেল নিজের class। `OrderRepository` একটি interface, তাই পুরোনো SQL আর নতুন version পাশাপাশি থাকতে পারে।",
          ),
          step(["prices", "rules", "invoices", "mails", "orders"], {
            window: CALLERS,
            active: ["mails", "orders", "manager>mails", "manager>orders"],
            done: ["prices", "rules", "invoices"],
          }),
        ),
        frame(
          text("What remains is a facade", "যা রইল, তা একটি facade"),
          text(
            "`place()` only lists the steps in order. Neither page was edited at any point, and every step in between could be released.",
            "`place()` এখন শুধু পরপর ধাপগুলো বলে দেয়। Page দুটিতে একবারও হাত পড়েনি, আর মাঝের যেকোনো ধাপেই release করা যেত।",
          ),
          step(["prices", "rules", "invoices", "mails", "orders"], {
            window: ["manager", ...CALLERS],
            done: ["prices", "rules", "invoices", "mails", "orders"],
          }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "I would not rewrite it, and I would not stop feature work. First I would add characterization tests around the public methods, so that we know what the class does today. Then I would move one responsibility at a time into its own class, starting with code that has no side effects, such as pricing and validation. `OrderManager` keeps its public methods and forwards to the new classes, so callers do not change. Every step is a small merge that can be released. The order of the steps follows the features we have to build anyway, and I would stop when the parts that change often are out.",
    "আমি এটি নতুন করে লিখব না, feature-এর কাজও থামাব না। প্রথমে public method-গুলোর চারপাশে characterization test বসাব, যাতে class-টি আজ ঠিক কী করে তা জানা থাকে। তারপর একবারে একটি করে দায়িত্ব আলাদা class-এ সরাব। শুরু করব সেই code দিয়ে যা বাইরের কিছু ছোঁয় না, যেমন দাম হিসাব আর validation। `OrderManager`-এর public method আগের মতোই থাকবে, ভেতরে কাজটি তুলে দেবে নতুন class-এর হাতে, ফলে caller-দের কিছু বদলাতে হবে না। প্রতিটি ধাপ হবে ছোট একটি merge, যা release করা যায়। কোনটির পর কোনটি, তা ঠিক করবে হাতে থাকা feature-গুলো। আর যেসব অংশ ঘন ঘন বদলায় সেগুলো বেরিয়ে এলে আমি থামব।",
  ),
  sections: [
    {
      id: "no-rewrite",
      title: text("Why not one big refactoring branch?", "একটি বড় branch-এ সব সেরে ফেললে হয় না?"),
      blocks: [
        {
          type: "text",
          text: text(
            "A two-month branch that splits `OrderManager` meets every feature merged in those two months. The conflicts fall exactly in the lines you moved, and all the risk arrives on one day. A rewrite is worse, because many of the rules in those 2,000 lines are written down nowhere else.",
            "ধরুন, দুই মাস ধরে আলাদা branch-এ `OrderManager` ভাঙছেন। ওই দুই মাসে যত feature merge হয়েছে, সবগুলোর সঙ্গে শেষে আপনার branch মেলাতে হবে। Conflict হবে ঠিক সেই লাইনগুলোতেই যেগুলো আপনি সরিয়েছেন, আর সব ঝুঁকি এসে পড়বে একই দিনে। নতুন করে লেখা আরও খারাপ, কারণ ওই 2,000 লাইনের ভেতরের অনেক নিয়মই আর কোথাও লেখা নেই।",
          ),
        },
        {
          type: "text",
          text: text(
            "So I would agree on three rules with the team. Every step can be merged within a day or two. The system works after each one. A commit either moves code or changes behavior, never both, so that a reviewer can trust the words “no change in behavior”.",
            "তাই team-এর সঙ্গে তিনটি নিয়ম ঠিক করে নেব। প্রতিটি ধাপ এক-দুই দিনের মধ্যে merge করার মতো হবে। প্রতি ধাপের পরে system চালু থাকবে। আর একটি commit হয় code সরাবে, নয় আচরণ বদলাবে, দুটি একসঙ্গে কখনও নয়। তাহলেই “আচরণ বদলায়নি” কথাটি reviewer বিশ্বাস করতে পারবেন।",
          ),
        },
      ],
    },
    {
      id: "safety-net",
      title: text("First, record what it does today", "সবার আগে, আজ এটি কী করে তা ধরে রাখা"),
      blocks: [
        {
          type: "text",
          text: text(
            "A **characterization test** does not ask what the code should do. It records what the code does, odd cases included. The obstacle is that `place` writes to the database and sends an email. You need a **seam**, a place where a test can replace behavior without editing the code around it. The smallest one is to move those lines into methods that a test can override:",
            "**Characterization test** জিজ্ঞেস করে না code-এর কী করা উচিত। সে লিখে রাখে code এখন কী করে, অদ্ভুত আচরণগুলোসহ। মুশকিল হলো, `place` database-এ লেখে, email-ও পাঠায়। তাই দরকার একটি **seam**, মানে এমন একটি জায়গা যেখানে আশপাশের code না ছুঁয়েই test অন্য আচরণ বসিয়ে দিতে পারে। সবচেয়ে ছোট উপায় হলো ওই লাইনগুলো এমন method-এ তুলে আনা, যা test override করতে পারে:",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("Two seams, and no other change", "দুটি seam, এর বাইরে কিছু বদলায়নি"),
          code: `record Line(long price, int quantity) {}
record Order(String email, String coupon, List<Line> lines) {}

class OrderManager {
    public long place(Order order) {
        if (order.lines().isEmpty()) throw new IllegalArgumentException("empty");
        long total = 0;
        for (Line line : order.lines()) total += line.price() * line.quantity();
        if ("EID10".equals(order.coupon())) total -= total / 10;
        saveSql(order, total);
        email(order.email(), "Your total is " + total);
        return total;
    }

    // These two were inline before. Now a test can replace them.
    protected void saveSql(Order order, long total) { /* 60 lines of JDBC */ }
    protected void email(String to, String body) { /* 40 lines of SMTP */ }
}`,
        },
        {
          type: "code",
          language: "java",
          title: text("The test copies the current output", "আজকের output-ই test-এ টুকে রাখা"),
          code: `class RecordingManager extends OrderManager {
    final List<String> log = new ArrayList<>();
    @Override protected void saveSql(Order order, long total) {
        log.add("save " + total);
    }
    @Override protected void email(String to, String body) {
        log.add(to + ": " + body);
    }
}

class PlaceOrderTest {
    public static void main(String[] args) {
        RecordingManager manager = new RecordingManager();
        List<Line> lines = List.of(new Line(1995, 1));
        manager.place(new Order("rima@example.com", "EID10", lines));

        // 10% of 1995 is 199.5, and today's code takes off only 199.
        List<String> today = List.of(
            "save 1796", "rima@example.com: Your total is 1796");
        if (!manager.log.equals(today)) throw new AssertionError(manager.log);
    }
}`,
        },
        {
          type: "text",
          text: text(
            "Is losing that half a bug? Perhaps. Keep it for now and open a ticket, because someone may depend on it. Do not aim for full coverage of 2,000 lines either. A few dozen varied orders, taken from real data without personal details, usually exercise most of the paths that matter. A coverage report shows which branch of the piece you are about to move is still untested.",
            "ওই অর্ধেকটুকু যে বাদ পড়ে গেল, এটি কি bug? হতে পারে। আপাতত যেমন আছে থাকুক, একটি ticket খুলে রাখুন, কারণ কেউ হয়তো এর ওপরই নির্ভর করে বসে আছে। 2,000 লাইনের পুরোটা test-এ ঢাকার চেষ্টাও করবেন না। আসল data থেকে ব্যক্তিগত তথ্য সরিয়ে নানা রকমের কয়েক ডজন order নিলে জরুরি path-এর বেশির ভাগই সাধারণত চলে আসে। যে টুকরোটি এখন সরাবেন তার কোন branch এখনও test হয়নি, coverage report দেখলেই জানা যাবে।",
          ),
        },
      ],
    },
    {
      id: "extract",
      title: text("Then move one responsibility at a time", "এবার একটি একটি করে দায়িত্ব সরান"),
      blocks: [
        shrinking,
        {
          type: "text",
          text: text(
            "One extraction looks like this. The lines move unchanged, the old class forwards to the new one, and the test above still passes:",
            "একটি extraction দেখতে এরকম। লাইনগুলো হুবহু সরে যায়, পুরোনো class কাজটি নতুন class-কে দিয়ে দেয়, আর উপরের test আগের মতোই pass করে:",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("After the first extraction", "প্রথম extraction-এর পরে"),
          code: `record Line(long price, int quantity) {}
record Order(String email, String coupon, List<Line> lines) {}

class PriceCalculator {
    long totalFor(Order order) {
        long total = 0;
        for (Line line : order.lines()) total += line.price() * line.quantity();
        if ("EID10".equals(order.coupon())) total -= total / 10;
        return total;
    }
}

class OrderManager {
    private final PriceCalculator prices = new PriceCalculator();

    public long place(Order order) {
        if (order.lines().isEmpty()) throw new IllegalArgumentException("empty");
        long total = prices.totalFor(order); // the only new line here
        saveSql(order, total);
        email(order.email(), "Your total is " + total);
        return total;
    }

    protected void saveSql(Order order, long total) { /* unchanged */ }
    protected void email(String to, String body) { /* unchanged */ }
}`,
        },
        {
          type: "table",
          caption: text("A sensible default order", "সাধারণত যে ক্রমে এগোনো ভালো"),
          headers: [text("Piece", "অংশ"), text("When", "কখন"), text("Why", "কেন")],
          rows: [
            [
              text("Pricing, validation", "দাম হিসাব, validation"),
              text("First", "প্রথমে"),
              text("Input in, result out. Tests are fast and a mistake is easy to see.", "Input দিলে ফল আসে, আর কিছু নয়। Test দ্রুত চলে, ভুল হলে সহজে চোখে পড়ে।"),
            ],
            [
              text("Invoices", "Invoice"),
              text("Next", "তারপর"),
              text("Building the document is simple code again. Storing it is not, so keep the two apart.", "Invoice-এর লেখা তৈরি করা আবার সেই সরল code। জমা রাখাটা তা নয়, তাই দুটি আলাদা রাখুন।"),
            ],
            [
              text("Emails, database access", "Email, database-এর কাজ"),
              text("Last", "সবার শেষে"),
              text("Both reach outside the program. A transaction may span several steps, so find where it begins and ends before you move a query, and send emails only after it commits.", "দুটিরই কাজ program-এর বাইরে। একটি transaction কয়েকটি ধাপ জুড়ে থাকতে পারে, তাই query সরানোর আগে দেখে নিন সেটি কোথায় শুরু, কোথায় শেষ। Email পাঠান commit হওয়ার পরেই।"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "Moving code is low risk. **Replacing** it, for example hand-written SQL with a new data layer, is not. For that, put an interface in front of the old version, build the new one behind the same interface, and let a feature flag choose. You can send 1% of orders through the new path and go back without a deployment. For a pure calculation, run both and log differences. Never do that with emails or writes, because they would happen twice. When the new version has won, delete the old one and the flag.",
            "Code শুধু সরানোর ঝুঁকি কম। কিন্তু **বদলে ফেলা**, যেমন হাতে লেখা SQL-এর জায়গায় নতুন data layer আনা, অন্য ব্যাপার। সে ক্ষেত্রে পুরোনো version-এর সামনে একটি interface বসান, নতুনটি বানান একই interface-এর পেছনে, আর কোনটি চলবে তা ঠিক করুক একটি feature flag। শুরুতে মাত্র 1% order নতুন পথে পাঠানো যায়, গোলমাল হলে deploy ছাড়াই ফেরা যায়। নিছক হিসাবের code হলে দুটিই চালিয়ে ফল মিলিয়ে দেখুন, না মিললে log করুন। Email বা database-এ লেখার বেলায় এটি করবেন না, একই কাজ দুবার হয়ে যাবে। নতুনটি ঠিকঠাক চললে পুরোনো version আর flag, দুটিই মুছে ফেলুন।",
          ),
        },
      ],
    },
    {
      id: "with-features",
      title: text("How it fits beside feature work", "Feature-এর কাজের পাশাপাশি কীভাবে চলবে"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Refactor where the next feature goes.** If the sprint needs a new discount, extract pricing first, merge that, then add the discount to `PriceCalculator`. The feature pays for the cleanup.",
              "**পরের feature যেখানে, refactoring-ও সেখানে।** এই sprint-এ নতুন discount লাগলে আগে দাম হিসাবের code আলাদা করুন, merge করুন, তারপর `PriceCalculator`-এ discount যোগ করুন। গোছানোর খরচ উঠে আসবে feature থেকেই।",
            ),
            text(
              "**Close the door behind you.** From today, new responsibilities go into new classes. `OrderManager` may get a call to them, but no new logic.",
              "**নতুন করে আর বাড়তে দেবেন না।** আজ থেকে নতুন দায়িত্ব মানে নতুন class। `OrderManager`-এ বড়জোর তার একটি call থাকবে, নতুন কোনো logic নয়।",
            ),
            text(
              "**Announce each move.** Tell the team which methods are leaving, merge the same day, and do not reformat the file on the way.",
              "**সরানোর আগে জানিয়ে দিন।** কোন method যাচ্ছে তা team-কে বলুন, সেদিনই merge করুন, আর সেই ফাঁকে পুরো file-এর format বদলাতে যাবেন না।",
            ),
          ],
        },
      ],
    },
    {
      id: "stop",
      title: text("How to measure it, and when to stop", "কাজ হচ্ছে কি না, আর থামবেন কখন"),
      blocks: [
        {
          type: "text",
          text: text(
            "The line count will fall, but it is not the goal. Watch how many merges per month still touch `OrderManager`, how often they conflict, and how many order bugs reach production. If a pricing change now touches only `PriceCalculator` and its tests, the work is paying off.",
            "লাইনের সংখ্যা কমবে ঠিকই, কিন্তু লক্ষ্য সেটি নয়। বরং দেখুন মাসে কয়টি merge এখনও `OrderManager`-এ হাত দেয়, তাতে কতবার conflict হয়, আর order-এর কয়টি bug production-এ পৌঁছায়। দামের নিয়ম বদলাতে গিয়ে যদি শুধু `PriceCalculator` আর তার test-এ হাত দিতে হয়, তাহলে বুঝবেন পরিশ্রম কাজে লাগছে।",
          ),
        },
        {
          type: "text",
          text: text(
            "Stop when the parts that change often are out and `place` reads like a list of steps. A dusty 200-line export that nobody has edited for three years can stay where it is. The thin `OrderManager` can stay too. A facade that callers like is not a problem, and forcing every caller to move costs effort and gains nothing.",
            "যেসব অংশ ঘন ঘন বদলায় সেগুলো বেরিয়ে এলে, আর `place` পড়তে ধাপের তালিকার মতো লাগলে থামুন। ২০০ লাইনের যে পুরোনো export-এ তিন বছর কেউ হাত দেয়নি, সেটি যেখানে আছে থাকুক। হালকা হয়ে যাওয়া `OrderManager`-ও থাকতে পারে। Caller-দের যে facade-এ সুবিধা হচ্ছে, তা কোনো সমস্যা নয়। শুধু নিয়মরক্ষার জন্য সব caller বদলালে খাটুনি বাড়ে, লাভ হয় না।",
          ),
        },
        {
          type: "note",
          tone: "warning",
          title: text("Splitting can go wrong too", "ভাঙতে গিয়েও ভুল হয়"),
          text: text(
            "If `PriceCalculator` needs `OrderManager` back, or five new classes pass the same ten fields around, you have cut in the wrong place. Dependencies should point one way, from the facade to the parts. Merging two classes again is a normal correction.",
            "`PriceCalculator`-এর যদি আবার `OrderManager`-কেই দরকার হয়, কিংবা পাঁচটি নতুন class একই দশটি field একে অন্যকে দিতে থাকে, তাহলে কাটা হয়েছে ভুল জায়গায়। Dependency যাবে একদিকেই, facade থেকে অংশগুলোর দিকে। দুটি class আবার জুড়ে দেওয়া দোষের কিছু নয়, এটিও স্বাভাবিক সংশোধন।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Tests around the public methods come first. They record today's behavior, not the ideal one.",
      "আগে test, public method-এর চারপাশে। তাতে লেখা থাকে code আজ কী করে, কী করা উচিত তা নয়।",
    ),
    text(
      "Move one responsibility per merge and keep `OrderManager` as the entrance, so callers stay untouched.",
      "এক merge-এ একটি দায়িত্ব সরান। Caller-রা আগের মতোই `OrderManager`-কে call করুক, তাহলে তাদের code বদলাতে হয় না।",
    ),
    text(
      "Start with code that has no side effects. Leave the database for last and respect its transactions.",
      "শুরু করুন side effect নেই এমন code দিয়ে। Database রাখুন শেষে, আর transaction যেন মাঝখান থেকে না কাটে।",
    ),
    text(
      "Let upcoming features choose the next piece, and stop when the frequently changed parts are out.",
      "পরের টুকরো বাছতে দিন সামনের feature-কে। ঘন ঘন বদলানো অংশগুলো বেরিয়ে এলে থামুন।",
    ),
  ],
  references: cite("fowler-legacy-seam", "rg-extract-class", "fowler-branch-abstraction", "ms-strangler", "fowler-feature-toggles"),
};
