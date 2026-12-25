import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { classes, frame, objects, text, trace, type ClassSpecs, type NamedMarks } from "../builders";

const REQUEST: ClassSpecs = {
  client: { name: "OrderClient", at: [0.5, 0] },
  request: { name: "HttpRequest", at: [1, 1], fields: ["uri", "headers", "timeout"] },
};
const BUILDER: ClassSpecs = {
  ...REQUEST,
  builder: { name: "Builder", at: [0, 1], methods: ["header()", "timeout()", "build()"] },
};
const direct = (marks: NamedMarks) => [classes(REQUEST, ["client depends request"], marks)];
const built = (marks: NamedMarks) => [classes(BUILDER, ["client depends builder", "builder depends request"], marks)];

const fileReader = { id: "file", type: "FileReader", fields: [{ name: "file", value: "orders.csv" }] };
const bufferedReader = {
  id: "buffered",
  type: "BufferedReader",
  fields: [{ name: "buffer", value: "char[]" }, { name: "in", to: "file" }],
};
const reading = (wrapped: boolean, marks: NamedMarks): PanelInput[] => [
  objects(
    {
      variables: [{ name: "reader", to: wrapped ? "buffered" : "file" }],
      objects: wrapped ? [bufferedReader, fileReader] : [fileReader],
    },
    marks,
  ),
];

const SORTING: ClassSpecs = {
  list: { name: "ArrayList", at: [0.5, 0], methods: ["sort(comparator)"] },
  comparator: { name: "Comparator", type: "interface", at: [0.5, 1], methods: ["compare(a, b)"] },
  length: { name: "byLength", type: "object", at: [0, 2], methods: ["compare(a, b)"] },
  name: { name: "byName", type: "object", at: [1, 2], methods: ["compare(a, b)"] },
};
const sorting = (marks: NamedMarks) => [
  classes(SORTING, ["list depends comparator", "length implements comparator", "name implements comparator"], marks),
];

const threeGroups = trace(
  text("One pattern from each group", "তিন দলের তিনটি pattern"),
  {
    active: text("Does the work in this step", "এই ধাপে কাজটি করছে"),
    window: text("What the calling code deals with", "Caller যার সঙ্গে কথা বলে"),
    done: text("The finished result", "তৈরি ফলাফল"),
    warn: text("Where it gets awkward", "যেখানে ঝামেলা"),
  },
  [
    {
      id: "builder",
      label: text("Creating: Builder", "বানানো: Builder"),
      frames: [
        frame(
          text("Many optional parts", "Optional অংশ অনেক"),
          text(
            "A request can have headers, a timeout, a body and more. One constructor for all of it would take a long list of arguments, most of them `null`.",
            "একটি request-এ header, timeout, body, আরও কত কী থাকতে পারে। সব একটি constructor-এ নিলে argument-এর লম্বা তালিকা হবে, যার বেশির ভাগই `null`।",
          ),
          direct({ window: ["client"], warn: ["request", "client>request"] }),
        ),
        frame(
          text("Name only the parts you need", "যা দরকার শুধু সেটুকু বলুন"),
          text(
            "The client talks to a builder, one named step at a time. Whatever it does not mention keeps its default.",
            "Client এখন কথা বলে builder-এর সঙ্গে, একবারে একটি করে, নাম ধরে। যেটির কথা বলা হলো না, সেটির default-ই থাকে।",
          ),
          built({ window: ["client", "client>builder"], active: ["builder", "builder.header()", "builder.timeout()"] }),
        ),
        frame(
          text("Build, and the finished object appears", "শেষ ধাপে তৈরি object হাতে আসে"),
          text(
            "Only now does the request exist, complete and immutable. Nobody ever sees a half-built one.",
            "Request-টি তৈরি হলো এই ধাপেই, একেবারে সম্পূর্ণ আর immutable অবস্থায়। আধা তৈরি request কেউ কখনও হাতে পায় না।",
          ),
          built({ active: ["builder", "builder.build()", "builder>request"], done: ["request"] }),
        ),
      ],
    },
    {
      id: "decorator",
      label: text("Assembling: Decorator", "জোড়া দেওয়া: Decorator"),
      frames: [
        frame(
          text("A reader that works, but slowly", "Reader কাজ করে, তবে ধীরে"),
          text(
            "`reader` refers to a `FileReader`. Asking it for one character at a time can be expensive, and you cannot edit that class.",
            "`reader` এখন একটি `FileReader`-কে দেখাচ্ছে। একটি একটি করে character চাইলে খরচ বেশি পড়তে পারে, আর এই class-এর code আপনি বদলাতেও পারবেন না।",
          ),
          reading(false, { window: ["reader"], active: ["file"] }),
        ),
        frame(
          text("Wrap it in an object of the same type", "একই type-এর আরেকটি object দিয়ে মুড়ে দিন"),
          text(
            "`BufferedReader` is also a `Reader`, and it holds the first one in a field. The variable now refers to the wrapper.",
            "`BufferedReader` নিজেও একটি `Reader`, আর আগেরটিকে সে রেখেছে নিজের একটি field-এ। Variable এখন দেখাচ্ছে বাইরের object-টিকে।",
          ),
          reading(true, { window: ["reader"], active: ["buffered", "buffered.in"] }),
        ),
        frame(
          text("Same call, extra behavior", "Call একই, সুবিধা বাড়তি"),
          text(
            "`reader.read()` is answered from the buffer. The file is asked only when the buffer runs empty. The calling code did not change.",
            "`reader.read()`-এর উত্তর আসে buffer থেকে। Buffer খালি হলে তবেই file-এর কাছে যাওয়া। যে code call করছে, সেটি বদলায়নি।",
          ),
          reading(true, { window: ["reader"], active: ["buffered", "buffered.buffer"] }),
        ),
      ],
    },
    {
      id: "strategy",
      label: text("Cooperating: Strategy", "কাজ ভাগ করা: Strategy"),
      frames: [
        frame(
          text("The list cannot know the order", "কোনটি আগে, list তা জানে না"),
          text(
            "`sort` knows how to sort, but not which of two names comes first. It leaves that question to a `Comparator`.",
            "কীভাবে সাজাতে হয়, `sort` তা জানে। কিন্তু দুটি নামের কোনটি আগে বসবে, তা জানে না। প্রশ্নটি সে ছেড়ে দেয় একটি `Comparator`-এর হাতে।",
          ),
          sorting({ window: ["list", "list>comparator", "comparator"] }),
        ),
        frame(
          text("One object answers by length", "একজনের উত্তর দৈর্ঘ্য দেখে"),
          text(
            "With `byLength`, the names come out as Al, Rima, Karim.",
            "`byLength` দিলে নামগুলো সাজে এভাবে: Al, Rima, Karim।",
          ),
          sorting({ window: ["list>comparator"], active: ["list", "length", "length.compare(a, b)"] }),
        ),
        frame(
          text("Another answers alphabetically", "আরেকজনের উত্তর বর্ণমালা দেখে"),
          text(
            "With `byName`, they come out as Al, Karim, Rima. The sorting code is the same. Only the object that decides was swapped.",
            "`byName` দিলে সাজে Al, Karim, Rima। সাজানোর code কিন্তু একই। বদলেছে শুধু সিদ্ধান্ত নেওয়ার object-টি।",
          ),
          sorting({ window: ["list>comparator"], active: ["list", "name", "name.compare(a, b)"] }),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "A design pattern is a named, reusable idea for solving a problem that keeps coming back in software design. It is not a library and not code to paste: you write your own version to fit your program. Creational patterns are about how objects get made, for example Builder. Structural patterns are about how objects are put together into something larger, for example Decorator. Behavioral patterns are about how objects share work and communicate, for example Strategy. A pattern also adds classes and indirection, so I would use one only when I can name the problem it removes.",
    "Software design-এ কিছু সমস্যা ঘুরেফিরে আসে। তেমন সমস্যার একটি পরিচিত সমাধান, যার একটি নাম আছে আর যা বারবার কাজে লাগানো যায়, সেটিই design pattern। এটি কোনো library নয়, copy করে বসানোর code-ও নয়; নিজের program-এর মাপে আপনাকেই লিখতে হয়। Creational pattern-এর বিষয় object কীভাবে তৈরি হবে, যেমন Builder। Structural pattern-এর বিষয় ছোট ছোট object জুড়ে বড় কিছু কীভাবে গড়বেন, যেমন Decorator। আর behavioral pattern বলে object-রা কাজ ভাগ করবে আর কথা বলবে কীভাবে, যেমন Strategy। তবে pattern আনলে class বাড়ে, code বুঝতে এক ধাপ বেশি ঘুরতে হয়। তাই কোন সমস্যাটি মিটছে তা মুখে বলতে পারলে তবেই আমি pattern ব্যবহার করব।",
  ),
  sections: [
    {
      id: "what-it-is",
      title: text("A name for a known solution", "চেনা সমাধানের একটি নাম"),
      blocks: [
        {
          type: "text",
          text: text(
            "The best-known collection is a 1994 book by four authors, often called the Gang of Four. It describes 23 patterns, and people have named many more since. Each description covers the same things: the problem, the classes that take part, and what the solution costs you.",
            "সবচেয়ে পরিচিত সংকলনটি ১৯৯৪ সালের একটি বই। লেখক চারজন, তাই লোকে তাঁদের ডাকে Gang of Four। বইটিতে pattern আছে ২৩টি, পরে আরও অনেক যোগ হয়েছে। প্রতিটির বর্ণনায় থাকে সমস্যাটি কী, কোন কোন class মিলে সমাধান হয়, আর তার জন্য কী মূল্য দিতে হয়।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**It is not a library.** You cannot install Decorator. Two teams that use it will write different code with the same shape.",
              "**এটি library নয়।** Decorator install করা যায় না। দুটি team একই pattern ব্যবহার করলেও code হবে আলাদা, মিল থাকবে শুধু গড়নে।",
            ),
            text(
              "**It is not an algorithm.** Binary search tells you every step. A pattern tells you which object should have which job, and leaves the steps to you.",
              "**এটি algorithm-ও নয়।** Binary search-এ প্রতিটি ধাপ বলে দেওয়া থাকে। Pattern শুধু বলে কোন object কোন দায়িত্ব নেবে, ভেতরের ধাপ আপনার হাতে।",
            ),
            text(
              "**The name is half the value.** “Put the retry in a decorator” saves a colleague ten minutes of explanation.",
              "**লাভের অর্ধেকটা নামেই।** “Retry-টা একটা decorator-এ রাখো” বললেই সহকর্মী বুঝে যান, দশ মিনিট ধরে আর বোঝাতে হয় না।",
            ),
          ],
        },
      ],
    },
    {
      id: "three-groups",
      title: text("Three groups, three questions", "তিন দল, তিন রকম প্রশ্ন"),
      blocks: [
        {
          type: "table",
          caption: text("What each group is for", "কোন দলের কাজ কী"),
          headers: [text("Group", "দল"), text("The question it answers", "যে প্রশ্নের উত্তর দেয়"), text("Example", "উদাহরণ"), text("Others you will meet", "আরও যাদের দেখা পাবেন")],
          rows: [
            [
              text("Creational", "Creational"),
              text("How is this object made, and who decides which one?", "Object-টি তৈরি হবে কীভাবে, আর কোনটি হবে তা ঠিক করবে কে?"),
              text("Builder", "Builder"),
              text("Factory Method, Singleton", "Factory Method, Singleton"),
            ],
            [
              text("Structural", "Structural"),
              text("How do these objects fit together?", "Object-গুলো একটি আরেকটির সঙ্গে জুড়বে কীভাবে?"),
              text("Decorator", "Decorator"),
              text("Adapter, Facade", "Adapter, Facade"),
            ],
            [
              text("Behavioral", "Behavioral"),
              text("Who does what, and how do they tell each other?", "কে কোন কাজ করবে, আর একজন আরেকজনকে জানাবে কীভাবে?"),
              text("Strategy", "Strategy"),
              text("Observer, State", "Observer, State"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "You have probably used all three already. The Java standard library contains one of each:",
            "তিনটিই হয়তো আপনি আগে ব্যবহার করে ফেলেছেন, নাম না জেনেই। Java-র standard library থেকে প্রতি দলের একটি করে দেখুন:",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("Three patterns in everyday Java", "রোজকার Java-তে তিনটি pattern"),
          code: `import java.net.URI;
import java.net.http.HttpRequest;

class EverydayPatterns {
    // Creational (Builder): name the parts you need, then build
    HttpRequest ordersRequest() {
        return HttpRequest.newBuilder()
            .uri(URI.create("https://example.com/orders"))
            .header("Accept", "application/json")
            .timeout(Duration.ofSeconds(5))
            .build();
    }

    // Structural (Decorator): a Reader wrapped in another Reader
    Reader openOrders() throws IOException {
        return new BufferedReader(new FileReader("orders.csv"));
    }

    // Behavioral (Strategy): the list sorts, the comparator decides
    void shortestFirst(List<String> names) {
        Comparator<String> byLength = Comparator.comparing(String::length);
        names.sort(byLength);
    }
}`,
        },
        threeGroups,
        {
          type: "text",
          text: text(
            "The groups describe intent, not looks. Several patterns come down to “one object holds a reference to another”, and their class diagrams are nearly the same. What separates them is why the second object is there.",
            "দল ভাগ হয়েছে উদ্দেশ্য দেখে, চেহারা দেখে নয়। অনেক pattern-এর মূল কথা একটিই: “একটি object আরেকটির reference রাখে”। তাদের class diagram-ও প্রায় হুবহু এক। তফাত হলো, দ্বিতীয় object-টিকে কেন আনা হয়েছে।",
          ),
        },
      ],
    },
    {
      id: "cost",
      title: text("When a pattern makes things worse", "Pattern যখন উল্টো ঝামেলা বাড়ায়"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Every pattern adds a detour.** A reader who wants to know what happens must now open the interface, find the right class and find the place that chose it.",
              "**প্রতিটি pattern একটু ঘুরপথ বানায়।** কী ঘটছে জানতে চাইলে পাঠককে এখন interface খুলতে হবে, আসল class খুঁজতে হবে, আবার কে সেটি বেছে নিল তা-ও বের করতে হবে।",
            ),
            text(
              "**A pattern added for “later” is paid for now.** If the second variant never arrives, you maintain an interface with one implementation for nothing.",
              "**“পরে লাগবে” ভেবে আনা pattern-এর দাম দিতে হয় আজই।** দ্বিতীয় রূপটি যদি কখনও না আসে, তাহলে একটিমাত্র implementation-এর জন্য একটি interface শুধু শুধু বয়ে বেড়ালেন।",
            ),
            text(
              "**The language may already have it.** `byLength` above is one line because Java has lambdas and method references. With named parameters, as in Python, many builders are not needed at all.",
              "**ভাষাতেই হয়তো জিনিসটি আছে।** উপরের `byLength` এক লাইনে হয়ে গেল, কারণ Java-তে lambda আর method reference আছে। Python-এর মতো ভাষায় parameter নাম ধরে দেওয়া যায়, তাই অনেক জায়গায় builder লাগেই না।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "So start with the simplest code that works, and move to a pattern when the pressure is real: a third variant, a class you cannot edit, a constructor that nobody can read. The exception is the edge of a public library. Its users cannot restructure your code later, so planning a place for them to plug in is worth it early.",
            "তাই শুরু করুন সবচেয়ে সরল code দিয়ে। Pattern আনুন যখন চাপটা সত্যিই টের পাচ্ছেন: তৃতীয় একটি রূপ এসে গেছে, এমন class-এ আটকেছেন যা বদলানো যায় না, কিংবা constructor-টি আর কেউ পড়তে পারছে না। ব্যতিক্রম হলো public library। ব্যবহারকারীরা পরে আপনার code গুছিয়ে নিতে পারবেন না, তাই তাঁদের নিজের code জোড়ার জায়গাটি আগেভাগে ভেবে রাখাই ভালো।",
          ),
        },
        {
          type: "note",
          tone: "tip",
          title: text("How to talk about your example", "উদাহরণটি যেভাবে বলবেন"),
          text: text(
            "Say the problem first, then the pattern, then its price: “We had to retry calls to a client we could not edit, so we wrapped it in a decorator. The price is one more layer in every stack trace.” That shows more than reciting a list of names.",
            "আগে সমস্যা, তারপর pattern, শেষে তার দাম: “একটি client-এর call retry করতে হতো, কিন্তু তার code বদলানোর উপায় ছিল না। তাই decorator দিয়ে মুড়ে দিলাম। দাম হলো, প্রতিটি stack trace-এ একটি স্তর বাড়ল।” একগাদা নাম মুখস্থ বলার চেয়ে এতে অনেক ভালো বোঝা যায় যে বিষয়টি আপনি জানেন।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "A pattern is a named idea with a known cost. You write the code yourself.",
      "Pattern একটি নামওয়ালা ধারণা, যার খরচও জানা। Code-টা আপনাকেই লিখতে হয়।",
    ),
    text(
      "Creational: how objects are made. Structural: how they fit together. Behavioral: how they share work.",
      "Creational মানে object বানানো, structural মানে জোড়া দেওয়া, behavioral মানে নিজেদের মধ্যে কাজ ভাগ করা।",
    ),
    text(
      "Builder, Decorator and Strategy are safe examples, and Java's own library uses all three.",
      "উদাহরণ চাইলে Builder, Decorator আর Strategy নিশ্চিন্তে বলা যায়। Java-র নিজের library-তেই তিনটি আছে।",
    ),
    text(
      "If you cannot name the problem, you do not need the pattern yet.",
      "সমস্যাটি কী তা বলতে না পারলে pattern-এর সময় এখনও আসেনি।",
    ),
  ],
  references: cite("rg-patterns", "rg-classification", "fcc-patterns", "wiki-oop", "fowler-yagni"),
};
