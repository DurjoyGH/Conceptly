import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, type NamedMarks } from "../builders";

interface CacheState {
  /** The report that the running request still holds in a local variable. */
  local?: number;
  /** Ids in the cache. */
  cached: number[];
  /** Ids of the reports that exist in memory. */
  alive: number[];
}

function cacheMemory({ local, cached, alive }: CacheState, marks: NamedMarks): PanelInput[] {
  return [
    objects(
      {
        variables: [{ name: "CACHE", to: "map" }, ...(local ? [{ name: "report", to: `r${local}` }] : [])],
        objects: [
          { id: "map", type: "Map", fields: cached.map((id) => ({ name: `key ${id}`, to: `r${id}` })) },
          ...alive.map((id) => ({ id: `r${id}`, type: "Report", fields: [{ name: "id", value: String(id) }] })),
        ],
      },
      marks,
    ),
  ];
}

interface FeedState {
  /** The screen the user is looking at. */
  open?: number;
  subscribed: number[];
  alive: number[];
}

function feedMemory({ open, subscribed, alive }: FeedState, marks: NamedMarks): PanelInput[] {
  return [
    objects(
      {
        variables: [
          { name: "feed", to: "feed" },
          { name: "screen", to: open ? `s${open}` : null },
        ],
        objects: [
          {
            id: "feed",
            type: "PriceFeed",
            fields: subscribed.length
              ? subscribed.map((id) => ({ name: `listener ${id}`, to: `s${id}` }))
              : [{ name: "listeners", value: text("none", "নেই") }],
          },
          ...alive.map((id) => ({ id: `s${id}`, type: "ChartScreen", fields: [{ name: "history", value: text("100,000 prices", "১,০০,০০০টি দাম") }] })),
        ],
      },
      marks,
    ),
  ];
}

const reachability = trace(
  text("What the garbage collector can and cannot free", "Garbage collector কোনটি সরাতে পারে, কোনটি পারে না"),
  {
    active: text("Created in this step", "এই ধাপে তৈরি হলো"),
    window: text("The path that keeps objects alive", "যে পথ object-কে বাঁচিয়ে রাখছে"),
    warn: text("Not needed any more, but still reachable", "আর দরকার নেই, তবু নাগালের মধ্যে"),
    muted: text("Unreachable, so its memory can be freed", "নাগালের বাইরে, memory ফেরত নেওয়া যাবে"),
  },
  [
    {
      id: "cache",
      label: text("A cache that only grows", "যে cache শুধু বাড়ে"),
      frames: [
        frame(
          text("A request loads report 1", "একটি request report 1 আনল"),
          text(
            "Two arrows lead to the new report: the local variable `report` and an entry in the static `CACHE`.",
            "নতুন report-এর দিকে এখন দুটি তির: একটি local variable `report` থেকে, আরেকটি static `CACHE`-এর একটি entry থেকে।",
          ),
          cacheMemory({ local: 1, cached: [1], alive: [1] }, { active: ["report", "map.key 1", "r1"] }),
        ),
        frame(
          text("The request ends", "Request শেষ"),
          text(
            "The local variable is gone. The collector starts at the static field, follows the arrows and still arrives at report 1, so it must keep it.",
            "Local variable আর নেই। Collector static field থেকে শুরু করে তির ধরে এগোল, আর পৌঁছাল সেই report 1-এই। তাই একে রাখতেই হবে।",
          ),
          cacheMemory({ cached: [1], alive: [1] }, { window: ["CACHE", "map.key 1"], warn: ["r1"] }),
        ),
        frame(
          text("Every new id adds one more", "নতুন id মানেই আরও একটি"),
          text(
            "Nobody will ask for these reports again, but the collector cannot know that. It only sees that a path exists. The map grows until memory runs out.",
            "এই report-গুলো আর কেউ চাইবে না, কিন্তু collector তা জানবে কী করে? সে দেখে শুধু পথ আছে কি না। Map এভাবে বাড়তেই থাকে, যতক্ষণ না memory ফুরোয়।",
          ),
          cacheMemory({ cached: [1, 2, 3], alive: [1, 2, 3] }, { window: ["CACHE", "map.key 1", "map.key 2", "map.key 3"], warn: ["r1", "r2", "r3"] }),
          "error",
        ),
        frame(
          text("The same cache with a limit of two", "একই cache, তবে দুটির বেশি রাখে না"),
          text(
            "Adding report 3 removed the entry of report 1. No arrow leads there now, so the collector can free it. Total memory stays level.",
            "Report 3 ঢোকার সময় report 1-এর entry মুছে গেছে। তার দিকে আর কোনো তির নেই, collector এখন একে সরাতে পারে। মোট memory এক জায়গাতেই থাকে।",
          ),
          cacheMemory({ cached: [2, 3], alive: [1, 2, 3] }, { window: ["CACHE", "map.key 2", "map.key 3"], muted: ["r1"] }),
          "success",
        ),
      ],
    },
    {
      id: "listener",
      label: text("A listener that stays", "যে listener রয়ে যায়"),
      frames: [
        frame(
          text("The user opens a chart", "User একটি chart খুললেন"),
          text(
            "The screen subscribes to the price feed. The feed lives as long as the app, and it now has an arrow to the screen.",
            "Screen-টি price feed-এ subscribe করল। Feed বেঁচে থাকে app যতক্ষণ চলে ততক্ষণ, আর তার হাতে এখন screen-এর দিকে একটি তির।",
          ),
          feedMemory({ open: 1, subscribed: [1], alive: [1] }, { active: ["screen", "feed.listener 1", "s1"] }),
        ),
        frame(
          text("The user closes it", "User সেটি বন্ধ করলেন"),
          text(
            "The app drops its own reference and considers the screen gone. The feed was never told, so the screen and its whole history stay in memory.",
            "App নিজের reference ছেড়ে দিয়ে ধরে নিল screen-টি আর নেই। কিন্তু feed-কে কেউ জানায়নি, তাই পুরো history নিয়ে screen-টি memory-তেই থেকে গেল।",
          ),
          feedMemory({ subscribed: [1], alive: [1] }, { window: ["feed", "feed.listener 1"], warn: ["s1"] }),
        ),
        frame(
          text("Opened and closed once more", "আবার খুললেন, আবার বন্ধ করলেন"),
          text(
            "Now two dead screens are kept. Both still receive every price, so the app becomes slower as well as larger.",
            "এবার দুটি বাতিল screen জমে আছে। নতুন দাম এলে দুটিই তা পায়, তাই app-এর memory তো বাড়েই, গতিও কমতে থাকে।",
          ),
          feedMemory({ subscribed: [1, 2], alive: [1, 2] }, { window: ["feed", "feed.listener 1", "feed.listener 2"], warn: ["s1", "s2"] }),
          "error",
        ),
        frame(
          text("The same story with an unsubscribe", "একই ঘটনা, কিন্তু এবার unsubscribe আছে"),
          text(
            "Each `close()` removes its own listener. Nothing refers to the screens any more, and the collector can free both.",
            "প্রতিটি `close()` নিজের listener সরিয়ে দিয়ে গেছে। Screen দুটিকে আর কেউ ধরে নেই, collector দুটিকেই সরাতে পারে।",
          ),
          feedMemory({ subscribed: [], alive: [1, 2] }, { muted: ["s1", "s2"] }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "A garbage collector frees objects that the program can no longer reach. It cannot tell that an object is reachable but useless, and that is what a leak usually means in Java, C#, Python or JavaScript. Two causes come up again and again: a static collection or cache that only grows, and listeners that are registered but never removed. To investigate, I first check that memory **after** a collection keeps rising under a steady load, because a large heap that stays level is not a leak. Then I compare two heap snapshots to see which class is growing, and follow the references from one of those objects back to whatever holds it. That holder is where the fix belongs.",
    "Program আর যে object-এ পৌঁছাতে পারে না, garbage collector সেটিই সরায়। কিন্তু object-টি নাগালে আছে অথচ আর কাজে লাগে না, এটুকু সে বুঝতে পারে না। Java, C#, Python বা JavaScript-এ memory leak বলতে সাধারণত এটিই বোঝায়। দুটি কারণ ঘুরেফিরে আসে: এমন static collection বা cache যা শুধু বাড়ে, আর এমন listener যা যোগ করা হয়েছে কিন্তু কখনও সরানো হয়নি। খুঁজতে নেমে আমি আগে দেখি, load একই থাকলেও collection-এর **পরের** memory বেড়েই চলেছে কি না। Heap বড় কিন্তু এক জায়গায় স্থির, সেটি leak নয়। তারপর দুটি heap snapshot মিলিয়ে দেখি কোন class বাড়ছে, আর তার একটি object থেকে উল্টো দিকে reference ধরে গিয়ে বের করি কে তাকে আটকে রেখেছে। ঠিক করতে হয় সেখানেই।",
  ),
  sections: [
    {
      id: "reachable",
      title: text("Reachable is not the same as needed", "নাগালে থাকা মানেই দরকারি নয়"),
      blocks: [
        {
          type: "text",
          text: text(
            "The collector starts from the **roots**, mainly static fields and the local variables of methods that are running now. It follows every reference from there. Whatever it reaches is kept, and the rest is garbage. Two objects that refer only to each other are no problem for such a collector, because no path from a root leads to them.",
            "Collector কাজ শুরু করে **root** থেকে। Root বলতে মূলত static field, আর এই মুহূর্তে চলছে এমন method-এর local variable। সেখান থেকে প্রতিটি reference ধরে সে এগোয়। যেখানে যেখানে পৌঁছায় সেগুলো থাকে, বাকি সব garbage। দুটি object শুধু একে অন্যকে ধরে থাকলেও এমন collector-এর অসুবিধা নেই, কারণ root থেকে তাদের কাছে যাওয়ার কোনো পথ নেই।",
          ),
        },
        reachability,
      ],
    },
    {
      id: "growing-collection",
      title: text("Cause 1: a collection that only grows", "কারণ ১: যে collection শুধু বাড়ে"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("Something adds entries, nothing removes them", "Entry যোগ হয়, কিন্তু কেউ সরায় না"),
          code: `record Report(long id, byte[] content) {}

class ReportService {
    private static final Map<Long, Report> CACHE = new ConcurrentHashMap<>();

    Report find(long id) {
        return CACHE.computeIfAbsent(id, this::load); // added, never removed
    }

    private Report load(long id) {
        return new Report(id, new byte[10_000]); // stands in for a database read
    }
}

// The smallest fix: forget the entry that was used longest ago.
class BoundedCache<K, V> extends LinkedHashMap<K, V> {
    private final int limit;

    BoundedCache(int limit) {
        super(16, 0.75f, true); // true: keep entries in order of last use
        this.limit = limit;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > limit;
    }
}`,
        },
        {
          type: "table",
          caption: text(
            "Heap in use after a forced collection, 10 KB per report (measured on JDK 21)",
            "Collection চালানোর পর heap-এর ব্যবহার, প্রতিটি report 10 KB (JDK 21-এ মেপে দেখা)",
          ),
          headers: [
            text("Different reports requested", "কতগুলো আলাদা report চাওয়া হলো"),
            text("No limit", "সীমা নেই"),
            text("Limit of 1,000", "সীমা ১,০০০"),
          ],
          rows: [
            [text("1,000", "১,০০০"), text("11 MB", "11 MB"), text("11 MB", "11 MB")],
            [text("3,000", "৩,০০০"), text("31 MB", "31 MB"), text("11 MB", "11 MB")],
            [text("5,000", "৫,০০০"), text("52 MB", "52 MB"), text("11 MB", "11 MB")],
          ],
        },
        {
          type: "text",
          text: text(
            "After 1,000 reports the two look identical, which is why a short test never catches this. Give every cache a size limit, an expiry time, or both. `BoundedCache` is not safe for several threads, so a server would normally use a cache library instead.",
            "১,০০০টি report পর্যন্ত দুটির চেহারা হুবহু এক। এ কারণেই ছোট test-এ এটি ধরা পড়ে না। প্রতিটি cache-এর একটি সীমা থাকা চাই, হয় সংখ্যায়, নয় সময়ে, কিংবা দুটিতেই। `BoundedCache` একসঙ্গে কয়েকটি thread থেকে ব্যবহার করা নিরাপদ নয়, তাই server-এ সাধারণত তৈরি কোনো cache library নেওয়া হয়।",
          ),
        },
      ],
    },
    {
      id: "forgotten-listener",
      title: text("Cause 2: a listener nobody removes", "কারণ ২: যে listener কেউ সরায় না"),
      blocks: [
        {
          type: "text",
          text: text(
            "When you subscribe, you hand a reference to yourself to the object you listen to. If that object lives longer than you do, it keeps you alive, together with everything you hold.",
            "Subscribe করা মানে নিজের একটি reference অন্যের হাতে তুলে দেওয়া। যার কথা শুনছেন সে যদি আপনার চেয়ে বেশি দিন বাঁচে, তাহলে আপনাকেও সে বাঁচিয়ে রাখবে, সঙ্গে আপনার হাতে যা আছে সব।",
          ),
        },
        {
          type: "code",
          language: "typescript",
          title: text("Whoever subscribes must also unsubscribe", "যে subscribe করে, unsubscribe-ও তারই কাজ"),
          code: `type Listener = (price: number) => void;

class PriceFeed {
  private readonly listeners = new Set<Listener>();

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

class ChartScreen {
  private readonly history: number[] = [];
  private readonly unsubscribe: () => void;

  constructor(feed: PriceFeed) {
    this.unsubscribe = feed.subscribe((price) => this.history.push(price));
  }

  close(): void {
    this.unsubscribe(); // leave this out and every closed screen stays in memory
  }
}`,
        },
        {
          type: "text",
          text: text(
            "Returning an `unsubscribe` function avoids a second trap. With a separate remove method you must pass the very same function you added, and a fresh `() => ...` or `this.update.bind(this)` is a different one, so nothing is removed and no error appears.",
            "`unsubscribe` function ফেরত দেওয়ার আরেকটি সুবিধা আছে। আলাদা একটি remove method থাকলে তাকে ঠিক সেই function-টিই দিতে হয়, যেটি যোগ করা হয়েছিল। নতুন করে লেখা `() => ...` বা `this.update.bind(this)` আলাদা একটি function। তখন কিছুই সরে না, অথচ কোনো error-ও আসে না।",
          ),
        },
        {
          type: "heading",
          text: text("Less common, same mechanism", "কম দেখা যায়, তবে ব্যাপার একই"),
        },
        {
          type: "list",
          items: [
            text(
              "**`ThreadLocal` in a thread pool:** the threads never end, so a value stays until you call `remove()`.",
              "**Thread pool-এ `ThreadLocal`:** thread-গুলো শেষ হয় না, তাই `remove()` না করা পর্যন্ত value থেকেই যায়।",
            ),
            text(
              "**Closures and inner classes:** a small callback in a long-lived timer can hold the large object it was created in.",
              "**Closure আর inner class:** অনেক দিন চলে এমন timer-এ দেওয়া ছোট একটি callback-ও আটকে রাখতে পারে সেই বড় object-টিকে, যার ভেতরে সে তৈরি হয়েছিল।",
            ),
          ],
        },
      ],
    },
    {
      id: "investigate",
      title: text("How to investigate", "কীভাবে খুঁজে বের করবেন"),
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: text("Prove that it is a leak", "আগে নিশ্চিত হোন, এটি leak কি না"),
              text: text(
                "Watch the memory in use after full collections, under a steady load. Up and down between collections is normal. A rise that levels off is a cache warming up. A low point that keeps climbing is a leak.",
                "Load মোটামুটি একই রেখে দেখুন, full collection-এর পর কতটা memory ব্যবহারে থাকে। দুই collection-এর মাঝে ওঠানামা স্বাভাবিক। কিছুদূর বেড়ে থেমে গেলে সেটি cache ভরে ওঠা। কিন্তু সবচেয়ে নিচের বিন্দুটিই যদি বারবার উপরে উঠতে থাকে, তাহলে leak।",
              ),
            },
            {
              title: text("Compare two snapshots", "দুটি snapshot মিলিয়ে দেখুন"),
              text: text(
                "Take one heap snapshot after warm-up, repeat the suspicious action 20 times, and take another. A class with 20 more objects than before is your suspect. A single snapshot only shows what is large, not what is growing.",
                "App কিছুক্ষণ চলার পর একটি heap snapshot নিন। যে কাজটি সন্দেহজনক সেটি ২০ বার করুন, তারপর আরেকটি নিন। যে class-এর object আগের চেয়ে ঠিক ২০টি বেশি, সন্দেহ তার দিকেই। একটিমাত্র snapshot বলে কে বড়, কে বাড়ছে তা বলে না।",
              ),
            },
            {
              title: text("Ask who is holding it", "কে ধরে রেখেছে খুঁজুন"),
              text: text(
                "Pick one of the extra objects and open its path to a root, called the retainer path. Large numbers of strings or byte arrays are usually only the contents. Walk up until you meet a class of your own.",
                "বাড়তি object-গুলোর একটি বেছে নিয়ে দেখুন root থেকে তার কাছে কোন পথে আসা যায়। এর নাম retainer path। তালিকার মাথায় প্রায়ই থাকে গাদা গাদা string বা byte array, সেগুলো আসলে ভেতরের জিনিস। উপরে উঠতে থাকুন, যতক্ষণ না নিজের লেখা কোনো class পান।",
              ),
            },
            {
              title: text("Fix the holder and measure again", "যে ধরে রেখেছে তাকে ঠিক করে আবার মাপুন"),
              text: text(
                "Repeat the first step with the same load. More heap or a nightly restart only moves the crash to a later hour.",
                "একই load দিয়ে প্রথম ধাপটি আবার করুন। Heap বাড়ানো বা প্রতি রাতে restart দেওয়ায় সমস্যা মেটে না, crash শুধু পিছিয়ে যায়।",
              ),
            },
          ],
        },
        {
          type: "table",
          caption: text("Tools for each step", "কোন ধাপে কোন tool"),
          headers: [text("Platform", "Platform"), text("Watch the trend", "বাড়ছে কি না দেখা"), text("Find the holder", "কে ধরে রেখেছে খোঁজা")],
          rows: [
            [
              text("Java", "Java"),
              text("GC logs, JDK Mission Control", "GC log, JDK Mission Control"),
              text("`jcmd` or `jmap` for a heap dump, opened in Eclipse MAT, or Java Flight Recorder", "`jcmd` বা `jmap` দিয়ে heap dump নিয়ে Eclipse MAT-এ খোলা, অথবা Java Flight Recorder"),
            ],
            [
              text(".NET", ".NET"),
              text("`dotnet-counters`", "`dotnet-counters`"),
              text("`dotnet-dump`, then `dumpheap -stat` and `gcroot`", "`dotnet-dump`, তারপর `dumpheap -stat` আর `gcroot`"),
            ],
            [
              text("JavaScript", "JavaScript"),
              text("Memory recording in the DevTools Performance panel", "DevTools-এর Performance panel-এ memory recording"),
              text("Heap snapshots in the DevTools Memory panel, with the retainers view", "DevTools-এর Memory panel-এ heap snapshot, সঙ্গে retainers অংশ"),
            ],
            [
              text("Python", "Python"),
              text("`tracemalloc`, two snapshots with `compare_to`", "`tracemalloc`, দুটি snapshot আর `compare_to`"),
              text("It shows the line that allocated the memory. `gc.get_referrers` helps to find the holder.", "এটি দেখায় কোন লাইনে memory নেওয়া হয়েছে। কে ধরে আছে তা খুঁজতে কাজে লাগে `gc.get_referrers`।"),
            ],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("Careful in production", "Production-এ সাবধান"),
          text: text(
            "Writing a heap dump can pause the process for seconds, and the file contains whatever was in memory, including customer data and passwords. Take the server out of traffic first, and treat the file as confidential.",
            "Heap dump লেখার সময় process কয়েক সেকেন্ড থেমে যেতে পারে। আর memory-তে যা ছিল সবই ওই file-এ থাকে, গ্রাহকের তথ্য আর password-সহ। তাই আগে server-টিকে traffic থেকে সরিয়ে নিন, file-টিও গোপন তথ্যের মতোই সামলান।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "The collector frees what is unreachable. A leak is something reachable that nobody needs.",
      "Collector সরায় যা নাগালের বাইরে। Leak হলো যা নাগালে আছে, কিন্তু কারও দরকার নেই।",
    ),
    text(
      "Ask of every long-lived collection: when does an entry leave it?",
      "যে collection অনেক দিন বাঁচে, তাকে দেখলেই প্রশ্ন করুন: এখান থেকে entry বেরোয় কখন?",
    ),
    text(
      "Every subscribe needs an unsubscribe with the same lifetime as the listener.",
      "যেখানে subscribe আছে, listener-এর কাজ শেষ হলে সেখানে unsubscribe-ও থাকা চাই।",
    ),
    text(
      "Look at memory after collection, compare two snapshots, then follow the references to the holder.",
      "আগে দেখুন collection-এর পরের memory, তারপর দুটি snapshot মেলান, শেষে reference ধরে পৌঁছান তার কাছে, যে আটকে রেখেছে।",
    ),
  ],
  references: cite("java-memleaks", "ms-gc", "ms-memory-leak", "wiki-lapsed-listener", "chrome-memory"),
};
