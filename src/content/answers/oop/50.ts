import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, type NamedMarks } from "../builders";

type ObjectsSpec = Parameters<typeof objects>[0];
type ObjectSpec = ObjectsSpec["objects"][number];

const SERVICE: ObjectSpec = {
  id: "service",
  type: "BookingService",
  fields: [
    { name: "holds", to: "holds" },
    { name: "clock", to: "clock" },
    { name: "payments", to: "payments" },
  ],
};

/** The old service. `inside` says whether `confirm` is running, with the things it creates. */
function old(inside: boolean, marks: NamedMarks): PanelInput[] {
  return [
    objects(
      {
        variables: [
          { name: "service", to: "service" },
          ...(inside
            ? [
                { name: "db", to: "db" },
                { name: "now", value: "14:23:07" },
                { name: "api", to: "api" },
              ]
            : []),
        ],
        objects: [
          { id: "service", type: "BookingService", fields: [] },
          ...(inside
            ? [
                { id: "db", type: "Connection", fields: [{ name: "url", value: "prod-db" }] },
                { id: "api", type: "PayApi", fields: [{ name: "url", value: "pay.example.com" }] },
              ]
            : []),
        ],
      },
      marks,
    ),
  ];
}

/** The new service with three given parts. Without `ready`, the service itself does not exist yet. */
function wired(parts: ObjectSpec[], ready: boolean, marks: NamedMarks): PanelInput[] {
  return [
    objects(
      {
        variables: [
          { name: "holds", to: "holds" },
          { name: "clock", to: "clock" },
          { name: "payments", to: "payments" },
          ...(ready ? [{ name: "service", to: "service" }] : []),
        ],
        objects: ready ? [SERVICE, ...parts] : parts,
      },
      marks,
    ),
  ];
}

const production: ObjectSpec[] = [
  { id: "holds", type: "SqlHolds", fields: [{ name: "pool", value: "prod-db" }] },
  { id: "clock", type: "SystemClock", fields: [{ name: "now", value: text("real time", "আসল সময়") }] },
  { id: "payments", type: "PayApiGateway", fields: [{ name: "url", value: "pay.example.com" }] },
];
const inTest = (now: string, charged: string): ObjectSpec[] => [
  { id: "holds", type: text("fake holds", "নকল holds"), fields: [{ name: "h1", value: "10:00:00" }] },
  { id: "clock", type: "FixedClock", fields: [{ name: "now", value: now }] },
  { id: "payments", type: text("fake payments", "নকল payments"), fields: [{ name: "charged", value: charged }] },
];

const wiring = trace(
  text("Who creates the database, the clock and the API client?", "Database, clock আর API client বানায় কে?"),
  {
    active: text("Created or changed in this step", "এই ধাপে তৈরি হলো বা বদলাল"),
    window: text("Used by the service in this step", "এই ধাপে service যা ব্যবহার করছে"),
    warn: text("Out of the test's reach", "Test-এর নাগালের বাইরে"),
  },
  [
    {
      id: "before",
      label: text("Before", "আগে"),
      frames: [
        frame(
          text("It looks as if it needs nothing", "দেখে মনে হয় কিছুই লাগে না"),
          text(
            "The test writes `new BookingService()` and gets an object. Nothing warns it about a database or a payment API.",
            "Test লিখল `new BookingService()`, object-ও পেয়ে গেল। Database বা payment API-র কথা কেউ তাকে জানাল না।",
          ),
          old(false, { active: ["service"] }),
        ),
        frame(
          text("The method creates its own world", "Method নিজেই সব বানিয়ে নেয়"),
          text(
            "Inside `confirm`, a real connection, the real time and a real client appear. They are local to the method, so the test cannot replace them.",
            "`confirm`-এর ভেতরে হাজির হলো আসল connection, আসল সময়, আসল client। সবই method-এর local, তাই test এগুলো বদলে দিতে পারে না।",
          ),
          old(true, { warn: ["db", "now", "api"] }),
        ),
        frame(
          text("Only one word comes back", "ফেরত আসে শুধু একটি শব্দ"),
          text(
            "The test sees `confirmed`. The charge stays behind at the real provider, and so does the row the test had to insert first.",
            "Test দেখল শুধু `confirmed`। কিন্তু আসল provider-এর কাছে টাকা কাটা হয়ে গেছে, আর test আগে যে row বসিয়েছিল সেটিও database-এ পড়ে আছে।",
          ),
          old(false, {}),
          "error",
        ),
      ],
    },
    {
      id: "production",
      label: text("After, in production", "পরে, production-এ"),
      frames: [
        frame(
          text("The parts come first", "আগে তৈরি হয় অংশগুলো"),
          text(
            "When the application starts, `main` creates the real parts. It is the only place that names these classes.",
            "Application চালু হওয়ার সময় `main` আসল অংশগুলো বানায়। এই class-গুলোর নাম লেখা থাকে শুধু এখানেই।",
          ),
          wired(production, false, { active: ["holds", "clock", "payments"] }),
        ),
        frame(
          text("The service receives them", "Service সেগুলো হাতে পায়"),
          text(
            "All three go in through the constructor. The service knows only their abstract types and does not ask where they came from.",
            "তিনটিই ঢোকে constructor দিয়ে। Service চেনে শুধু তাদের abstract type, কোথা থেকে এলো তা জানতে চায় না।",
          ),
          wired(production, true, { active: ["service", "service.holds", "service.clock", "service.payments"] }),
        ),
      ],
    },
    {
      id: "test",
      label: text("After, in a test", "পরে, test-এ"),
      frames: [
        frame(
          text("The same class, other parts", "একই class, অন্য অংশ"),
          text(
            "The test plays the role of `main` and passes in objects it controls. Seat hold `h1` was made at 10:00:00.",
            "এবার `main`-এর কাজটি করছে test। সে এমন object দিল যা তার নিজের হাতে। `h1` নামের seat hold হয়েছে 10:00:00-এ।",
          ),
          wired(inTest("10:09:59", "-"), true, { active: ["holds", "clock", "payments"] }),
        ),
        frame(
          text("One second before the limit", "সময় ফুরোনোর এক সেকেন্ড আগে"),
          text(
            "The clock says 10:09:59, so the hold is still valid. The fake remembers that `h1` was charged, and no money moved.",
            "Clock বলছে 10:09:59, তাই hold এখনও চলে। `h1`-এর টাকা যে নেওয়া হলো, নকলটি তা মনে রাখল। আসলে কোনো টাকা কাটেনি।",
          ),
          wired(inTest("10:09:59", "h1"), true, {
            window: ["service", "service.holds", "service.clock", "service.payments"],
            active: ["payments.charged"],
          }),
        ),
        frame(
          text("Exactly at the limit", "ঠিক সীমার মুহূর্তে"),
          text(
            "A new run gets a clock that says 10:10:00. The hold has expired, and `charged` stays empty. Nobody waited ten minutes.",
            "নতুন করে চালানো হলো, এবার clock বলছে 10:10:00। Hold-এর মেয়াদ শেষ, `charged`-ও ফাঁকা। দশ মিনিট কাউকে বসে থাকতে হয়নি।",
          ),
          wired(inTest("10:10:00", "-"), true, {
            window: ["service", "service.holds", "service.clock"],
            active: ["clock.now"],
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
    "It is hard to test because the test cannot get between the service and the outside world. Every call needs a real database, runs at whatever time it is, and contacts a real third party. Such tests are slow, give different results on different days, and cannot produce a timeout or an expired record on demand. I would pass the three dependencies in through the constructor, as small interfaces: a repository, a clock and a gateway. One place at startup creates the real ones, and a test passes in simple fakes. I would also move the pure rules, such as “is this expired?”, into code that needs no dependency at all, and keep a few integration tests for the real database and API.",
    "Test করা কঠিন, কারণ service আর বাইরের জগতের মাঝখানে test নিজের কিছু বসাতে পারে না। প্রতিটি call-এ আসল database লাগে, তখন যে সময় সেটিই ধরা হয়, আর আসল third party-র কাছে request যায়। এমন test ধীর, একেক দিন একেক ফল দেয়, আর ইচ্ছেমতো একটি timeout বা মেয়াদ ফুরোনো record তৈরি করা যায় না। আমি তিনটি dependency-ই constructor দিয়ে ঢোকাব, ছোট ছোট interface হিসেবে: একটি repository, একটি clock আর একটি gateway। আসলগুলো তৈরি হবে শুরুতে, একটিমাত্র জায়গায়। Test দেবে সহজ কিছু fake, মানে নকল object। “মেয়াদ কি শেষ?”-এর মতো নিয়মগুলো সরিয়ে নেব এমন code-এ, যার কোনো dependency-ই লাগে না। আর আসল database ও API-র জন্য অল্প কয়েকটি integration test রাখব।",
  ),
  sections: [
    {
      id: "why-hard",
      title: text("What makes it hard to test", "Test করতে গেলে আটকায় কোথায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "Take a ticket site that holds a seat for ten minutes. `confirm` loads the hold, checks that it has not expired, and charges the customer:",
            "একটি ticket-এর site ভাবুন, যেখানে seat দশ মিনিট ধরে রাখা হয়। `confirm` সেই hold খুঁজে আনে, মেয়াদ আছে কি না দেখে, তারপর টাকা নেয়:",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("Before: the method builds everything it uses", "আগে: যা লাগে, method নিজেই বানায়"),
          code: `class BookingServiceBefore {
    String confirm(String holdId) throws SQLException {
        try (Connection db = DriverManager.getConnection(
                "jdbc:postgresql://prod-db/tickets")) {            // 1
            PreparedStatement query = db.prepareStatement(
                "SELECT held_at, price FROM holds WHERE id = ?");
            query.setString(1, holdId);
            ResultSet row = query.executeQuery();
            row.next();
            Instant end = row.getTimestamp("held_at").toInstant()
                .plus(Duration.ofMinutes(10));
            if (!Instant.now().isBefore(end)) return "expired";    // 2
            new PayApi("https://pay.example.com")
                .charge(holdId, row.getLong("price"));             // 3
            return "confirmed";
        }
    }
}

class PayApi { // stands for the provider's client
    PayApi(String url) {}
    void charge(String reference, long price) { /* HTTP request */ }
}`,
        },
        {
          type: "table",
          caption: text("What each of the three lines costs a test", "তিনটি লাইন test-এর কাজ যেভাবে কঠিন করে"),
          headers: [text("Line", "লাইন"), text("What the test needs", "Test-এর যা লাগে"), text("Hard to produce on demand", "চাইলেই যা ঘটানো যায় না")],
          rows: [
            [
              text("1. Opens a connection", "1. Connection খোলা"),
              text("A running database with the right tables and rows. Slow, and tests can disturb each other.", "চালু database, তাতে ঠিক table আর row। ধীর, আবার এক test আরেকটির data নষ্ট করতে পারে।"),
              text("A database that is down", "Database বন্ধ থাকার অবস্থা"),
            ],
            [
              text("2. Reads the clock", "2. ঘড়ি দেখা"),
              text("Rows with times relative to “now”, or ten minutes of waiting", "“এখন”-এর সঙ্গে মিলিয়ে বানানো row, নয়তো দশ মিনিট বসে থাকা"),
              text("The exact moment of expiry", "মেয়াদ শেষ হওয়ার ঠিক মুহূর্তটি"),
            ],
            [
              text("3. Calls the provider", "3. Provider-কে call করা"),
              text("A network and a test account, or real money", "Network আর test account, নয়তো আসল টাকা"),
              text("A timeout or a refusal", "একটি timeout বা প্রত্যাখ্যান"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "All three have one cause. The method decides **which** object it works with and **uses** it in the same place, so there is no point where a test could supply something else. The constructor even hides the problem, because it takes no arguments.",
            "তিনটিরই কারণ এক। কোন object নিয়ে কাজ হবে তা **ঠিক করা** আর সেটি **ব্যবহার করা**, দুটিই হচ্ছে একই জায়গায়। Test যে অন্য কিছু দিয়ে দেবে, সে সুযোগ নেই। Constructor উল্টো সমস্যাটি আড়াল করে, কারণ সে কোনো argument চায় না।",
          ),
        },
        {
          type: "note",
          tone: "tip",
          title: text("Languages differ here", "ভাষাভেদে ব্যাপারটি আলাদা"),
          text: text(
            "In Python and JavaScript a test can patch a module or fake the timers, so this code can be tested without a redesign. In Java, Mockito's `mockStatic` does something similar. It works, but the test then depends on how the method is written inside, and the hidden dependencies stay hidden.",
            "Python আর JavaScript-এ test চাইলে module patch করতে পারে বা timer নকল করতে পারে, তাই design না বদলেও এমন code test করা যায়। Java-তে Mockito-র `mockStatic` দিয়েও প্রায় একই কাজ হয়। কাজ চলে, তবে test তখন নির্ভর করে method-এর ভেতরটা কীভাবে লেখা তার ওপর। আর লুকানো dependency লুকানোই থেকে যায়।",
          ),
        },
      ],
    },
    {
      id: "redesign",
      title: text("The redesign: ask for them in the constructor", "নতুন design: constructor-এই চেয়ে নিন"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("After: three parts passed in, and one pure rule", "পরে: বাইরে থেকে আসা তিনটি অংশ, আর একটি pure নিয়ম"),
          code: `record Hold(String id, Instant heldAt, long price) {
    boolean expiredAt(Instant now) {
        return !now.isBefore(heldAt.plus(Duration.ofMinutes(10)));
    }
}

interface HoldRepository { Optional<Hold> find(String id); }
interface PaymentGateway { void charge(String reference, long price); }
class PaymentUnavailable extends RuntimeException {}

class BookingService {
    private final HoldRepository holds;
    private final Clock clock; // java.time.Clock, part of the JDK
    private final PaymentGateway payments;

    BookingService(HoldRepository holds, Clock clock, PaymentGateway payments) {
        this.holds = holds;
        this.clock = clock;
        this.payments = payments;
    }

    String confirm(String holdId) {
        Hold hold = holds.find(holdId).orElseThrow();
        if (hold.expiredAt(clock.instant())) return "expired";
        try {
            payments.charge(hold.id(), hold.price());
        } catch (PaymentUnavailable error) {
            return "try again";
        }
        return "confirmed";
    }
}`,
        },
        {
          type: "text",
          text: text(
            "This is **dependency injection**: the object receives what it needs instead of creating it. The two interfaces are written for this service, so they are tiny. `Clock` is an abstract class that Java already provides. SQL moves into a class that implements `HoldRepository`, and the provider's client is wrapped in one that implements `PaymentGateway` and translates its errors.",
            "একেই বলে **dependency injection**: object-এর যা লাগে তা সে নিজে বানায় না, বাইরে থেকে পায়। Interface দুটি লেখা এই service-এর প্রয়োজন মেপে, তাই এত ছোট। `Clock` একটি abstract class, Java-তে আগে থেকেই আছে। SQL চলে যায় এমন class-এ, যা `HoldRepository` implement করে। Provider-এর client-কে মুড়ে দেয় আরেকটি class, যা `PaymentGateway` implement করে আর তার error-গুলো আমাদের ভাষায় বদলে দেয়।",
          ),
        },
        wiring,
        {
          type: "text",
          text: text(
            "You do not need a framework for this. A few `new` calls in `main` are enough for a small application, and containers such as Spring or the one in .NET automate the same wiring later. Inject a connection pool into the repository, not one open connection, because the service may live for weeks.",
            "এর জন্য framework লাগে না। ছোট application-এ `main`-এর ভেতরে কয়েকটি `new` লিখলেই যথেষ্ট। পরে Spring বা .NET-এর container এই জোড়া লাগানোর কাজটিই নিজে থেকে করে দেয়। Repository-তে একটি খোলা connection নয়, connection pool দিন, কারণ service হয়তো সপ্তাহের পর সপ্তাহ চলবে।",
          ),
        },
      ],
    },
    {
      id: "test",
      title: text("The test that was hard to write before", "যে test আগে লেখা কঠিন ছিল"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("Expiry and failure, without waiting or a network", "মেয়াদ আর failure দুটিই যাচাই, অপেক্ষা বা network ছাড়া"),
          code: `class BookingServiceTest {
    static final Instant HELD = Instant.parse("2026-03-01T10:00:00Z");

    static String confirmAfter(Duration wait, PaymentGateway payments) {
        HoldRepository holds = id -> Optional.of(new Hold(id, HELD, 1500));
        Clock clock = Clock.fixed(HELD.plus(wait), ZoneOffset.UTC);
        return new BookingService(holds, clock, payments).confirm("h1");
    }

    static void expect(Object expected, Object actual) {
        if (!expected.equals(actual)) throw new AssertionError(actual);
    }

    public static void main(String[] args) {
        List<String> charged = new ArrayList<>();
        PaymentGateway fake = (reference, price) -> charged.add(reference);

        expect("confirmed", confirmAfter(Duration.ofSeconds(599), fake));
        expect(List.of("h1"), charged);

        charged.clear();
        expect("expired", confirmAfter(Duration.ofMinutes(10), fake));
        expect(List.of(), charged); // expired, so nobody paid

        PaymentGateway down = (reference, price) -> {
            throw new PaymentUnavailable();
        };
        expect("try again", confirmAfter(Duration.ZERO, down));
    }
}`,
        },
        {
          type: "text",
          text: text(
            "The test covers both sides of the ten-minute limit and a provider that is down. It finishes in milliseconds and gives the same result every day. In a real project you would write it with JUnit. .NET offers the same idea for time with `TimeProvider`.",
            "দশ মিনিটের সীমার দুই পাশ আর provider বন্ধ থাকার অবস্থা, সবই এখানে ধরা পড়ে। শেষ হয় কয়েক millisecond-এ, আর প্রতিদিন একই ফল দেয়। আসল project-এ এটি লিখবেন JUnit দিয়ে। সময়ের জন্য .NET-এও একই ব্যবস্থা আছে, নাম `TimeProvider`।",
          ),
        },
      ],
    },
    {
      id: "limits",
      title: text("What not to do next", "এরপর যে বাড়াবাড়িগুলো করবেন না"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Do not mock everything.** `Hold` is plain data with a rule, so use the real one and test `expiredAt` directly. Replace only what crosses the border of the program.",
              "**সবকিছুর নকল বানাবেন না।** `Hold` সাধারণ data, সঙ্গে একটি নিয়ম। আসলটিই ব্যবহার করুন, `expiredAt` সরাসরি test করুন। বদলাবেন শুধু সেটুকু, যা program-এর সীমানা পেরিয়ে বাইরে যায়।",
            ),
            text(
              "**Check results, not calls.** A test that demands “`find` is called once, then `charge`” breaks when you reorganize correct code.",
              "**ফল দেখুন, call গুনবেন না।** “আগে একবার `find`, তারপর `charge` call হতে হবে” এমন দাবি করা test ভেঙে যায় ঠিকঠাক code একটু গুছিয়ে লিখলেই।",
            ),
            text(
              "**Keep a few integration tests.** A fake repository runs no SQL, so it will never notice a misspelled column. Run the SQL version of `HoldRepository` against a real test database and the gateway against the provider's sandbox.",
              "**কয়েকটি integration test রাখুন।** নকল repository-তে SQL-ই নেই, তাই column-এর নামে বানান ভুল থাকলে সে কখনও ধরবে না। `HoldRepository`-র SQL version-টি চালান সত্যিকারের একটি test database-এ, আর gateway-কে provider-এর sandbox-এ।",
            ),
            text(
              "**Do not inject what never needs replacing.** A formatter or a `Hold` can be created with `new`. An interface with a single implementation that no test replaces is only extra reading.",
              "**যা কখনও বদলাতে হবে না, তা inject করবেন না।** Formatter বা `Hold` সোজা `new` দিয়েই বানানো যায়। যে interface-এর implementation একটিই, আর test-ও যাকে বদলায় না, তা শুধু পড়ার জিনিস বাড়ায়।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "If the old class already has many callers, change it in two steps. First add the new constructor and keep the empty one, which passes in the real parts. Tests use the new one at once. Then move the callers to the wiring code and delete the empty constructor.",
            "পুরোনো class-টির caller অনেক হলে কাজটি দুই ধাপে করুন। প্রথমে নতুন constructor যোগ করুন, ফাঁকা constructor-টিও থাকুক, সে ভেতরে আসল অংশগুলো বসিয়ে দেবে। Test তখনই নতুনটি ব্যবহার করতে পারবে। পরে caller-দের এক এক করে বদলান, যাতে তারা service-টি পায় শুরুর সেই code থেকে, যেখানে আসল অংশগুলো তৈরি হয়। তারপর ফাঁকা constructor মুছে দিন।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "The problem is not the database or the clock. It is that the method creates them where no test can step in.",
      "সমস্যা database বা ঘড়ি নিয়ে নয়। সমস্যা হলো, method সেগুলো এমন জায়গায় বানায় যেখানে test হাত দিতে পারে না।",
    ),
    text(
      "Take the repository, the clock and the gateway through the constructor, and create the real ones in one place.",
      "Repository, clock আর gateway নিন constructor দিয়ে। আসলগুলো বানান একটিমাত্র জায়গায়।",
    ),
    text(
      "With a fixed clock, a rule about ten minutes is tested in milliseconds, exactly at its limit.",
      "Clock থামিয়ে রাখা গেলে দশ মিনিটের নিয়মও millisecond-এ test হয়, একেবারে সীমার মুহূর্তটিতেই।",
    ),
    text(
      "Fakes cannot tell you whether the SQL is right. Keep a few integration tests for that.",
      "SQL ঠিক আছে কি না, নকল তা বলতে পারে না। তার জন্য অল্প কয়েকটি integration test রাখুন।",
    ),
  ],
  references: cite("ms-unit-testing", "ms-dependency-injection", "java-clock", "fowler-mocks", "fcc-di"),
};
