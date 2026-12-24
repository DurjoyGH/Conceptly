import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, cells, frame, range, text, trace, vars } from "../builders";

const EMPTY = "–";
const DELETED = "×";

/** Draws each bucket as one row. `marks` says how each key is drawn. */
function bucketPanel(buckets: number[][], longest: number, marks: Map<number, Mark> = new Map()): PanelInput {
  return {
    kind: "grid",
    label: text("Buckets. Each row is one chain.", "Bucket-গুলো। প্রতি row-তে একটি chain।"),
    rowLabels: buckets.map((_, index) => String(index)),
    columnLabels: range(1, longest).map(String),
    rows: buckets.map((chain) =>
      chain.length === 0
        ? cells([EMPTY], { muted: [0] })
        : chain.map((key) => ({ value: String(key), mark: marks.get(key) })),
    ),
  };
}

/** Puts every key into the chain that `key % size` picks. */
function fill(keys: readonly number[], size: number): number[][] {
  const buckets: number[][] = Array.from({ length: size }, () => []);
  for (const key of keys) buckets[key % size].push(key);
  return buckets;
}

const hashOf = (key: number, size: number) => `${key} % ${size} = ${key % size}`;
const loadOf = (count: number, size: number) => `${count} / ${size} = ${Number((count / size).toFixed(2))}`;

function recordGoodHash(): FrameInput[] {
  let size = 4;
  const keys: number[] = [];
  const panels = (key?: number, marks?: Map<number, Mark>) => [
    vars({ hash: key === undefined ? EMPTY : hashOf(key, size), load: loadOf(keys.length, size) }, key === undefined ? [] : ["hash"]),
    bucketPanel(fill(keys, size), 2, marks),
  ];
  const frames = [
    frame(
      text("Four empty buckets", "চারটি খালি bucket"),
      text(
        "The hash here is just `key % 4`, so you can check it in your head. Real hash functions also mix the bits of the key first.",
        "হিসাব মুখে মুখে মেলানোর জন্য এখানে hash শুধু `key % 4`। আসল hash function আগে key-এর bit-গুলোও ভালোভাবে মিশিয়ে নেয়।",
      ),
      panels(),
    ),
  ];
  for (const key of [5, 14, 3, 10]) {
    const [first] = fill(keys, size)[key % size];
    keys.push(key);
    frames.push(
      frame(
        text(`Insert ${key}`, `${key} রাখি`),
        first === undefined
          ? text(
              `${hashOf(key, size)}, so ${key} goes to bucket ${key % size}. Nothing else is there.`,
              `${hashOf(key, size)}, তাই ${key} যাবে bucket ${key % size}-এ। সেখানে আর কেউ নেই।`,
            )
          : text(
              `${hashOf(key, size)}, but ${first} already lives in bucket ${key % size}. This is a collision. Chaining keeps both keys in the same bucket.`,
              `${hashOf(key, size)}, কিন্তু bucket ${key % size}-এ আগে থেকেই ${first} আছে। এটিই collision। chaining-এ দুটি key একই bucket-এ পাশাপাশি থাকে।`,
            ),
        panels(key, new Map([[key, "active"]])),
      ),
    );
  }
  frames.push(
    frame(
      text("Look up 10", "10 খুঁজি"),
      text(
        "Go straight to bucket 2. 14 is not equal to 10, the next key is. Two comparisons, and the other buckets were never touched.",
        "সোজা bucket 2-এ যাই। 14 আর 10 এক নয়, তার পরেরটিই 10। দুবার মেলাতেই পাওয়া গেল, অন্য bucket-গুলো ছুঁতেও হয়নি।",
      ),
      panels(10, new Map([[14, "window"], [10, "done"]])),
      "success",
    ),
  );
  size = 8;
  frames.push(
    frame(
      text("Resize before the table gets crowded", "ভিড় হওয়ার আগেই table বড় করি"),
      text(
        "A fifth key would push the load above 1, so the table doubles to 8 buckets. Every index is worked out again: 14 moves to bucket 6 and 10 stays in 2.",
        "আরেকটি key এলে load 1 ছাড়িয়ে যাবে, তাই bucket বাড়িয়ে 8টি করা হলো। সব key-এর index নতুন করে বের করতে হয়: 14 গেল bucket 6-এ, 10 রইল 2-এ।",
      ),
      panels(),
    ),
  );
  keys.push(9);
  frames.push(
    frame(
      text("Insert 9", "9 রাখি"),
      text(
        "9 % 8 = 1. After the resize the chains are short again, so each operation is back to about one comparison.",
        "9 % 8 = 1। table বড় হওয়ায় chain-গুলো আবার ছোট, তাই প্রতিটি কাজে মোটামুটি একবার মেলালেই চলে।",
      ),
      panels(9, new Map([[9, "active"]])),
    ),
    frame(
      text("Look up 22, which is missing", "22 খুঁজি, যা table-এ নেই"),
      text(
        "22 % 8 = 6. Bucket 6 holds only 14, and 14 is not 22. The chain ends, so 22 is not in the map.",
        "22 % 8 = 6। bucket 6-এ আছে শুধু 14, যা 22 নয়। chain এখানেই শেষ, অর্থাৎ 22 map-এ নেই।",
      ),
      panels(22, new Map([[14, "window"]])),
    ),
  );
  return frames;
}

function recordBadHash(): FrameInput[] {
  const size = 8;
  const all = [8, 16, 24, 32, 40];
  const panels = (keys: number[], key: number, marks?: Map<number, Mark>) => [
    vars({ hash: hashOf(key, size), load: loadOf(keys.length, size) }, ["hash"]),
    bucketPanel(fill(keys, size), all.length, marks),
  ];
  const wanted = 40;
  return [
    frame(
      text("Insert 8", "8 রাখি"),
      text(
        "The hash is `key % 8`, and this time every key is a multiple of 8. The first one goes to bucket 0.",
        "hash হলো `key % 8`, আর এবার প্রতিটি key-ই 8-এর গুণিতক। প্রথমটি গেল bucket 0-তে।",
      ),
      panels([8], 8, new Map([[8, "active"]])),
    ),
    frame(
      text("Insert 16", "16 রাখি"),
      text(
        "16 % 8 is 0 again. The remainder throws away exactly the part in which these keys differ.",
        "16 % 8-ও 0। key-গুলোর মধ্যে তফাত যেটুকু, ভাগশেষ নিতে গিয়ে ঠিক সেটুকুই হারিয়ে যাচ্ছে।",
      ),
      panels([8, 16], 16, new Map([[16, "active"]])),
    ),
    frame(
      text("Insert 24, 32 and 40", "24, 32 আর 40 রাখি"),
      text(
        "All five keys share one chain while seven buckets stay empty. The load is only 0.63, so the table sees no reason to resize.",
        "পাঁচটি key-ই এক chain-এ, বাকি সাতটি bucket খালি। অথচ load মাত্র 0.63, তাই table বড় করার কথাও ওঠে না।",
      ),
      panels(all, wanted, new Map(all.slice(2).map((key) => [key, "active"]))),
    ),
    ...all.map((key, index) => {
      const marks = new Map<number, Mark>(all.slice(0, index).map((passed) => [passed, "window"]));
      const found = key === wanted;
      return frame(
        text(`Look up 40: comparison ${index + 1}`, `40 খুঁজি: ${index + 1} নম্বর তুলনা`),
        found
          ? text(
              "Found, after comparing with every key in the table. The hash map has turned into a linked list, and a lookup costs O(n).",
              "পাওয়া গেল, তবে table-এর সব key মিলিয়ে দেখার পর। hash map এখন আসলে একটি linked list, খুঁজতে লাগে O(n)।",
            )
          : text(`${key} is not 40, so follow the chain to the next key.`, `${key} আর 40 এক নয়, তাই chain ধরে পরের key-তে যাই।`),
        panels(all, wanted, marks.set(key, found ? "done" : "active")),
        found ? "error" : "normal",
      );
    }),
  ];
}

/** Linear probing: walk right from the home slot until `stop` accepts a slot. Returns every slot visited. */
function probe(slots: readonly string[], key: number, stop: (value: string) => boolean): number[] {
  const visited: number[] = [];
  for (let at = key % slots.length; visited.length < slots.length; at = (at + 1) % slots.length) {
    visited.push(at);
    if (stop(slots[at])) break;
  }
  return visited;
}

function recordProbing(): FrameInput[] {
  const slots = Array<string>(8).fill(EMPTY);
  const draw = (key: number, visited: number[], last: Mark) => {
    const free = range(0, slots.length - 1).filter((at) => slots[at] === EMPTY || slots[at] === DELETED);
    return [
      vars({ hash: hashOf(key, slots.length), probes: visited.length }, ["hash", "probes"]),
      array(slots, {
        label: text("One array, one key per slot", "একটিই array, প্রতি ঘরে একটি key"),
        marks: { muted: free, window: visited.slice(0, -1), [last]: visited.slice(-1) },
      }),
    ];
  };
  const insertText: Record<number, FrameInput["text"]> = {
    3: text("Slot 3 is free, so 3 goes to its home slot.", "ঘর 3 খালি, তাই 3 নিজের ঘরেই বসল।"),
    11: text(
      "11 also belongs in slot 3, which is taken. Linear probing tries the next slot, and slot 4 is free.",
      "11-এর ঘরও 3, কিন্তু সেটি দখল হয়ে আছে। linear probing পাশের ঘরটি দেখে, আর ঘর 4 খালি।",
    ),
    4: text(
      "Slot 4 is the home of 4, but 11 is sitting there. So 4 moves on to slot 5, although no other key has its hash.",
      "ঘর 4 আসলে 4-এর নিজের, কিন্তু সেখানে 11 বসে আছে। তাই 4 গেল ঘর 5-এ, যদিও তার সমান hash আর কারও নেই।",
    ),
    19: text(
      "19 starts at slot 3 and has to pass 3, 11 and 4. Full slots grow into long runs, which is called clustering.",
      "19 শুরু করল ঘর 3 থেকে, পার হতে হলো 3, 11 আর 4। এভাবে ভরা ঘরগুলো লম্বা দল বেঁধে ফেলে, একে বলে clustering।",
    ),
  };
  const frames = [3, 11, 4, 19].map((key) => {
    const visited = probe(slots, key, (value) => value === EMPTY);
    slots[visited[visited.length - 1]] = String(key);
    return frame(text(`Insert ${key}`, `${key} রাখি`), insertText[key], draw(key, visited, "active"));
  });

  const slotOf11 = probe(slots, 11, (value) => value === "11");
  slots[slotOf11[slotOf11.length - 1]] = DELETED;
  frames.push(
    frame(
      text("Delete 11", "11 মুছি"),
      text(
        "We leave a marker instead of an empty slot. An empty slot means “stop looking”, and that would hide 4 and 19, which come after it.",
        "ঘরটি একেবারে খালি না করে একটি চিহ্ন রেখে দিই। খালি ঘর মানে “আর খুঁজো না”, তাতে পরের 4 আর 19 হারিয়ে যেত।",
      ),
      draw(11, slotOf11, "active"),
    ),
  );
  const found = probe(slots, 19, (value) => value === EMPTY || value === "19");
  frames.push(
    frame(
      text("Look up 19", "19 খুঁজি"),
      text(
        `The search steps over the marker and finds 19 after ${found.length} probes. Old markers still cost time until the table is rebuilt.`,
        `চিহ্নটি পেরিয়ে ${found.length} বার দেখার পর 19 পাওয়া গেল। table নতুন করে না সাজানো পর্যন্ত এই চিহ্নগুলোও সময় খায়।`,
      ),
      draw(19, found, "done"),
      "success",
    ),
  );
  return frames;
}

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "A hash map turns the key into an array index, so a lookup jumps to one small bucket instead of searching everything. If the hash function spreads keys evenly and the table grows with the data, each bucket holds only a few keys, and that gives O(1) on average. A collision is two different keys landing on the same index. You handle it by keeping both in that bucket (chaining) or by moving one to another free slot (open addressing). Lookups drift towards O(n) when many keys share a bucket: a weak hash function, a table that is too full, or keys chosen by an attacker.",
    "hash map key থেকে হিসাব করে array-র একটি index বের করে। তাই সবকিছু না ঘেঁটে সরাসরি ছোট একটি bucket-এ চলে যাওয়া যায়। hash function যদি key-গুলো সমানভাবে ছড়ায় আর data বাড়ার সঙ্গে table-ও বড় হয়, তাহলে প্রতি bucket-এ অল্প কয়েকটি key থাকে। গড়ে O(1) আসে এখান থেকেই। দুটি আলাদা key একই index-এ পড়লে সেটি collision। তখন দুটিকেই ওই bucket-এ রাখা যায় (chaining), অথবা একটিকে অন্য খালি ঘরে সরানো যায় (open addressing)। অনেক key এক bucket-এ জমলে lookup O(n)-এর দিকে যায়। কারণ হতে পারে দুর্বল hash function, অতিরিক্ত ভরা table, কিংবা আক্রমণকারীর বেছে দেওয়া key।",
  ),
  sections: [
    {
      id: "average-constant-time",
      title: text("Where the average O(1) comes from", "গড়ে O(1) আসে কোথা থেকে"),
      blocks: [
        {
          type: "text",
          text: text(
            "Reading `a[7]` from an array takes the same time whether the array has ten elements or ten million. A hash map borrows that ability for keys that are not small numbers, such as names or order ids.",
            "array-তে দশটি element থাকুক বা এক কোটি, `a[7]` পড়তে একই সময় লাগে। নাম বা order id-র মতো key তো আর ছোট সংখ্যা নয়। hash map তাদের জন্যও এই সুবিধাটি এনে দেয়।",
          ),
        },
        {
          type: "steps",
          items: [
            {
              title: text("Hash the key", "key-টিকে hash করুন"),
              text: text(
                "A **hash function** turns the key into a large integer. The same key must always give the same number.",
                "**hash function** key-টিকে একটি বড় পূর্ণসংখ্যায় বদলে দেয়। একই key দিলে প্রতিবার একই সংখ্যা আসতে হবে।",
              ),
            },
            {
              title: text("Reduce it to an index", "সংখ্যাটি থেকে index বানান"),
              text: text(
                "With `m` buckets, `hash % m` gives a position from 0 to `m - 1`. Go straight there.",
                "bucket যদি `m`টি হয়, `hash % m` করলে 0 থেকে `m - 1`-এর মধ্যে একটি অবস্থান পাওয়া যায়। সোজা সেখানে চলে যান।",
              ),
            },
            {
              title: text("Compare the real keys", "আসল key মিলিয়ে দেখুন"),
              text: text(
                "Different keys can share a bucket, so the map still checks each key there with `==`. Equal hashes do not prove equal keys.",
                "একই bucket-এ একাধিক key থাকতে পারে, তাই map সেখানকার key-গুলো `==` দিয়ে মিলিয়ে নেয়। hash সমান হলেই key সমান, এমন কোনো কথা নেই।",
              ),
            },
          ],
        },
        {
          type: "text",
          text: text(
            "With `n` keys in `m` buckets, the average bucket holds `n / m` keys. This ratio is the **load factor**. A map keeps it under a fixed limit by moving to a bigger table, so the expected number of comparisons does not depend on `n`. That is the whole argument, and it rests on two conditions: the hash spreads keys evenly, and the table grows in time. “O(1)” also counts the hash itself as constant work. For a string of length L, computing it takes O(L).",
            "`m`টি bucket-এ `n`টি key থাকলে গড়ে প্রতি bucket-এ থাকে `n / m`টি। এই অনুপাতের নাম **load factor**। এটি একটি নির্দিষ্ট সীমা পেরোনোর আগেই map বড় table-এ চলে যায়। ফলে গড়ে কয়বার মেলাতে হবে, তা আর `n`-এর ওপর নির্ভর করে না। পুরো যুক্তি এটুকুই, তবে শর্ত দুটি: hash যেন key-গুলো সমানভাবে ছড়ায়, আর table যেন সময়মতো বড় হয়। “O(1)” বলার সময় hash বের করার খরচও ধ্রুব ধরা হয়। L দৈর্ঘ্যের string হলে শুধু hash করতেই O(L) সময় লাগে।",
          ),
        },
      ],
    },
    {
      id: "collisions",
      title: text("Collisions, and two ways to handle them", "Collision, আর তা সামলানোর দুটি উপায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "There are far more possible keys than buckets, so some keys must share an index. It also happens earlier than most people expect: with 365 buckets and a perfectly even hash, 23 keys are enough to make a collision more likely than not. Every hash map needs a plan for it.",
            "সম্ভাব্য key-এর সংখ্যা bucket-এর চেয়ে অনেক বেশি, তাই কিছু key-কে একই index ভাগাভাগি করতেই হবে। ব্যাপারটি ঘটেও ধারণার চেয়ে অনেক আগে। bucket 365টি আর hash একদম সুষম হলেও মাত্র 23টি key রাখলেই collision হওয়ার সম্ভাবনা অর্ধেকের বেশি। তাই প্রতিটি hash map-এ এটি সামলানোর ব্যবস্থা থাকে।",
          ),
        },
        trace(
          text("Inside a hash map", "hash map-এর ভেতরে"),
          {
            active: text("placed or checked in this step", "এই ধাপে রাখা বা দেখা হচ্ছে"),
            window: text("checked on the way, not a match", "পথে দেখা হয়েছে, মেলেনি"),
            done: text("found", "পাওয়া গেছে"),
            muted: text("empty, or a deleted marker (×)", "খালি, অথবা মুছে ফেলার চিহ্ন (×)"),
          },
          [
            { id: "chaining", label: text("Chaining", "Chaining"), frames: recordGoodHash() },
            { id: "probing", label: text("Open addressing", "Open addressing"), frames: recordProbing() },
            { id: "bad-hash", label: text("A bad hash", "খারাপ hash"), frames: recordBadHash() },
          ],
        ),
        {
          type: "table",
          caption: text("Chaining and open addressing", "Chaining বনাম open addressing"),
          headers: [text("Point", "বিষয়"), text("Chaining", "Chaining"), text("Open addressing", "Open addressing")],
          rows: [
            [
              text("Where a colliding key goes", "collision হলে key কোথায় যায়"),
              text("Into the same bucket, usually a linked list", "একই bucket-এ, সাধারণত একটি linked list-এ"),
              text("Into another slot of the same array", "ওই array-রই অন্য একটি ঘরে"),
            ],
            [
              text("Load factor", "Load factor"),
              text("May pass 1. Lookups slow down gradually.", "1-এর বেশি হতে পারে। load বাড়লে lookup একটু একটু করে ধীর হয়।"),
              text(
                "Must stay below 1. With linear probing, a failed lookup takes about 2.5 probes when half full and about 50 at 90% full.",
                "1-এর নিচে রাখতেই হয়। linear probing-এ table অর্ধেক ভরা থাকলে না-থাকা key খুঁজতে প্রায় 2.5টি ঘর দেখতে হয়, 90% ভরা থাকলে প্রায় 50টি।",
              ),
            ],
            [
              text("Memory", "Memory"),
              text("Extra pointers, and nodes scattered in memory", "বাড়তি pointer লাগে, node-গুলো memory-তে ছড়িয়ে থাকে"),
              text("One compact array, friendly to the CPU cache", "একটিই টানা array, CPU cache-এর জন্য সুবিধাজনক"),
            ],
            [
              text("Deleting", "মুছে ফেলা"),
              text("Remove the node from its chain", "chain থেকে node-টি সরালেই হয়"),
              text("Needs a marker, or neighbors must be shifted", "চিহ্ন রাখতে হয়, নয়তো পাশের key-গুলো সরিয়ে আনতে হয়"),
            ],
          ],
        },
      ],
    },
    {
      id: "towards-linear",
      title: text("What pushes lookups towards O(n)", "lookup কখন O(n)-এর দিকে যায়"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**A weak hash function.** If it ignores the part in which keys differ, they pile up in a few buckets. Returning a constant is legal and correct, yet it turns the map into a list.",
              "**দুর্বল hash function।** key-গুলোর তফাত যে অংশে, hash যদি সেটিই না দেখে, তাহলে সব এসে কয়েকটি bucket-এ জমে। সবসময় একই সংখ্যা return করলেও map ভুল করবে না, তবে কার্যত একটি list হয়ে যাবে।",
            ),
            text(
              "**A table that is too full.** Without resizing, 1,000,000 keys in 1,000 buckets means about 1,000 keys per chain, even with a perfect hash.",
              "**অতিরিক্ত ভরা table।** table বড় না করলে ১,০০০ bucket-এ ১০,০০,০০০ key মানে প্রতি chain-এ প্রায় ১,০০০টি key, hash যত ভালোই হোক।",
            ),
            text(
              "**Hostile keys.** If the hash function is public and fixed, an attacker can send thousands of keys that all collide, for example as JSON field names. Each insert walks the whole chain, so `n` inserts cost O(n²). This is called hash flooding. The defense is a hash that mixes in a random secret, such as SipHash.",
              "**ইচ্ছা করে পাঠানো খারাপ key।** hash function সবার জানা আর অপরিবর্তিত হলে কেউ বেছে বেছে হাজার হাজার key পাঠাতে পারে, যাদের সবার index এক। যেমন JSON-এর field name হিসেবে। প্রতিটি insert-এ তখন পুরো chain ধরে এগোতে হয়, তাই `n`টি insert-এ লাগে O(n²)। এর নাম hash flooding। বাঁচার উপায় হলো এমন hash, যাতে একটি গোপন random মান মেশানো থাকে, যেমন SipHash।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "**Resizing** is a different kind of slow. Moving every key to a bigger table makes that one insert O(n), but if the size doubles each time it happens so rarely that inserts stay O(1) amortized, meaning averaged over the whole sequence. If you know the count in advance, `reserve` avoids most of it.",
            "**Resize**-এর ধীরগতি অন্য রকম। সব key বড় table-এ সরাতে হয় বলে ওই একটি insert-এ O(n) লাগে। তবে প্রতিবার আকার দ্বিগুণ করলে এটি এতই কম ঘটে যে সব insert মিলিয়ে গড়ে O(1)-ই থাকে, যাকে বলে amortized O(1)। কতগুলো key আসবে আগে জানা থাকলে `reserve` করে এই খরচের বেশির ভাগ এড়ানো যায়।",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("A hash for your own key type", "নিজের বানানো key-এর জন্য hash"),
          code: String.raw`struct Point {
    int x;
    int y;
    bool operator==(const Point& other) const { return x == other.x && y == other.y; }
};

struct PointHash {
    std::size_t operator()(const Point& p) const {
        // Do not hash p.x + p.y: that sends (1, 4), (2, 3) and (4, 1) to the same bucket.
        return std::hash<int>{}(p.x) * 31 + std::hash<int>{}(p.y);
    }
};

std::unordered_map<Point, int, PointHash> visits;`,
        },
        {
          type: "note",
          tone: "tip",
          title: text("The worst case depends on the library", "worst case নির্ভর করে library-র ওপর"),
          text: text(
            "C++ `std::unordered_map` promises O(1) on average and O(n) in the worst case. Java's `HashMap`, since version 8, turns a very long chain into a balanced tree, which brings the worst case down to O(log n) when the keys can be ordered.",
            "C++-এর `std::unordered_map` গড়ে O(1) আর worst case-এ O(n)-এর কথা দেয়। Java-র `HashMap` version 8 থেকে chain খুব লম্বা হলে সেটিকে balanced tree বানিয়ে ফেলে। key-গুলো ছোট-বড় হিসেবে সাজানো গেলে তখন worst case নেমে আসে O(log n)-এ।",
          ),
        },
      ],
    },
    {
      id: "complexity",
      title: text("Costs at a glance", "এক নজরে খরচ"),
      blocks: [
        {
          type: "complexity",
          rows: [
            {
              approach: text("Hash map, even hash and bounded load", "Hash map, সুষম hash ও সীমিত load"),
              time: "O(1) average",
              space: "O(n)",
              why: text(
                "One jump to a bucket, then a constant expected number of comparisons. Inserts are O(1) amortized because of resizing.",
                "এক লাফে bucket, তারপর গড়ে নির্দিষ্ট কয়েকবার মেলানো। মাঝে মাঝে resize লাগে বলে insert-এর হিসাবটি amortized O(1)।",
              ),
            },
            {
              approach: text("Hash map, all keys collide", "Hash map, সব key-তে collision"),
              time: "O(n) worst case",
              space: "O(n)",
              why: text(
                "Every key sits in one chain or one probe run, so a lookup may compare against all of them.",
                "সব key এক chain-এ বা পাশাপাশি ঘরে জমে থাকে, তাই একটি lookup-এ সবগুলো মিলিয়ে দেখতে হতে পারে।",
              ),
            },
            {
              approach: text("Balanced tree, such as std::map", "Balanced tree, যেমন std::map"),
              time: "O(log n) worst case",
              space: "O(n)",
              why: text(
                "Slower on average, but guaranteed. It also keeps keys in order, which a hash map cannot do.",
                "গড়ে ধীর, তবে সীমাটি নিশ্চিত। key-গুলো সাজানো অবস্থাতেও থাকে, যা hash map পারে না।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "A lookup computes where the key should be instead of searching for it.",
      "hash map key-টিকে খুঁজে বেড়ায় না, key-টি কোথায় থাকার কথা তা হিসাব করে বের করে।",
    ),
    text(
      "Average O(1) needs an even hash and a load factor with a fixed upper limit.",
      "গড়ে O(1) পেতে দুটি জিনিস লাগে: সুষম hash, আর একটি সীমার মধ্যে রাখা load factor।",
    ),
    text(
      "Collisions are normal. Chaining keeps them in one bucket, open addressing finds another slot.",
      "collision স্বাভাবিক ঘটনা। chaining একই bucket-এ রাখে, open addressing অন্য ঘর খোঁজে।",
    ),
    text(
      "The worst case is O(n), and an attacker can cause it on purpose if your hash is predictable.",
      "worst case O(n)। hash আগে থেকে আন্দাজ করা গেলে আক্রমণকারী ইচ্ছা করেই সেটি ঘটাতে পারে।",
    ),
  ],
  references: cite("algs4-hash", "mit-lec4-hashing", "ods-hashing", "cppref-unordered-map", "wiki-hash-dos", "gfg-collisions"),
};
