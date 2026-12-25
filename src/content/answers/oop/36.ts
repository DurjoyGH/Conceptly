import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, type NamedMarks } from "../builders";

const config = (id: string, maxRetries: number) => ({
  id,
  type: "Config",
  fields: [{ name: "maxRetries", value: String(maxRetries) }],
});

type Holder = "first" | "second" | null;

/** Two threads and the static pointer, with the objects that exist so far. */
function race(instance: Holder, a: Holder, b: Holder, marks: NamedMarks): PanelInput[] {
  const created = (["first", "second"] as const).filter((id) => [instance, a, b].includes(id));
  return [
    objects(
      {
        variables: [{ name: "instance_", to: instance }, { name: "threadA", to: a }, { name: "threadB", to: b }],
        objects: created.map((id) => config(id, 3)),
      },
      marks,
    ),
  ];
}

const hidden = (maxRetries: number, marks: NamedMarks): PanelInput[] => [
  objects(
    {
      variables: [{ name: "orders", to: "orders" }, { name: "instance_", to: "config" }],
      objects: [{ id: "orders", type: "OrderService", fields: [{ name: "currency", value: '"BDT"' }] }, config("config", maxRetries)],
    },
    marks,
  ),
];

const passedIn = (marks: NamedMarks): PanelInput[] => [
  objects(
    {
      variables: [{ name: "config", to: "config" }],
      objects: [
        { id: "orders", type: "OrderService", fields: [{ name: "config_", to: "config" }] },
        { id: "mailer", type: "Mailer", fields: [{ name: "config_", to: "config" }] },
        { ...config("config", 3), type: "const AppConfig" },
      ],
    },
    marks,
  ),
];

const inATest = (marks: NamedMarks): PanelInput[] => [
  objects(
    {
      variables: [{ name: "testConfig", to: "test" }],
      objects: [
        { id: "orders", type: "OrderService", fields: [{ name: "config_", to: "test" }] },
        { ...config("test", 0), type: "const AppConfig" },
      ],
    },
    marks,
  ),
];

const lifeOfAConfig = trace(
  text("One configuration object, three situations", "একটি configuration object, তিন রকম ঘটনা"),
  {
    active: text("Runs or changes in this step", "এই ধাপে চলছে বা বদলাচ্ছে"),
    window: text("A reference in use", "যে reference কাজে লাগছে"),
    done: text("Correct result", "ঠিক ফল"),
    warn: text("The problem", "সমস্যা এখানে"),
  },
  [
    {
      id: "race",
      label: text("Two threads ask first", "প্রথমবার চাইল দুই thread"),
      frames: [
        frame(
          text("Thread A finds nothing", "Thread A দেখল কিছু নেই"),
          text(
            "The object is created on first use. Thread A checks `instance_`, sees `nullptr` and decides to create the object.",
            "Object তৈরি হয় প্রথমবার চাওয়ার সময়। Thread A দেখল `instance_`-এ আছে `nullptr`, তাই ঠিক করল নিজেই বানাবে।",
          ),
          race(null, null, null, { active: ["threadA"], window: ["instance_"] }),
        ),
        frame(
          text("Thread B looks too early", "Thread B-ও ঠিক তখনই দেখল"),
          text(
            "Thread A has not stored anything yet. Thread B runs the same check, also sees `nullptr` and also decides to create one.",
            "Thread A তখনও কিছু জমা রাখেনি। Thread B একই যাচাই করে সেই `nullptr`-ই পেল, আর সে-ও একটি বানাতে গেল।",
          ),
          race(null, null, null, { active: ["threadB"], window: ["instance_"] }),
        ),
        frame(
          text("Thread A creates and returns", "Thread A বানিয়ে ফিরে গেল"),
          text(
            "The first object exists, `instance_` points to it, and thread A walks away with a reference.",
            "প্রথম object তৈরি হলো, `instance_` এখন তাকেই দেখাচ্ছে। Thread A তার reference নিয়ে চলে গেল।",
          ),
          race("first", "first", null, { active: ["threadA", "first", "instance_"] }),
        ),
        frame(
          text("Now there are two", "এখন object দুটি"),
          text(
            "Thread B does not check again. It creates a second object and overwrites `instance_`. If thread A changes its copy, nobody else will notice.",
            "Thread B দ্বিতীয়বার আর যাচাই করে না। আরেকটি object বানিয়ে `instance_`-এর উপর লিখে দিল। Thread A এখন নিজেরটি বদলালে আর কেউ টের পাবে না।",
          ),
          race("second", "first", "second", { active: ["threadB", "second", "instance_"], warn: ["threadA", "first"] }),
          "error",
        ),
      ],
    },
    {
      id: "tests",
      label: text("Two tests share it", "একই object দুটি test-এ"),
      frames: [
        frame(
          text("The dependency is invisible", "Dependency-টি চোখে পড়ে না"),
          text(
            "`OrderService` reads the config through `Config::instance()`. Nothing in its fields or its constructor tells you so.",
            "`OrderService` config পড়ে `Config::instance()` দিয়ে। কিন্তু তার field বা constructor দেখে সেটি বোঝার কোনো উপায় নেই।",
          ),
          hidden(3, { active: ["orders"], window: ["instance_"] }),
        ),
        frame(
          text("The first test changes it", "প্রথম test মান বদলাল"),
          text(
            "To avoid waiting for retries, one test sets `maxRetries` to 0. It passes.",
            "Retry-র জন্য বসে থাকতে না চেয়ে একটি test `maxRetries` করে দিল 0। Test পাস।",
          ),
          hidden(0, { window: ["instance_"], active: ["config.maxRetries"] }),
        ),
        frame(
          text("The second test fails", "দ্বিতীয় test ফেল"),
          text(
            "It expects 3 retries and finds 0. Run alone, it passes. The result now depends on the order of the tests.",
            "সে আশা করছিল 3 বার retry, পেল 0। অথচ একা চালালে পাস করে। ফল এখন নির্ভর করছে কোন test আগে চলল তার ওপর।",
          ),
          hidden(0, { active: ["orders"], warn: ["config", "config.maxRetries"] }),
          "error",
        ),
      ],
    },
    {
      id: "passed-in",
      label: text("Created once, passed in", "একবার বানিয়ে pass করা"),
      frames: [
        frame(
          text("Still one object", "Object এখনও একটিই"),
          text(
            "`main` creates one constant config and gives it to everyone who needs it. Each class shows its dependency in its constructor.",
            "`main` একটিই constant config বানায়, আর যার যার লাগবে তাদের pass করে দেয়। কে কিসের ওপর নির্ভর করে, constructor দেখলেই বোঝা যায়।",
          ),
          passedIn({ active: ["config"], window: ["orders.config_", "mailer.config_"] }),
        ),
        frame(
          text("A test brings its own", "Test আনে নিজের config"),
          text(
            "The test creates a separate config with 0 retries. It cannot disturb another test, because nothing is shared.",
            "Test নিজের জন্য আলাদা একটি config বানাল, retry 0। অন্য test-এর কোনো ক্ষতি হওয়ার সুযোগ নেই, কারণ ভাগাভাগির কিছুই নেই।",
          ),
          inATest({ active: ["test"], window: ["orders.config_"], done: ["orders"] }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "The Singleton pattern guarantees two things: a class has at most one instance within a running process, and any code can reach that instance through a global access point. The second half draws most of the criticism. It is global state: classes use it without declaring it, tests affect each other through it, and creating it lazily needs care when several threads are involved. Wanting one instance is fine. Enforcing it inside the class is usually unnecessary. For configuration I would load an immutable object once at start-up and pass it to the classes that need it, or register it in a dependency injection container with singleton lifetime.",
    "Singleton pattern দুটি জিনিস নিশ্চিত করে। এক, একটি চলমান process-এ class-টির instance একটির বেশি হবে না। দুই, যেকোনো code একটি global পথ দিয়ে সেই instance-এর কাছে পৌঁছাতে পারবে। সমালোচনার বেশির ভাগই দ্বিতীয়টি নিয়ে, কারণ জিনিসটি আসলে global state। Class-গুলো না জানিয়েই এটি ব্যবহার করে, এক test-এর প্রভাব আরেকটির ওপর পড়ে, আর প্রথমবার চাওয়ার সময় বানালে একাধিক thread নিয়ে আলাদা সাবধানতা লাগে। একটিমাত্র instance চাওয়ায় দোষ নেই, তবে সেই নিয়ম class-এর ভেতরে গেঁথে দেওয়া সাধারণত লাগে না। Configuration-এর বেলায় আমি program শুরুর সময় একটি immutable object একবারই load করব, তারপর যাদের দরকার তাদের হাতে দেব। অথবা dependency injection container-এ singleton lifetime দিয়ে register করব।",
  ),
  sections: [
    {
      id: "guarantee",
      title: text("What it guarantees, and what it does not", "কী নিশ্চিত করে, কী করে না"),
      blocks: [
        {
          type: "code",
          language: "cpp",
          title: text("The classic lazy form, with a bug", "চেনা lazy রূপ, ভেতরে একটি bug"),
          code: `class Config {
public:
    static Config& instance() {
        if (instance_ == nullptr) {
            instance_ = new Config(); // two threads can both get here
        }
        return *instance_;
    }
    int maxRetries = 3;

private:
    Config() = default; // nobody else can create one
    static Config* instance_;
};

Config* Config::instance_ = nullptr;`,
        },
        {
          type: "text",
          text: text(
            "The private constructor gives you “only one”, and the static function gives you “from anywhere”. The promise is narrower than it sounds:",
            "Private constructor-এর কাজ “একটিই থাকবে”, আর static function-এর কাজ “যেকোনো জায়গা থেকে পাওয়া যাবে”। তবে শুনতে যত বড় লাগে, প্রতিশ্রুতিটি তত বড় নয়:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**One per process, not one per system.** Three servers running your application have three instances. A singleton cannot make sure that a job runs only once across them.",
              "**প্রতি process-এ একটি, পুরো system-এ নয়।** তিনটি server-এ application চললে instance-ও তিনটি। কোনো job সব server মিলিয়ে একবারই চলবে, singleton দিয়ে তা নিশ্চিত করা যায় না।",
            ),
            text(
              "**In Java, one per class loader.** Two loaders in the same process that each load the class get an instance each.",
              "**Java-তে প্রতি class loader-এ একটি।** একই process-এ দুটি loader class-টি আলাদা করে load করলে instance-ও হবে দুটি।",
            ),
            text(
              "**Safe creation is not safe use.** Even when the object is created correctly, changing `maxRetries` from two threads is still a data race.",
              "**নিরাপদে বানানো আর নিরাপদে ব্যবহার করা এক নয়।** Object ঠিকমতো তৈরি হলেও, দুই thread থেকে `maxRetries` বদলালে data race হবেই।",
            ),
          ],
        },
      ],
    },
    {
      id: "criticism",
      title: text("Why it is criticized", "সমালোচনা কেন হয়"),
      blocks: [
        lifeOfAConfig,
        {
          type: "text",
          text: text(
            "The race has a clean fix. Since C++11, a local `static` variable is initialized exactly once, and other threads wait until it is ready:",
            "Race-টি সারানো সহজ। C++11 থেকে function-এর ভেতরের `static` variable ঠিক একবারই initialize হয়, আর সেটি তৈরি না হওয়া পর্যন্ত অন্য thread-রা অপেক্ষা করে:",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("Lazy and thread-safe", "Lazy, আবার thread-safe"),
          code: `class SafeConfig {
public:
    static const SafeConfig& instance() {
        static const SafeConfig config; // created once, even with many threads
        return config;
    }
    SafeConfig(const SafeConfig&) = delete;
    SafeConfig& operator=(const SafeConfig&) = delete;

    const int maxRetries = 3;

private:
    SafeConfig() = default;
};`,
        },
        {
          type: "text",
          text: text(
            "Java gets the same effect from a one-element `enum` or a nested holder class, because the JVM initializes each class under a lock. What no such trick repairs is the second scenario. The dependency stays hidden, and a test cannot hand in a different object, because the class itself decides which one everybody gets.",
            "Java-তে একই ফল মেলে এক element-এর `enum` বা nested holder class দিয়ে, কারণ JVM প্রতিটি class initialize করে lock ধরে। কিন্তু দ্বিতীয় ঘটনাটি এসব কৌশলে সারে না। Dependency লুকানোই থাকে, আর test-ও অন্য object দিতে পারে না, কারণ সবাই কোনটি পাবে তা ঠিক করে রেখেছে class নিজেই।",
          ),
        },
      ],
    },
    {
      id: "alternatives",
      title: text("Sharing one configuration object", "একটি configuration object share করার উপায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "Keep two ideas apart: having **a single instance**, and using **the Singleton pattern**. The program can create one object without the class forbidding a second.",
            "দুটি কথা আলাদা রাখুন: **একটিমাত্র instance থাকা**, আর **Singleton pattern ব্যবহার করা**। Class দ্বিতীয়টি বানাতে নিষেধ না করলেও program চাইলে একটিই বানাতে পারে।",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("One object, created in main", "একটিই object, তৈরি হয় main-এ"),
          code: `struct AppConfig {
    std::string databaseUrl;
    int maxRetries;
};

class OrderService {
public:
    explicit OrderService(const AppConfig& config) : config_(config) {}
    int attempts() const { return 1 + config_.maxRetries; }

private:
    const AppConfig& config_; // must live longer than this service
};

int main() {
    const AppConfig config{"postgres://localhost/shop", 3};
    OrderService orders(config);
    std::cout << orders.attempts() << "\\n"; // 4
}`,
        },
        {
          type: "table",
          caption: text("Options for one shared configuration", "একটি configuration share করার পথগুলো"),
          headers: [text("Option", "পথ"), text("Choose it when", "কখন নেবেন"), text("Cost", "খরচ")],
          rows: [
            [
              text("Create at start-up, pass it in", "শুরুতে বানিয়ে pass করা"),
              text("The default for most programs.", "বেশির ভাগ program-এ এটিই প্রথম পছন্দ।"),
              text("Constructors gain a parameter.", "Constructor-এ একটি parameter বাড়ে।"),
            ],
            [
              text("Container with singleton lifetime", "Container, singleton lifetime"),
              text("You already use Spring, ASP.NET Core or similar.", "আগে থেকেই Spring, ASP.NET Core বা এমন কিছু ব্যবহার করছেন।"),
              text("Creation is hidden in the container setup.", "বানানোর কাজটি container-এর setup-এ চাপা পড়ে।"),
            ],
            [
              text("A global constant", "Global constant"),
              text("The values never change, not even in tests.", "মান কখনও বদলায় না, test-এও না।"),
              text("The dependency is still hidden.", "Dependency তখনও লুকানোই থাকে।"),
            ],
            [
              text("A provider that returns the current settings", "Provider, যে এখনকার মান জানায়"),
              text("Settings are reloaded while the program runs.", "Program চলার মধ্যেই setting নতুন করে load হয়।"),
              text("Two reads in one request may differ, so read once.", "এক request-এ দুবার পড়লে দুরকম মিলতে পারে, তাই একবারই পড়ুন।"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "My choice is the first one, with an immutable object. A common objection is that the config must then travel through every layer. It does not: only the code that builds the objects touches it, and each class receives just the part it uses.",
            "আমার পছন্দ প্রথমটি, সঙ্গে immutable object। অনেকে আপত্তি করেন, তাহলে তো config-কে প্রতিটি স্তর পেরিয়ে যেতে হবে। আসলে তা নয়। যে code object-গুলো বানায় শুধু সে-ই config নাড়াচাড়া করে, আর প্রতিটি class হাতে পায় তার যেটুকু লাগে সেটুকুই।",
          ),
        },
        {
          type: "note",
          tone: "tip",
          title: text("When a Singleton is tolerable", "Singleton কখন মেনে নেওয়া যায়"),
          text: text(
            "Even strong critics are relaxed about two cases: an instance that is completely immutable, and a logger, whose state never flows back into your logic. Avoid it for anything that changes and is read by business code.",
            "কড়া সমালোচকরাও দুটি ক্ষেত্রে ছাড় দেন। একটি হলো পুরোপুরি immutable instance। অন্যটি logger, কারণ তার ভেতরের অবস্থা আপনার logic-এ ফিরে আসে না। যা বদলায় আর business code যা পড়ে, তার বেলায় এড়িয়ে চলুন।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Singleton means one instance per process plus global access. The global access causes most of the trouble.",
      "Singleton মানে প্রতি process-এ একটি instance, সঙ্গে global access। ঝামেলার বড় অংশ আসে ওই global access থেকে।",
    ),
    text(
      "Lazy creation without protection can produce two objects. Use the language's own once-only initialization.",
      "সুরক্ষা ছাড়া lazy উপায়ে বানালে object দুটি হয়ে যেতে পারে। একবারই initialize করার যে ব্যবস্থা ভাষায় আছে, সেটি নিন।",
    ),
    text(
      "Thread-safe creation does not solve hidden dependencies or shared state between tests.",
      "Thread-safe ভাবে বানালেও লুকানো dependency আর test-এর মধ্যে ভাগাভাগির সমস্যা থেকেই যায়।",
    ),
    text(
      "For configuration: load once, make it immutable, pass it in.",
      "Configuration-এর জন্য: একবার load করুন, immutable রাখুন, constructor দিয়ে pass করুন।",
    ),
  ],
  references: cite("rg-singleton", "google-singleton-root", "cpp-core-guidelines", "jls-execution", "ms-options"),
};
