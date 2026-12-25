import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { text } from "../builders";

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Abstraction is about what a caller has to know. Encapsulation is about what a caller cannot touch. In an `EmailSender`, the abstraction is the single operation `send(email)`: sign-up code can use it without knowing what SMTP is. The encapsulation is that the SMTP connection and the password are private, and only the methods of the class use them. Abstraction makes the class easy to use, encapsulation keeps it correct and free to change inside. You can have one without the other, but a good class has both, because the private inside is what allows the simple outside to stay the same.",
    "Abstraction-এর প্রশ্ন হলো, caller-কে কতটুকু জানতে হবে। Encapsulation-এর প্রশ্ন, caller কোন জিনিসে হাত দিতে পারবে না। `EmailSender`-এর কথা ধরুন। এখানে abstraction হলো একটিমাত্র কাজ, `send(email)`। Sign-up-এর code SMTP কী তা না জেনেও এটি ব্যবহার করতে পারে। আর encapsulation হলো এই যে SMTP connection আর password দুটিই private, শুধু class-এর নিজের method এগুলো ছোঁয়। Abstraction class-টিকে ব্যবহার করা সহজ করে, encapsulation তাকে ঠিক রাখে আর ভেতরটা বদলানোর স্বাধীনতা দেয়। একটি ছাড়া অন্যটি থাকতে পারে, তবে ভালো class-এ দুটিই থাকে, কারণ ভেতরটা আড়ালে আছে বলেই বাইরের সহজ চেহারাটা একই রাখা যায়।",
  ),
  sections: [
    {
      id: "two-questions",
      title: text("Two questions about the same class", "একই class নিয়ে দুটি আলাদা প্রশ্ন"),
      blocks: [
        {
          type: "table",
          caption: text("The same `EmailSender`, seen from two sides", "একই `EmailSender`, দুই দিক থেকে দেখা"),
          headers: [text("Compare", "তুলনা"), text("Abstraction", "Abstraction"), text("Encapsulation", "Encapsulation")],
          rows: [
            [
              text("The question", "প্রশ্নটি"),
              text("What is the least a caller must know?", "Caller-কে সবচেয়ে কম কতটুকু জানলে চলে?"),
              text("Who is allowed to touch the inside?", "ভেতরে হাত দেওয়ার অধিকার কার?"),
            ],
            [
              text("In this class", "এই class-এ"),
              text("One method, `send(email)`, in words the business uses", "একটি method, `send(email)`, যার নাম শুনলে যে কেউ বোঝে"),
              text("Private `connection` and `password`, used by the class alone", "Private `connection` আর `password`, ব্যবহার করে শুধু class নিজে"),
            ],
            [
              text("You decide it by", "ঠিক করবেন যেভাবে"),
              text("Choosing operations and leaving details out", "কোন কাজগুলো দেবেন তা বেছে, খুঁটিনাটি বাদ দিয়ে"),
              text("Choosing access levels and guarding changes", "Access level বেছে, আর বদলের পথে পাহারা বসিয়ে"),
            ],
            [
              text("When it is missing", "না থাকলে"),
              text("Every caller has to know how SMTP works", "প্রতিটি caller-কে SMTP কীভাবে কাজ করে তা জানতে হয়"),
              text("Any code can break the sender for everyone", "যেকোনো code একাই সবার জন্য sender-টি নষ্ট করতে পারে"),
            ],
          ],
        },
        {
          type: "analogy",
          scene: "cash-machine",
          title: text("A cash machine", "ATM booth"),
          text: text(
            "You choose an amount and take the notes. You do not know how they are counted, and you cannot reach in and take some yourself. The first is abstraction, the second is encapsulation.",
            "আপনি টাকার অঙ্ক চাপেন, নোট নেন। ভেতরে নোট কীভাবে গোনা হয় তা আপনার জানা নেই, আবার হাত ঢুকিয়ে নিজে নোট তুলে নেবেন সে উপায়ও নেই। প্রথমটি abstraction, দ্বিতীয়টি encapsulation।",
          ),
          pairs: [
            {
              real: text("The customer", "গ্রাহক"),
              concept: text("The calling code", "Caller"),
              why: text("Wants cash, not a lesson on how the machine works.", "তাঁর দরকার টাকা, যন্ত্র কীভাবে চলে সেই পাঠ নয়।"),
            },
            {
              real: text("The screen and keys", "পর্দা আর বোতাম"),
              concept: text("`send(email)`, the abstraction", "`send(email)`, মানে abstraction"),
              why: text("A few choices in the customer's own terms.", "গ্রাহক বোঝেন এমন অল্প কয়েকটি বোতাম।"),
            },
            {
              real: text("The locked safe", "তালা দেওয়া সিন্দুক"),
              concept: text("Private connection and password, the encapsulation", "Private connection আর password, মানে encapsulation"),
              why: text("Only the machine opens it, so the count stays right.", "খোলে শুধু যন্ত্র নিজে, তাই হিসাবও ঠিক থাকে।"),
            },
          ],
          limit: text(
            "The safe keeps thieves out. `private` only keeps other code from depending on the inside or changing it by mistake. A teammate can still open the file and edit the class.",
            "সিন্দুক বানানো হয় চোর ঠেকাতে। `private` ঠেকায় শুধু এটুকু: অন্য code যেন ভেতরের ওপর ভর না করে, ভুল করে বদলে না ফেলে। আপনার সহকর্মী চাইলে file খুলে class-টি বদলাতেই পারেন।",
          ),
        },
      ],
    },
    {
      id: "email-class",
      title: text("Both ideas in one class", "এক class-এ দুটিই"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("A simple outside, a guarded inside", "বাইরেটা সহজ, ভেতরটা সুরক্ষিত"),
          code: `record Email(String to, String subject, String body) {}

class SmtpConnection { // stands in for a real mail library
    SmtpConnection(String host, String password) throws IOException {}
    boolean isAlive() { return true; }
    void deliver(Email email) throws IOException {}
}

class EmailException extends RuntimeException {
    EmailException(String message, Throwable cause) { super(message, cause); }
}

class EmailSender {
    private final String host;
    private final String password;
    private SmtpConnection connection; // opened when first needed

    EmailSender(String host, String password) {
        this.host = host;
        this.password = password;
    }

    public void send(Email email) {
        try {
            openIfNeeded();
            connection.deliver(email);
        } catch (IOException e) {
            throw new EmailException("Could not send to " + email.to(), e);
        }
    }

    private void openIfNeeded() throws IOException {
        if (connection == null || !connection.isAlive()) {
            connection = new SmtpConnection(host, password);
        }
    }
}`,
        },
        {
          type: "list",
          items: [
            text(
              "**Look at `send` for the abstraction.** Its parameter is an `Email`, not a socket or a header. Its failure is an `EmailException`, not an `IOException` from the mail library. No SMTP word reaches the caller.",
              "**Abstraction দেখতে চাইলে `send`-এর দিকে তাকান।** সে নেয় একটি `Email`, socket বা header নয়। ব্যর্থ হলে দেয় `EmailException`, mail library-র `IOException` নয়। SMTP-র কোনো শব্দই caller পর্যন্ত পৌঁছায় না।",
            ),
            text(
              "**Look at `private` for the encapsulation.** The rule “reconnect when the connection is dead” is written once. No other class can swap the connection, close it or read the password.",
              "**Encapsulation দেখতে চাইলে `private` লেখাগুলো দেখুন।** “Connection মরে গেলে নতুন করে খোলো”, এই নিয়মটি একবারই লেখা। অন্য কোনো class connection পাল্টাতে, বন্ধ করতে বা password পড়তে পারে না।",
            ),
          ],
        },
      ],
    },
    {
      id: "one-without-the-other",
      title: text("What each one does when things go wrong", "গোলমাল হলে কোনটি কী কাজে লাগে"),
      blocks: [
        {
          type: "visual",
          component: "flow",
          title: text("One email on its way out", "একটি email-এর যাত্রা"),
          nodes: [
            {
              id: "signup",
              label: text("SignupService", "SignupService"),
              detail: text("A caller. It knows `send(email)` and nothing else about mail.", "একজন caller। Email নিয়ে সে জানে শুধু `send(email)`।"),
              col: 0,
              row: 0,
            },
            {
              id: "report",
              label: text("DailyReport", "DailyReport"),
              detail: text("Another caller. It sends reports from a different mail account.", "আরেকটি caller। সে report পাঠায় অন্য একটি mail account থেকে।"),
              col: 1,
              row: 1,
            },
            {
              id: "sender",
              label: text("EmailSender", "EmailSender"),
              detail: text("Offers `send(email)`. Decides when to open a connection.", "বাইরে দেয় `send(email)`। Connection কখন খুলতে হবে সে নিজেই ঠিক করে।"),
              col: 1,
              row: 0,
            },
            {
              id: "connection",
              label: text("SMTP connection", "SMTP connection"),
              detail: text("An open, logged-in connection. It belongs to the sender.", "খোলা, login করা একটি connection। এর মালিক sender।"),
              col: 2,
              row: 0,
            },
            {
              id: "server",
              label: text("Mail server", "Mail server"),
              detail: text("Accepts the message and tries to pass it on.", "Message গ্রহণ করে সামনে পাঠানোর চেষ্টা করে।"),
              col: 3,
              row: 0,
            },
          ],
          edges: [
            { from: "signup", to: "sender", label: text("send(email)", "send(email)") },
            { from: "report", to: "sender" },
            { from: "sender", to: "connection", label: text("uses", "ব্যবহার করে") },
            { from: "connection", to: "server" },
          ],
          scenarios: [
            {
              id: "stale",
              label: text("The connection died overnight", "রাতে connection কেটে গেছে"),
              steps: [
                {
                  title: text("The caller asks for one thing", "Caller একটিই কাজ চাইল"),
                  text: text(
                    "`SignupService` calls `send(email)`. It has not heard about connections, so it cannot worry about this one.",
                    "`SignupService` call করল `send(email)`। Connection বলে কিছু আছে সে জানেই না, তাই এটি নিয়ে তার ভাবনাও নেই।",
                  ),
                  nodes: ["signup", "sender"],
                  hops: [{ from: "signup", to: "sender" }],
                },
                {
                  title: text("The sender finds it dead", "Sender দেখল connection নেই"),
                  text: text(
                    "`openIfNeeded()` checks before anything is sent and opens a new connection with the private host and password.",
                    "`openIfNeeded()` কিছু পাঠানোর আগেই যাচাই করে, তারপর private host আর password দিয়ে নতুন connection খোলে।",
                  ),
                  nodes: ["sender", "connection"],
                  hops: [{ from: "sender", to: "connection" }],
                },
                {
                  title: text("The message goes out", "Message বেরিয়ে গেল"),
                  text: text("The new connection hands the email to the mail server, which accepts it.", "নতুন connection email-টি mail server-কে দিল, server তা গ্রহণ করল।"),
                  nodes: ["connection", "server"],
                  hops: [{ from: "connection", to: "server" }],
                },
                {
                  title: text("The caller noticed nothing", "Caller কিছুই টের পেল না"),
                  text: text(
                    "`send` returns as on any other day. A whole failure was handled below the line that the abstraction draws.",
                    "`send` রোজকার মতোই শেষ হলো। পুরো ঝামেলাটি মিটে গেল abstraction-এর আড়ালে, class-এর ভেতরেই।",
                  ),
                  nodes: ["sender", "signup"],
                  hops: [{ from: "sender", to: "signup" }],
                  tone: "success",
                },
              ],
            },
            {
              id: "exposed",
              label: text("If the connection were public", "Connection public হলে"),
              steps: [
                {
                  title: text("Another class reaches inside", "আরেক class ভেতরে হাত দিল"),
                  text: text(
                    "`DailyReport` wants its own account, so it replaces the field with its own connection. The compiler has no objection, because the field is public.",
                    "`DailyReport` চায় নিজের account থেকে পাঠাতে। তাই field-টিতে সে নিজের connection বসিয়ে দিল। Field public, compiler-এর আপত্তি করার কিছু নেই।",
                  ),
                  nodes: ["report", "connection"],
                  hops: [{ from: "report", to: "connection" }],
                  payload: "sender.connection = reportConnection;",
                  tone: "error",
                },
                {
                  title: text("The abstraction still looks perfect", "Abstraction দেখতে তখনও নিখুঁত"),
                  text: text(
                    "`SignupService` calls the same simple `send(email)`. The connection is alive, so the sender uses it.",
                    "`SignupService` সেই সহজ `send(email)`-ই call করল। Connection চালু আছে, তাই sender সেটিই কাজে লাগাল।",
                  ),
                  nodes: ["signup", "sender", "connection"],
                  hops: [
                    { from: "signup", to: "sender" },
                    { from: "sender", to: "connection" },
                  ],
                },
                {
                  title: text("Welcome, from the reports account", "স্বাগত বার্তা গেল report-এর account থেকে"),
                  text: text(
                    "New users get their welcome email from the wrong address. The method was easy to use, but nobody guarded the inside.",
                    "নতুন user-রা স্বাগত email পেলেন ভুল ঠিকানা থেকে। Method-টি ব্যবহার করা সহজ ছিল ঠিকই, কিন্তু ভেতরে কোনো পাহারা ছিল না।",
                  ),
                  nodes: ["connection", "server"],
                  hops: [{ from: "connection", to: "server" }],
                  tone: "error",
                },
              ],
            },
          ],
        },
        {
          type: "text",
          text: text(
            "The second scenario has abstraction without encapsulation. The reverse exists too. Imagine a class whose fields are all private, but which makes you call `connect()`, `startTls()`, `login()`, `writeHeader()` and `finish()` in the right order. Its state is well protected, and every caller still has to know SMTP.",
            "দ্বিতীয় ঘটনায় abstraction আছে, encapsulation নেই। উল্টোটাও হয়। এমন একটি class ভাবুন যার সব field private, কিন্তু আপনাকে ঠিক ক্রমে call করতে হয় `connect()`, `startTls()`, `login()`, `writeHeader()` আর `finish()`। তার state ঠিকই সুরক্ষিত, অথচ SMTP না জেনে কারও উপায় নেই।",
          ),
        },
      ],
    },
    {
      id: "judgement",
      title: text("How far to take it", "কতদূর যাবেন"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Do not hide what the caller needs to know.** When `send` returns, a mail server has accepted the message. That does not mean it reached the inbox. It can also be slow. Say both in the documentation, or callers will build on a promise you never made.",
              "**Caller-এর যা জানা দরকার, তা লুকাবেন না।** `send` শেষ হওয়ার মানে একটি mail server message-টি গ্রহণ করেছে। Inbox-এ পৌঁছেছে, এমন কথা নেই। কাজটি ধীরও হতে পারে। দুটি কথাই documentation-এ লিখুন, নইলে যে কথা আপনি দেননি তার ওপর ভরসা করে caller code লিখবে।",
            ),
            text(
              "**You do not need an interface to have an abstraction.** One well-chosen public method is enough. Add an interface when a second implementation is real, such as a provider with an HTTP API, or a fake for tests.",
              "**Abstraction মানেই interface লাগবে, তা নয়।** ভেবেচিন্তে বাছা একটি public method-ই যথেষ্ট। দ্বিতীয় implementation যখন সত্যিই আসবে তখন interface আনুন, যেমন HTTP API দেয় এমন কোনো provider, বা test-এর জন্য একটি fake।",
            ),
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("Books draw the line differently", "সব বইয়ে সীমারেখা এক জায়গায় নয়"),
          text: text(
            "Some tutorials reduce abstraction to interfaces and abstract classes, and encapsulation to getters and setters. Others use encapsulation and information hiding as one word. In an interview, say which meaning you use, then show it on the class. The example convinces more than the definition.",
            "কোনো কোনো tutorial-এ abstraction মানে কেবল interface আর abstract class, আর encapsulation মানে getter ও setter। কেউ কেউ encapsulation আর information hiding-কে একই অর্থে ব্যবহার করেন। Interview-তে আগে বলে নিন আপনি কোন অর্থে বলছেন, তারপর class-টির ওপর দেখান। সংজ্ঞার চেয়ে উদাহরণেই কাজ বেশি হয়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Abstraction: what the caller sees. Encapsulation: what the caller cannot touch.",
      "Abstraction হলো caller যা দেখে। Encapsulation হলো caller যাতে হাত দিতে পারে না।",
    ),
    text(
      "`send(email)` is the abstraction. The private connection and password are the encapsulation.",
      "`send(email)` হলো abstraction। Private connection আর password হলো encapsulation।",
    ),
    text(
      "A simple method on top of public fields is fragile. Private fields under a complicated interface are tiring to use.",
      "সহজ method-এর নিচে public field থাকলে class সহজে ভাঙে। আর field private হলেও ব্যবহারের নিয়ম জটিল হলে caller-এর কষ্ট বাড়ে।",
    ),
    text(
      "Hide details, not facts the caller must act on, such as failure and delay.",
      "খুঁটিনাটি লুকান। কিন্তু ব্যর্থতা বা দেরির মতো যে খবর জেনে caller-কে কিছু করতে হয়, তা নয়।",
    ),
  ],
  references: cite("wiki-parnas", "gfg-abstraction-encapsulation", "ms-abstraction", "ms-architectural-principles"),
};
