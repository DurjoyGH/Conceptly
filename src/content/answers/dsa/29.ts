import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import type { FrameInput, Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, map, text, trace, vars } from "../builders";

interface Entry {
  key: number;
  value: string;
}
type Operation = { type: "get"; key: number } | { type: "put"; key: number; value: string };

const nodeId = (key: number) => `node-${key}`;
const nameOf = (entry: Entry) => `${entry.key}:${entry.value}`;

/**
 * Draws the list between its two sentinels. `skipped` is a node that is still
 * on screen but that no link reaches any more.
 */
function listPanel(order: readonly Entry[], marks: Partial<Record<number, Mark>>, skipped?: number): PanelInput {
  const linked = order.filter((entry) => entry.key !== skipped);
  const chain = ["head", ...linked.map((entry) => nodeId(entry.key)), "tail"];
  return {
    kind: "linked-list",
    label: text("List: most recently used first", "List: সবশেষে ব্যবহার হওয়া key সবার আগে"),
    nodes: [
      { id: "head", value: "head" },
      ...order.map((entry) => ({ id: nodeId(entry.key), value: nameOf(entry), mark: marks[entry.key] })),
      { id: "tail", value: "tail" },
    ],
    links: chain.slice(1).flatMap((id, index) => [
      { from: chain[index], to: id },
      { from: id, to: chain[index] },
    ]),
    pointers: order.slice(-1).map((entry) => ({ at: nodeId(entry.key), label: "LRU" })),
  };
}

/** Runs the operations on a small LRU cache and records every change of links. */
function record(capacity: number, operations: readonly Operation[]): FrameInput[] {
  let order: Entry[] = [];
  const frames: FrameInput[] = [];

  const show = (
    title: LocalizedText,
    body: LocalizedText,
    state: { call: string; returns?: string; mark?: Partial<Record<number, Mark>>; skipped?: number; missing?: boolean },
  ) => {
    const marks = state.mark ?? {};
    const byKey = order.toSorted((a, b) => a.key - b.key);
    frames.push(
      frame(title, body, [
        vars({ call: state.call, returns: state.returns ?? "–", size: `${order.length} / ${capacity}` }, state.returns ? ["returns"] : []),
        map(
          text("Map: key → its node", "Map: key → তার node"),
          byKey.map((entry) => [entry.key, nameOf(entry)] as const),
          {
            active: byKey.filter((entry) => marks[entry.key] === "active").map((entry) => entry.key),
            warn: byKey.filter((entry) => marks[entry.key] === "warn").map((entry) => entry.key),
          },
        ),
        listPanel(order, marks, state.skipped),
      ]),
    );
  };

  const moveToFront = (entry: Entry) => {
    order = [entry, ...order.filter((other) => other !== entry)];
  };

  const get = (key: number) => {
    const call = `get(${key})`;
    const found = order.find((entry) => entry.key === key);
    if (!found) {
      show(
        text(`${call} finds nothing`, `${call} কিছু পেল না`),
        text(
          `Key ${key} is not in the map, so there is nothing to return. A miss does not touch the list.`,
          `map-এ key ${key} নেই, তাই return করার মতো কিছু নেই। না পাওয়া গেলে list যেমন ছিল তেমনই থাকে।`,
        ),
        { call, returns: "none" },
      );
      return;
    }
    show(
      text(`${call}: unlink the node`, `${call}: node-টি খুলে নিই`),
      text(
        `The map leads straight to node ${key}. We link its two neighbours to each other, so the list now skips it.`,
        `map থেকে সোজা node ${key}-এ পৌঁছে গেলাম। এর দুই পাশের node-কে একে অন্যের সঙ্গে জুড়ে দিলাম, list এখন একে টপকে যায়।`,
      ),
      { call, mark: { [key]: "active" }, skipped: key },
    );
    moveToFront(found);
    const oldest = order[order.length - 1].key;
    show(
      text(`${call}: put it back at the front`, `${call}: সামনে বসিয়ে দিই`),
      text(
        `Reading counts as use, so node ${key} goes right after head. Now ${oldest} is the least recently used key.`,
        `পড়াও ব্যবহার, তাই node ${key} বসল head-এর ঠিক পরে। এখন সবচেয়ে বেশি সময় ধরে পড়ে আছে key ${oldest}।`,
      ),
      { call, returns: found.value, mark: { [key]: "active" } },
    );
  };

  const update = (found: Entry, value: string) => {
    const call = `put(${found.key}, ${value})`;
    const old = found.value;
    found.value = value;
    show(
      text(`${call}: change the value`, `${call}: মান বদলাই`),
      text(
        `Key ${found.key} already exists, so its value changes from ${old} to ${value} and nothing is removed. We also unlink the node to move it.`,
        `key ${found.key} আগে থেকেই আছে। তাই মান ${old} থেকে ${value} হলো, কাউকে বাদ দিতে হলো না। node-টি সামনে নেব বলে list থেকে খুলেও নিলাম।`,
      ),
      { call, mark: { [found.key]: "active" }, skipped: found.key },
    );
    moveToFront(found);
    const oldest = order[order.length - 1].key;
    show(
      text(`${call}: updating counts as use`, `${call}: মান বদলানোও ব্যবহার`),
      text(
        `Node ${found.key} goes to the front, exactly as after a read. The next key to leave is now ${oldest}.`,
        `পড়ার পর যা হয়, এখানেও তা-ই: node ${found.key} চলে গেল সামনে। এবার জায়গা লাগলে বাদ যাবে key ${oldest}।`,
      ),
      { call, mark: { [found.key]: "active" } },
    );
  };

  const insert = (key: number, value: string) => {
    const call = `put(${key}, ${value})`;
    let story = text(
      `Key ${key} is new and there is room. Its node goes right after head, and the map remembers where the node is.`,
      `key ${key} নতুন, জায়গাও আছে। node-টি বসল head-এর ঠিক পরে, আর সেটি কোথায় আছে তা map-এ লেখা রইল।`,
    );
    if (order.length > 0) {
      const oldest = order[order.length - 1].key;
      story = text(
        `Key ${key} is new and there is still room. Its node goes in front of the others, so key ${oldest} stays last, next to tail.`,
        `key ${key}-ও নতুন, জায়গা এখনো আছে। এর node বসল সবার সামনে, তাই tail-এর পাশে সবার শেষে রয়ে গেল key ${oldest}।`,
      );
    }
    if (order.length === capacity) {
      const oldest = order[order.length - 1];
      show(
        text(`${call}: the cache is full`, `${call}: cache ভরা`),
        text(
          `Key ${key} is new and there is no room. The node before tail is the least recently used one, key ${oldest.key}. It leaves the list and the map.`,
          `key ${key} নতুন, কিন্তু জায়গা নেই। tail-এর ঠিক আগের node-টিই সবচেয়ে বেশি সময় পড়ে আছে, অর্থাৎ key ${oldest.key}। এটি list আর map দুটো থেকেই বাদ যাবে।`,
        ),
        { call, mark: { [oldest.key]: "warn" }, skipped: oldest.key },
      );
      order.pop();
      story = text(
        `Now there is room. Node ${key} goes right after head, and the map gets an entry that points to it.`,
        `এবার জায়গা হয়েছে। node ${key} বসল head-এর ঠিক পরে, map-এও তার ঠিকানা উঠল।`,
      );
    }
    order.unshift({ key, value });
    show(
      text(`${call}: add at the front`, `${call}: সামনে যোগ করি`),
      story,
      { call, mark: { [key]: "active" } },
    );
  };

  show(
    text("An empty cache", "শুরুতে cache খালি"),
    text(
      "head and tail are two dummy nodes that hold no data. Real nodes always sit between them, so each one has a neighbour on both sides.",
      "head আর tail দুটি dummy node, এদের ভেতরে কোনো data নেই। আসল node-গুলো সবসময় এদের মাঝখানে বসে, তাই প্রত্যেকের দুই পাশেই কেউ না কেউ থাকে।",
    ),
    { call: "–" },
  );
  for (const operation of operations) {
    const found = order.find((entry) => entry.key === operation.key);
    if (operation.type === "get") get(operation.key);
    else if (found) update(found, operation.value);
    else insert(operation.key, operation.value);
  }
  return frames;
}

export const answer: AnswerInput = {
  kind: "problem",
  shortAnswer: text(
    "Use two structures together. A hash map takes you from a key to its node in O(1) on average. A doubly linked list keeps the nodes in order of use, with the most recent at the front. Every successful `get`, and every `put`, moves the node it touches to the front. When the cache is full, the node at the back is the least recently used one, so remove it from both the list and the map. Moving or removing a node only changes a few links, so both operations are O(1) on average.",
    "দুটি structure একসঙ্গে লাগবে। hash map গড়ে O(1) সময়ে key থেকে তার node-এ পৌঁছে দেয়। আর doubly linked list মনে রাখে কে কখন ব্যবহার হয়েছে, সবশেষেরটি থাকে সবার সামনে। `get` কিছু খুঁজে পেলে, কিংবা `put` করলে, সেই node-টি সামনে চলে আসে। cache ভরে গেলে একদম পেছনের node-টিই সবচেয়ে বেশি সময় ধরে পড়ে আছে, তাই সেটিকে list আর map দুটো থেকেই বাদ দিন। node সরানো বা মোছা মানে কয়েকটি link বদলানো, ফলে দুটি operation-ই গড়ে O(1)।",
  ),
  sections: [
    {
      id: "breakdown",
      title: text("Problem breakdown", "সমস্যাটি ভেঙে দেখি"),
      blocks: [
        {
          type: "text",
          text: text(
            "A cache keeps a limited number of items close at hand. When it is full, something has to go, and this one drops the key that nobody has touched for the longest time. That rule is called LRU, for least recently used.",
            "cache অল্প কিছু জিনিস হাতের কাছে রাখে। ভরে গেলে কাউকে না কাউকে বাদ দিতেই হয়। এখানে বাদ যাবে সেই key, যাকে সবচেয়ে বেশি সময় ধরে কেউ ছোঁয়নি। এই নিয়মের নাম LRU, মানে least recently used।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Two different questions.** “Where is this key?” and “Which key was used longest ago?” One ordinary structure does not answer both in O(1).",
              "**প্রশ্ন আসলে দুটি।** “এই key কোথায়?” আর “কোন key সবচেয়ে আগে ব্যবহার হয়েছিল?” সাধারণ কোনো একটি structure দুটোর উত্তরই O(1)-এ দিতে পারে না।",
            ),
            text(
              "**Reading changes the cache.** A successful `get` makes its key the most recent one. So does a `put` on a key that already exists.",
              "**পড়লেও cache বদলায়।** `get` কোনো key খুঁজে পেলে সেটিই হয়ে যায় সবচেয়ে সাম্প্রতিক। আগে থেকে থাকা key-তে `put` করলেও তা-ই।",
            ),
            text(
              "**Only a new key can push another out.** Updating an existing key in a full cache removes nothing.",
              "**শুধু নতুন key এলেই কেউ বাদ যায়।** cache ভরা থাকলেও পুরোনো key-র মান বদলাতে গিয়ে কাউকে সরাতে হয় না।",
            ),
            text(
              "**No built-in ordered map.** Java's `LinkedHashMap` and Python's `OrderedDict` already contain this answer. The interviewer wants you to build the part they hide.",
              "**তৈরি ordered map চলবে না।** Java-র `LinkedHashMap` বা Python-এর `OrderedDict`-এর ভেতরে উত্তরটি আগে থেকেই বানানো আছে। ওরা যে অংশটি আড়াল করে রাখে, সেটিই আপনাকে বানিয়ে দেখাতে হবে।",
            ),
          ],
        },
        {
          type: "example",
          input: "capacity = 3\nput(1, A), put(2, B), put(3, C), get(1), put(4, D), get(2)",
          output: "get(1) = A, get(2) = none",
          text: text(
            "Key 1 went in first, but `get(1)` made it recent again. When key 4 needs room, the least recently used key is 2, so 2 is the one that leaves.",
            "সবার আগে ঢুকেছিল key 1, কিন্তু `get(1)` তাকে আবার সাম্প্রতিক করে দিয়েছে। তাই key 4-এর জায়গা করতে গিয়ে বাদ পড়ে 2, কারণ ততক্ষণে সবচেয়ে বেশি সময় পড়ে আছে সে-ই।",
          ),
        },
      ],
    },
    {
      id: "approach",
      title: text("How to think about it", "যেভাবে ভাবতে হবে"),
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: text("Try a map with timestamps", "প্রথমে map আর timestamp দিয়ে ভাবুন"),
              text: text(
                "Store the time of last use next to each value. `get` is fast, but finding the smallest time means looking at every entry, so removing a key costs O(n). A heap brings that down to O(log n), which is still not O(1).",
                "প্রতিটি মানের সঙ্গে শেষ ব্যবহারের সময়টাও রাখলেন। `get` দ্রুত হবে, কিন্তু সবচেয়ে পুরোনো সময়টি বের করতে সব entry দেখতে হবে, তাই কাউকে বাদ দিতে লাগবে O(n)। heap নিলে তা O(log n)-এ নামে, তবু O(1) হয় না।",
              ),
            },
            {
              title: text("Keep the order instead of computing it", "ক্রম হিসাব না করে সাজিয়েই রাখুন"),
              text: text(
                "You never need the exact times, only who came before whom. Keep the entries in a line: whatever is used goes to the front. Then the back of the line is always the one to remove.",
                "ঠিক কয়টায় ব্যবহার হয়েছে, তা জানার দরকার নেই। কে কার আগে, সেটুকুই যথেষ্ট। তাই entry-গুলো একটি লাইনে রাখুন, আর যেটি ব্যবহার হবে সেটিকে সামনে আনুন। তাহলে বাদ দেওয়ার জন্য সবসময় লাইনের শেষেরটিই তৈরি থাকে।",
              ),
            },
            {
              title: text("Pick a line that is cheap to rearrange", "এমন লাইন নিন, যা সহজে বদলানো যায়"),
              text: text(
                "Taking an item out of the middle of an array shifts everything after it. In a linked list only the neighbours change. The list must be **doubly** linked, because to take a node out you need the node before it, and `prev` gives you that without walking.",
                "array-র মাঝখান থেকে কিছু তুলে নিলে পরের সবকিছু সরাতে হয়। linked list-এ বদলায় শুধু দুই পাশের node। তবে list-টি **doubly** linked হতে হবে। একটি node খুলতে গেলে তার আগেরটিকে লাগে, আর `prev` থাকলে সেটি খুঁজতে হাঁটতে হয় না।",
              ),
            },
            {
              title: text("Let the map point into the list", "map থেকে সরাসরি node-এ যান"),
              text: text(
                "A list is slow at finding things, so let the hash map do that: key → node. Each node also stores its own key. When you remove the last node, that key tells you which map entry to delete.",
                "list-এ কিছু খুঁজে পাওয়া ধীর কাজ। সেটি hash map-কে দিন: key → node। প্রতিটি node-এর ভেতরে তার key-ও রাখুন। শেষের node-টি বাদ দেওয়ার সময় ওই key দেখেই বুঝবেন, map-এর কোন entry মুছতে হবে।",
              ),
            },
          ],
        },
        trace(
          text("Map and list working together", "map আর list একসঙ্গে যেভাবে চলে"),
          {
            active: text("the node this call touches", "এই call যে node ধরেছে"),
            warn: text("least recently used, being removed", "সবচেয়ে বেশি সময় অব্যবহৃত, বাদ যাচ্ছে"),
          },
          [
            {
              id: "example",
              label: text("The example", "উপরের উদাহরণ"),
              frames: record(3, [
                { type: "put", key: 1, value: "A" },
                { type: "put", key: 2, value: "B" },
                { type: "put", key: 3, value: "C" },
                { type: "get", key: 1 },
                { type: "put", key: 4, value: "D" },
                { type: "get", key: 2 },
              ]),
            },
            {
              id: "update",
              label: text("Updating a key", "পুরোনো key-র মান বদলানো"),
              frames: record(2, [
                { type: "put", key: 1, value: "A" },
                { type: "put", key: 2, value: "B" },
                { type: "put", key: 1, value: "X" },
                { type: "put", key: 3, value: "C" },
              ]),
            },
          ],
        ),
        {
          type: "note",
          tone: "tip",
          title: text("Write the links yourself, or use std::list?", "link নিজে লিখবেন, নাকি std::list?"),
          text: text(
            "`std::list` is a plain doubly linked list, not an ordered map, so it is allowed. Its `splice` moves a node to the front in O(1), and the iterators saved in the map stay valid. That version is shorter and is what you would ship. The solution here writes the links by hand, because the links are what this question tests.",
            "`std::list` নিছকই একটি doubly linked list, ordered map নয়। তাই এটি ব্যবহার করা যাবে। এর `splice` O(1) সময়ে node-কে সামনে আনে, map-এ রাখা iterator-গুলোও ঠিক থাকে। কাজের code-এ এই ছোট version-টিই ভালো। তবে এই প্রশ্নে আসলে link সামলানোর দক্ষতাই যাচাই করা হয়, তাই নিচের সমাধানে link-গুলো হাতে লেখা।",
          ),
        },
      ],
    },
    {
      id: "edge-cases",
      title: text("Edge cases to mention", "যেসব edge case বলা উচিত"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**Capacity 0:** there is no last node to remove, so code that blindly evicts will remove a dummy node. Let `put` return at once and store nothing.",
              "**Capacity 0:** বাদ দেওয়ার মতো কোনো node-ই নেই। না দেখে বাদ দিতে গেলে dummy node-টিই মুছে যাবে। তাই `put` কিছু জমা না রেখে শুরুতেই ফিরে আসুক।",
            ),
            text(
              "**Capacity 1:** the same node is both first and last. With the two dummy nodes this needs no special code.",
              "**Capacity 1:** একই node একসঙ্গে প্রথম আর শেষ। দুই পাশে dummy node থাকায় এর জন্য আলাদা code লাগে না।",
            ),
            text(
              "**Updating while full:** check for the key before checking for space. In the other order, an update throws out an innocent key, perhaps the very one you are updating.",
              "**ভরা cache-এ মান বদলানো:** আগে দেখুন key আছে কি না, তারপর জায়গার হিসাব করুন। উল্টো করলে শুধু মান বদলাতে গিয়েই একটি key অকারণে বাদ যাবে, এমনকি যেটি বদলাচ্ছেন সেটিও যেতে পারে।",
            ),
            text(
              "**A missing key:** the question does not say what `get` returns. A special value such as -1 breaks as soon as -1 is real data, so an optional result is clearer.",
              "**key না থাকলে:** `get` তখন কী return করবে, প্রশ্নে বলা নেই। -1-এর মতো বিশেষ মান দিলে মুশকিল হয় যখন -1 নিজেই আসল data। optional return করলে সেই ধোঁয়াশা থাকে না।",
            ),
            text(
              "**Several threads:** `get` changes the links, so two readers at the same time can corrupt the list. Even reads need an exclusive lock.",
              "**একাধিক thread:** `get`-ও link বদলায়। দুটি thread একসঙ্গে পড়তে এলেও list নষ্ট হতে পারে। তাই শুধু পড়ার জন্যও exclusive lock লাগবে।",
            ),
          ],
        },
      ],
    },
    {
      id: "complexity",
      title: text("Time and space complexity", "Time ও space complexity"),
      blocks: [
        {
          type: "text",
          text: text(
            "Times are for one `get` or `put`, where n is the number of keys in the cache. n never exceeds the capacity.",
            "সময়গুলো একটি `get` বা `put`-এর জন্য। n হলো cache-এ থাকা key-র সংখ্যা, যা কখনো capacity ছাড়ায় না।",
          ),
        },
        {
          type: "complexity",
          rows: [
            {
              approach: text("Hash map and doubly linked list", "Hash map ও doubly linked list"),
              time: "O(1) average",
              space: "O(n)",
              why: text(
                "One or two map operations and a fixed number of link changes. The list part is O(1) even in the worst case. The map is the reason we say average: with many collisions one lookup can cost O(n).",
                "একটি বা দুটি map operation, সঙ্গে নির্দিষ্ট কয়েকটি link বদল। list-এর অংশটুকু worst case-এও O(1)। “গড়ে” বলতে হয় map-এর জন্য, কারণ অনেক collision হলে একটি lookup-এই O(n) লাগতে পারে।",
              ),
              chosen: true,
            },
            {
              approach: text("Hash map and a heap of times", "Hash map ও সময়ের heap"),
              time: "O(log n)",
              space: "O(n)",
              why: text(
                "Every use changes a time, and the heap has to move that entry to its new place.",
                "প্রতিবার ব্যবহারে সময় বদলায়, আর heap-কে entry-টি নতুন জায়গায় সরাতে হয়।",
              ),
            },
            {
              approach: text("Hash map with timestamps only", "শুধু timestamp-সহ hash map"),
              time: "O(1) get, O(n) put",
              space: "O(n)",
              why: text(
                "Reading is quick, but a full cache scans every entry to find the oldest time.",
                "পড়া দ্রুত, কিন্তু cache ভরা থাকলে সবচেয়ে পুরোনোটি পেতে সব entry দেখতে হয়।",
              ),
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "When one structure cannot answer both questions, combine two and let one point into the other.",
      "একটি structure দুটি প্রশ্নেরই উত্তর দিতে না পারলে দুটি মেলান, আর একটি থেকে অন্যটিতে সরাসরি যাওয়ার পথ রাখুন।",
    ),
    text(
      "The map finds the node. The list knows the order. Every insert and removal must change both.",
      "map node খুঁজে দেয়, list মনে রাখে ক্রম। যোগ করা বা মোছার সময় দুটোই বদলাতে হবে।",
    ),
    text(
      "Reads and updates both count as use, so both move the node to the front.",
      "পড়া আর মান বদলানো, দুটোই ব্যবহার। তাই দুই ক্ষেত্রেই node সামনে যায়।",
    ),
    text(
      "Two dummy nodes at the ends remove every null check from the link code.",
      "দুই মাথায় দুটি dummy node রাখলে link বদলানোর code-এ আর null দেখতে হয় না।",
    ),
  ],
  solution: {
    language: "cpp",
    code: String.raw`#include <cstddef>
#include <iostream>
#include <optional>
#include <string>
#include <unordered_map>
#include <utility>

class LruCache {
public:
    explicit LruCache(std::size_t capacity) : capacity_(capacity) {
        head_.next = &tail_;
        tail_.prev = &head_;
    }

    // Entries point at each other, so a plain copy would point into the old cache.
    LruCache(const LruCache&) = delete;
    LruCache& operator=(const LruCache&) = delete;

    std::optional<std::string> get(int key) {
        const auto found = entries_.find(key);
        if (found == entries_.end()) return std::nullopt;
        moveToFront(found->second);
        return found->second.value;
    }

    void put(int key, std::string value) {
        if (capacity_ == 0) return;

        const auto found = entries_.find(key);
        if (found != entries_.end()) {
            found->second.value = std::move(value);
            moveToFront(found->second);
            return;
        }

        if (entries_.size() == capacity_) removeLeastRecent();
        Entry& entry = entries_[key];
        entry.key = key;
        entry.value = std::move(value);
        insertAtFront(entry);
    }

private:
    struct Entry {
        int key = 0;
        std::string value;
        Entry* prev = nullptr;
        Entry* next = nullptr;
    };

    static void unlink(Entry& entry) {
        entry.prev->next = entry.next;
        entry.next->prev = entry.prev;
    }

    void insertAtFront(Entry& entry) {
        entry.prev = &head_;
        entry.next = head_.next;
        entry.next->prev = &entry;
        head_.next = &entry;
    }

    void moveToFront(Entry& entry) {
        unlink(entry);
        insertAtFront(entry);
    }

    void removeLeastRecent() {
        Entry& oldest = *tail_.prev;
        const int key = oldest.key;
        unlink(oldest);
        entries_.erase(key);  // also frees the entry
    }

    std::size_t capacity_;
    std::unordered_map<int, Entry> entries_;  // owns every entry
    Entry head_;  // dummy: head_.next is the most recently used entry
    Entry tail_;  // dummy: tail_.prev is the least recently used entry
};

int main() {
    LruCache cache(3);
    const auto show = [&cache](int key) {
        std::cout << "get(" << key << ") = " << cache.get(key).value_or("none") << "\n";
    };

    cache.put(1, "A");
    cache.put(2, "B");
    cache.put(3, "C");
    show(1);            // A, and key 1 becomes the most recent
    cache.put(4, "D");  // removes key 2
    show(2);            // none
    return 0;
}
`,
    notes: [
      text(
        "The map stores the nodes themselves, so there is no `new` or `delete` to get wrong. This is safe because `std::unordered_map` never moves an element in memory. Pointers to it stay valid even when the map grows and rehashes.",
        "node-গুলো map-এর ভেতরেই থাকে, তাই `new` বা `delete` নিয়ে ভুলের সুযোগ নেই। এটি নিরাপদ, কারণ `std::unordered_map` কোনো element-কে memory-তে সরায় না। map বড় হয়ে rehash করলেও pointer ঠিক থাকে।",
      ),
      text(
        "`removeLeastRecent` copies the key before erasing, so nothing reads the entry after it has been freed.",
        "`removeLeastRecent` মোছার আগেই key-টি copy করে নেয়। ফলে entry মুছে যাওয়ার পর তাকে আর পড়তে হয় না।",
      ),
      text(
        "`get` returns a copy of the value. A reference would be cheaper, but it would dangle once the key is evicted.",
        "`get` মানটির copy return করে। reference দিলে খরচ কমত, কিন্তু key-টি বাদ পড়লেই সেই reference অচল হয়ে যেত।",
      ),
    ],
  },
  references: cite("gfg-lru", "ods-dllist", "cppref-unordered-map", "cppref-list"),
};
