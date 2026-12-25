import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { frame, map, stack, text, trace, vars } from "../builders";

interface Moment {
  /** The outermost client first. The last one listed is running now. */
  calls: string[];
  requests: number;
  cached: boolean;
  log: string[];
  /** Names in the lower panels that changed in this step. */
  changed?: ("requests" | "cache" | "log")[];
  failed?: boolean;
}

const OK = "GET user/7 ok";
const FAILED = "GET user/7 failed";

function moment({ calls, requests, cached, log, changed = [], failed }: Moment) {
  const running = calls.length - 1;
  return [
    stack("Call stack", calls, failed ? { warn: [running] } : { active: [running] }),
    vars(
      { requests, cache: cached ? "user/7" : text("empty", "খালি") },
      changed.filter((name) => name !== "log"),
    ),
    map("Log", log.map((line, index) => [String(index + 1), line] as const), changed.includes("log") ? { active: [String(log.length)] } : {}),
  ];
}

const [LOGGING, CACHING, RETRYING, HTTP] = ["LoggingClient", "CachingClient", "RetryingClient", "HttpClient"];

const order = trace(
  text("The same call, wrapped in two different orders", "একই call, মোড়ানো হয়েছে দুই ক্রমে"),
  {
    active: text("Running now, or changed in this step", "এখন চলছে, বা এই ধাপে বদলাল"),
    warn: text("This request failed", "এই request ব্যর্থ হলো"),
  },
  [
    {
      id: "logging-outside",
      label: text("Logging outside", "Logging সবার বাইরে"),
      frames: [
        frame(
          text("The caller talks to the outermost wrapper", "Caller কথা বলে সবচেয়ে বাইরের wrapper-এর সঙ্গে"),
          text(
            "The caller asks for `user/7`. It holds a `DataClient` and cannot tell that this one is a wrapper with two more behind it.",
            "`user/7` চেয়ে call এলো। Caller-এর হাতে একটি `DataClient`, সেটি যে আসলে wrapper আর তার পেছনে আরও দুটি আছে, তা সে টেরই পায় না।",
          ),
          moment({ calls: [LOGGING], requests: 0, cached: false, log: [] }),
        ),
        frame(
          text("The cache has nothing yet", "Cache-এ এখনও কিছু নেই"),
          text(
            "Logging passes the call inward. Caching looks for `user/7`, finds nothing, and has to pass it on as well.",
            "Logging call-টি ভেতরে পাঠাল। Caching খুঁজে দেখল `user/7` তার কাছে নেই, তাই সেও পাঠিয়ে দিল আরও ভেতরে।",
          ),
          moment({ calls: [LOGGING, CACHING], requests: 0, cached: false, log: [] }),
        ),
        frame(
          text("The first request times out", "প্রথম request-এ timeout"),
          text(
            "The real client sends a request and throws. The exception travels up only one level, because the retry wrapper is waiting to catch it.",
            "আসল client request পাঠিয়ে exception throw করল। সেটি উঠল মাত্র এক ধাপ, কারণ ঠিক উপরেই retry wrapper তা ধরার জন্য বসে আছে।",
          ),
          moment({ calls: [LOGGING, CACHING, RETRYING, HTTP], requests: 1, cached: false, log: [], changed: ["requests"], failed: true }),
          "error",
        ),
        frame(
          text("The second request succeeds", "দ্বিতীয় request সফল"),
          text(
            "Retry calls the client again and gets the user. Caching and logging never learn that anything went wrong.",
            "Retry আবার call করল, এবার user পাওয়া গেল। মাঝে যে একবার গোলমাল হয়েছে, caching বা logging তা জানলই না।",
          ),
          moment({ calls: [LOGGING, CACHING, RETRYING, HTTP], requests: 2, cached: false, log: [], changed: ["requests"] }),
        ),
        frame(
          text("Each wrapper finishes on the way out", "ফেরার পথে যে যার কাজ সারল"),
          text(
            "Caching stores the result, then logging writes its line. One call from the app, one line in the log, although two requests were sent.",
            "Caching ফলটি রেখে দিল, তারপর logging লিখল তার লাইন। Request গেছে দুটি, কিন্তু app call করেছে একবার, তাই log-এও লাইন একটি।",
          ),
          moment({ calls: [LOGGING], requests: 2, cached: true, log: [OK], changed: ["cache", "log"] }),
          "success",
        ),
        frame(
          text("The same user again: a cache hit", "একই user আবার চাইলে cache hit"),
          text(
            "Caching answers at once, so retry and the network are never reached. Logging sits outside the cache, so it still records the call.",
            "Caching নিজেই উত্তর দিল, retry বা network পর্যন্ত যেতেই হলো না। Logging আছে cache-এরও বাইরে, তাই এই call-ও log-এ উঠল।",
          ),
          moment({ calls: [LOGGING, CACHING], requests: 2, cached: true, log: [OK, OK], changed: ["log"] }),
        ),
      ],
    },
    {
      id: "logging-inside",
      label: text("Logging next to the network", "Logging network-এর ঠিক আগে"),
      frames: [
        frame(
          text("The same classes, another order", "Class একই, ক্রম আলাদা"),
          text(
            "Now logging wraps the real client directly. The first request times out, and logging is the first to see the exception.",
            "এবার logging মুড়ে আছে সরাসরি আসল client-কে। প্রথম request-এ timeout হলো, আর exception-টি সবার আগে গেল logging-এর হাতে।",
          ),
          moment({ calls: [CACHING, RETRYING, LOGGING, HTTP], requests: 1, cached: false, log: [], changed: ["requests"], failed: true }),
          "error",
        ),
        frame(
          text("The failure gets its own line", "ব্যর্থতার জন্যও একটি লাইন"),
          text(
            "Logging writes the failure and throws the exception again, so retry can still do its job.",
            "Logging ব্যর্থতার কথা লিখে exception-টি আবার throw করল, যাতে retry তার কাজ করতে পারে।",
          ),
          moment({ calls: [CACHING, RETRYING, LOGGING], requests: 1, cached: false, log: [FAILED], changed: ["log"] }),
        ),
        frame(
          text("The second attempt is logged too", "দ্বিতীয় চেষ্টাও log-এ উঠল"),
          text(
            "Retry goes through logging again. The log now has one line for every request that really left the machine.",
            "Retry আবার logging-এর ভেতর দিয়েই গেল। যতগুলো request সত্যিই বাইরে গেছে, log-এ এখন ঠিক ততগুলো লাইন।",
          ),
          moment({ calls: [CACHING, RETRYING, LOGGING], requests: 2, cached: false, log: [FAILED, OK], changed: ["requests", "log"] }),
        ),
        frame(
          text("A cache hit leaves no trace", "Cache hit-এর কোনো চিহ্ন নেই"),
          text(
            "The second call for `user/7` stops at the cache, outside logging. The app made two calls, and the log shows nothing about the second.",
            "`user/7`-এর দ্বিতীয় call থেমে গেল cache-এ, logging পর্যন্ত পৌঁছালই না। App call করেছে দুবার, অথচ দ্বিতীয়টির কথা log-এ নেই।",
          ),
          moment({ calls: [CACHING], requests: 2, cached: true, log: [FAILED, OK] }),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "I would use decorators. Logging, caching and retry each become one small class that implements the same `DataClient` interface, holds another client, and adds its own step around the call. Three features then need three wrappers, and you choose the combination when you create the object. With subclasses, every combination is a class of its own, so three optional features already mean seven subclasses with the same code repeated in them. The price of decorators is that order matters: logging outside the cache records every call, logging inside it records only real requests. One subclass is still fine for one fixed variation, and if your HTTP library already has retry or middleware, use that before writing your own.",
    "এখানে আমি decorator নেব। Logging, caching আর retry হবে তিনটি ছোট class। প্রতিটি একই `DataClient` interface মেনে চলে, ভেতরে আরেকটি client রাখে, আর call-এর আগে-পরে নিজের কাজটুকু করে। ফলে তিনটি feature-এর জন্য লাগে তিনটি wrapper, কোনগুলো একসঙ্গে লাগবে তা ঠিক হয় object বানানোর সময়। Subclass দিয়ে করলে প্রতিটি combination-এর জন্য আলাদা class চাই, তাই তিনটি feature-এই সাতটি subclass, আর একই code ঘুরেফিরে কয়েক জায়গায়। Decorator-এ খেয়াল রাখতে হয় ক্রমের দিকে: logging cache-এর বাইরে থাকলে সব call লেখা হয়, ভেতরে থাকলে শুধু আসল request। একটিমাত্র বাঁধা পরিবর্তনের জন্য subclass-ই যথেষ্ট। আর আপনার HTTP library-তে retry বা middleware আগে থেকেই থাকলে নিজে লেখার আগে সেটিই নিন।",
  ),
  sections: [
    {
      id: "subclasses",
      title: text("Where subclasses run out", "Subclass কোথায় গিয়ে আটকে যায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "The first subclass feels natural. The trouble starts with the word “any”: you must support logging alone, retry alone, and both together.",
            "প্রথম subclass-টি লিখতে কোনো অসুবিধাই হয় না। মুশকিল হয় “যেকোনো combination” কথাটিতে এসে: শুধু logging চাই, শুধু retry চাই, আবার দুটি একসঙ্গেও চাই।",
          ),
        },
        {
          type: "code",
          language: "typescript",
          title: text("Two features, and code is already repeated", "Feature মাত্র দুটি, এর মধ্যেই code দুবার লেখা"),
          code: `interface DataClient {
  get(path: string): Promise<string>;
}

class HttpClient implements DataClient {
  async get(path: string): Promise<string> {
    const response = await fetch("https://api.example.com/" + path);
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.text();
  }
}

class LoggingHttpClient extends HttpClient {
  async get(path: string): Promise<string> {
    console.log("GET " + path);
    return super.get(path);
  }
}

class RetryingHttpClient extends HttpClient {
  async get(path: string): Promise<string> {
    try {
      return await super.get(path);
    } catch {
      return super.get(path); // one more try
    }
  }
}

// Both together: extend one of them and copy the body of the other.
class LoggingRetryingHttpClient extends RetryingHttpClient {
  async get(path: string): Promise<string> {
    console.log("GET " + path);
    return super.get(path);
  }
}`,
        },
        {
          type: "text",
          text: text(
            "Each feature is either on or off, so three features give 2 × 2 × 2 = 8 combinations. One of them is the plain client, and the other seven need a subclass. All seven also extend `HttpClient`. If a `FileClient` arrives with the same needs, you write them again.",
            "একটি feature হয় আছে, নয় নেই। তাই তিনটি feature থেকে হয় ২ × ২ × ২ = ৮টি combination। একটি হলো সাদামাটা client, বাকি সাতটির প্রতিটির জন্য subclass লাগে। তার ওপর সাতটিই বাঁধা পড়ে আছে `HttpClient`-এর সঙ্গে। কাল যদি একটি `FileClient` আসে আর তারও এসব লাগে, আবার গোড়া থেকে লিখতে হবে।",
          ),
        },
        {
          type: "visual",
          component: "simulation",
          id: "class-explosion",
          caption: text(
            "The same arithmetic with payments. Three payment methods play the role of your clients, and logging, retry and a fraud check are the optional features. Switch all three on: inheritance needs 24 classes, composition needs 6.",
            "একই হিসাব, তবে payment দিয়ে। তিন রকম payment method এখানে আপনার client-এর জায়গায়, আর logging, retry ও fraud check হলো ইচ্ছেমতো যোগ করার feature। তিনটিই চালু করে দেখুন: inheritance-এ লাগে ২৪টি class, composition-এ মাত্র ৬টি।",
          ),
        },
      ],
    },
    {
      id: "decorators",
      title: text("One wrapper per feature", "প্রতিটি feature-এর জন্য একটি wrapper"),
      blocks: [
        {
          type: "text",
          text: text(
            "A decorator **is** a `DataClient` and also **has** one. Because it has the same interface, the caller cannot tell the difference, and one decorator can wrap another.",
            "Decorator নিজে একটি `DataClient`, আবার তার **ভেতরেও** আছে একটি `DataClient`। Interface একই, তাই caller কোনো তফাত দেখে না। আর এই কারণেই একটি decorator দিয়ে আরেকটিকে মোড়ানো যায়।",
          ),
        },
        {
          type: "code",
          language: "typescript",
          title: text("Three features, three classes", "তিনটি feature, তিনটি class"),
          code: `class LoggingClient implements DataClient {
  constructor(private readonly inner: DataClient) {}

  async get(path: string): Promise<string> {
    try {
      const body = await this.inner.get(path);
      console.log("GET " + path + " ok");
      return body;
    } catch (error) {
      console.log("GET " + path + " failed");
      throw error;
    }
  }
}

class CachingClient implements DataClient {
  private readonly saved = new Map<string, string>(); // no limit: demo only
  constructor(private readonly inner: DataClient) {}

  async get(path: string): Promise<string> {
    const hit = this.saved.get(path);
    if (hit !== undefined) return hit;
    const body = await this.inner.get(path);
    this.saved.set(path, body);
    return body;
  }
}

class RetryingClient implements DataClient {
  constructor(private readonly inner: DataClient, private readonly attempts = 3) {}

  async get(path: string): Promise<string> {
    for (let left = this.attempts - 1; ; left--) {
      try {
        return await this.inner.get(path);
      } catch (error) {
        if (left === 0) throw error;
      }
    }
  }
}`,
        },
        {
          type: "code",
          language: "typescript",
          title: text("The combination is chosen here, not in a class name", "কোনগুলো লাগবে তা ঠিক হয় এখানে, class-এর নামে নয়"),
          code: `type Options = { retry: boolean; cache: boolean; log: boolean };

function createClient(options: Options): DataClient {
  let client: DataClient = new HttpClient();
  if (options.retry) client = new RetryingClient(client);
  if (options.cache) client = new CachingClient(client);
  if (options.log) client = new LoggingClient(client);
  return client;
}`,
        },
        {
          type: "text",
          text: text(
            "The retry above is kept short. Real code waits a little longer before each attempt and repeats only temporary failures such as a timeout. Repeating a 404 is pointless.",
            "উপরের retry ইচ্ছে করেই ছোট রাখা। আসল code-এ প্রতিবার চেষ্টার আগে একটু বেশি করে অপেক্ষা করতে হয়, আর আবার চেষ্টা করতে হয় শুধু সাময়িক সমস্যায়, যেমন timeout। 404 পেলে বারবার চেয়ে লাভ নেই।",
          ),
        },
      ],
    },
    {
      id: "order",
      title: text("The order changes the behavior", "ক্রম বদলালে আচরণও বদলায়"),
      blocks: [
        order,
        {
          type: "text",
          text: text(
            "Neither order is wrong. Put logging outside if you want to know what the application asked for, and next to the network if you are looking into a slow or unreliable server. You can even do both, with two `LoggingClient` objects.",
            "দুটির কোনোটিই ভুল নয়। App কী কী চাইছে তা জানতে হলে logging রাখুন সবার বাইরে। Server ধীর বা অনিয়মিত মনে হলে, আর কারণ খুঁজতে চাইলে, রাখুন network-এর পাশে। দুটি `LoggingClient` object দিয়ে দুই জায়গাতেও রাখা যায়।",
          ),
        },
        {
          type: "text",
          text: text(
            "Caching normally goes outside retry, so that a hit never enters the retry code. With the cache above, which stores only successes, the swapped order returns the same data. With a cache that also stores error responses it does not: every retry would read the saved error and never reach the server.",
            "Caching সাধারণত retry-এর বাইরে থাকে, তাতে hit হলে retry-র code-এ ঢুকতেই হয় না। উপরের cache শুধু সফল ফল জমায়, তাই উল্টো ক্রমেও একই data মিলবে। কিন্তু যে cache error response-ও জমিয়ে রাখে, সেখানে উল্টো ক্রমে বিপদ: প্রতিটি retry জমানো error-টিই পড়বে, server পর্যন্ত যাবেই না।",
          ),
        },
      ],
    },
    {
      id: "comparison",
      title: text("Side by side, with the costs", "পাশাপাশি রেখে, খরচসহ"),
      blocks: [
        {
          type: "table",
          caption: text("The same requirement in two designs", "একই চাহিদা, দুই design"),
          headers: [text("Question", "প্রশ্ন"), text("Subclasses", "Subclass"), text("Decorators", "Decorator")],
          rows: [
            [
              text("Add a fourth feature", "চতুর্থ একটি feature এলে"),
              text("Up to 8 more classes", "আরও ৮টি পর্যন্ত class"),
              text("1 more class", "আরও ১টি class"),
            ],
            [
              text("When is the combination fixed?", "Combination ঠিক হয় কখন?"),
              text("When the class is written", "Class লেখার সময়"),
              text("When the object is created, for example from configuration", "Object বানানোর সময়, যেমন configuration দেখে"),
            ],
            [
              text("Interface with 20 methods", "Interface-এ ২০টি method থাকলে"),
              text("Override one, inherit the rest", "একটি override করলেই হয়, বাকিগুলো এমনিই আসে"),
              text("All 20 must be forwarded, at best once in a shared base decorator", "২০টিই ভেতরে পাঠাতে হয়, বড়জোর সবার জন্য একটি base decorator-এ একবার লিখে"),
            ],
            [
              text("The client calls its own `get` internally", "Client নিজের ভেতর থেকেই `get` call করলে"),
              text("The override runs", "Override করা method চলে"),
              text("The wrapper is skipped", "Wrapper-কে পাশ কাটিয়ে যায়"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "The last row surprises people. If `HttpClient` had a `getAll` that calls `this.get`, then `this` is the inner object, so those calls are neither logged nor cached. Other costs are smaller but real:",
            "শেষ সারিটি অনেককেই অবাক করে। ধরুন `HttpClient`-এ একটি `getAll` আছে, যে ভেতরে `this.get` call করে। এই `this` হলো ভেতরের object, তাই call-গুলো log-ও হবে না, cache-ও হবে না। বাকি খরচগুলো ছোট, তবে জানা থাকা ভালো:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Identity.** The wrapped client is a different object, and `instanceof HttpClient` is false. Code that needs the concrete type breaks.",
              "**পরিচয়।** মোড়ানোর পর client একটি আলাদা object, `instanceof HttpClient` দিলে false আসে। যে code নির্দিষ্ট ওই class-টিই চায়, সেটি ভেঙে যায়।",
            ),
            text(
              "**Debugging.** A stack trace passes through every wrapper, and you must read the creation code to know what is active.",
              "**Debug করা।** Stack trace-এ প্রতিটি wrapper-এর নাম আসে। কোন কোন feature চালু আছে তা জানতে object বানানোর code খুলে দেখতে হয়।",
            ),
            text(
              "**Lifetime.** Build the chain once and share it. If each request creates a new `CachingClient`, its cache is always empty.",
              "**আয়ু।** Wrapper-এর এই সাজ একবার বানিয়ে সবাই মিলে ব্যবহার করুন। প্রতি request-এ নতুন `CachingClient` বানালে তার cache সব সময় খালিই থাকবে।",
            ),
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("When I would not write decorators", "কখন decorator লিখব না"),
          text: text(
            "If there is one variation and it is always on, a subclass, or a few lines inside the client, is simpler. If the library offers interceptors, middleware or a retry policy, use them: they follow the same wrapping idea and are already tested. Check first that you do not retry twice. Three attempts in your wrapper around three attempts in the SDK can send nine requests.",
            "পরিবর্তন যদি একটিই হয় আর সব সময় চালু থাকে, তাহলে একটি subclass, এমনকি client-এর ভেতরেই কয়েক লাইন, বেশি সহজ। Library-তে interceptor, middleware বা retry policy থাকলে সেটিই নিন। মূল ভাবনা একই, তার ওপর আগে থেকেই পরীক্ষিত। তবে দেখে নিন retry যেন দুই জায়গায় না হয়। আপনার wrapper-এ তিনবার আর SDK-র ভেতরে তিনবার চেষ্টা মিলে মোট নয়টি request চলে যেতে পারে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Optional features in any combination: one decorator per feature, combined when the object is created.",
      "Feature যখন ইচ্ছেমতো মেলাতে হয়, তখন প্রতিটির জন্য একটি decorator, আর জোড়া লাগানো হয় object বানানোর সময়।",
    ),
    text(
      "With subclasses the number of classes doubles with each new feature.",
      "Subclass-এর পথে প্রতিটি নতুন feature class-এর সংখ্যা দ্বিগুণ করে দেয়।",
    ),
    text(
      "Order is part of the design. Decide on purpose whether logging sees calls or requests.",
      "ক্রমও design-এর অংশ। Logging সব call দেখবে, নাকি শুধু আসল request, সেটি ভেবে ঠিক করুন।",
    ),
    text(
      "Keep the interface small. Decorators have to forward every method in it.",
      "Interface ছোট রাখুন, কারণ তার প্রতিটি method decorator-কে ভেতরে পাঠাতে হয়।",
    ),
  ],
  references: cite("rg-decorator", "wiki-composition", "ms-retry"),
};
