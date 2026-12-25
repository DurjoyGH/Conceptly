import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { cells, frame, map, text, trace, vars, type Marks } from "../builders";

const COUNTER = "Ticket.sold";

type Result = "waiting" | "passed" | "failed";
interface TestRun {
  name: "oneSale" | "twoSales";
  result?: Result;
  got?: number;
}

/** The static counter, and the two tests in the order they run. */
function testing(sold: number, runs: TestRun[], changed = false): PanelInput[] {
  const wanted = { oneSale: 1, twoSales: 2 };
  const value = ({ name, got }: TestRun) =>
    got === undefined
      ? text(`expects ${wanted[name]}`, `চাই ${wanted[name]}`)
      : text(`expects ${wanted[name]}, got ${got}`, `চাই ${wanted[name]}, পেল ${got}`);
  const named = (result: Result) => runs.filter((run) => run.result === result).map(({ name }) => name);
  return [
    vars({ [COUNTER]: sold }, changed ? [COUNTER] : []),
    map(text("Tests, in running order", "Test, যে ক্রমে চলছে"), runs.map((run) => [run.name, value(run)] as const), {
      done: named("passed"),
      warn: named("failed"),
    }),
  ];
}

const THREADS = ["Thread A", "Thread B"];
const STEPS = ["read", "add", "write"];

/** The shared counter, and what each thread has done so far. */
function threads(sold: number, rows: [a: number[], b: number[]], marks: [a: Marks, b: Marks] = [{}, {}], changed = false): PanelInput[] {
  const row = (values: number[], own: Marks) => cells(STEPS.map((_, index) => values[index] ?? ""), own);
  return [
    vars({ [COUNTER]: sold }, changed ? [COUNTER] : []),
    { kind: "grid", rowLabels: THREADS, columnLabels: STEPS, rows: [row(rows[0], marks[0]), row(rows[1], marks[1])] },
  ];
}

const sharedCounter = trace(
  text("One counter, many users", "Counter একটি, ব্যবহারকারী অনেক"),
  {
    active: text("Happens in this step", "এই ধাপে যা ঘটছে"),
    done: text("Correct result", "ঠিক ফল"),
    muted: text("Finished earlier", "আগেই শেষ"),
    warn: text("Wrong result", "ভুল ফল"),
  },
  [
    {
      id: "tests",
      label: text("Two tests", "দুটি test"),
      frames: [
        frame(
          text("Both tests assume a fresh counter", "দুটি test-ই ধরে নিয়েছে counter শূন্য"),
          text(
            "`oneSale` sells one ticket and expects 1. `twoSales` sells two and expects 2. Each is correct when you read it alone.",
            "`oneSale` একটি ticket বেচে আশা করে 1। `twoSales` দুটি বেচে আশা করে 2। আলাদা করে পড়লে কোনোটিতেই ভুল নেই।",
          ),
          testing(0, [{ name: "oneSale" }, { name: "twoSales" }]),
        ),
        frame(
          text("The first test passes", "প্রথম test পাস"),
          text(
            "One sale, and the counter says 1. The test ends here, but the class stays loaded and so does its 1.",
            "একটি বিক্রি, counter-এও 1। Test শেষ, কিন্তু class-টি memory-তে রয়ে গেছে। ওই 1-ও রয়ে গেছে তার সঙ্গে।",
          ),
          testing(1, [{ name: "oneSale", result: "passed", got: 1 }, { name: "twoSales" }], true),
        ),
        frame(
          text("The second one inherits the leftovers", "দ্বিতীয়টির শুরুই হলো 1 থেকে"),
          text(
            "It sells two tickets, starting from 1. It gets 3 and fails, although nothing is wrong with the test or with the selling code.",
            "দুটি ticket বেচল, কিন্তু গোনা শুরু হয়েছিল 1 থেকে। হলো 3, তাই ফেল। অথচ test বা বিক্রির code, কোথাও ভুল নেই।",
          ),
          testing(3, [{ name: "oneSale", result: "passed", got: 1 }, { name: "twoSales", result: "failed", got: 3 }], true),
        ),
        frame(
          text("Reverse the order, and the other one fails", "ক্রম উল্টালে ফেল করে অন্যটি"),
          text(
            "Now `twoSales` runs first and passes, and `oneSale` gets 3. Run either of them alone and it passes. The order decides, not the code.",
            "এবার `twoSales` আগে চলে পাস করল, আর `oneSale` পেল 3। যেকোনো একটি একা চালান, পাস করবে। ফল ঠিক করছে চালানোর ক্রম, code নয়।",
          ),
          testing(3, [{ name: "twoSales", result: "passed", got: 2 }, { name: "oneSale", result: "failed", got: 3 }], true),
        ),
      ],
    },
    {
      id: "threads",
      label: text("Two threads", "দুটি thread"),
      frames: [
        frame(
          text("41 sold, two buyers at once", "বিক্রি 41, একসঙ্গে দুই ক্রেতা"),
          text(
            "Two requests each create a ticket, on two threads. `sold++` looks like one action, but it is three: read, add, write.",
            "দুটি request দুটি thread-এ একটি করে ticket বানাচ্ছে। `sold++` দেখতে একটি কাজ, আসলে তিনটি: পড়া, যোগ করা, লেখা।",
          ),
          threads(41, [[], []]),
        ),
        frame(
          text("Thread A reads 41", "Thread A পড়ল 41"),
          text(
            "It now holds its own copy of the number. Before it can go on, the scheduler switches to the other thread.",
            "সংখ্যাটির একটি copy এখন তার নিজের কাছে। আর এগোনোর আগেই scheduler পাঠিয়ে দিল অন্য thread-এ।",
          ),
          threads(41, [[41], []], [{ active: [0] }, {}]),
        ),
        frame(
          text("Thread B also reads 41", "Thread B-ও পড়ল 41"),
          text(
            "Nothing has been written yet, so it sees the same value. From here on the result is bound to be wrong.",
            "এখনও কেউ কিছু লেখেনি, তাই সে-ও দেখল একই সংখ্যা। ফল যে ভুল হবে, তা এখানেই ঠিক হয়ে গেল।",
          ),
          threads(41, [[41], [41]], [{ muted: [0] }, { active: [0] }]),
        ),
        frame(
          text("Thread A adds and writes 42", "Thread A যোগ করে লিখল 42"),
          text(
            "One ticket is counted. Thread B does not know, because it already has its copy of 41.",
            "একটি ticket গোনা হলো। Thread B তা জানে না, কারণ তার হাতে আগেই নেওয়া 41।",
          ),
          threads(42, [[41, 42, 42], [41]], [{ muted: [0], active: [1, 2] }, { muted: [0] }], true),
        ),
        frame(
          text("Thread B writes 42 as well", "Thread B-ও লিখল 42"),
          text(
            "It overwrites the first update with the same number. Two tickets sold, one counted, and no error anywhere.",
            "আগের লেখার ওপর সে একই সংখ্যা বসিয়ে দিল। বিক্রি হলো দুটি, গোনা হলো একটি, অথচ কোথাও কোনো error নেই।",
          ),
          threads(42, [[41, 42, 42], [41, 42, 42]], [{ muted: [0, 1, 2] }, { muted: [0], warn: [1, 2] }]),
        ),
      ],
    },
    {
      id: "atomic",
      label: text("Atomic update", "Atomic update"),
      frames: [
        frame(
          text("Thread A does all three steps", "Thread A তিনটি ধাপই সারল"),
          text(
            "An atomic increment cannot be split. No other thread can change the counter between its read and its write.",
            "Atomic increment ভাঙা যায় না। পড়া আর লেখার মাঝখানে অন্য কোনো thread counter বদলাতে পারে না।",
          ),
          threads(42, [[41, 42, 42], []], [{ active: [0, 1, 2] }, {}], true),
        ),
        frame(
          text("Thread B starts from 42", "Thread B শুরু করল 42 থেকে"),
          text(
            "It reads the new value and writes 43. Both tickets are counted, whichever thread happens to go first.",
            "নতুন সংখ্যাটি পড়ে সে লিখল 43। কে আগে গেল তাতে কিছু যায় আসে না, দুটি ticket-ই গোনা হলো।",
          ),
          threads(43, [[41, 42, 42], [42, 43, 43]], [{ muted: [0, 1, 2] }, { done: [0, 1, 2] }], true),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "An instance member belongs to one object, so every object has its own value. A static member belongs to the class, so there is one value that everybody shares. Constants and small functions without state are fine as static. Trouble starts when a static field can change. In tests, one test leaves its value behind for the next, so results depend on the order in which they run. With several threads, two updates can overlap and one is lost. I would move such state into an ordinary object that is passed to the code that needs it, and make that object thread-safe if several threads share it.",
    "Instance member থাকে প্রতিটি object-এর নিজের, তাই একেক object-এ মান একেক রকম হতে পারে। Static member থাকে class-এর, মান একটিই, সবাই সেটিই ব্যবহার করে। Constant বা state-হীন ছোট function static হলে অসুবিধা নেই। গোলমাল শুরু হয় static field বদলানো গেলে। এক test যে মান রেখে যায়, পরের test সেখান থেকেই শুরু করে। তাই ফল নির্ভর করে কোনটি আগে চলল তার ওপর। একাধিক thread থাকলে দুটি update একই সময়ে চলে একটি হারিয়ে যেতে পারে। এমন state আমি সাধারণ একটি object-এ সরাই, যার দরকার তার হাতে সেটি তুলে দিই। আর কয়েকটি thread ওই object share করলে সেটিকে thread-safe করি।",
  ),
  sections: [
    {
      id: "difference",
      title: text("Who does the value belong to?", "মানটি কার?"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("Three members, three different lives", "তিনটি member, তিন রকম জীবন"),
          code: `class Ticket {
    static final int PRICE = 500; // one for the class, never changes
    private static int sold = 0;  // one for the class, changes: the risk
    private final String buyer;   // one for each ticket

    Ticket(String buyer) {
        this.buyer = buyer;
        sold++;
    }

    String buyer() { return buyer; } // needs a ticket: ticket.buyer()
    static int sold() { return sold; } // needs only the class: Ticket.sold()
}`,
        },
        {
          type: "text",
          text: text(
            "Create a hundred tickets and there are a hundred `buyer` fields, but still one `sold`. A static method is called on the class, so it has no `this`. That is why `sold()` could not return `buyer`: whose buyer would it be? An instance method can use both kinds.",
            "একশোটি ticket বানালে `buyer` field হবে একশোটি, কিন্তু `sold` সেই একটিই। Static method-কে ডাকা হয় class-এর নামে, তাই তার কোনো `this` নেই। `sold()`-এর ভেতর থেকে `buyer` return করা যায় না ঠিক এ কারণেই: কোন ticket-এর buyer? Instance method অবশ্য দুই ধরনের member-ই ব্যবহার করতে পারে।",
          ),
        },
        {
          type: "text",
          text: text(
            "The second difference is lifetime. `buyer` goes away with its ticket. `sold` stays as long as the class is loaded, which in most programs means until the process ends. Any code that can reach the class can also reach that value. In effect, a mutable static field is a global variable with a class name in front of it.",
            "আয়ুতেও তফাত আছে। Ticket-টি গেলে তার `buyer`-ও যায়। কিন্তু class যতক্ষণ load করা আছে, `sold` ততক্ষণ থাকে, মানে বেশির ভাগ program-এ একেবারে process শেষ হওয়া পর্যন্ত। Class-টির নাগাল যে পায়, এই মানের নাগালও সে পায়। বদলানো যায় এমন static field তাই আসলে একটি global variable, নামের আগে শুধু class-এর নাম বসানো।",
          ),
        },
      ],
    },
    {
      id: "trouble",
      title: text("How shared state goes wrong", "Shared state থেকে যেভাবে সমস্যা হয়"),
      blocks: [
        sharedCounter,
        {
          type: "text",
          text: text(
            "**In tests**, the damage is a suite you cannot trust. A test passes on your laptop and fails on the build server because the order changed, or because the server runs tests in parallel. Calling `Ticket.reset()` before each test helps only while everyone remembers it and only one test runs at a time. There is a quieter cost too: the dependency is invisible. Nothing in a method's parameters tells you that it reads or changes a static field.",
            "**Test-এর বেলায়** পুরো suite-এর ওপর থেকেই ভরসা উঠে যায়। আপনার laptop-এ যে test পাস, build server-এ সেটিই ফেল, কারণ সেখানে ক্রম আলাদা, কিংবা test চলে পাশাপাশি। প্রতি test-এর আগে `Ticket.reset()` ডাকলে কাজ হয়, তবে যতদিন সবাই মনে রাখে আর একবারে একটি test চলে, ততদিনই। আরেকটি ক্ষতি চোখে পড়ে না: dependency-টি লুকানো। Method-এর parameter দেখে বোঝার উপায় নেই যে ভেতরে সে একটি static field পড়ছে বা বদলাচ্ছে।",
          ),
        },
        {
          type: "text",
          text: text(
            "**With threads**, the damage is a wrong number and no error message. Take a program that runs `sold++` 100,000 times on each of two threads. The total should be 200,000. Five runs on an ordinary laptop gave between 147,330 and 178,200, a different number each time. Marking the field `volatile` did not repair it. That makes each read see the latest write, but the read, the add and the write are still three separate steps.",
            "**একাধিক thread থাকলে** সংখ্যা ভুল আসে, অথচ কোনো error message আসে না। ধরুন দুটি thread-এর প্রতিটি ১,০০,০০০ বার `sold++` চালাল। মোট হওয়ার কথা ২,০০,০০০। সাধারণ একটি laptop-এ পাঁচবার চালিয়ে পাওয়া গেছে ১,৪৭,৩৩০ থেকে ১,৭৮,২০০-এর মধ্যে, একেকবার একেক সংখ্যা। Field-টিকে `volatile` করেও লাভ হয়নি। তাতে সবশেষে লেখা মানটি পড়া যায় ঠিকই, কিন্তু পড়া, যোগ আর লেখা তিনটি আলাদা ধাপই থেকে যায়।",
          ),
        },
      ],
    },
    {
      id: "fix",
      title: text("What to do instead", "তাহলে কী করবেন"),
      blocks: [
        {
          type: "text",
          text: text(
            "There are two problems, and each needs its own fix. Turning the static field into a field of an object that you pass in solves the test problem, because every test can create its own. It does not solve the thread problem: if two threads share that one object, they still collide. For that, the update itself must be atomic.",
            "সমস্যা দুটি, সমাধানও দুটি। Static field-টিকে একটি object-এর field বানিয়ে বাইরে থেকে দিলে test-এর ঝামেলা মেটে, কারণ প্রতিটি test তখন নিজের জন্য নতুন একটি বানাতে পারে। এতে কিন্তু thread-এর সমস্যা যায় না। দুটি thread ওই একই object share করলে সংঘর্ষ আগের মতোই হবে। সেজন্য update-টিকেই atomic হতে হয়।",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("An ordinary object, safe to share", "সাধারণ একটি object, share করাও নিরাপদ"),
          code: `import java.util.concurrent.atomic.AtomicInteger;

class SalesCounter {
    private final AtomicInteger sold = new AtomicInteger();

    void add() { sold.incrementAndGet(); } // read, add and write as one step
    int total() { return sold.get(); }
}

class TicketOffice {
    private final SalesCounter counter;

    TicketOffice(SalesCounter counter) { // the dependency is now visible
        this.counter = counter;
    }

    void sell(String buyer) {
        // create and store the ticket for the buyer
        counter.add();
    }
}`,
        },
        {
          type: "text",
          text: text(
            "The application creates one `SalesCounter` at startup and gives it to every office. There is still a single counter, but that is now a decision made in one place, not something the class forces on everyone. If an update touches several fields, one atomic number is not enough and you need a lock around all of them.",
            "Application চালু হওয়ার সময় একটি `SalesCounter` বানিয়ে সব office-এর হাতে দেয়। Counter এখনও একটিই, তবে সে সিদ্ধান্ত নেওয়া হচ্ছে একটি নির্দিষ্ট জায়গায়, class সেটি সবার ওপর চাপিয়ে দিচ্ছে না। একটি update-এ যদি কয়েকটি field একসঙ্গে বদলায়, তখন একটি atomic সংখ্যায় কুলাবে না, সবগুলোকে ঘিরে lock লাগবে।",
          ),
        },
        {
          type: "table",
          caption: text("Is this static member a problem?", "এই static member-এ কি সমস্যা আছে?"),
          headers: [text("Static member", "Static member"), text("Verdict", "রায়"), text("Reason", "কারণ")],
          rows: [
            [
              text("A constant, such as `PRICE`", "Constant, যেমন `PRICE`"),
              text("Fine", "ঠিক আছে"),
              text("Nobody can change it, so sharing is harmless.", "কেউ বদলাতে পারে না, তাই share করায় ক্ষতি নেই।"),
            ],
            [
              text("A function of its inputs, such as `Math.max`", "শুধু input-নির্ভর function, যেমন `Math.max`"),
              text("Fine", "ঠিক আছে"),
              text("It keeps no state between calls.", "এক call থেকে আরেক call-এ সে কিছু মনে রাখে না।"),
            ],
            [
              text("A `static final` list or map", "`static final` list বা map"),
              text("Check it", "দেখে নিন"),
              text("`final` fixes the reference. The content can still change.", "`final` আটকায় শুধু reference। ভেতরের জিনিস তবু বদলানো যায়।"),
            ],
            [
              text("A counter, cache or current user", "Counter, cache বা current user"),
              text("Avoid", "এড়িয়ে চলুন"),
              text("Everyone shares it, and it changes.", "সবাই share করে, আবার বদলায়ও।"),
            ],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("One per process is not one per system", "Process-এ একটি মানে পুরো system-এ একটি নয়"),
          text: text(
            "If the application runs on three servers, there are three `sold` counters, and each returns to zero on restart. A number the business relies on, such as tickets left, belongs in the database.",
            "Application তিনটি server-এ চললে `sold`-ও হবে তিনটি, আর restart দিলেই প্রতিটি আবার শূন্য। কয়টি ticket বাকি আছে, এমন যে সংখ্যার ওপর ব্যবসা চলে, তার জায়গা database-এ।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Instance: one value per object. Static: one value per class, shared by all code that can reach it.",
      "Instance মানে প্রতি object-এ একটি মান। Static মানে পুরো class-এর জন্য একটি, class-টি যে code-এর নাগালে আছে, সবাই সেটিই ব্যবহার করে।",
    ),
    text(
      "Static constants and functions without state are safe. Static state that changes is a global variable.",
      "Static constant আর state-হীন function নিরাপদ। যে static state বদলায়, সেটি আসলে global variable।",
    ),
    text(
      "If a test passes alone and fails in the suite, look for state that survives between tests.",
      "একা চালালে পাস, সবার সঙ্গে চালালে ফেল? খুঁজুন, এক test থেকে আরেক test-এ কোন state থেকে যাচ্ছে।",
    ),
    text(
      "Passing the state in as an object fixes the tests. Only an atomic update or a lock fixes the threads.",
      "State-কে object বানিয়ে বাইরে থেকে দিলে test ঠিক হয়। Thread-এর জন্য চাই atomic update বা lock।",
    ),
  ],
  references: cite("java-static", "java-interference", "ms-static", "ms-unit-testing", "cpp-core-guidelines"),
};
