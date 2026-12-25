import type { AnswerInput } from "@/domain/answer";
import type { VisualInput } from "@/domain/visual";
import { cite } from "../../sources";
import { text } from "../builders";

const runs: VisualInput = {
  type: "visual",
  component: "flow",
  title: text("The same parts in three situations", "একই অংশগুলো, তিন পরিস্থিতিতে"),
  nodes: [
    {
      id: "send",
      label: text("SendReport", "SendReport"),
      detail: text("The coordinator. It knows the order of the steps and nothing about how each one works.", "সমন্বয়কারী। কোন কাজের পরে কোনটি, সে শুধু এটুকু জানে। কোনটি কীভাবে হয়, তা জানে না।"),
      col: 1,
      row: 0,
    },
    {
      id: "report",
      label: text("Report", "Report"),
      detail: text("The figures. Accounts decides what counts.", "হিসাবের অংশ। কোন বিক্রি ধরা হবে, তা ঠিক করে accounts।"),
      col: 0,
      row: 1,
    },
    {
      id: "html",
      label: text("HtmlReport", "HtmlReport"),
      detail: text("The page. Whoever designs it decides how it looks.", "দেখানোর অংশ। চেহারা কেমন হবে, তা ঠিক করেন designer।"),
      col: 1,
      row: 1,
    },
    {
      id: "mailer",
      label: text("ReportMailer", "ReportMailer"),
      detail: text("Delivery. Operations decides on servers, senders and retries.", "পাঠানোর অংশ। Server, প্রেরকের ঠিকানা আর retry ঠিক করে operations।"),
      col: 2,
      row: 1,
    },
    {
      id: "preview",
      label: text("Preview page", "Preview page"),
      detail: text("A later request: show the report in the browser before it is sent.", "পরে আসা একটি চাহিদা: পাঠানোর আগে report-টি browser-এ দেখা।"),
      col: 0,
      row: 2,
    },
    {
      id: "server",
      label: text("Mail server", "Mail server"),
      detail: text("An outside system that is sometimes unavailable.", "বাইরের একটি system, মাঝে মাঝে সাড়া দেয় না।"),
      col: 2,
      row: 2,
    },
  ],
  edges: [
    { from: "send", to: "report" },
    { from: "send", to: "html" },
    { from: "send", to: "mailer" },
    { from: "mailer", to: "server" },
    { from: "preview", to: "report" },
    { from: "preview", to: "html" },
  ],
  scenarios: [
    {
      id: "monthly",
      label: text("Monthly email", "মাসিক email"),
      steps: [
        {
          title: text("Get the figures", "আগে হিসাব"),
          text: text("`SendReport` builds a `Report` from the sales. Cancelled sales are left out of the total.", "`SendReport` বিক্রির তথ্য দিয়ে একটি `Report` বানাল। বাতিল হওয়া বিক্রি মোট হিসাবে ধরা হয় না।"),
          nodes: ["send", "report"],
          hops: [{ from: "send", to: "report" }],
          payload: "total() = 800",
        },
        {
          title: text("Turn them into a page", "হিসাব থেকে page"),
          text: text("`HtmlReport` receives the report and returns a string. It sends nothing.", "`HtmlReport` হাতে পেল report-টি, ফেরত দিল একটি string। পাঠানো তার কাজ নয়।"),
          nodes: ["send", "html"],
          hops: [{ from: "send", to: "html" }],
          payload: "<ul>...</ul><p>Total: 800</p>",
        },
        {
          title: text("Deliver it", "এবার পাঠানো"),
          text: text("`ReportMailer` gets an address and finished HTML. It could deliver any page.", "`ReportMailer` পেল একটি ঠিকানা আর তৈরি HTML। ভেতরে কী লেখা, তাতে তার কিছু যায় আসে না।"),
          nodes: ["send", "mailer", "server"],
          hops: [{ from: "send", to: "mailer" }, { from: "mailer", to: "server" }],
          tone: "success",
        },
      ],
    },
    {
      id: "failure",
      label: text("Mail server is down", "Mail server বন্ধ"),
      steps: [
        {
          title: text("The page is ready", "Page তৈরি"),
          text: text("Figures and HTML are finished before anybody talks to the network.", "Network-এ হাত দেওয়ার আগেই হিসাব আর HTML তৈরি হয়ে গেছে।"),
          nodes: ["send", "report", "html"],
          hops: [{ from: "send", to: "report" }, { from: "send", to: "html" }],
        },
        {
          title: text("Sending fails", "পাঠানো গেল না"),
          text: text("The error comes from one place, and the report itself is not in doubt.", "Error এসেছে একটি জায়গা থেকেই। Report ঠিক আছে কি না, সে প্রশ্ন ওঠে না।"),
          nodes: ["mailer", "server"],
          hops: [{ from: "mailer", to: "server" }],
          payload: "connection timed out",
          tone: "error",
        },
        {
          title: text("Only delivery is repeated", "আবার হলো শুধু পাঠানোটুকু"),
          text: text("`ReportMailer` can try again with the same HTML. No total is worked out twice.", "একই HTML নিয়ে `ReportMailer` আবার চেষ্টা করতে পারে। মোট হিসাব দ্বিতীয়বার করতে হয় না।"),
          nodes: ["mailer", "server"],
          hops: [{ from: "mailer", to: "server" }],
          tone: "success",
        },
      ],
    },
    {
      id: "preview",
      label: text("Preview in the browser", "Browser-এ preview"),
      steps: [
        {
          title: text("A new page needs the figures", "নতুন page-এর চাই হিসাব"),
          text: text("The preview uses the same `Report`, so it cannot disagree with the email.", "Preview একই `Report` ব্যবহার করে। তাই email-এর সংখ্যার সঙ্গে তার অমিল হওয়ার উপায় নেই।"),
          nodes: ["preview", "report"],
          hops: [{ from: "preview", to: "report" }],
          payload: "total() = 800",
        },
        {
          title: text("And the same HTML", "আর সেই একই HTML"),
          text: text("No mail server is involved. The old `Report` could not even be created without one.", "Mail server-এর কোনো ভূমিকাই নেই। অথচ আগের `Report` ওটি ছাড়া বানানোই যেত না।"),
          nodes: ["preview", "html"],
          hops: [{ from: "preview", to: "html" }],
          tone: "success",
        },
      ],
    },
  ],
};

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "I would ask who requests changes to each part. Accounts decides how totals are calculated, a designer decides how the HTML looks, and operations decides how email is delivered. Those are three reasons to change, so the class has three responsibilities. I would keep `Report` for the figures, move the HTML to `HtmlReport` and the sending to `ReportMailer`, and add one small coordinator that calls them in order. Then a change to the page cannot damage the figures, and each part can be tested and reused alone. I would not split further, because the principle is about who asks for changes, not about having one method per class.",
    "আমি আগে দেখব, কোন অংশ বদলানোর অনুরোধ কার কাছ থেকে আসে। মোট হিসাব কীভাবে হবে তা বলে accounts, HTML দেখতে কেমন হবে তা বলেন designer, আর email কীভাবে যাবে তা ঠিক করে operations। বদলানোর কারণ তিনটি, মানে class-টির দায়িত্বও তিনটি। তাই `Report`-এ রাখব শুধু হিসাব, HTML যাবে `HtmlReport`-এ, পাঠানোর কাজ `ReportMailer`-এ। সঙ্গে থাকবে ছোট একটি coordinator, যে এদের পরপর ডাকবে। এতে page-এর চেহারা বদলাতে গিয়ে হিসাব নষ্ট হবে না, আর প্রতিটি অংশ আলাদা করে test ও ব্যবহার করা যাবে। এর বেশি ভাঙব না। নীতিটির কথা হলো কে বদলাতে বলছে, প্রতি class-এ একটি করে method রাখা নয়।",
  ),
  sections: [
    {
      id: "who-asks",
      title: text("A reason to change is a person who asks", "বদলানোর কারণ মানে, কেউ একজন বদলাতে বলছেন"),
      blocks: [
        {
          type: "text",
          text: text(
            "“One reason to change” is vague on its own. Is a bug fix a reason? Is refactoring? Robert C. Martin, who named the principle, later explained that he means people: a module should answer to one group that decides what it must do. So the first step is not to look at the methods, but to list who would call you about them.",
            "“One reason to change” কথাটি একা বেশ ঝাপসা। Bug ঠিক করাও কি একটি reason? Refactoring? নীতিটির নাম দিয়েছিলেন Robert C. Martin। পরে তিনিই ব্যাখ্যা করেছেন, reason বলতে তিনি মানুষ বোঝান: একটি module কী করবে তা ঠিক করবে একটিই দল, আর module জবাব দেবে শুধু তাদের কাছে। তাই শুরুতে method না গুনে তালিকা করুন, কোনটি নিয়ে কে আপনাকে ফোন করবেন।",
          ),
        },
        {
          type: "table",
          caption: text("Three groups behind one class", "এক class-এর পেছনে তিন দল"),
          headers: [text("What it does", "কাজ"), text("Who asks for changes", "কে বদলাতে বলেন"), text("A typical request", "যেমন অনুরোধ আসে")],
          rows: [
            [
              text("Calculates totals", "মোট হিসাব"),
              text("Accounts", "Accounts"),
              text("“Leave cancelled sales out.”", "“বাতিল হওয়া বিক্রি বাদ দিন।”"),
            ],
            [
              text("Formats HTML", "HTML সাজানো"),
              text("Design or marketing", "Design বা marketing"),
              text("“Show cancelled sales crossed out.”", "“বাতিল হওয়া বিক্রির ওপর দাগ টেনে দেখান।”"),
            ],
            [
              text("Sends the email", "Email পাঠানো"),
              text("Operations", "Operations"),
              text("“We are moving to another mail server.”", "“আমরা অন্য mail server-এ যাচ্ছি।”"),
            ],
          ],
        },
        {
          type: "text",
          text: text("Here is how the first two requests collide when everything lives in one class:", "সব এক class-এ থাকলে প্রথম দুটি অনুরোধে কীভাবে ধাক্কা লাগে, দেখুন:"),
        },
        {
          type: "code",
          language: "typescript",
          title: text("One class, three groups", "একটি class, মালিক তিন দল"),
          code: `interface Sale { amount: number; cancelled: boolean }
interface MailServer { send(to: string, html: string): Promise<void> }

class Report {
  constructor(private sales: Sale[], private server: MailServer) {}

  private rows() { // used for the total and for the page
    return this.sales.filter((sale) => !sale.cancelled);
  }
  total() {
    return this.rows().reduce((sum, sale) => sum + sale.amount, 0);
  }
  toHtml() {
    const items = this.rows().map((sale) => \`<li>\${sale.amount}</li>\`);
    return \`<ul>\${items.join("")}</ul><p>Total: \${this.total()}</p>\`;
  }
  emailTo(address: string) {
    return this.server.send(address, this.toHtml());
  }
}`,
        },
        {
          type: "text",
          text: text(
            "Take sales of 500, 300 and a cancelled 200. The total is 800. To show the cancelled sale on the page, a developer removes the filter from `rows()`. The page looks right, and the total silently becomes 1,000. Accounts now has a wrong figure because of a request they never made. Preventing exactly this is the point of the principle.",
            "ধরুন বিক্রি তিনটি: 500, 300, আর বাতিল হওয়া 200। মোট 800। Page-এ বাতিল বিক্রিটিও দেখাতে হবে, তাই একজন developer `rows()` থেকে filter-টি তুলে দিলেন। Page ঠিকঠাক দেখাচ্ছে, কিন্তু চুপচাপ মোট হয়ে গেল 1,000। Accounts-এর সংখ্যা ভুল হলো এমন এক অনুরোধে, যা তারা করেইনি। নীতিটি ঠিক এ জিনিসই ঠেকাতে চায়।",
          ),
        },
      ],
    },
    {
      id: "split",
      title: text("The split", "যেভাবে ভাগ করব"),
      blocks: [
        {
          type: "code",
          language: "typescript",
          title: text("One owner for each class", "প্রতি class-এর মালিক এক দল"),
          code: `interface Sale { amount: number; cancelled: boolean }
interface MailServer { send(to: string, html: string): Promise<void> }

class Report { // accounts
  constructor(readonly sales: readonly Sale[]) {}

  total() {
    const valid = this.sales.filter((sale) => !sale.cancelled);
    return valid.reduce((sum, sale) => sum + sale.amount, 0);
  }
}

class HtmlReport { // design
  render(report: Report) {
    const items = report.sales.map(({ amount, cancelled }) =>
      cancelled ? \`<li><s>\${amount}</s></li>\` : \`<li>\${amount}</li>\`);
    return \`<ul>\${items.join("")}</ul><p>Total: \${report.total()}</p>\`;
  }
}

class ReportMailer { // operations
  constructor(private readonly server: MailServer) {}

  send(address: string, html: string) {
    return this.server.send(address, html);
  }
}

class SendReport { // only the order of the steps
  constructor(private page: HtmlReport, private mailer: ReportMailer) {}

  run(sales: Sale[], address: string) {
    const html = this.page.render(new Report(sales));
    return this.mailer.send(address, html);
  }
}`,
        },
        {
          type: "text",
          text: text(
            "An interviewer may ask whether `SendReport` breaks the rule again, since it touches everything. It does not. It contains no arithmetic, no HTML and no mail settings. It changes only when the order of the steps changes. See what the split gives you:",
            "Interviewer হয়তো জিজ্ঞেস করবেন, `SendReport` তো সবকিছুতেই হাত দেয়, তাহলে কি নিয়ম আবার ভাঙল? ভাঙেনি। এর ভেতরে কোনো অঙ্ক নেই, HTML নেই, mail-এর setting-ও নেই। কোন কাজের পরে কোনটি, শুধু সেটি বদলালেই একে বদলাতে হয়। ভাগ করে কী পাওয়া গেল, দেখুন:",
          ),
        },
        runs,
        {
          type: "text",
          text: text(
            "In an existing codebase, move email out first. It is the part that needs a network, so removing it makes the rest testable at once. Then move the HTML. What remains is the calculation. Callers still use `total()` as before, and they no longer need a mail server to create a `Report`.",
            "পুরোনো code-এ কাজটি করতে হলে আগে email-এর অংশ সরান। Network লাগে শুধু এটিরই, তাই এটি সরলেই বাকিটা সঙ্গে সঙ্গে test করার মতো হয়ে যায়। তারপর HTML। শেষে থাকবে শুধু হিসাব। Caller-রা `total()` ডাকবে আগের মতোই, আর `Report` বানাতে তাদের mail server-ও লাগবে না।",
          ),
        },
      ],
    },
    {
      id: "limits",
      title: text("How far to go", "কতদূর ভাঙবেন"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**It does not mean one method per class.** An average and a tax line both belong in `Report`, because accounts decides both.",
              "**প্রতি class-এ একটি method, এমন কথা নয়।** গড় আর tax-এর হিসাব দুটোই `Report`-এ থাকবে, কারণ দুটিই accounts-এর ব্যাপার।",
            ),
            text(
              "**Too many pieces cause the opposite problem.** With a `TotalCalculator`, a `RowFormatter` and a `SubjectBuilder`, one small request can send you through five files.",
              "**বেশি টুকরো করলে উল্টো বিপদ।** `TotalCalculator`, `RowFormatter`, `SubjectBuilder` বানাতে থাকলে ছোট একটি অনুরোধেও পাঁচটি file ঘুরতে হতে পারে।",
            ),
            text(
              "**A class that only forwards a call may not be worth it.** If `ReportMailer` never gets a sender, a subject or retries of its own, let `SendReport` use `MailServer` directly.",
              "**শুধু call এগিয়ে দেয়, এমন class না-ও লাগতে পারে।** প্রেরক, subject বা retry-র মতো নিজের কোনো কাজ `ReportMailer`-এর না থাকলে `SendReport` সরাসরি `MailServer` ব্যবহার করুক।",
            ),
            text(
              "**Some changes still cross the line.** A new figure must be calculated and shown, so it touches two classes. That is one request with two real parts.",
              "**কিছু বদল তবু দুই জায়গায় হবে।** নতুন একটি সংখ্যা যোগ করলে সেটি হিসাবও করতে হয়, দেখাতেও হয়। অনুরোধ একটি, কিন্তু কাজ সত্যিই দুটি।",
            ),
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("When to leave the class alone", "যখন এক class-ই ভালো"),
          text: text(
            "For a 40-line script that one person owns and runs once a month, a single class is fine. Split it when a second group starts asking for changes, or when you cannot test the total without a mail server.",
            "৪০ লাইনের একটি script, একজনই দেখেন, মাসে একবার চলে। সেখানে একটি class-ই যথেষ্ট। ভাগ করুন যখন আরেকটি দলও বদলের অনুরোধ নিয়ে আসতে শুরু করে, কিংবা যখন mail server ছাড়া মোট হিসাবের test লেখা যায় না।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Read “one reason to change” as “one group of people who may ask for changes”.",
      "“One reason to change” কথাটি পড়ুন এভাবে: বদলাতে বলার অধিকার আছে শুধু একটি দলের।",
    ),
    text(
      "`Report` calculates, `HtmlReport` formats, `ReportMailer` delivers, and a small coordinator calls them in order.",
      "`Report` হিসাব করে, `HtmlReport` সাজায়, `ReportMailer` পাঠায়, আর ছোট একটি coordinator এদের পরপর ডাকে।",
    ),
    text(
      "The benefit is that a change for one group cannot quietly break something for another.",
      "লাভ হলো, এক দলের জন্য করা বদল চুপচাপ আরেক দলের কিছু ভেঙে দিতে পারে না।",
    ),
    text(
      "Stop splitting when the pieces change together anyway.",
      "যে টুকরোগুলো এমনিতেই একসঙ্গে বদলায়, সেগুলো আর আলাদা করবেন না।",
    ),
  ],
  references: cite("martin-srp", "fcc-solid", "rg-extract-class", "ms-architectural-principles", "sm-shotgun"),
};
