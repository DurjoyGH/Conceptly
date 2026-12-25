import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, text, trace, vars, type ClassSpecs, type NamedMarks } from "../builders";

const ALL: ClassSpecs = {
  service: { name: "LendingService", at: [1, 0], methods: ["borrow()", "giveBack()", "reserve()"] },
  member: { name: "Member", at: [0, 1], fields: ["limit"], methods: ["borrow(copy)", "giveBack(loan)"] },
  title: { name: "Title", at: [2, 1], fields: ["isbn", "name"], methods: ["copyFor(member)", "reserve(member)"] },
  loan: { name: "Loan", at: [0, 2], fields: ["dueOn"] },
  copy: { name: "BookCopy", at: [1, 2], fields: ["barcode", "heldFor"], methods: ["lendTo(member)"] },
  reservation: { name: "Reservation", at: [2, 2], fields: ["member", "placedOn"] },
};
const LINKS = [
  "title composition copy: 1..*",
  "member composition loan: 0..*",
  "loan association copy: 1",
  "title composition reservation: 0..*",
  "service depends member",
  "service depends title",
];

/** The diagram with only the named classes, and the links between them. */
function part(ids: readonly string[], marks: NamedMarks = {}) {
  const specs = Object.fromEntries(Object.entries(ALL).filter(([id]) => ids.includes(id)));
  const links = LINKS.filter((link) => {
    const [from, , to] = link.split(": ")[0].split(" ");
    return ids.includes(from) && ids.includes(to);
  });
  return classes(specs, links, marks);
}

const everyone = Object.keys(ALL);
const request = (values: { loans: number; copy: "free" | "lent" }, marks: NamedMarks, changed: string[] = []) => [
  part(everyone, marks),
  vars(
    {
      loans: values.loans,
      limit: 3,
      copy: values.copy === "free" ? text("on the shelf", "তাকে আছে") : text("lent", "ধার গেছে"),
    },
    changed,
  ),
];

const design = trace(
  text("The library model, and one refused request", "Library-র model, আর ফিরিয়ে দেওয়া একটি অনুরোধ"),
  {
    active: text("Added, or running now", "এই ধাপে যোগ হলো বা চলছে"),
    window: text("Asked for information", "যার কাছে তথ্য চাওয়া হলো"),
    warn: text("Refuses the request", "যে অনুরোধ ফিরিয়ে দিল"),
  },
  [
    {
      id: "build",
      label: text("Building the model", "Model-টি গড়ে তোলা"),
      frames: [
        frame(
          text("A title is not a book on the shelf", "Title আর তাকের বইটি এক জিনিস নয়"),
          text(
            "The name and ISBN are stored once, in `Title`. Each physical book has its own barcode and its own history, so each one is a `BookCopy`.",
            "নাম আর ISBN থাকে এক জায়গায়, `Title`-এ। কিন্তু তাকের প্রতিটি বইয়ের barcode আলাদা, কার হাতে আছে সেটিও আলাদা। তাই প্রতিটি বই একটি `BookCopy`।",
          ),
          [part(["title", "copy"], { active: ["title", "copy", "title>copy"] })],
        ),
        frame(
          text("A loan is for one copy", "Loan হয় একটি নির্দিষ্ট copy-র"),
          text(
            "Rima takes home one particular book, and that one must come back. So a `Loan` points to a `BookCopy`. It also has a home for the due date, which belongs to neither the member nor the copy.",
            "রিমা বাড়ি নেন নির্দিষ্ট একটি বই, ফেরতও আসতে হবে ঠিক সেটিই। তাই `Loan` দেখায় `BookCopy`-কে। ফেরতের তারিখটিও এখানে মানায়, কারণ সেটি একা member-এর নয়, একা copy-রও নয়।",
          ),
          [part(["title", "copy", "member", "loan"], { active: ["member", "loan", "member>loan", "loan>copy"] })],
        ),
        frame(
          text("A reservation is for a title", "Reservation হয় title-এর"),
          text(
            "Karim wants to read the book and will take whichever copy returns first. The waiting line therefore belongs to `Title`.",
            "করিম বইটি পড়তে চান, যে copy আগে ফিরবে সেটিতেই চলবে। তাই অপেক্ষার লাইনটি থাকবে `Title`-এর কাছে।",
          ),
          [
            part(["title", "copy", "member", "loan", "reservation"], {
              active: ["reservation", "title>reservation"],
            }),
          ],
        ),
        frame(
          text("One class runs the flows", "পুরো কাজ চালায় একটি class"),
          text(
            "Borrowing touches a title, a copy and a member. `LendingService` calls them in the right order, but leaves each rule with the class that has the facts.",
            "ধার দিতে গেলে title, copy, member তিনটিকেই লাগে। `LendingService` ঠিক ক্রমে তাদের ডাকে। তবে নিয়মগুলো থাকে সেই class-এর কাছেই, যার হাতে তথ্য আছে।",
          ),
          [part(everyone, { active: ["service", "service>member", "service>title"] })],
        ),
      ],
    },
    {
      id: "refused",
      label: text("Borrowing at the limit", "Limit ছুঁয়ে ফেলার পর"),
      frames: [
        frame(
          text("Rima asks for a fourth book", "রিমা চতুর্থ বইটি চাইলেন"),
          text(
            "The limit is three and Rima has three books at home. The request reaches `LendingService`.",
            "Limit তিনটি, আর রিমার কাছে এখনই তিনটি বই আছে। অনুরোধটি এলো `LendingService`-এর কাছে।",
          ),
          request({ loans: 3, copy: "free" }, { active: ["service", "service.borrow()"] }),
        ),
        frame(
          text("The title finds a copy", "Title একটি copy খুঁজে দিল"),
          text(
            "Which copy is free, and is it being held for someone else? `Title` can answer, because it has the copies and the waiting line.",
            "কোন copy খালি আছে? সেটি কি আবার অন্য কারও জন্য তুলে রাখা? Copy-গুলো আর অপেক্ষার লাইন দুটোই `Title`-এর হাতে, তাই উত্তরও সে-ই দেয়।",
          ),
          request({ loans: 3, copy: "free" }, { window: ["title", "title.copyFor(member)", "service>title"] }),
        ),
        frame(
          text("The member refuses", "Member রাজি হলো না"),
          text(
            "`borrow(copy)` compares 3 loans with a limit of 3 and stops. The check comes first, so there is no loan to undo and the copy is still on the shelf.",
            "`borrow(copy)` দেখল loan 3টি, limit-ও 3। তাই ওখানেই থেমে গেল। যাচাইটি সবার আগে, ফলে কোনো loan তৈরিই হয়নি, copy-ও তাকেই আছে। কিছু ফেরাতে হয় না।",
          ),
          request({ loans: 3, copy: "free" }, { warn: ["member", "member.borrow(copy)", "member.limit"] }),
          "error",
        ),
        frame(
          text("Rima returns a book", "রিমা একটি বই ফেরত দিলেন"),
          text(
            "`giveBack(loan)` closes one loan, so two are left. Nobody has to update a separate counter: the number of loans is the count.",
            "`giveBack(loan)` একটি loan বন্ধ করল, বাকি রইল 2টি। আলাদা কোনো counter কমাতে হলো না। Loan কয়টি আছে, সেটিই তো হিসাব।",
          ),
          request({ loans: 2, copy: "free" }, { active: ["member", "member.giveBack(loan)", "loan"] }, ["loans"]),
        ),
        frame(
          text("The same call now works", "এবার একই call সফল"),
          text(
            "With two loans, `borrow(copy)` passes its check. It tells the copy that it is lent, then records the third loan.",
            "Loan এখন 2টি, তাই `borrow(copy)` যাচাইয়ে আটকায় না। সে copy-কে জানায় যে সেটি ধার গেল, তারপর তৃতীয় loan-টি লিখে রাখে।",
          ),
          request(
            { loans: 3, copy: "lent" },
            { active: ["member", "member.borrow(copy)", "loan", "copy", "copy.lendTo(member)"] },
            ["loans", "copy"],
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
    "I would keep the title and its physical copies apart: `Title` describes the book, `BookCopy` is the one on the shelf. A `Loan` connects a `Member` to one copy. A `Reservation` is for a title, because a waiting reader will take any copy. A `LendingService` runs the borrow, return and reserve flows. The borrowing limit belongs in `Member`, which has both the limit and the active loans, so `member.borrow(copy)` can refuse before anything changes. I would move the decision to a lending policy only when it needs facts the member does not have. In a real system the check and the new loan also need a lock or a version check, or two requests can pass together.",
    "আমি title আর তার copy-গুলোকে আলাদা রাখব: `Title` বইটির পরিচয়, আর `BookCopy` হলো তাকে রাখা একেকটি বই। `Loan` একজন `Member`-কে একটি নির্দিষ্ট copy-র সঙ্গে জোড়ে। `Reservation` হয় title-এর, কারণ যিনি অপেক্ষায় আছেন তাঁর যেকোনো copy পেলেই চলে। ধার, ফেরত আর reserve করার পুরো কাজটি চালায় `LendingService`। Borrowing limit দেখবে `Member`। Limit আর চলতি loan দুটোই তার কাছে, তাই কিছু বদলানোর আগেই `member.borrow(copy)` না করে দিতে পারে। সিদ্ধান্তে যদি এমন তথ্য লাগে যা member-এর কাছে নেই, কেবল তখনই সেটি আলাদা lending policy-তে সরাব। আসল system-এ যাচাই আর নতুন loan লেখার কাজটি lock বা version check দিয়ে বাঁধতে হবে, না হলে দুটি request একসঙ্গে পার হয়ে যেতে পারে।",
  ),
  sections: [
    {
      id: "requirements",
      title: text("What to settle first", "আগে যা ঠিক করে নেবেন"),
      blocks: [
        {
          type: "text",
          text: text(
            "The question leaves some rules open. Say your assumptions out loud, because each one changes a class:",
            "প্রশ্নে কয়েকটি নিয়ম খোলা রাখা আছে। কী ধরে নিচ্ছেন তা মুখে বলে নিন, কারণ এগুলোর প্রতিটিতে কোনো না কোনো class বদলায়:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "The limit counts books a member has now. Reservations do not count until the book is picked up.",
              "Limit-এর হিসাবে আসে এই মুহূর্তে member-এর কাছে থাকা বই। Reserve করা বই হাতে না নেওয়া পর্যন্ত গোনা হয় না।",
            ),
            text(
              "A title can be reserved only when no copy is free. Reservations are served in the order they were made.",
              "কোনো copy খালি না থাকলে তবেই title reserve করা যায়। যিনি আগে reserve করেছেন, তিনি আগে পাবেন।",
            ),
            text(
              "Different members can have different limits, for example 3 for students and 10 for teachers.",
              "সবার limit এক নয়। যেমন ছাত্রছাত্রীদের 3টি, শিক্ষকদের 10টি।",
            ),
          ],
        },
      ],
    },
    {
      id: "classes",
      title: text("The main classes", "মূল class-গুলো"),
      blocks: [
        design,
        {
          type: "text",
          text: text(
            "The common mistake is a single `Book` class with a field such as `copiesLeft`. It works until someone asks who has the damaged book, or when a particular one is due. A number cannot answer that. An object for each copy can.",
            "অনেকে একটিই `Book` class রাখেন, ভেতরে `copiesLeft`-এর মতো একটি সংখ্যা। কাজ চলে যায়, যতক্ষণ না কেউ জিজ্ঞেস করেন ছেঁড়া বইটি কার কাছে, কিংবা ঠিক ওই বইটি কবে ফেরার কথা। একটি সংখ্যা দিয়ে এর উত্তর হয় না, প্রতিটি copy-র আলাদা object থাকলে হয়।",
          ),
        },
      ],
    },
    {
      id: "flows",
      title: text("Borrow, return, reserve", "ধার, ফেরত, reserve"),
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: text("Borrow", "ধার নেওয়া"),
              text: text(
                "The service asks the title for a copy this member may take. A copy held for them comes first, then any free one. Then it calls `member.borrow(copy)`.",
                "Service আগে title-কে জিজ্ঞেস করে, এই member কোন copy নিতে পারেন। তাঁর জন্য তুলে রাখা copy থাকলে সেটি, না হলে খালি যেকোনো একটি। এরপর call যায় `member.borrow(copy)`-তে।",
              ),
            },
            {
              title: text("Return", "ফেরত দেওয়া"),
              text: text(
                "The member closes the loan. If someone is waiting for the title, the copy is set aside for the first of them. Otherwise it goes back to the shelf.",
                "Member loan-টি বন্ধ করে। ওই title-এর জন্য কেউ অপেক্ষায় থাকলে copy-টি লাইনের প্রথমজনের নামে তুলে রাখা হয়। কেউ না থাকলে ফিরে যায় তাকে।",
              ),
            },
            {
              title: text("Reserve", "Reserve করা"),
              text: text(
                "The title checks that no copy is free and that this member is not already waiting, then adds a `Reservation` to its line.",
                "Title দেখে নেয় কোনো copy খালি নেই, আর এই member আগে থেকেই লাইনে নেই। তারপর লাইনের শেষে একটি `Reservation` যোগ করে।",
              ),
            },
          ],
        },
      ],
    },
    {
      id: "limit",
      title: text("Who enforces the borrowing limit", "Borrowing limit দেখবে কে"),
      blocks: [
        {
          type: "text",
          text: text(
            "`Member`. The rule compares two things, the limit and the number of active loans, and `Member` owns both. If the only way to add a loan is a method that checks first, no caller can forget the rule.",
            "`Member`। নিয়মটিতে দুটি জিনিস মেলাতে হয়: limit আর চলতি loan-এর সংখ্যা। দুটোই `Member`-এর নিজের। Loan যোগ করার একমাত্র পথ যদি এমন একটি method হয় যা আগে যাচাই করে, তাহলে কোনো caller নিয়মটি ভুলে যেতে পারবে না।",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("Each class guards the rule it has the facts for", "যার হাতে তথ্য, নিয়মটি সে-ই সামলায়"),
          code: `class BookCopy {
    private boolean onLoan;
    private Member heldFor; // set when a reserved title comes back

    void lendTo(Member member) {
        if (onLoan || (heldFor != null && heldFor != member)) {
            throw new IllegalStateException("This copy is not free");
        }
        onLoan = true;
        heldFor = null;
    }
}

record Loan(BookCopy copy, LocalDate dueOn) {}

class Member {
    private final int limit;
    private final List<Loan> loans = new ArrayList<>(); // active loans

    Member(int limit) { this.limit = limit; }

    Loan borrow(BookCopy copy, LocalDate dueOn) {
        if (loans.size() >= limit) {
            throw new IllegalStateException("Limit of " + limit + " reached");
        }
        copy.lendTo(this); // may refuse too, and nothing has changed yet
        Loan loan = new Loan(copy, dueOn);
        loans.add(loan);
        return loan;
    }
}`,
        },
        {
          type: "text",
          text: text(
            "`BookCopy` also guards a rule, a different one: a copy can be with one person at a time. It could not guard the limit, as the comparison shows.",
            "খেয়াল করুন, `BookCopy`-ও একটি নিয়ম সামলাচ্ছে, তবে সেটি আলাদা: একটি copy একসঙ্গে দুজনের কাছে থাকতে পারে না। Limit সামলানো তার পক্ষে সম্ভব নয়। কেন নয়, তা নিচের তুলনায় দেখুন।",
          ),
        },
        {
          type: "table",
          caption: text("Four places the check could go", "যাচাইটি যে চার জায়গায় বসানো যেত"),
          headers: [text("Place", "জায়গা"), text("What it knows", "সে যা জানে"), text("Verdict", "সিদ্ধান্ত")],
          rows: [
            [
              text("`Member`", "`Member`"),
              text("Its own limit and active loans", "নিজের limit আর চলতি loan"),
              text("Best default. The data and the rule change together.", "এখান থেকেই শুরু করুন। তথ্য আর নিয়ম একসঙ্গে বদলায়।"),
            ],
            [
              text("`LendingService` or a `LendingPolicy`", "`LendingService` বা `LendingPolicy`"),
              text("Anything you pass to it", "যা যা তাকে দেওয়া হয়"),
              text(
                "Right when the rule needs more than the member, such as unpaid fines or a shorter limit in exam weeks.",
                "নিয়মে member-এর বাইরের তথ্য লাগলে ভালো, যেমন বকেয়া জরিমানা বা পরীক্ষার সপ্তাহে কম limit।",
              ),
            ],
            [
              text("`BookCopy`", "`BookCopy`"),
              text("Only its own loan", "শুধু নিজের loan"),
              text("Wrong. It cannot see the member's other books.", "ভুল। Member-এর বাকি বইগুলো সে দেখতেই পায় না।"),
            ],
            [
              text("The user interface", "User interface"),
              text("What was on the screen a moment ago", "একটু আগে screen-এ যা ছিল"),
              text(
                "Only a courtesy, such as a disabled button. The desk program and the API would skip it.",
                "Button নিষ্ক্রিয় রাখলে ব্যবহারকারীর সুবিধা হয়, তবে ওটুকুই। Desk-এর program বা API এই পথে আসেই না, তাই যাচাইটিও হয় না।",
              ),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "With a policy, the service asks “may this member borrow?” and then acts on the answer. The price is that the rule holds only on paths that ask. So keep loans private in `Member`, let one service create them, and introduce the policy when the first such rule appears, not before.",
            "Policy থাকলে service আগে জিজ্ঞেস করে, “এই member কি ধার নিতে পারেন?”, তারপর উত্তর অনুযায়ী কাজ করে। এর একটি অসুবিধা আছে: যে পথে কেউ জিজ্ঞেস করতে ভুলে যায়, সেখানে নিয়মটিও থাকে না। তাই loan-এর list `Member`-এর ভেতরে private রাখুন, আর loan তৈরির দায়িত্ব দিন একটিমাত্র service-কে। Policy আনুন এমন প্রথম নিয়মটি এলে, তার আগে নয়।",
          ),
        },
      ],
    },
    {
      id: "two-requests",
      title: text("Two requests at the same moment", "একই মুহূর্তে দুটি request"),
      blocks: [
        {
          type: "text",
          text: text(
            "Rima has 2 of 3 books, and presses “Borrow” for two different titles on a phone and a laptop. On a server, each request usually loads its own `Member` object from the database. Both see 2, both pass, and Rima ends up with 4. The class is correct, but it checked a copy of the data that was already old.",
            "ধরুন রিমার কাছে 3টির মধ্যে 2টি বই আছে। ফোন আর laptop থেকে একই সময়ে দুটি আলাদা title-এ “Borrow” চাপলেন। Server-এ সাধারণত প্রতিটি request database থেকে নিজের আলাদা `Member` object তোলে। দুটি request-ই দেখল 2, দুটিই পার হলো, আর রিমার হাতে হয়ে গেল 4টি বই। Class-এ ভুল নেই, কিন্তু সে যাচাই করেছে পুরোনো হয়ে যাওয়া তথ্যের ওপর।",
          ),
        },
        {
          type: "text",
          text: text(
            "The load, the check and the save must act as one step. Lock the member's row for the length of the transaction, or give the row a version number that every new loan raises, and retry when someone else has raised it first. Merely wrapping the code in a transaction is often not enough, because many databases by default let both transactions read the same 2. For the copy, a unique constraint can make the database reject a second active loan.",
            "তাই তথ্য তোলা, যাচাই আর save, এই তিনটিকে এক ধাপের মতো চলতে হবে। Transaction যতক্ষণ চলে, member-এর row-টি lock করে রাখুন। অথবা row-তে একটি version number রাখুন, যা প্রতিটি নতুন loan-এর সঙ্গে বাড়ে। Save করতে গিয়ে যদি দেখেন অন্য কেউ আগেই সেটি বাড়িয়ে ফেলেছে, আবার শুরু থেকে চেষ্টা করুন। শুধু transaction-এ মুড়ে দিলে অনেক সময় কাজ হয় না, কারণ বহু database-এর default setting-এ দুটি transaction-ই ওই একই 2 পড়তে পারে। আর copy-র জন্য database-এ unique constraint দিন, যাতে একই copy-র দ্বিতীয় চলতি loan ঢুকতেই না পারে।",
          ),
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
              "**An expiry date on a hold.** If the first person does not come within two days, the copy goes to the next.",
              "**তুলে রাখা বইয়ের মেয়াদ।** প্রথমজন দুই দিনের মধ্যে না এলে copy-টি পাবেন লাইনের পরের জন।",
            ),
            text(
              "**Loan history.** Give a loan a return date instead of deleting it. Active loans are then the ones without that date.",
              "**Loan-এর ইতিহাস।** ফেরতের পর loan মুছবেন না, ফেরতের তারিখ বসিয়ে রাখুন। যেটিতে তারিখ নেই, সেটিই চলতি loan।",
            ),
            text(
              "**Fines and reminders.** Both read loans, so they can be separate classes and `Member` stays small.",
              "**জরিমানা আর reminder।** দুটোই শুধু loan-এর তথ্য পড়ে। আলাদা class-এ রাখলে `Member` ছোট থাকে।",
            ),
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Separate the title from its copies. A loan is for a copy, a reservation is for a title.",
      "Title আর copy আলাদা রাখুন। Loan হয় copy-র, reservation হয় title-এর।",
    ),
    text(
      "`Member` enforces the limit, because it has the limit and the active loans.",
      "Limit দেখে `Member`, কারণ limit আর চলতি loan দুটোই তার কাছে।",
    ),
    text(
      "Move the rule to a lending policy when it needs facts from outside the member.",
      "নিয়মে member-এর বাইরের তথ্য লাগলে সেটি lending policy-তে সরান।",
    ),
    text(
      "A correct class does not stop two simultaneous requests. That takes a lock or a version check.",
      "Class ঠিক হলেই একসঙ্গে আসা দুটি request ঠেকানো যায় না। তার জন্য lock বা version check লাগে।",
    ),
  ],
  references: cite("ms-ddd-validations", "fowler-ddd-aggregate", "fowler-tell-dont-ask", "java-interference", "vp-aggregation"),
};
