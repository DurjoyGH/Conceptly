import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, type NamedMarks } from "../builders";

interface Memory {
  /** The object being built, seen from inside the constructor. */
  building?: boolean;
  /** True once the caller's variable has received the object. */
  assigned?: boolean;
  feed?: { type: string; currency: string; rate: string };
  timer?: boolean;
}

function memory({ building, assigned, feed, timer }: Memory, marks: NamedMarks = {}): PanelInput[] {
  return [
    objects(
      {
        variables: [
          assigned ? { name: "feed", to: "feed1" } : { name: "feed", value: text("no value", "কোনো মান নেই") },
          ...(building ? [{ name: "this", to: "feed1" }] : []),
        ],
        objects: [
          ...(feed
            ? [
                {
                  id: "feed1",
                  type: feed.type,
                  fields: [
                    { name: "currency", value: feed.currency },
                    { name: "rate", value: feed.rate },
                  ],
                },
              ]
            : []),
          ...(timer ? [{ id: "timer1", type: "Timer", fields: [{ name: "callback", to: "feed1" }] }] : []),
        ],
      },
      marks,
    ),
  ];
}

const RAW = { type: "EagerPriceFeed", currency: '"TAKA"', rate: "0" };
const READY = { type: "PriceFeed", currency: '"USD"', rate: "120" };

const leftovers = trace(
  text("What is left behind when a constructor fails", "Constructor মাঝপথে থামলে কী পড়ে থাকে"),
  {
    active: text("Created or changed in this step", "এই ধাপে তৈরি হলো বা বদলাল"),
    window: text("The reference to follow", "যে reference-টি খেয়াল করার"),
    warn: text("Something went wrong here", "গোলমাল এখানে"),
  },
  [
    {
      id: "in-constructor",
      label: text("Work in the constructor", "সব কাজ constructor-এ"),
      frames: [
        frame(
          text("The object exists, but only just", "Object আছে, তবে সবে শুরু"),
          text(
            "`new` has made an object, and the constructor can reach it as `this`. The caller's variable `feed` gets it only when the constructor returns.",
            "`new` একটি object বানিয়েছে, constructor তাকে চেনে `this` নামে। বাইরের `feed` variable সেটি হাতে পাবে constructor শেষ হলে, তার আগে নয়।",
          ),
          memory({ building: true, feed: RAW }, { active: ["feed1"], window: ["this"] }),
        ),
        frame(
          text("A timer starts too early", "Timer চালু হলো আগেভাগেই"),
          text(
            "The constructor starts a timer. Its callback calls a method of this object, so the runtime now holds a reference to an object that is not finished.",
            "Constructor একটি timer চালু করল। তার callback এই object-এরই একটি method call করে। ফলে অর্ধেক তৈরি একটি object-এর reference এখন runtime-এর হাতে।",
          ),
          memory({ building: true, feed: RAW, timer: true }, { active: ["timer1"], window: ["timer1.callback"] }),
        ),
        frame(
          text("Then the check fails", "এরপর যাচাইয়ে আটকাল"),
          text(
            "`TAKA` is not a three-letter currency code, so the constructor throws. It never returns, and `feed` never receives a value.",
            "Currency code হয় তিন অক্ষরের, `TAKA` তা নয়। তাই constructor exception throw করল। শেষ পর্যন্ত আর পৌঁছানো হলো না, `feed`-ও কিছু পেল না।",
          ),
          memory({ feed: RAW, timer: true }, { warn: ["feed"] }),
          "error",
        ),
        frame(
          text("The timer keeps ticking", "Timer কিন্তু চলছেই"),
          text(
            "The timer still refers to the broken object, so it goes on calling it and the memory is never freed. No code has a reference with which to stop it.",
            "Timer এখনও ওই ভাঙা object-কে ধরে আছে। একটু পরপর তাকে call করছে, memory-ও ছাড়া পাচ্ছে না। থামানোর উপায়ও নেই, কারণ কারও হাতে কোনো reference নেই।",
          ),
          memory({ feed: RAW, timer: true }, { warn: ["timer1", "feed1"], window: ["timer1.callback"] }),
          "error",
        ),
      ],
    },
    {
      id: "separate",
      label: text("Load, build, then start", "আগে load, পরে object, শেষে চালু"),
      frames: [
        frame(
          text("A bad code fails with nothing built", "ভুল code দিলে কিছু তৈরিই হয় না"),
          text(
            "`open` asks for the rate first and waits. For `TAKA` that request fails, the caller gets the error, and there is no object and no timer to clean up.",
            "`open` আগে rate চায়, আর উত্তরের জন্য অপেক্ষা করে। `TAKA` দিলে সেখানেই ব্যর্থ, error যায় caller-এর কাছে। পরিষ্কার করার মতো কোনো object বা timer থাকে না।",
          ),
          memory({}, { warn: ["feed"] }),
        ),
        frame(
          text("With USD the object is born complete", "USD দিলে object শুরু থেকেই সম্পূর্ণ"),
          text(
            "The rate is already known, so the constructor only checks and stores it. The first moment anyone sees the object, it is ready to use.",
            "Rate আগেই জানা। Constructor শুধু যাচাই করে রেখে দিল। বাইরের কেউ object-টি প্রথম যখন দেখছে, তখনই সেটি কাজের জন্য তৈরি।",
          ),
          memory({ assigned: true, feed: READY }, { active: ["feed", "feed1"] }),
        ),
        frame(
          text("The caller starts the timer", "Timer চালু করল caller"),
          text(
            "`feed.start()` creates the timer. Starting is now a visible line in the calling code, and it runs on a finished object.",
            "`feed.start()` timer বানাল। কাজ কখন শুরু হচ্ছে, caller-এর code পড়লেই তা চোখে পড়ে। Object-ও ততক্ষণে পুরোপুরি তৈরি।",
          ),
          memory({ assigned: true, feed: READY, timer: true }, { active: ["timer1"], window: ["timer1.callback"] }),
        ),
        frame(
          text("And the caller can stop it", "থামাতেও পারে সে-ই"),
          text(
            "Because `feed` holds the object, `feed.stop()` can clear the timer. Whoever starts the work has the means to end it.",
            "`feed`-এর হাতে object-টি আছে, তাই `feed.stop()` দিয়ে timer বন্ধ করা যায়। যে কাজ শুরু করেছে, শেষ করার উপায়ও তার হাতে।",
          ),
          memory({ assigned: true, feed: READY }, { window: ["feed"] }),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "A constructor exists to hand the caller a valid object. When it returns, every field has a legal value and the rules of the class hold. So it should check its arguments and store them, and do little else. Keep out work that is slow, depends on the outside world or starts something: network and database calls, timers and threads, lookups in global state, heavy computation, and calls to methods a subclass can override. Such work makes `new` slow and hard to test, and if it fails halfway it can leave something running that nobody can reach. Do it before construction and pass in the result, use a factory method, or offer an explicit `start()`.",
    "Constructor-এর কাজ caller-এর হাতে একটি valid object তুলে দেওয়া। সে শেষ হওয়ার পর প্রতিটি field-এ গ্রহণযোগ্য মান থাকবে, class-এর নিয়মগুলোও ঠিক থাকবে। তাই argument যাচাই করে রেখে দেওয়াই তার কাজ, এর বেশি তেমন কিছু নয়। যে কাজ ধীর, বাইরের জগতের ওপর নির্ভরশীল, বা কিছু একটা চালু করে দেয়, সেটি বাইরে রাখুন: network আর database call, timer বা thread, global state থেকে কিছু খুঁজে আনা, ভারী হিসাব, আর subclass override করতে পারে এমন method call। এগুলো ভেতরে থাকলে `new` ধীর হয়, test করা কঠিন হয়, আর মাঝপথে ব্যর্থ হলে এমন কিছু চলতে থাকতে পারে যার নাগাল কেউ পায় না। কাজটি আগে সেরে ফলাফল পাঠান, factory method ব্যবহার করুন, নয়তো আলাদা একটি `start()` দিন।",
  ),
  sections: [
    {
      id: "purpose",
      title: text("What a constructor promises", "Constructor কী কথা দেয়"),
      blocks: [
        {
          type: "text",
          text: text(
            "The promise is simple: if you have the object, you can use it. An account has an owner, a date range does not end before it starts, and nobody needs to remember to call `init()` first. The rules that always hold for an object are called its **invariants**, and the constructor is where they are established.",
            "কথাটি সহজ: object হাতে থাকলেই তাকে ব্যবহার করা যাবে। Account-এর একজন মালিক আছেন, date range শুরুর আগেই শেষ হয়ে যায় না, আর আগে `init()` call করতে হবে এমন কোনো শর্ত মনে রাখতে হয় না। একটি object-এর বেলায় যে নিয়মগুলো সবসময় সত্যি, তাদের বলে **invariant**। সেগুলো প্রথমবার নিশ্চিত হয় constructor-এ।",
          ),
        },
        {
          type: "text",
          text: text(
            "That tells you what belongs inside: checking arguments, assigning fields, making small private parts such as an empty list, and copying a list the caller might change later. Throwing an exception for a bad argument is fine too. It is better than returning an object that breaks later, somewhere else.",
            "এখান থেকেই বোঝা যায় ভেতরে কী থাকতে পারে: argument যাচাই, field-এ মান বসানো, খালি list-এর মতো ছোটখাটো নিজস্ব জিনিস বানানো, আর caller পরে বদলে ফেলতে পারে এমন list-এর copy রাখা। ভুল argument পেলে exception throw করাও ঠিক আছে। একটি নষ্ট object ফেরত দিলে সেটি তো ভাঙবেই, তবে পরে, অন্য কোথাও গিয়ে।",
          ),
        },
      ],
    },
    {
      id: "keep-out",
      title: text("What to keep out, and why", "কী বাইরে রাখবেন, কেন রাখবেন"),
      blocks: [
        {
          type: "table",
          caption: text("Work that does not belong in a constructor", "যেসব কাজ constructor-এ মানায় না"),
          headers: [text("Work", "কাজ"), text("What goes wrong", "কী সমস্যা হয়"), text("Do this instead", "তার বদলে")],
          rows: [
            [
              text("Network, database or file access", "Network, database বা file-এর কাজ"),
              text(
                "`new` becomes slow and fails for reasons outside the class. Every test needs a server.",
                "`new` ধীর হয়ে যায়, আর এমন কারণে ভাঙে যার সঙ্গে class-এর সম্পর্ক নেই। প্রতিটি test-এ server লাগে।",
              ),
              text("Load first, then pass the data in.", "আগে load করুন, তারপর data-টি পাঠান।"),
            ],
            [
              text("Starting a timer, a thread or a subscription", "Timer, thread বা subscription চালু করা"),
              text(
                "Other code can reach the object before it is finished, and there may be no way to stop it.",
                "Object তৈরি শেষ হওয়ার আগেই অন্য code তার নাগাল পায়। থামানোর পথও না থাকতে পারে।",
              ),
              text("`start()` and `stop()` methods.", "`start()` আর `stop()` method।"),
            ],
            [
              text("Creating services, reading global state", "নিজে service বানানো, global state পড়া"),
              text(
                "The dependency is hidden, so a test cannot replace it.",
                "Class কিসের ওপর নির্ভর করে তা বাইরে থেকে দেখা যায় না, test-এ বদলানোও যায় না।",
              ),
              text("Take the ready dependency as a parameter.", "তৈরি dependency-টি parameter হিসেবে নিন।"),
            ],
            [
              text("Calling a method that can be overridden", "Override করা যায় এমন method call"),
              text(
                "In Java, C# and TypeScript the subclass version runs before the subclass constructor has set its fields.",
                "Java, C# আর TypeScript-এ subclass-এর version-টিই চলে, অথচ তার constructor তখনও field-এ মান বসায়নি।",
              ),
              text("Call only private or final methods.", "শুধু private বা final method call করুন।"),
            ],
            [
              text("Heavy computation", "ভারী হিসাব"),
              text(
                "Everyone who creates the object pays, even if they never need the result.",
                "ফলাফল যার লাগবে না, সে-ও object বানাতে গিয়ে খরচটি দেয়।",
              ),
              text("Compute on first use and keep it.", "প্রথমবার দরকার হলে হিসাব করে রেখে দিন।"),
            ],
          ],
        },
      ],
    },
    {
      id: "failure",
      title: text("The object nobody received", "যে object কেউ হাতে পেল না"),
      blocks: [
        {
          type: "text",
          text: text(
            "Slow is annoying. Failing halfway is worse. This class keeps an exchange rate fresh and does everything on creation:",
            "ধীর হলে বিরক্ত লাগে, তবে মাঝপথে থেমে যাওয়া আরও খারাপ। নিচের class-টি exchange rate সবসময় update রাখে, আর সব কাজ করে object তৈরি হওয়ার সময়ই:",
          ),
        },
        {
          type: "code",
          language: "typescript",
          title: text("Too much happens inside new", "new-এর ভেতরে অনেক বেশি কাজ"),
          code: `class EagerPriceFeed {
  private rate = 0;

  constructor(private readonly currency: string) {
    setInterval(() => this.refresh(), 60_000); // work starts now
    this.refresh();                            // nobody can await this
    if (!/^[A-Z]{3}$/.test(currency)) {
      throw new RangeError("Bad currency code"); // the timer is already on
    }
  }

  private async refresh(): Promise<void> {
    const reply = await fetch("https://rates.example/" + this.currency);
    this.rate = await reply.json();
  }
}`,
        },
        leftovers,
        {
          type: "text",
          text: text(
            "Moving the check to the first line fixes this one case, but some failures cannot be checked beforehand. If the server refuses the connection, the caller is never told. A constructor in JavaScript cannot be `async`, so nobody can wait for the request, and even for `USD` the caller receives an object whose rate is still 0.",
            "যাচাইটি প্রথম লাইনে তুলে আনলে এই একটি ঘটনা সামলানো যায়, কিন্তু সব ব্যর্থতা আগে থেকে যাচাই করা যায় না। Server যদি connection-ই না নেয়, caller সে খবর পায় না। JavaScript-এ constructor `async` হতে পারে না, তাই request শেষ হওয়া পর্যন্ত অপেক্ষা করার উপায় নেই। ফলে `USD` দিলেও caller যে object পায়, তার rate তখনও 0।",
          ),
        },
      ],
    },
    {
      id: "redesign",
      title: text("The same class, with a small constructor", "একই class, এবার ছোট constructor"),
      blocks: [
        {
          type: "code",
          language: "typescript",
          title: text("A factory method does the slow part", "ধীর কাজটুকু করে factory method"),
          code: `interface RateSource {
  load(currency: string): Promise<number>;
}

class PriceFeed {
  private timer?: ReturnType<typeof setInterval>;

  private constructor(
    private readonly source: RateSource,
    private readonly currency: string,
    private rate: number,
  ) {
    if (!(rate > 0)) throw new RangeError("Rate must be positive");
  }

  static async open(source: RateSource, currency: string) {
    const rate = await source.load(currency); // slow, may fail, visible
    return new PriceFeed(source, currency, rate);
  }

  start(): void {
    this.timer ??= setInterval(() => this.refresh(), 60_000);
  }

  stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
  }

  convert(amount: number): number {
    return amount * this.rate;
  }

  private async refresh(): Promise<void> {
    try {
      const rate = await this.source.load(this.currency);
      if (rate > 0) this.rate = rate; // the same rule as in the constructor
    } catch {
      // keep the last known rate and try again on the next tick
    }
  }
}`,
        },
        {
          type: "text",
          text: text(
            "The word `await` in front of `PriceFeed.open(...)` tells the reader that this step takes time. The private constructor makes sure nobody skips it. A test needs no network either: it passes `{ load: async () => 120 }` as the source.",
            "`PriceFeed.open(...)`-এর আগে `await` দেখলেই পাঠক বোঝেন, এখানে সময় লাগবে। Constructor private, তাই ধাপটি কেউ এড়িয়ে যেতে পারে না। Test করতেও network লাগে না, source হিসেবে `{ load: async () => 120 }` দিলেই চলে।",
          ),
        },
      ],
    },
    {
      id: "exceptions",
      title: text("Where the rule bends", "নিয়মটি যেখানে শিথিল"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**C++ resource classes.** Opening a file or locking a mutex in the constructor is normal there. The object then owns the resource, and its destructor releases it. This is called RAII. The promise is still kept: you get an open file, or an exception.",
              "**C++-এর resource class।** সেখানে constructor-এ file খোলা বা mutex lock করাই স্বাভাবিক। Object-টি তখন resource-এর মালিক, ছেড়ে দেওয়ার দায়িত্ব তার destructor-এর। একে বলে RAII। কথা কিন্তু ঠিকই রাখা হয়: হয় খোলা file পাবেন, নয়তো exception।",
            ),
            text(
              "**Do not swing to the other extreme.** An empty constructor plus a public `init()` that everyone must remember is worse than a slightly slow one. Hide the two steps inside a factory method.",
              "**উল্টো দিকেও বাড়াবাড়ি নয়।** খালি constructor, আর সঙ্গে একটি public `init()` যা সবাইকে মনে করে call করতে হবে, একটু ধীর constructor-এর চেয়েও খারাপ। ধাপ দুটি factory method-এর ভেতরে লুকিয়ে রাখুন।",
            ),
            text(
              "**Many parameters are a message.** If passing ready dependencies gives you nine parameters, the class probably does too much. Split the class, do not move the work back in.",
              "**Parameter বেশি হলে সেটিও একটি ইঙ্গিত।** তৈরি dependency নিতে গিয়ে যদি নয়টি parameter দাঁড়ায়, class-টি সম্ভবত অনেক বেশি কাজ করছে। তখন class ভাগ করুন, কাজগুলো আবার constructor-এ ঢোকাবেন না।",
            ),
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "A constructor returns a valid object or throws. There is no third outcome.",
      "Constructor হয় valid object দেবে, নয় exception throw করবে। মাঝামাঝি কিছু নেই।",
    ),
    text(
      "Check and assign inside. Load, connect, start and compute outside.",
      "ভেতরে শুধু যাচাই আর মান বসানো। Load, connect, চালু করা আর ভারী হিসাব বাইরে।",
    ),
    text(
      "If it fails after starting something, the caller has no reference with which to stop it.",
      "কিছু চালু করার পর constructor ব্যর্থ হলে, সেটি থামানোর মতো reference caller-এর হাতে থাকে না।",
    ),
    text(
      "Pass ready dependencies in, and put slow creation behind a named factory method.",
      "Dependency তৈরি করে পাঠান, আর ধীর কাজ রাখুন ভালো নামের একটি factory method-এ।",
    ),
  ],
  references: cite("ms-constructor-design", "cpp-core-guidelines", "cpp-raii", "fowler-constructor-init", "java-final"),
};
