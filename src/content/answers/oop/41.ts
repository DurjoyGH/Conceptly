import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, frame, map, text, trace, vars, type Marks } from "../builders";

interface Run {
  steps: string[];
  marks: Marks;
  paid: boolean;
  /** What the orders table holds for this order. */
  row: "none" | "PENDING";
  log: [string, string][];
  /** Names below the steps that changed now. */
  changed?: string[];
}

const NONE = text("none", "নেই");
const YES_NO = { true: text("yes", "হ্যাঁ"), false: text("no", "না") };

function run({ steps, marks, paid, row, log, changed = [] }: Run): PanelInput[] {
  return [
    array(steps, { marks, showIndex: false }),
    vars({ charged: YES_NO[`${paid}`], order: row === "none" ? NONE : row }, changed),
    map("Log", log, changed.includes("log") ? { active: [log[log.length - 1][0]] } : {}),
  ];
}

const BEFORE = ["charge", "save", "confirm"];
const AFTER = ["save", "charge", "confirm"];

const placing = trace(
  text("Order 17, and a dependency that fails", "Order 17, আর মাঝপথে একটি ব্যর্থতা"),
  {
    active: text("Running now, or changed in this step", "এখন চলছে, বা এই ধাপে বদলাল"),
    done: text("Finished", "শেষ হয়েছে"),
    warn: text("Failed, or wrong", "ব্যর্থ বা ভুল"),
    muted: text("Never reached", "এ পর্যন্ত পৌঁছায়নি"),
  },
  [
    {
      id: "before",
      label: text("As found in the review", "Review-তে যেমন ছিল"),
      frames: [
        frame(
          text("The customer is charged", "Customer-এর টাকা কাটা হলো"),
          text("The first step works. Real money has moved.", "প্রথম ধাপ ঠিকঠাক চলল। আসল টাকা হাতবদল হয়ে গেছে।"),
          run({ steps: BEFORE, marks: { active: [0] }, paid: true, row: "none", log: [], changed: ["charged"] }),
        ),
        frame(
          text("Saving the order throws", "Order save করতে গিয়ে exception"),
          text(
            "The database connection times out. The exception object knows its type, its message and the exact line.",
            "Database connection-এ timeout। কী ধরনের সমস্যা, কী message, ঠিক কোন লাইনে, সবই লেখা আছে exception object-টিতে।",
          ),
          run({ steps: BEFORE, marks: { done: [0], warn: [1] }, paid: true, row: "none", log: [] }),
          "error",
        ),
        frame(
          text("The block throws that knowledge away", "Block সব তথ্য ফেলে দিল"),
          text(
            "It catches everything and logs two words. No type, no order number, no stack trace.",
            "সবকিছু ধরে নিয়ে সে log-এ লিখল মাত্র দুটি শব্দ। না আছে ধরন, না order-এর নম্বর, না stack trace।",
          ),
          run({ steps: BEFORE, marks: { done: [0], warn: [1] }, paid: true, row: "none", log: [["ERROR", "error occurred"]], changed: ["log"] }),
          "error",
        ),
        frame(
          text("Then it continues", "তারপর যেন কিছুই হয়নি"),
          text(
            "The customer reads “Order confirmed”. The money is gone, the order does not exist, and nobody has been told.",
            "Customer দেখলেন “Order confirmed”। টাকা কাটা গেছে, order-এর কোনো অস্তিত্ব নেই, আর কেউ কিছু জানেও না।",
          ),
          run({ steps: BEFORE, marks: { done: [0], warn: [1, 2] }, paid: true, row: "none", log: [["ERROR", "error occurred"]] }),
          "error",
        ),
      ],
    },
    {
      id: "after",
      label: text("After the rewrite", "নতুন করে লেখার পর"),
      frames: [
        frame(
          text("The order is saved first", "আগে order save হলো"),
          text(
            "The row is `PENDING`. Whatever happens next, there is a record of what we were trying to do.",
            "Row-টির অবস্থা `PENDING`। এরপর যা-ই ঘটুক, আমরা কী করতে যাচ্ছিলাম তার একটি প্রমাণ রইল।",
          ),
          run({ steps: AFTER, marks: { active: [0] }, paid: false, row: "PENDING", log: [], changed: ["order"] }),
        ),
        frame(
          text("The payment service is down", "Payment service বন্ধ"),
          text(
            "Charging throws `PaymentUnavailable`. The method cannot solve this, so it stops here. The confirmation is never reached.",
            "টাকা কাটতে গিয়ে এল `PaymentUnavailable`। এর সমাধান এই method-এর হাতে নেই, তাই কাজ এখানেই থামল। Confirm পর্যন্ত যাওয়াই হলো না।",
          ),
          run({ steps: AFTER, marks: { done: [0], warn: [1], muted: [2] }, paid: false, row: "PENDING", log: [] }),
          "error",
        ),
        frame(
          text("The boundary writes one useful entry", "সীমানায় লেখা হলো কাজের একটি entry"),
          text(
            "The exception arrives with its cause attached. One place logs it with the request id and the stack trace, and the customer sees an honest message.",
            "Exception পৌঁছাল মূল কারণটি সঙ্গে নিয়েই। এক জায়গায় request id আর stack trace-সহ log হলো, customer-ও সত্যি কথাটিই জানলেন।",
          ),
          run({
            steps: AFTER,
            marks: { done: [0], warn: [1], muted: [2] },
            paid: false,
            row: "PENDING",
            log: [
              ["request", "req-81"],
              ["OrderFailed", "order 17"],
              ["cause", "timeout"],
            ],
            changed: ["log"],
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
    "This block turns every failure into a success. The caller believes the work was done, the data may be half written, and the log does not say what failed, where, or for which order. It also hides programming bugs and swallows cancellation. I would rewrite it around one question: what can this method really do about the failure? Catch only the specific exceptions it can handle, let everything else go up, and when you add context, keep the original exception as the cause. One handler at the edge of the application then logs it once, with the stack trace, and reports the failure. Catching everything is right only at such a boundary, or around independent jobs where one failure must not stop the others.",
    "এই block-এর কারণে প্রতিটি ব্যর্থতা সাফল্য বলে মনে হয়। Caller ভাবে কাজ হয়ে গেছে, অথচ data হয়তো অর্ধেক লেখা। Log দেখেও বোঝার উপায় নেই কী ভাঙল, কোথায়, কোন order-এ। Code-এর bug-ও এতে চাপা পড়ে, কাজ বাতিল করার সংকেতও হারিয়ে যায়। নতুন করে লেখার সময় একটি প্রশ্ন ধরে এগোব: এই ব্যর্থতা নিয়ে method-টি সত্যিই কী করতে পারে? যে নির্দিষ্ট exception সামলাতে পারে শুধু সেটি catch করবে, বাকি সব উপরে যাবে। বাড়তি তথ্য জুড়তে হলে মূল exception থাকবে cause হিসেবে। এরপর application-এর সীমানায় একটি handler stack trace-সহ একবার log করবে আর জানাবে যে কাজটি হয়নি। সবকিছু catch করা মানায় কেবল ওই সীমানায়, কিংবা এমন আলাদা আলাদা কাজে, যেখানে একটির ব্যর্থতায় বাকিগুলো থামা চলে না।",
  ),
  sections: [
    {
      id: "damage",
      title: text("What goes wrong", "কী কী সমস্যা হয়"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("The block from the review", "Review-তে পাওয়া block-টি"),
          code: `record Order(long id, BigDecimal total) {}

interface Payments {
    void charge(long orderId, BigDecimal amount) throws InterruptedException;
}

interface Orders {
    void save(Order order);
    void markPaid(long orderId);
    void cancel(long orderId);
}

class OrderService {
    private static final System.Logger LOG = System.getLogger("orders");
    private final Payments payments;
    private final Orders orders;

    OrderService(Payments payments, Orders orders) {
        this.payments = payments;
        this.orders = orders;
    }

    String place(Order order) {
        try {
            payments.charge(order.id(), order.total());
            orders.save(order);
        } catch (Exception e) {
            LOG.log(System.Logger.Level.ERROR, "error occurred");
        }
        return "Order confirmed"; // reached after a failure too
    }
}`,
        },
        placing,
        {
          type: "list",
          items: [
            text(
              "**The cause is lost.** The variable `e` is never used, so the type, the message and the stack trace are gone.",
              "**মূল কারণ হারিয়ে যায়।** `e` কোথাও ব্যবহারই হয়নি। তাই exception-এর ধরন, message আর stack trace, কোনোটিই আর নেই।",
            ),
            text(
              "**A false success.** The caller cannot react to a failure it never hears about: no retry, no refund, no alert.",
              "**মিথ্যা সাফল্য।** ব্যর্থতার খবর না পেলে caller কিছুই করতে পারে না। Retry হয় না, refund হয় না, কোনো alert-ও যায় না।",
            ),
            text(
              "**Half-finished work.** Later code continues with data that breaks its assumptions, and the crash comes far from the cause.",
              "**আধা শেষ কাজ।** পরের code এমন data নিয়ে এগোয়, যা থাকার কথা নয়। শেষে crash হয় আসল কারণ থেকে অনেক দূরে।",
            ),
            text(
              "**Money moves twice.** A customer who finds no order simply pays again.",
              "**একই টাকা দুবার কাটা।** Order খুঁজে না পেয়ে customer আবার টাকা দেন।",
            ),
            text(
              "**Bugs look like bad luck.** A `NullPointerException` from a coding mistake leaves the same line in the log as a network timeout.",
              "**Bug-কে দুর্ঘটনা মনে হয়।** Code-এর ভুলে হওয়া `NullPointerException` আর network timeout, দুটির জন্যই log-এ লাইন একই।",
            ),
            text(
              "**Cancellation is ignored.** Here `Exception` includes `InterruptedException`, which asks the thread to stop. The shutdown request vanishes.",
              "**থামার সংকেত উপেক্ষা।** এখানে `Exception`-এর মধ্যে `InterruptedException`-ও পড়ে, যার মানে thread-কে থামতে বলা হচ্ছে। সেই অনুরোধ এখানেই হারিয়ে যায়।",
            ),
          ],
        },
      ],
    },
    {
      id: "rewrite",
      title: text("How I would rewrite it", "যেভাবে নতুন করে লিখব"),
      blocks: [
        {
          type: "text",
          text: text(
            "In the review I would first ask the author: which failures did you expect here, and what should the customer see for each? The answers become the catch blocks.",
            "Review-তে লেখককে আগে জিজ্ঞেস করব: এখানে কোন কোন ব্যর্থতা হতে পারে বলে ভেবেছিলেন, আর প্রতিটিতে customer কী দেখবেন? উত্তরগুলোই হবে catch block।",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("Handle what you can, pass on the rest", "যা পারেন সামলান, বাকিটা উপরে পাঠান"),
          code: `class PaymentDeclined extends RuntimeException {}

class PaymentUnavailable extends RuntimeException {
    PaymentUnavailable(Throwable cause) {
        super(cause);
    }
}

class OrderFailed extends RuntimeException {
    OrderFailed(String message, Throwable cause) {
        super(message, cause);
    }
}

class CarefulOrderService {
    private final Payments payments;
    private final Orders orders;

    CarefulOrderService(Payments payments, Orders orders) {
        this.payments = payments;
        this.orders = orders;
    }

    String place(Order order) throws InterruptedException {
        orders.save(order); // stored as PENDING, before any money moves
        try {
            payments.charge(order.id(), order.total());
        } catch (PaymentDeclined e) { // expected, and we know what to do
            orders.cancel(order.id());
            return "Payment declined, please try another card";
        } catch (PaymentUnavailable e) { // not ours to solve: add context
            throw new OrderFailed("Cannot charge order " + order.id(), e);
        }
        orders.markPaid(order.id());
        return "Order confirmed";
    }
}`,
        },
        {
          type: "list",
          items: [
            text(
              "**A declined card** is an ordinary outcome, although payment libraries often report it as an exception. The method finishes the job by cancelling the order and saying so.",
              "**Card declined হওয়া** স্বাভাবিক ঘটনা, যদিও payment library অনেক সময় এটি exception দিয়েই জানায়। Order বাতিল করে আর সে কথা জানিয়ে method নিজেই ব্যাপারটি মিটিয়ে দেয়।",
            ),
            text(
              "**An unavailable service** goes up, with the order id added and `e` passed on as the cause.",
              "**Service বন্ধ থাকলে** খবর যায় উপরে। সঙ্গে জোড়া হয় order-এর id, আর `e` যায় cause হিসেবে।",
            ),
            text(
              "**Everything else** has no catch block here. A database error or a bug stops the method, as it should.",
              "**বাকি সবকিছুর** জন্য এখানে কোনো catch block নেই। Database error হোক বা bug, method থেমে যাবে, আর সেটিই ঠিক।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "Better catch blocks alone would not have saved the money. That took a change of order: save first, then charge. If the answer to a charge is lost, you cannot know whether it happened, so send the order id as an idempotency key. The payment service then recognizes a repeated request and does not charge again. The same key lets you retry safely when `markPaid` fails after the charge.",
            "শুধু catch block ভালো হলেই টাকার সমস্যা মিটত না। তার জন্য কাজের ক্রম বদলাতে হয়েছে: আগে save, পরে charge। Charge-এর উত্তর মাঝপথে হারিয়ে গেলে জানার উপায় নেই টাকা কাটা হয়েছে কি না। তাই order-এর id পাঠান idempotency key হিসেবে। একই request আবার এলে payment service তখন চিনতে পারবে, দ্বিতীয়বার টাকা কাটবে না। টাকা কাটার পর `markPaid` ব্যর্থ হলেও এই key থাকায় নিরাপদে আবার চেষ্টা করা যায়।",
          ),
        },
      ],
    },
    {
      id: "boundary",
      title: text("One place that catches everything", "সবকিছু ধরার একটিমাত্র জায়গা"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("The outermost layer of the application", "Application-এর সবচেয়ে বাইরের স্তর"),
          code: `class RequestBoundary {
    private static final System.Logger LOG = System.getLogger("requests");

    String handle(String requestId, Callable<String> action) {
        try {
            return action.call();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt(); // keep the stop signal alive
            return "503 Shutting down, please try again";
        } catch (Exception e) {
            String message = "Request " + requestId + " failed";
            LOG.log(System.Logger.Level.ERROR, message, e); // with its stack trace
            return "500 Something went wrong, reference " + requestId;
        }
    }
}`,
        },
        {
          type: "text",
          text: text(
            "This is also a `catch (Exception e)`, yet it does none of the damage above. It logs the exception **object**, so the stack trace and the whole chain of causes are kept, and it returns a failure instead of continuing. Most web frameworks already have a hook for this.",
            "এখানেও `catch (Exception e)` আছে, কিন্তু উপরের কোনো ক্ষতিই এতে হয় না। সে log করে পুরো exception **object**-টি, তাই stack trace আর একের পর এক cause সবই থাকে। আর কাজ চালিয়ে না গিয়ে সে ব্যর্থতাই ফেরত দেয়। বেশির ভাগ web framework-এ এর জন্য আলাদা জায়গা আগে থেকেই আছে।",
          ),
        },
        {
          type: "note",
          tone: "tip",
          title: text("Log once, with context", "Log একবারই, তবে প্রয়োজনীয় তথ্যসহ"),
          text: text(
            "Either handle an exception or pass it on. If every layer logs and rethrows, one failure fills the log five times. Record the operation and the ids that help you find the case, never passwords or card numbers. In C#, rethrow with `throw;`, because `throw ex;` restarts the stack trace.",
            "Exception হয় সামলান, নয় উপরে পাঠান। প্রতিটি স্তর log করে আবার throw করলে একটি ব্যর্থতাই log-এ আসে পাঁচবার। কোন কাজ চলছিল আর কোন id, এটুকু লিখুন, যাতে পরে খুঁজে পান। Password বা card নম্বর কখনও নয়। C#-এ আবার throw করতে লিখুন `throw;`, কারণ `throw ex;` লিখলে stack trace নতুন করে শুরু হয়।",
          ),
        },
      ],
    },
    {
      id: "acceptable",
      title: text("When catching everything is right", "সবকিছু catch করা কখন ঠিক"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**At a boundary:** a request handler, a message consumer, the top of a thread. Nobody above can handle it.",
              "**সীমানায়:** request handler, message consumer বা thread-এর একেবারে শুরুর method। এর উপরে সামলানোর মতো আর কেউ নেই।",
            ),
            text(
              "**Around independent jobs:** when you send 500 invoices, one broken invoice should not stop the other 499. Log each failure with its id, count them, and report the run as failed at the end.",
              "**একটির সঙ্গে আরেকটির সম্পর্ক নেই, এমন কাজে:** ৫০০টি invoice পাঠানোর সময় একটিতে সমস্যা হলে বাকি ৪৯৯টি থামানো ঠিক নয়। প্রতিটি ব্যর্থতা id-সহ log করুন, গুনে রাখুন, আর শেষে জানান যে সব কটি যায়নি।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "Sometimes a failure really may be ignored, such as a missing optional avatar. Then catch that one type and write the reason in a comment. Know your language too: in Python a bare `except:` also catches Ctrl+C, while `except Exception` does not.",
            "কখনও কখনও ব্যর্থতা সত্যিই উপেক্ষা করা যায়, যেমন profile-এর ছবি না থাকা। তখন শুধু ওই ধরনটিই catch করুন, আর কেন উপেক্ষা করছেন তা comment-এ লিখুন। নিজের ভাষার নিয়মও জেনে রাখুন। Python-এ শুধু `except:` লিখলে Ctrl+C-ও ধরা পড়ে, `except Exception` লিখলে পড়ে না।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Catching without handling reports a success that never happened.",
      "না সামলে শুধু catch করা মানে এমন সাফল্যের খবর দেওয়া, যা ঘটেইনি।",
    ),
    text(
      "Catch the specific types you can do something about. Let the rest go up.",
      "যে ধরনের exception নিয়ে কিছু করতে পারেন সেটিই ধরুন, বাকিগুলো উপরে যেতে দিন।",
    ),
    text(
      "Pass the original exception along as the cause, and log the object, not a phrase.",
      "মূল exception-কে cause হিসেবে সঙ্গে রাখুন। Log-এ দু-একটি শব্দ নয়, পুরো object দিন।",
    ),
    text(
      "One catch-all at the edge is good design, as long as it reports the failure.",
      "সীমানায় একটি catch-all থাকা ভালো design, যদি সে ব্যর্থতার কথা জানায়।",
    ),
  ],
  references: cite("ms-exceptions", "java-exceptions-advantages", "cpp-core-guidelines", "google-java-style", "stripe-errors"),
};
