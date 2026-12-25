import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, map, objects, text, trace, vars, type NamedMarks } from "../builders";

interface Memory {
  /** What the app itself still refers to. */
  screen: "map1" | "map2" | null;
  /** Everything the tracker will call, in order. */
  list: readonly string[];
}

const OBSERVER_TYPES: Record<string, string> = { map1: "MapScreen", map2: "MapScreen", log: "TripLog" };

/** The tracker, its list and every observer that someone still refers to, or that `loose` keeps in the picture. */
function memory({ screen, list }: Memory, marks: NamedMarks, loose: readonly string[] = []): PanelInput[] {
  const alive = Object.keys(OBSERVER_TYPES).filter((id) => list.includes(id) || id === screen || loose.includes(id));
  return [
    objects(
      {
        variables: [{ name: "tracker", to: "tracker" }, { name: "screen", to: screen }],
        objects: [
          { id: "tracker", type: "DeliveryTracker", fields: [{ name: "observers", to: "list" }] },
          { id: "list", type: "Array", fields: list.map((id, index) => ({ name: String(index), to: id })) },
          ...alive.map((id) => ({ id, type: OBSERVER_TYPES[id] })),
        ],
      },
      marks,
    ),
  ];
}

const WAITING = text("waiting", "অপেক্ষায়");
const DONE = text("updated", "খবর পেয়েছে");
const THROWS = text("throws", "exception");
const SKIPPED = text("never called", "call-ই হয়নি");

const round = (results: readonly LocalizedText[], caller: LocalizedText, marks: Parameters<typeof map>[2]): PanelInput[] => [
  map(
    text("Observers, in order", "Observer, ক্রম অনুযায়ী"),
    ["MapScreen", "EtaBanner", "TripLog"].map((name, index) => [name, results[index]] as const),
    marks,
  ),
  vars({ "moveTo()": caller }),
];

const RUNNING = text("running", "চলছে");

const lifecycle = trace(
  text("A tracker and the objects it calls", "Tracker আর যাদের সে call করে"),
  {
    active: text("Runs or changes in this step", "এই ধাপে চলছে বা বদলাচ্ছে"),
    window: text("A reference held by the tracker", "Tracker-এর ধরে রাখা reference"),
    done: text("Handled correctly", "ঠিকঠাক হয়েছে"),
    muted: text("No longer needed", "আর দরকার নেই"),
    warn: text("Goes wrong", "গোলমাল এখানে"),
  },
  [
    {
      id: "notify",
      label: text("Subscribe and notify", "Subscribe আর খবর দেওয়া"),
      frames: [
        frame(
          text("Observers add themselves", "Observer-রা নিজেরাই নাম লেখায়"),
          text(
            "The map screen and the trip log call `subscribe`. The tracker stores a reference to each in a list. It does not know their classes.",
            "Map screen আর trip log `subscribe` call করল। Tracker দুজনের reference একটি list-এ রেখে দিল। কে কোন class-এর, সে খবর তার দরকার নেই।",
          ),
          memory({ screen: "map1", list: ["map1", "log"] }, { active: ["list"], window: ["list.0", "list.1"] }),
        ),
        frame(
          text("The rider moves", "Rider জায়গা বদলালেন"),
          text(
            "`moveTo` walks through the list and calls the first observer. It draws the new position on the map.",
            "`moveTo` list ধরে এগোয়, আর প্রথম observer-কে call করে। Map-এ নতুন অবস্থান আঁকা হয়ে গেল।",
          ),
          memory({ screen: "map1", list: ["map1", "log"] }, { window: ["list.0"], active: ["map1"] }),
        ),
        frame(
          text("Then the next one", "তারপর পরের জন"),
          text(
            "These are ordinary method calls, one after another on the same thread. `moveTo` returns only after the last observer has finished.",
            "এগুলো সাধারণ method call, একই thread-এ একটির পর একটি। শেষ observer-এর কাজ শেষ হলে তবেই `moveTo` return করে।",
          ),
          memory({ screen: "map1", list: ["map1", "log"] }, { window: ["list.1"], active: ["log"], done: ["map1"] }),
        ),
      ],
    },
    {
      id: "leak",
      label: text("Never unsubscribed", "Unsubscribe করা হয়নি"),
      frames: [
        frame(
          text("The user closes the map", "User map বন্ধ করলেন"),
          text(
            "The app drops its own reference, `screen`. The tracker still has one, so the garbage collector must keep the whole screen in memory.",
            "App নিজের reference `screen` ছেড়ে দিল। কিন্তু tracker-এর কাছে একটি রয়ে গেছে, তাই garbage collector পুরো screen-টিকেই memory-তে রেখে দিতে বাধ্য।",
          ),
          memory({ screen: null, list: ["map1"] }, { active: ["screen"], window: ["list.0"], warn: ["map1"] }),
        ),
        frame(
          text("A closed screen is still called", "বন্ধ screen-এও call যাচ্ছে"),
          text(
            "The next position arrives and the tracker calls the observer nobody can see. It draws, or fails because its parts are already gone.",
            "নতুন অবস্থান এলো, আর tracker call করল এমন এক observer-কে যাকে কেউ দেখছে না। সে হয় অকারণে আঁকে, নয়তো ভেতরের জিনিসপত্র আগেই সরানো হয়েছে বলে error দেয়।",
          ),
          memory({ screen: null, list: ["map1"] }, { active: ["tracker"], window: ["list.0"], warn: ["map1"] }),
        ),
        frame(
          text("Opened again, one more is added", "আবার খুললে আরও একটি"),
          text(
            "Every visit to the map adds an entry. After ten visits, each movement is drawn ten times, and nine of them are wasted.",
            "Map যতবার খোলা হয়, list-এ ততবার নাম ওঠে। দশবার খুললে প্রতিটি নড়াচড়া দশবার আঁকা হবে, তার নয়বারই বৃথা।",
          ),
          memory({ screen: "map2", list: ["map1", "map2"] }, { active: ["map2"], window: ["list.1"], warn: ["map1", "list.0"] }),
          "error",
        ),
        frame(
          text("With unsubscribe, the list lets go", "Unsubscribe করলে list আর ধরে রাখে না"),
          text(
            "If closing the screen also removes its entry, nothing refers to the object any more. It can be collected, and no call reaches it.",
            "বন্ধ করার সময় list থেকেও নামটি কাটা গেলে object-টিকে আর কেউ দেখায় না। তখন memory ফেরত পাওয়া যায়, call-ও আর যায় না।",
          ),
          memory({ screen: null, list: [] }, { active: ["list"], muted: ["map1"] }, ["map1"]),
          "success",
        ),
      ],
    },
    {
      id: "exception",
      label: text("One observer throws", "একজন exception throw করল"),
      frames: [
        frame(
          text("The first observer is fine", "প্রথমজন ঠিক আছে"),
          text("`moveTo` calls the map screen and it returns normally.", "`moveTo` map screen-কে call করল, সে কাজ সেরে স্বাভাবিকভাবেই ফিরল।"),
          round([DONE, WAITING, WAITING], RUNNING, { done: ["MapScreen"] }),
        ),
        frame(
          text("The second one throws", "দ্বিতীয়জন exception throw করল"),
          text(
            "The banner reads the speed of a trip that has not loaded yet, and throws. Nothing in the loop catches the exception.",
            "যে trip এখনও load-ই হয়নি, banner তার গতি পড়তে গিয়ে exception throw করল। Loop-এর ভেতরে সেটি ধরার কেউ নেই।",
          ),
          round([DONE, THROWS, WAITING], RUNNING, { done: ["MapScreen"], warn: ["EtaBanner"] }),
        ),
        frame(
          text("The rest hear nothing", "বাকিরা কিছুই জানল না"),
          text(
            "The loop ends, so `TripLog` misses this position. The exception lands in the code that called `moveTo`, which knows nothing about banners.",
            "Loop ওখানেই শেষ, তাই `TripLog` এই অবস্থানটি পেল না। Exception পৌঁছাল সেই code-এ যেটি `moveTo` call করেছিল, অথচ banner-এর কথা সে জানেই না।",
          ),
          round([DONE, THROWS, SKIPPED], text("throws too", "exception নিয়ে শেষ"), { done: ["MapScreen"], warn: ["EtaBanner", "TripLog"] }),
          "error",
        ),
        frame(
          text("With each call isolated", "প্রতিটি call আলাদা করে সামলালে"),
          text(
            "Now a `try/catch` around each call reports the failure and the loop goes on. One broken observer costs only its own update.",
            "এবার প্রতিটি call-এর চারপাশে আলাদা `try/catch`। ভুলটি জানানো হলো, loop-ও চলতে থাকল। একজন ব্যর্থ হলে ক্ষতি শুধু তার নিজের।",
          ),
          round([DONE, THROWS, DONE], text("returns", "ঠিকমতো শেষ"), { done: ["MapScreen", "TripLog"], warn: ["EtaBanner"] }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "In the Observer pattern, one object, the subject, keeps a list of observers and calls each of them when something changes. The subject knows only their common interface, so new observers can join without changing it. If an observer never unsubscribes, the subject's list keeps it alive for as long as the subject lives: memory grows, and closed screens keep reacting to events. If one observer throws during a notification and nobody catches it, the observers after it are never told, and the exception surfaces in the code that caused the change. So I would return an unsubscribe handle from `subscribe`, tie it to the observer's lifetime, and catch and report errors around each call.",
    "Observer pattern-এ একটি object থাকে, যাকে বলে subject। কারা খবর চায় তার একটি list সে রাখে, আর কিছু বদলালেই একে একে সবাইকে call করে। Subject চেনে শুধু সবার সাধারণ interface-টি, তাই নতুন observer এলে তাকে বদলাতে হয় না। কোনো observer unsubscribe না করলে subject যতদিন আছে, ওই list ততদিন তাকেও memory-তে ধরে রাখে: memory বাড়তে থাকে, বন্ধ হয়ে যাওয়া screen-ও event পেয়ে কাজ করতে থাকে। আবার খবর দেওয়ার মাঝখানে একজন exception throw করলে, আর সেটি কেউ না ধরলে, তার পরের কেউ খবরই পায় না। Exception-ও গিয়ে ওঠে সেই code-এ, যেখান থেকে পরিবর্তনটি এসেছিল। তাই আমি `subscribe` থেকে unsubscribe করার একটি handle ফেরত দেব, observer-এর আয়ুর সঙ্গে সেটিকে বেঁধে দেব, আর প্রতিটি call-এর error আলাদা করে ধরে জানিয়ে দেব।",
  ),
  sections: [
    {
      id: "how-it-works",
      title: text("A list of callbacks", "আসলে callback-এর একটি list"),
      blocks: [
        {
          type: "text",
          text: text(
            "Take a food delivery app. `DeliveryTracker` receives the rider's position. A map, a banner with the arrival time and a trip log all want to know about it. The tracker should not contain code for any of them.",
            "ধরুন খাবার delivery-র একটি app। Rider কোথায় আছেন, সে খবর আসে `DeliveryTracker`-এর কাছে। Map, পৌঁছানোর সময় দেখানো banner আর trip log, তিনজনেরই খবরটি চাই। কিন্তু tracker-এর ভেতরে এদের কারও code থাকা উচিত নয়।",
          ),
        },
        {
          type: "code",
          language: "typescript",
          title: text("The smallest version", "সবচেয়ে ছোট রূপ"),
          code: `interface Position {
  lat: number;
  lng: number;
}
type Observer = (position: Position) => void;

class DeliveryTracker {
  private readonly observers: Observer[] = [];

  subscribe(observer: Observer): void {
    this.observers.push(observer);
  }
  moveTo(position: Position): void {
    for (const observer of this.observers) observer(position);
  }
}`,
        },
        {
          type: "text",
          text: text(
            "It works, and it contains both problems from the question. The second and third scenarios below show them.",
            "এটি কাজ করে, আবার প্রশ্নের দুটি সমস্যাই এর ভেতরে লুকিয়ে আছে। নিচে দ্বিতীয় আর তৃতীয় ঘটনায় সেগুলো দেখুন।",
          ),
        },
        lifecycle,
      ],
    },
    {
      id: "fixes",
      title: text("Fixing both in the subject", "Subject-এই দুটির সমাধান"),
      blocks: [
        {
          type: "code",
          language: "typescript",
          title: text("A handle to leave, and a guard around each call", "Unsubscribe করার handle, আর প্রতিটি call-এ আলাদা সুরক্ষা"),
          code: `class SafeDeliveryTracker {
  private readonly observers = new Set<Observer>();

  constructor(private readonly report: (error: unknown) => void) {}

  subscribe(observer: Observer): () => void {
    this.observers.add(observer);
    return () => {
      this.observers.delete(observer);
    };
  }
  moveTo(position: Position): void {
    for (const observer of [...this.observers]) { // walk over a copy
      try {
        observer(position);
      } catch (error) {
        this.report(error); // log it, then go on
      }
    }
  }
}

class MapScreen {
  private readonly stop: () => void;

  constructor(tracker: SafeDeliveryTracker) {
    this.stop = tracker.subscribe((position) => this.draw(position));
  }
  close(): void {
    this.stop();
  }
  private draw(position: Position): void {
    console.log("rider at", position.lat, position.lng);
  }
}`,
        },
        {
          type: "list",
          items: [
            text(
              "**Why a handle?** To remove a function from a list you need the very same function object. An arrow function written inline is lost at once, but the handle remembers it.",
              "**Handle কেন?** List থেকে function সরাতে হলে হুবহু সেই function object-টিই লাগে। Inline লেখা arrow function পরে আর হাতে পাওয়া যায় না, কিন্তু handle সেটি মনে রাখে।",
            ),
            text(
              "**Why a copy?** An observer may subscribe or unsubscribe someone while it is being called. With a plain array, removing itself makes the loop skip the next observer. With a `Set`, a newcomer is called in the same round. A copy fixes who belongs to this round. The price: someone removed halfway may still get one last call.",
              "**Copy কেন?** Call পাওয়ার মধ্যেই কোনো observer কাউকে subscribe বা unsubscribe করে বসতে পারে। সাধারণ array হলে, নিজেকে সরিয়ে নেওয়ামাত্র loop ঠিক পরের জনকে বাদ দিয়ে যায়। `Set` হলে নতুন যে এলো, সে একই পালায় call পেয়ে যায়। Copy করলে এই পালায় কারা আছে তা আগেই ঠিক হয়ে থাকে। দাম একটিই: মাঝপথে যাকে সরানো হলো, সে শেষবারের মতো একটি call পেতে পারে।",
            ),
            text(
              "**What `try/catch` misses.** If an observer is an `async` function, its error arrives later as a rejected promise, outside this block. Such an observer has to handle its own errors.",
              "**`try/catch` যা ধরতে পারে না।** Observer যদি `async` function হয়, তার error আসে পরে, rejected promise হয়ে। তখন এই block শেষ হয়ে গেছে। এমন observer-কে নিজের error নিজেই সামলাতে হবে।",
            ),
          ],
        },
        {
          type: "table",
          caption: text("Ways to end a subscription", "Subscription শেষ করার উপায়"),
          headers: [text("Way", "উপায়"), text("Good for", "কোথায় মানায়"), text("Watch out for", "খেয়াল রাখুন")],
          rows: [
            [
              text("Unsubscribe handle", "Unsubscribe handle"),
              text("Most code. Call it where the observer ends: `close`, a cleanup function, `Dispose`.", "বেশির ভাগ code। Observer যেখানে শেষ হয় সেখানেই call করুন: `close`, cleanup function, `Dispose`।"),
              text("Somebody has to remember the call.", "Call করার কথা কাউকে মনে রাখতে হয়।"),
            ],
            [
              text("`AbortSignal`", "`AbortSignal`"),
              text("Browser listeners. One `abort()` removes all that were added with the signal.", "Browser-এর listener। একবার `abort()` করলে ওই signal দিয়ে যোগ করা সব listener সরে যায়।"),
              text("Your own subject must support it explicitly.", "নিজের লেখা subject-এ এর ব্যবস্থা আলাদা করে রাখতে হয়।"),
            ],
            [
              text("Weak references", "Weak reference"),
              text("A listener that cannot know when to leave, as in UI data binding.", "যে listener জানতেই পারে না কখন সরতে হবে, যেমন UI data binding-এ।"),
              text("It is still called until the collector runs. A callback that nothing else refers to can vanish too early.", "Collector না চলা পর্যন্ত call যেতেই থাকে। আর callback-টিকে অন্য কেউ ধরে না রাখলে সেটি আগেভাগেই হারিয়ে যেতে পারে।"),
            ],
          ],
        },
      ],
    },
    {
      id: "judgement",
      title: text("Should one failure stop the others?", "একজনের ভুলে কি সবাই থামবে?"),
      blocks: [
        {
          type: "text",
          text: text(
            "Platforms disagree. Node's `EventEmitter` and C# events stop at the first exception, like our small version. Browsers report the error and call the next listener. Check which one you have before relying on it.",
            "এক এক platform-এর নিয়ম এক এক রকম। Node-এর `EventEmitter` আর C#-এর event প্রথম exception-এই থেমে যায়, আমাদের ছোট version-টির মতো। Browser আবার error-টি জানিয়ে দিয়ে পরের listener-কে call করে। ভরসা করার আগে দেখে নিন আপনারটি কোন দলে।",
          ),
        },
        {
          type: "text",
          text: text(
            "I isolate observers by default, because the subject should not depend on whether a banner works. The exception is work that must succeed. If an order may not be confirmed unless stock was reserved, reserving stock is not an observer. Call it directly, so that its failure can stop the order.",
            "আমি সাধারণত প্রতিটি observer-এর error আলাদা করে সামলাই, কারণ একটি banner ঠিকমতো চলল কি না তার ওপর subject-এর নির্ভর করা চলে না। তবে যে কাজ সফল হতেই হবে, তার বেলায় কথা আলাদা। Stock ধরে রাখা না গেলে যদি order confirm করাই না যায়, তাহলে stock-এর কাজটি observer নয়। সেটি সরাসরি call করুন, যাতে ব্যর্থ হলে order-ও থামে।",
          ),
        },
        {
          type: "analogy",
          scene: "newsletter",
          title: text("A newspaper subscription", "পত্রিকার গ্রাহক"),
          text: text(
            "A newspaper office does not know why anyone reads the paper. It has a list of addresses and sends a copy to each.",
            "কে কেন পত্রিকা পড়েন, পত্রিকা অফিস তা জানে না। তার কাছে আছে ঠিকানার একটি তালিকা, সেটি দেখে সবাইকে এক কপি করে পাঠায়।",
          ),
          pairs: [
            {
              real: text("A new issue", "নতুন সংখ্যা"),
              concept: text("The change in the subject", "Subject-এ আসা পরিবর্তন"),
              why: text("It is the reason to contact everyone on the list.", "এটি এলেই তালিকার সবার কাছে যেতে হয়।"),
            },
            {
              real: text("The list of addresses", "ঠিকানার তালিকা"),
              concept: text("The list of observers", "Observer-দের list"),
              why: text(
                "If you move and do not cancel, papers keep arriving at the empty flat. That is the observer that never unsubscribed.",
                "বাসা ছেড়ে দিলেন অথচ অফিসকে জানালেন না, তাহলে খালি বাসাতেই পত্রিকা জমতে থাকবে। Unsubscribe না করা observer ঠিক এমনই।",
              ),
            },
            {
              real: text("The delivered copies", "পৌঁছে যাওয়া কপি"),
              concept: text("The calls to each observer", "প্রতিটি observer-কে করা call"),
              why: text("Everyone receives the same news and does something different with it.", "খবর সবাই একই পায়, কিন্তু তা নিয়ে যে যার মতো কাজ করে।"),
            },
          ],
          limit: text(
            "Deliveries are independent of each other. In code the calls run one after another, so a slow or failing observer holds up everyone behind it.",
            "একজনের পত্রিকা হারালে অন্যজনের কিছু হয় না। কিন্তু code-এ call চলে একটির পর একটি, তাই একজন দেরি করলে বা ব্যর্থ হলে পেছনের সবাই আটকে যায়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "The subject keeps references to its observers and calls them in turn. It knows only their interface.",
      "Subject তার observer-দের reference রাখে, আর পালা করে call করে। চেনে শুধু তাদের interface।",
    ),
    text(
      "A forgotten subscription leaks memory and also keeps running code for something that is gone.",
      "ভুলে যাওয়া subscription শুধু memory আটকে রাখে না, যা আর নেই তার code-ও চালিয়ে যায়।",
    ),
    text(
      "Return a handle from `subscribe`, and call it where the observer's life ends.",
      "`subscribe` থেকে একটি handle ফেরত দিন, আর observer-এর কাজ যেখানে শেষ সেখানেই সেটি call করুন।",
    ),
    text(
      "Catch errors per observer and report them. If a failure must stop the operation, use a direct call.",
      "Error ধরুন প্রতিটি observer-এর জন্য আলাদা করে, আর জানান। ব্যর্থ হলে যে কাজ থামাতেই হবে, সেটি সরাসরি call করুন।",
    ),
  ],
  references: cite("rg-observer", "ms-observer", "ms-delegates", "wiki-lapsed-listener", "ms-weak-events", "mdn-abort"),
};
