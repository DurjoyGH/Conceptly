import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, text, trace, type ClassSpecs, type NamedMarks } from "../builders";

const LINKS = ["booking depends trip", "mail depends trip", "refund depends trip"];
const ARROWS = ["booking>trip", "mail>trip", "refund>trip"];
const CALLERS = ["booking", "mail", "refund"];

const SCATTERED: ClassSpecs = {
  booking: { name: "BookingPage", at: [0, 0], methods: ["fareOf(trip)"] },
  mail: { name: "TicketMail", at: [1, 0], methods: ["fareOf(trip)"] },
  refund: { name: "RefundDesk", at: [2, 0], methods: ["fareOf(trip)"] },
  trip: { name: "Trip", at: [1, 1], fields: ["distanceKm", "ratePerKm"] },
};
const GATHERED: ClassSpecs = {
  booking: { name: "BookingPage", at: [0, 0], methods: ["show(trip)"] },
  mail: { name: "TicketMail", at: [1, 0], methods: ["send(trip)"] },
  refund: { name: "RefundDesk", at: [2, 0], methods: ["payBack(trip)"] },
  trip: { name: "Trip", at: [1, 1], fields: ["distanceKm", "ratePerKm"], methods: ["fare()"] },
};

const scattered = (marks: NamedMarks) => [classes(SCATTERED, LINKS, marks)];
const gathered = (marks: NamedMarks) => [classes(GATHERED, LINKS, marks)];

const spreading = trace(
  text("New rule: no fare below 50. Who has to change?", "নতুন নিয়ম: ভাড়া ৫০-এর কম নয়। কাকে কাকে বদলাতে হবে?"),
  {
    window: text("What one class knows about another", "এক class অন্যটির যতটুকু জানে"),
    active: text("Code edited for the new rule", "নতুন নিয়মের জন্য যে code বদলাল"),
    done: text("Correct without being edited", "হাত না দিয়েও ঠিক আছে"),
    warn: text("Still follows the old rule", "এখনও পুরোনো নিয়মে চলছে"),
  },
  [
    {
      id: "scattered",
      label: text("The rule is spread out", "নিয়মটি ছড়িয়ে আছে"),
      frames: [
        frame(
          text("Three classes work out the fare", "ভাড়া হিসাব করছে তিনটি class"),
          text(
            "Each one reads both fields of `Trip` and multiplies them. The knowledge of what a fare is exists in three copies.",
            "তিনজনই `Trip`-এর field দুটি পড়ে নিজের মতো গুণ করে নিচ্ছে। ভাড়ার সূত্রটি তাই লেখা আছে তিন জায়গায়।",
          ),
          scattered({ window: [...ARROWS, "trip.distanceKm", "trip.ratePerKm"] }),
        ),
        frame(
          text("The rule changes, three classes are wrong", "নিয়ম বদলাল, ভুল হয়ে গেল তিনটি class"),
          text(
            "One sentence from the railway, “no fare below 50”, and every copy of the formula is out of date. `Trip` itself has nothing to correct.",
            "রেল শুধু বলেছে, “ভাড়া ৫০-এর কম হবে না”। তাতেই সূত্রের প্রতিটি copy পুরোনো হয়ে গেল। অথচ `Trip`-এ শুধরানোর মতো কিছুই নেই।",
          ),
          scattered({ warn: CALLERS }),
        ),
        frame(
          text("Two are fixed, one is forgotten", "দুটি ঠিক হলো, একটি বাদ পড়ল"),
          text(
            "A 12 km trip at 3 per km now sells for 50, but `RefundDesk` pays back 36. Everything compiles, because nothing in the code says that the three copies belong together.",
            "১২ km পথ, প্রতি km ৩। টিকিট বিক্রি হলো ৫০-এ, আর `RefundDesk` ফেরত দিল ৩৬। Compile-এ কিছুই ধরা পড়েনি, কারণ copy তিনটি যে একসঙ্গে বদলাতে হবে, সে কথা code-এর কোথাও লেখা নেই।",
          ),
          scattered({ active: ["booking", "mail"], warn: ["refund", "refund.fareOf(trip)"] }),
          "error",
        ),
      ],
    },
    {
      id: "gathered",
      label: text("The rule has one home", "নিয়মটি এক জায়গায়"),
      frames: [
        frame(
          text("Trip answers the question itself", "উত্তর দেয় Trip নিজেই"),
          text(
            "The formula moved to the class that holds its data. The callers know one thing about a trip: it has a `fare()`.",
            "সূত্রটি চলে গেছে সেই class-এ, যার কাছে data আছে। Caller-রা এখন trip সম্পর্কে একটি কথাই জানে: তার একটি `fare()` আছে।",
          ),
          gathered({ window: [...ARROWS, "trip.fare()"] }),
        ),
        frame(
          text("The rule changes in one method", "বদলাল একটি method"),
          text(
            "Raising the minimum to 50 is an edit to `fare()`. You find it at once, because fare rules have only one address.",
            "ভাড়া কমপক্ষে ৫০ করতে হলে হাত দিতে হয় শুধু `fare()`-এ। খুঁজতেও হয় না, ভাড়ার নিয়ম থাকে এই এক ঠিকানায়।",
          ),
          gathered({ active: ["trip", "trip.fare()"] }),
        ),
        frame(
          text("All three agree", "তিনজনের হিসাব এক"),
          text(
            "Page, mail and refund all say 50 for the short trip. None of those files was opened.",
            "ছোট পথটির জন্য page, mail আর refund, তিন জায়গাতেই এখন ৫০। তিনটি file-এর একটিও খুলতে হয়নি।",
          ),
          gathered({ done: CALLERS }),
          "success",
        ),
        frame(
          text("Some coupling remains", "কিছু coupling থেকেই গেল"),
          text(
            "Rename `fare()` and all three callers must follow. Low coupling means few, small and stable links. It does not mean none.",
            "`fare()`-এর নাম বদলালে তিন caller-কেই বদলাতে হবে। Low coupling মানে সংযোগ কম, ছোট আর স্থির। একেবারে শূন্য নয়।",
          ),
          gathered({ window: [...ARROWS, "trip.fare()"] }),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Coupling is how much one module depends on another: if you change A, how likely is it that B must change too? Cohesion is how well the things inside one module belong together. We aim for low coupling and high cohesion because most of the cost of software is changing it. When a rule lives in one focused place and others use it through a small interface, a change stays local, and that place can be understood and tested alone. Coupling can never be zero, because modules that never talk to each other do nothing useful together. The goal is few links, through narrow and stable interfaces.",
    "Coupling হলো এক module আরেকটির ওপর কতটা নির্ভর করে তার মাপ। সোজা প্রশ্ন: A বদলালে B-ও বদলাতে হবে কি? আর cohesion হলো একটি module-এর ভেতরের জিনিসগুলো কতটা একই কাজের সঙ্গে জড়িত, তার মাপ। Software-এর বেশির ভাগ খরচ যায় পরে বদলাতে গিয়ে, তাই আমরা coupling কম আর cohesion বেশি রাখতে চাই। একটি নিয়ম এক জায়গায় থাকলে আর বাকিরা ছোট একটি interface দিয়ে তা ব্যবহার করলে, বদলটি ওই জায়গাতেই আটকে থাকে। সেই অংশ আলাদা করে বোঝা যায়, test-ও করা যায়। Coupling কখনও শূন্য হয় না, কারণ module-গুলো একে অপরকে না চিনলে একসঙ্গে কোনো কাজই হতো না। লক্ষ্য হলো সংযোগ কম রাখা, আর তা যেন ছোট ও স্থির interface দিয়ে যায়।",
  ),
  sections: [
    {
      id: "one-change",
      title: text("Follow one change through the code", "একটি পরিবর্তন ধরে এগিয়ে দেখুন"),
      blocks: [
        {
          type: "text",
          text: text(
            "The two words are easier to grasp through a change than through a definition. A railway site stores a `Trip` with a distance and a rate. The fare appears on the booking page, in the ticket mail and at the refund desk.",
            "সংজ্ঞা মুখস্থ না করে একটি পরিবর্তন ধরে দেখলে শব্দ দুটি সহজে বোঝা যায়। রেলের টিকিটের একটি site ভাবুন। `Trip`-এ আছে দূরত্ব আর প্রতি km-এর ভাড়া। মোট ভাড়া দেখাতে হয় booking page-এ, টিকিটের mail-এ, আর টিকিট ফেরত দেওয়ার সময়।",
          ),
        },
        spreading,
        {
          type: "text",
          text: text(
            "Both problems are visible in the first version. **Coupling is high**: three classes know which fields a trip has and how to combine them. **Cohesion is low**: the fare rule is cut away from the data it needs, and `RefundDesk` does arithmetic that has nothing to do with refunds. Moving one method improves both at once, and that is typical. When related things sit together, fewer things need to reach across.",
            "প্রথম version-এ দুটি সমস্যাই আছে। **Coupling বেশি**, কারণ trip-এর কোন কোন field আছে আর সেগুলো দিয়ে কী করতে হয়, তা জানে তিনটি class। **Cohesion কম**, কারণ ভাড়ার নিয়ম পড়ে আছে তার data থেকে দূরে, আর `RefundDesk` এমন অঙ্ক কষছে যা ফেরত দেওয়ার কাজের অংশই নয়। একটি method সরাতেই দুটির উন্নতি হলো। সাধারণত এমনই হয়: যাদের একসঙ্গে থাকার কথা তারা একসঙ্গে থাকলে এক class-কে আরেকটির ভেতরের খবর কম জানতে হয়।",
          ),
        },
        {
          type: "code",
          language: "typescript",
          title: text("Before: the formula is copied, and one copy is stale", "আগে: সূত্রের copy অনেক, একটি পুরোনো"),
          code: `interface TripData {
  distanceKm: number;
  ratePerKm: number;
}

class BookingPage {
  fareOf(trip: TripData) {
    return Math.max(50, trip.distanceKm * trip.ratePerKm);
  }
}

class RefundDesk {
  fareOf(trip: TripData) {
    return trip.distanceKm * trip.ratePerKm; // nobody updated this one
  }
}

const short = { distanceKm: 12, ratePerKm: 3 };
console.log(new BookingPage().fareOf(short)); // 50
console.log(new RefundDesk().fareOf(short));  // 36`,
        },
        {
          type: "code",
          language: "typescript",
          title: text("After: the data and its rule live together", "পরে: data আর তার নিয়ম এক জায়গায়"),
          code: `class Trip {
  constructor(
    private readonly distanceKm: number,
    private readonly ratePerKm: number,
  ) {}

  fare(): number {
    return Math.max(50, this.distanceKm * this.ratePerKm);
  }
}

class RefundDesk {
  payBack(trip: Trip) {
    return \`Refund: \${trip.fare()}\`;
  }
}`,
        },
      ],
    },
    {
      id: "recognize",
      title: text("How to recognize each one", "চিনবেন কীভাবে"),
      blocks: [
        {
          type: "text",
          text: text(
            "For **cohesion**, try to say what the class does in one sentence. If you need “and” between unrelated jobs, or half of the methods never touch the fields the other half uses, two classes are living in one file. Names such as `Utils` or `Manager` are a frequent hint.",
            "**Cohesion** বুঝতে class-টির কাজ এক বাক্যে বলার চেষ্টা করুন। সম্পর্কহীন দুটি কাজ যদি “আর” দিয়ে জুড়তে হয়, কিংবা অর্ধেক method যে field ব্যবহার করে বাকি অর্ধেক তা ছুঁয়েও না দেখে, তাহলে আসলে দুটি class এক file-এ রয়ে গেছে। নামেও ইঙ্গিত থাকে, যেমন `Utils` বা `Manager`।",
          ),
        },
        {
          type: "text",
          text: text(
            "For **coupling**, ask how much one side must know about the other. From tight to loose:",
            "**Coupling** বুঝতে দেখুন, এক পক্ষকে অন্য পক্ষের কতটা ভেতরের খবর জানতে হচ্ছে। শক্ত থেকে আলগা, এই ক্রমে:",
          ),
        },
        {
          type: "table",
          caption: text("What one module knows about another", "এক module অন্যটির কতটুকু জানে"),
          headers: [text("The link", "সংযোগের ধরন"), text("Example", "উদাহরণ"), text("What breaks it", "কী হলে ভাঙে")],
          rows: [
            [
              text("Uses the inside of the other", "অন্যের ভেতরে হাত দেয়"),
              text("The mail class edits a trip's fields.", "Mail-এর class trip-এর field নিজেই বদলে দেয়।"),
              text("Any internal change", "ভেতরের যেকোনো বদল"),
            ],
            [
              text("Shares global data", "Global data share করে"),
              text("All read and write one `currentTrip` variable.", "সবাই একই `currentTrip` variable পড়ে আর লেখে।"),
              text("Any writer, at any time", "যেকোনো সময় যে কেউ লিখলে"),
            ],
            [
              text("Steers the other with a flag", "Flag দিয়ে অন্যকে চালায়"),
              text("`print(trip, true)` picks a branch inside.", "`print(trip, true)` ঠিক করে দেয় ভেতরের কোন branch চলবে।"),
              text("A new mode", "নতুন কোনো mode এলে"),
            ],
            [
              text("Passes only what is needed", "শুধু দরকারটুকু দেয়"),
              text("`charge(amount)` receives one number.", "`charge(amount)` পায় একটি সংখ্যা।"),
              text("Only a change in that contract", "কেবল ওই contract বদলালে"),
            ],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("The worst coupling has no arrow", "সবচেয়ে বিপজ্জনক coupling চোখে দেখা যায় না"),
          text: text(
            "`BookingPage` and `RefundDesk` never mention each other, yet they had to change together. Duplicated knowledge is coupling that neither the compiler nor a class diagram shows. The version history does: look for files that keep appearing in the same commits.",
            "`BookingPage` আর `RefundDesk` একে অপরের নামও নেয় না, অথচ বদলাতে হচ্ছিল একসঙ্গে। একই নিয়ম একাধিক জায়গায় লেখা থাকাও coupling, যা compiler ধরে না, class diagram-এও আসে না। ধরা পড়ে version history-তে: কোন file-গুলো বারবার একই commit-এ বদলাচ্ছে, সেটি দেখুন।",
          ),
        },
      ],
    },
    {
      id: "why",
      title: text("What you gain, and where to stop", "লাভ কী, আর কোথায় থামবেন"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Changes stay small.** One rule, one file, one review.",
              "**বদল ছোট থাকে।** একটি নিয়ম, একটি file, একটি review।",
            ),
            text(
              "**You can test a part alone.** `fare()` needs two numbers, not a page, a mail server and a refund.",
              "**আলাদা করে test করা যায়।** `fare()`-এর জন্য লাগে দুটি সংখ্যা। Page, mail server বা refund কিছুই সাজাতে হয় না।",
            ),
            text(
              "**You can read a part alone.** A new teammate can understand fares without first learning refunds.",
              "**আলাদা করে পড়া যায়।** নতুন কেউ এসে refund না বুঝেও ভাড়ার অংশটি বুঝে নিতে পারে।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "The two goals also limit each other. Put everything in one class and nothing crosses a border, but cohesion is gone. Split everything into one-method classes and every small task becomes a tour through ten files, which is coupling again. Depending on something stable, such as the standard library, is cheap, so do not wrap it just to lower a count. Spend your effort on the borders between large modules and on rules that change often.",
            "দুটি লক্ষ্য আবার একে অপরকে সীমার মধ্যে রাখে। সব এক class-এ ঢোকালে বাইরে কোনো সংযোগ থাকে না ঠিকই, কিন্তু cohesion আর থাকে না। আবার প্রতিটি method-কে আলাদা class বানালে সামান্য একটি কাজ বুঝতেও দশটি file ঘুরতে হয়, মানে coupling-ই ফিরে এলো। যা সহজে বদলায় না, যেমন standard library, তার ওপর নির্ভর করায় খরচ কম। শুধু সংখ্যা কমাতে গিয়ে তাকে আলাদা class দিয়ে মুড়বেন না। বড় module-গুলোর সীমানা আর ঘন ঘন বদলানো নিয়ম, মনোযোগ দিন এই দুই জায়গায়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Coupling is about links between modules. Cohesion is about what sits inside one.",
      "Coupling দেখে module-গুলোর মাঝের সংযোগ, cohesion দেখে একটি module-এর ভেতরটা।",
    ),
    text(
      "Judge a design by a likely change: how many files must you open?",
      "Design যাচাই করুন সম্ভাব্য একটি পরিবর্তন দিয়ে: কয়টি file খুলতে হবে?",
    ),
    text(
      "Keep a rule next to the data it needs. That usually improves both at once.",
      "নিয়মকে রাখুন তার data-র পাশে। বেশির ভাগ সময় এতে দুটিরই উন্নতি হয়।",
    ),
    text(
      "Aim for few, narrow and stable links, not for zero links.",
      "সংযোগ শূন্য করা লক্ষ্য নয়। লক্ষ্য হলো কম, ছোট আর স্থির সংযোগ।",
    ),
  ],
  references: cite("fowler-coupling", "wiki-coupling", "wiki-cohesion", "gfg-coupling", "sm-shotgun"),
};
