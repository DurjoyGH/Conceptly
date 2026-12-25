import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, objects, text, trace, type ClassSpecs, type NamedMarks } from "../builders";

const DIRECT: ClassSpecs = {
  service: { name: "OrderService", at: [0, 0], methods: ["place(orderId)"] },
  smtp: { name: "SmtpSender", at: [0, 1], methods: ["sendReceipt(id)"] },
};
const INVERTED: ClassSpecs = {
  service: DIRECT.service,
  sender: { name: "ReceiptSender", type: "interface", at: [0, 1], methods: ["sendReceipt(id)"] },
  smtp: { ...DIRECT.smtp, at: [0, 2] },
};

const direct = (marks: NamedMarks) => [classes(DIRECT, ["service depends smtp"], marks)];
const inverted = (marks: NamedMarks) => [classes(INVERTED, ["service depends sender", "smtp implements sender"], marks)];

type Sender = { variable: string; type: "SmtpSender" | "FakeSender"; field: string; value: string };
const SMTP: Sender = { variable: "sender", type: "SmtpSender", field: "host", value: '"mail.example.com"' };
const fake = (sent: string): Sender => ({ variable: "fakeSender", type: "FakeSender", field: "sent", value: sent });

/** What the code that does the wiring has built so far. */
function wired(sender: Sender, service: boolean, marks: NamedMarks) {
  return [
    objects(
      {
        variables: [{ name: sender.variable, to: "sender" }, ...(service ? [{ name: "orders", to: "orders" }] : [])],
        objects: [
          ...(service ? [{ id: "orders", type: "OrderService", fields: [{ name: "receipts", to: "sender" }] }] : []),
          { id: "sender", type: sender.type, fields: [{ name: sender.field, value: sender.value }] },
        ],
      },
      marks,
    ),
  ];
}

const threeIdeas = trace(
  text("First the arrows, then the objects", "আগে নির্ভরতার দিক, তারপর object জোড়া লাগানো"),
  {
    active: text("Created or running in this step", "এই ধাপে তৈরি হলো বা চলছে"),
    window: text("The abstraction, or the reference to it", "Abstraction, বা সেখানে যাওয়ার reference"),
    warn: text("Business code tied to a detail", "ব্যবসার code খুঁটিনাটির সঙ্গে বাঁধা"),
  },
  [
    {
      id: "direction",
      label: text("DIP: direction", "DIP: কে কাকে চেনে"),
      frames: [
        frame(
          text("The important class knows the detail", "আসল class-টি খুঁটিনাটি চিনে ফেলেছে"),
          text(
            "`OrderService` holds the business rule, yet its source file names `SmtpSender`. A change of mail technology reaches into order code.",
            "ব্যবসার নিয়ম আছে `OrderService`-এ, অথচ তার source file-এ লেখা `SmtpSender`-এর নাম। Mail পাঠানোর উপায় বদলালে order-এর code-এও হাত পড়ে।",
          ),
          direct({ warn: ["service", "service>smtp"] }),
        ),
        frame(
          text("The arrow at the bottom turns around", "নিচের তিরটি উল্টে গেল"),
          text(
            "The order side now says what it needs: a `ReceiptSender`. `SmtpSender` has to follow it, so the detail depends on the business code.",
            "এবার order-এর দিক থেকেই বলা হলো কী লাগবে: একটি `ReceiptSender`। `SmtpSender`-কে সেটি মেনে চলতে হয়, অর্থাৎ খুঁটিনাটিই এখন নির্ভর করছে ব্যবসার code-এর ওপর।",
          ),
          inverted({ window: ["sender", "service>sender", "smtp>sender"] }),
        ),
        frame(
          text("The call itself did not turn", "Call কিন্তু আগের দিকেই যায়"),
          text(
            "At runtime `OrderService` still ends up in `SmtpSender`. Only the dependency in the source code was inverted.",
            "Program চলার সময় `OrderService` থেকে call আগের মতোই `SmtpSender`-এ পৌঁছায়। উল্টেছে শুধু source code-এর নির্ভরতা।",
          ),
          inverted({ window: ["service>sender"], active: ["service", "smtp", "smtp.sendReceipt(id)"] }),
        ),
      ],
    },
    {
      id: "wiring",
      label: text("DI: by hand", "DI: নিজের হাতে"),
      frames: [
        frame(
          text("main creates the detail", "main আগে sender বানাল"),
          text(
            "`main` is allowed to know concrete classes. It creates the `SmtpSender` with its host name.",
            "Concrete class-এর নাম জানার অনুমতি আছে `main`-এর। Host-এর নাম দিয়ে সে `SmtpSender` বানিয়ে ফেলল।",
          ),
          wired(SMTP, false, { active: ["sender", "sender.host"] }),
        ),
        frame(
          text("main hands it over", "তারপর সেটি হাতে তুলে দিল"),
          text(
            "The constructor of `OrderService` receives the reference. This single step is dependency injection.",
            "`OrderService`-এর constructor reference-টি পেয়ে গেল। Dependency injection বলতে এই একটি ধাপকেই বোঝায়।",
          ),
          wired(SMTP, true, { active: ["orders"], window: ["orders.receipts"] }),
          "success",
        ),
      ],
    },
    {
      id: "test",
      label: text("DI: in a test", "DI: test-এ"),
      frames: [
        frame(
          text("A test hands over something else", "Test দিল অন্য একটি object"),
          text(
            "The test builds a `FakeSender` and passes it to the same constructor. `OrderService` cannot see the difference.",
            "Test একটি `FakeSender` বানিয়ে ওই একই constructor-এ দিল। `OrderService` টেরই পেল না কিছু বদলেছে।",
          ),
          wired(fake("[]"), true, { active: ["sender"], window: ["orders.receipts"] }),
        ),
        frame(
          text("No mail server needed", "Mail server ছাড়াই test শেষ"),
          text(
            "`place(\"A-17\")` runs the real order code, and the fake simply writes down the id for the test to check.",
            "`place(\"A-17\")` চালাল আসল order-এর code। Fake object শুধু id-টি টুকে রাখল, যাতে test মিলিয়ে দেখতে পারে।",
          ),
          wired(fake('["A-17"]'), true, { active: ["orders", "sender", "sender.sent"], window: ["orders.receipts"] }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "They sit on three levels. The Dependency Inversion Principle is a design rule about direction: business code should depend on an abstraction, and the technical details should depend on it too. Dependency injection is a technique: an object receives its collaborators from outside instead of creating them. A container is a tool that automates the injection by building and connecting the objects for you. They work well together, but none of them requires the others. And yes, you can do dependency injection without a container: create the objects in one place at startup and pass them to constructors.",
    "তিনটি জিনিস তিন স্তরের। Dependency Inversion Principle একটি design-এর নিয়ম, কথা বলে দিক নিয়ে: ব্যবসার code নির্ভর করবে abstraction-এর ওপর, আর প্রযুক্তির খুঁটিনাটিও নির্ভর করবে সেই abstraction-এর ওপরেই। Dependency injection একটি কৌশল: object তার দরকারি জিনিস নিজে বানায় না, বাইরে থেকে পায়। আর container একটি tool, যে object বানানো আর জোড়া লাগানোর কাজটি আপনার হয়ে করে দেয়। একসঙ্গে এরা ভালো কাজ করে, তবে কোনোটির জন্যই অন্যটি বাধ্যতামূলক নয়। আর হ্যাঁ, container ছাড়াও dependency injection করা যায়: program শুরুর সময় এক জায়গায় object-গুলো বানিয়ে constructor-এ দিয়ে দিন।",
  ),
  sections: [
    {
      id: "three-levels",
      title: text("A principle, a technique and a tool", "একটি নিয়ম, একটি কৌশল, একটি tool"),
      blocks: [
        {
          type: "table",
          caption: text("The same example, three questions", "একই উদাহরণ, তিনটি আলাদা প্রশ্ন"),
          headers: [text("Idea", "কোনটি"), text("Question it answers", "যে প্রশ্নের উত্তর দেয়"), text("In this example", "এই উদাহরণে")],
          rows: [
            [
              text("Dependency Inversion Principle (DIP)", "Dependency Inversion Principle (DIP)"),
              text("Which source file may mention which?", "কোন source file-এ কার নাম লেখা যাবে?"),
              text("`OrderService` mentions `ReceiptSender`, never `SmtpSender`.", "`OrderService`-এ থাকে `ReceiptSender`-এর নাম, `SmtpSender`-এর নয়।"),
            ],
            [
              text("Dependency injection (DI)", "Dependency injection (DI)"),
              text("How does an object get what it needs?", "Object তার দরকারি জিনিস পায় কীভাবে?"),
              text("The sender arrives through the constructor.", "Sender আসে constructor দিয়ে।"),
            ],
            [
              text("DI container", "DI container"),
              text("Who writes the code that builds and connects everything?", "সব object বানিয়ে জোড়া লাগানোর code লেখে কে?"),
              text("A library, from a list of registrations.", "একটি library, registration-এর তালিকা দেখে।"),
            ],
          ],
        },
        {
          type: "code",
          language: "typescript",
          title: text("The order side owns the interface", "Interface-টি থাকে order-এর code-এর সঙ্গে"),
          code: `// orders/order-service.ts
interface ReceiptSender {
  sendReceipt(orderId: string): void;
}

class OrderService {
  constructor(private readonly receipts: ReceiptSender) {}

  place(orderId: string): void {
    // ...check the stock and save the order
    this.receipts.sendReceipt(orderId);
  }
}

// email/smtp-sender.ts
class SmtpSender implements ReceiptSender {
  constructor(private readonly host: string) {}

  sendReceipt(orderId: string): void {
    console.log(\`\${this.host}: receipt for \${orderId}\`);
  }
}`,
        },
        threeIdeas,
        {
          type: "text",
          text: text(
            "Where the interface lives matters as much as its existence. It belongs to the order code and speaks its language: “send a receipt for this order”. If you put it in the email package, or give it methods such as `openConnection(port)`, the order code still depends on email. You have added an interface and inverted nothing.",
            "Interface থাকলেই হলো না, সেটি কোথায় থাকছে তা-ও সমান জরুরি। এটি order-এর code-এর সম্পত্তি, তাই কথাও বলে order-এর ভাষায়: “এই order-এর receipt পাঠাও”। Interface-টি যদি email package-এ রাখেন, কিংবা তাতে `openConnection(port)`-এর মতো method দেন, তাহলে order-এর code সেই email-এর ওপরেই নির্ভর করে থাকল। একটি interface বাড়ল ঠিকই, কিন্তু কিছুই উল্টাল না।",
          ),
        },
      ],
    },
    {
      id: "independent",
      title: text("Each one can exist without the others", "একটি থাকলেই অন্যটি থাকবে, এমন নয়"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**DI without DIP.** The constructor takes the concrete `SmtpSender`. It is injected, but the order code still names the detail. Sometimes that is fine, for example for a small calculator class with one implementation.",
              "**DI আছে, DIP নেই।** Constructor সরাসরি concrete `SmtpSender` চাইছে। Object বাইরে থেকেই এলো, কিন্তু order-এর code-এ খুঁটিনাটির নাম রয়েই গেল। সব সময় এটি দোষের নয়, যেমন ছোট একটি calculator class, যার implementation একটিই।",
            ),
            text(
              "**DIP without DI.** `OrderService` depends on `ReceiptSender` but asks a factory or a global registry for it. The arrows are right, yet the need is hidden inside the class.",
              "**DIP আছে, DI নেই।** `OrderService` নির্ভর করে `ReceiptSender`-এর ওপর, কিন্তু সেটি নিজেই চেয়ে আনে কোনো factory বা global registry থেকে। তিরের দিক ঠিক আছে, তবে class-টির কী লাগে তা বাইরে থেকে বোঝা যায় না।",
            ),
            text(
              "**A container without DI.** Classes receive the whole container and call something like `container.get(\"sender\")` wherever they like. This is the service locator pattern, and the .NET guidelines advise against it when injection is possible.",
              "**Container আছে, DI নেই।** Class-গুলো পুরো container হাতে পায়, আর যেখানে খুশি `container.get(\"sender\")`-এর মতো call করে। এর নাম service locator pattern। Injection করা গেলে .NET-এর guideline এটি এড়াতে বলে।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "You will read that DIP is what makes DI possible. It is what makes DI most useful, because an injected abstraction can be swapped. But passing a concrete object to a constructor is injection too.",
            "কোথাও কোথাও পড়বেন, DIP না মানলে DI সম্ভবই নয়। আসলে DIP মানলে DI সবচেয়ে বেশি কাজে লাগে, কারণ তখন হাতে আসা object-টি বদলে দেওয়া যায়। তবে constructor-এ একটি concrete object দেওয়াও injection-ই।",
          ),
        },
      ],
    },
    {
      id: "without-container",
      title: text("DI without a container", "Container ছাড়া DI"),
      blocks: [
        {
          type: "code",
          language: "typescript",
          title: text("The whole wiring, in plain code", "জোড়া লাগানোর পুরো কাজ, সাধারণ code-এই"),
          code: `// main.ts: the one place that knows the concrete classes
function main(): void {
  const sender = new SmtpSender("mail.example.com");
  const orders = new OrderService(sender);
  orders.place("A-17"); // mail.example.com: receipt for A-17
}
main();

// order-service.test.ts: other wiring, same OrderService
class FakeSender implements ReceiptSender {
  readonly sent: string[] = [];
  sendReceipt(orderId: string): void {
    this.sent.push(orderId);
  }
}
const fakeSender = new FakeSender();
const orders = new OrderService(fakeSender);
orders.place("A-17");
console.log(fakeSender.sent); // ["A-17"]`,
        },
        {
          type: "text",
          text: text(
            "This is often called **pure DI**, and the place where everything is connected is the **composition root**. It is ordinary code: the compiler checks it, and if you forget an argument the build fails. A container works from registrations instead, so a missing one usually shows up only when the program starts or asks for that object.",
            "একে অনেকে বলেন **pure DI**, আর যেখানে সব জোড়া লাগে সেই জায়গাটির নাম **composition root**। এটি একেবারে সাধারণ code। Compiler নিজেই যাচাই করে, একটি argument ভুলে গেলে build-ই হবে না। Container চলে registration দেখে। সেখানে একটি বাদ পড়লে সাধারণত তা ধরা পড়ে program চালু হওয়ার সময়, কিংবা ওই object চাইতে গেলে।",
          ),
        },
        {
          type: "tradeoffs",
          prosTitle: text("When a container earns its place", "Container নেওয়া যখন সার্থক"),
          pros: [
            text(
              "Your framework already has one, as ASP.NET Core, Spring, Angular and NestJS do. Use it.",
              "আপনার framework-এই একটি আছে, যেমন ASP.NET Core, Spring, Angular বা NestJS। তাহলে সেটিই ব্যবহার করুন।",
            ),
            text(
              "Dozens of classes must be built, and lifetimes such as “one per web request” have to be managed.",
              "কয়েক ডজন class বানাতে হয়, আর “প্রতি web request-এ একটি” ধরনের lifetime-ও সামলাতে হয়।",
            ),
          ],
          consTitle: text("What you pay for it", "বিনিময়ে যা মেনে নেন"),
          cons: [
            text(
              "Wiring errors move from compile time to startup or later.",
              "জোড়া লাগানোর ভুল compile-এ ধরা না পড়ে ধরা পড়ে চালু হওয়ার সময়, বা তারও পরে।",
            ),
            text(
              "It is harder to see which class is really used, and there are lifetime rules to learn.",
              "আসলে কোন class কাজ করছে তা খুঁজে পাওয়া কঠিন হয়, lifetime-এর নিয়মও শিখতে হয়।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "My advice: write constructors that ask for what they need, and wire them by hand in a small program or library. Move to a container when the framework brings one or when `main` becomes a burden. Classes written this way barely change when you do.",
            "আমার পরামর্শ: constructor-এ সরাসরি লিখুন class-টির কী কী লাগে, আর ছোট program বা library-তে হাতেই জুড়ে দিন। Framework-এর সঙ্গে container এলে, কিংবা `main` সামলানো ঝামেলা হয়ে গেলে, তখন container-এ যান। Class-গুলো এভাবে লেখা থাকলে তখন ওদের প্রায় কিছুই বদলাতে হয় না।",
          ),
        },
      ],
    },
    {
      id: "picture",
      title: text("A picture to remember it by", "মনে রাখার মতো একটি ছবি"),
      blocks: [
        {
          type: "analogy",
          scene: "wall-socket",
          title: text("A lamp is not wired to the power station", "Lamp-এর তার কেউ বিদ্যুৎকেন্দ্রে টেনে নেয় না"),
          text: text(
            "The lamp is made for a standard socket, and you plug it in. In one room you do that yourself. For a whole new building you hire an electrician, and that is the container.",
            "Lamp বানানো হয় একটি standard socket-এর কথা ভেবে, আর plug-টি আপনি লাগিয়ে দেন। একটি ঘরের কাজ নিজেই পারেন। আস্ত একটি নতুন building হলে electrician ডাকেন, সেই electrician-ই হলো container।",
          ),
          pairs: [
            {
              real: text("The socket standard", "Socket-এর standard"),
              concept: text("The abstraction, `ReceiptSender`", "Abstraction, মানে `ReceiptSender`"),
              why: text("Both sides follow it, and neither knows the other.", "দুই দিকই এটি মেনে চলে, কেউ কাউকে চেনে না।"),
            },
            {
              real: text("The lamp or the fan", "Lamp বা fan"),
              concept: text("`OrderService`", "`OrderService`"),
              why: text("It needs power, but does not care who produces it.", "তার বিদ্যুৎ চাই, কে বানাল তাতে কিছু যায় আসে না।"),
            },
            {
              real: text("Plugging it in", "Plug লাগানো"),
              concept: text("Injection", "Injection"),
              why: text("The connection is made from outside, not soldered inside.", "সংযোগটি বাইরে থেকে হয়, ভেতরে ঝালাই করা থাকে না।"),
            },
          ],
          limit: text(
            "Nobody designs a socket for one lamp. In code, the interface should be shaped by the class that uses it.",
            "একটি lamp-এর জন্য কেউ socket design করে না। Code-এ কিন্তু interface-এর চেহারা ঠিক করে দেয় সেই class-ই, যে এটি ব্যবহার করবে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "DIP is about direction, DI is about delivery, a container is about automation.",
      "DIP বলে নির্ভরতা কোন দিকে যাবে, DI বলে জিনিসটি হাতে আসবে কীভাবে, আর container সেই কাজটি automatic করে।",
    ),
    text(
      "The interface belongs to the code that uses it, and should speak the language of that code.",
      "Interface-টি তার, যে এটি ব্যবহার করে। নাম আর method-ও হবে তারই ভাষায়।",
    ),
    text(
      "DI needs no library. A `main` that calls constructors is enough.",
      "DI-র জন্য কোনো library লাগে না। `main`-এ বসে constructor call করলেই হয়।",
    ),
    text(
      "If classes ask the container for things themselves, you have a service locator, not injection.",
      "Class নিজেই container-এর কাছে জিনিস চাইতে শুরু করলে সেটি আর injection থাকে না, হয়ে যায় service locator।",
    ),
  ],
  references: cite("fowler-di", "fowler-dip-wild", "ms-architectural-principles", "ms-di-guidelines", "fcc-di"),
};
