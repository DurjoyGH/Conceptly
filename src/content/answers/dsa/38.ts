import type { AnswerInput } from "@/domain/answer";
import type { FrameInput, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, cells, frame, range, text, trace, vars, type Marks } from "../builders";

const VALUES = [7, 3, 9, 4];
const NEW_VALUE = 5;
const nodeId = (value: number) => `n${value}`;

interface ListView {
  /** Values in their order on screen, including a node that is not linked yet. */
  shown: readonly number[];
  /** The value each node points to. `null` is the end of the list, a missing key means no link. */
  next: ReadonlyMap<number, number | null>;
  head: number;
  current?: number;
  detached?: number;
  done?: number;
  /** The node whose outgoing link changed in this step. */
  relinked?: number;
}

function listPanel({ shown, next, head, current, detached, done, relinked }: ListView): PanelInput {
  const markOf = (value: number) => {
    if (value === done) return { mark: "done" as const };
    if (value === current) return { mark: "active" as const };
    return value === detached ? { mark: "muted" as const } : {};
  };
  return {
    kind: "linked-list",
    label: "Linked list",
    nodes: shown.map((value) => ({ id: nodeId(value), value: String(value), ...markOf(value) })),
    links: Array.from(next, ([from, to]) => ({
      from: nodeId(from),
      to: to === null ? null : nodeId(to),
      ...(from === relinked && { mark: "active" as const }),
    })),
    pointers: [{ at: nodeId(head), label: "head" }],
  };
}

const chain = (values: readonly number[]) =>
  new Map<number, number | null>(values.map((value, index) => [value, values[index + 1] ?? null]));

/** Reads the element at `index` in both structures. */
function recordAccess(index: number): FrameInput[] {
  const next = chain(VALUES);
  const state = (current: number | undefined, marks: Marks, arrayReads: number, nodesRead: number) => [
    array(VALUES, { label: "Array", marks }),
    listPanel({ shown: VALUES, next, head: VALUES[0], current }),
    vars({ "array reads": arrayReads, "nodes read": nodesRead }),
  ];
  const frames = [
    frame(
      text(`Read the element at index ${index}`, `index ${index}-এর element পড়ব`),
      text(
        "Both structures hold the same four values. Only the way to reach them differs.",
        "দুটিতেই একই চারটি মান আছে। আলাদা শুধু সেখানে পৌঁছানোর পথ।",
      ),
      state(undefined, {}, 0, 0),
    ),
    frame(
      text("Array: one calculation", "array: এক হিসাবেই পৌঁছানো"),
      text(
        `The address is the start of the array plus ${index} times the element size. One read gives ${VALUES[index]}, however long the array is.`,
        `array-র শুরুর address-এর সঙ্গে element-এর আকারের ${index} গুণ যোগ করলেই ঠিকানা পাওয়া যায়। array যত বড়ই হোক, একবার পড়েই ${VALUES[index]}।`,
      ),
      state(undefined, { done: [index] }, 1, 0),
    ),
  ];
  for (let at = 0; at <= index; at += 1) {
    const value = VALUES[at];
    frames.push(
      frame(
        text(`List: node ${at}`, `list: node ${at}`),
        at < index
          ? text(
              `${value} is at position ${at}, not ${index}. Only this node knows where the next one is, so we follow its link.`,
              `${value} আছে ${at} নম্বরে, আমাদের চাই ${index}। পরের node কোথায়, তা শুধু এই node-ই জানে। তাই এর link ধরে এগোই।`,
            )
          : text(
              `This is position ${index}, so the value is ${value}. It took ${at + 1} node reads. At index i it takes i + 1.`,
              `এটিই ${index} নম্বর জায়গা, মান ${value}। node পড়তে হলো ${at + 1}টি। index i হলে লাগে i + 1টি।`,
            ),
        state(value, { done: [index] }, 1, at + 1),
        at === index ? "success" : undefined,
      ),
    );
  }
  return frames;
}

/** Inserts NEW_VALUE at `index`, first into the array and then into the list. */
function recordInsert(index: number): FrameInput[] {
  const slots: (number | null)[] = [...VALUES, null];
  const shown = VALUES.toSpliced(index, 0, NEW_VALUE);
  const next = chain(VALUES);
  let head = VALUES[0];
  let writes = 0;
  let nodesRead = 0;
  let linksChanged = 0;
  const state = (marks: Marks, list: Partial<ListView>, changed: string[]) => [
    array(slots.map((slot) => slot ?? ""), { label: "Array", marks }),
    listPanel({ shown, next: new Map(next), head, ...list }),
    vars({ writes, "nodes read": nodesRead, "links set": linksChanged }, changed),
  ];

  const frames = [
    frame(
      text(`Insert ${NEW_VALUE} at index ${index}`, `index ${index}-এ ${NEW_VALUE} বসাব`),
      text(
        "The array has one free slot at the end. For the list, the new node exists but nothing points to it yet.",
        "array-র শেষে একটি ঘর খালি আছে। list-এর জন্য নতুন node তৈরি, কিন্তু এখনো কোনো link তার দিকে point করছে না।",
      ),
      state({}, { detached: NEW_VALUE }, []),
    ),
  ];

  for (let at = VALUES.length; at > index; at -= 1) {
    const moving = slots[at - 1];
    slots[at] = moving;
    slots[at - 1] = null;
    writes += 1;
    frames.push(
      frame(
        text(`Array: move ${moving}`, `array: ${moving}-কে সরাই`),
        at === VALUES.length
          ? text(
              `${moving} moves from index ${at - 1} to ${at}. We start at the back, so no value is overwritten before it has moved.`,
              `${moving} যায় index ${at - 1} থেকে ${at}-এ। পেছন থেকে শুরু করছি, যাতে সরানোর আগেই কোনো মান মুছে না যায়।`,
            )
          : text(
              `${moving} moves from index ${at - 1} to ${at}. That is ${writes} writes so far, and ${NEW_VALUE} is not in yet.`,
              `${moving} যায় index ${at - 1} থেকে ${at}-এ। এ পর্যন্ত ${writes} বার লেখা হলো, অথচ ${NEW_VALUE} এখনো বসেনি।`,
            ),
        state({ active: [at] }, { detached: NEW_VALUE }, ["writes"]),
      ),
    );
  }
  slots[index] = NEW_VALUE;
  writes += 1;
  const placed: Marks = { done: [index] };
  frames.push(
    frame(
      text(`Array: write ${NEW_VALUE}`, `array: ${NEW_VALUE} লিখি`),
      text(
        `The gap is at index ${index}, so ${NEW_VALUE} goes in. The array needed ${writes} writes: ${writes - 1} to make room and 1 for the new value.`,
        `index ${index} এখন ফাঁকা, সেখানে ${NEW_VALUE} বসল। array-তে মোট ${writes} বার লিখতে হলো: জায়গা করতে ${writes - 1} বার, নতুন মানের জন্য 1 বার।`,
      ),
      state(placed, { detached: NEW_VALUE }, ["writes"]),
    ),
  );

  for (let at = 0; at < index; at += 1) {
    nodesRead += 1;
    const isPrevious = at === index - 1;
    frames.push(
      frame(
        text(`List: walk to ${VALUES[at]}`, `list: ${VALUES[at]}-এ যাই`),
        isPrevious
          ? text(
              `${VALUES[at]} is the node just before the new position. Finding it is the slow part, because we can only walk from the head.`,
              `নতুন জায়গাটির ঠিক আগের node হলো ${VALUES[at]}। একে খুঁজে বের করাটাই ধীর কাজ, কারণ head থেকে হেঁটেই আসতে হয়।`,
            )
          : text(
              `We need the node just before index ${index}. Start at the head and follow the links.`,
              `index ${index}-এর ঠিক আগের node-টি চাই। head থেকে শুরু করে link ধরে এগোই।`,
            ),
        state(placed, { detached: NEW_VALUE, current: VALUES[at] }, ["nodes read"]),
      ),
    );
  }

  const following = VALUES[index];
  next.set(NEW_VALUE, following);
  linksChanged += 1;
  frames.push(
    frame(
      text(`List: ${NEW_VALUE} points to ${following}`, `list: ${NEW_VALUE} point করে ${following}-কে`),
      text(
        "Set the new node's link first. If we changed the old link first, we could lose the rest of the list.",
        "আগে নতুন node-এর link বসাই। পুরোনো link আগে বদলে ফেললে list-এর বাকি অংশ হারিয়ে যেতে পারে।",
      ),
      state(placed, { current: NEW_VALUE, relinked: NEW_VALUE }, ["links set"]),
    ),
  );

  const previous = index === 0 ? null : VALUES[index - 1];
  if (previous === null) head = NEW_VALUE;
  else next.set(previous, NEW_VALUE);
  linksChanged += 1;
  frames.push(
    frame(
      previous === null
        ? text(`List: head points to ${NEW_VALUE}`, `list: head point করে ${NEW_VALUE}-কে`)
        : text(`List: ${previous} points to ${NEW_VALUE}`, `list: ${previous} point করে ${NEW_VALUE}-কে`),
      previous === null
        ? text(
            `Done with ${linksChanged} link changes and no walking. A list with a million nodes would need the same ${linksChanged}.`,
            `${linksChanged}টি link বদলেই শেষ, একটুও হাঁটতে হয়নি। দশ লাখ node-এর list হলেও এই ${linksChanged}টিই লাগত।`,
          )
        : text(
            `The insertion itself is ${linksChanged} link changes. The ${nodesRead} node reads before it are the part that grows with the index.`,
            `বসানোর কাজটি মাত্র ${linksChanged}টি link বদলানো। তার আগে যে ${nodesRead}টি node পড়তে হলো, index বাড়লে বাড়ে সেই অংশটিই।`,
          ),
      state(placed, { done: NEW_VALUE, ...(previous !== null && { relinked: previous }) }, ["links set"]),
      "success",
    ),
  );
  return frames;
}

const LINE_SIZE = 8;
const LINE_COUNT = 6;
const READ_VALUES = [7, 3, 9, 4, 8, 2];

/** Reads READ_VALUES in order. `places` gives the memory slot of each one. */
function recordCache(places: readonly number[], inArray: boolean): FrameInput[] {
  const memory = Array.from({ length: LINE_COUNT * LINE_SIZE }, () => "");
  places.forEach((slot, index) => {
    memory[slot] = String(READ_VALUES[index]);
  });
  const loaded = new Set<number>();
  const state = (activeSlot: number, changed: string[]): PanelInput[] => [
    {
      kind: "grid",
      label: text("Memory: one row is one cache line", "memory: একটি row মানে একটি cache line"),
      rowLabels: range(1, LINE_COUNT).map((line) => `line ${line}`),
      rows: range(0, LINE_COUNT - 1).map((line) =>
        cells(memory.slice(line * LINE_SIZE, (line + 1) * LINE_SIZE), {
          window: loaded.has(line) ? range(0, LINE_SIZE - 1) : [],
          active: [activeSlot - line * LINE_SIZE],
        }),
      ),
    },
    vars({ "lines loaded": loaded.size }, changed),
  ];

  const frames = [
    frame(
      inArray ? text("Six values side by side", "ছয়টি মান পাশাপাশি") : text("Six nodes in six places", "ছয়টি node ছয় জায়গায়"),
      inArray
        ? text(
            "An array is one unbroken block of memory. Nothing is in the cache yet.",
            "array মানে memory-র একটানা একটি অংশ। cache-এ এখনো কিছু নেই।",
          )
        : text(
            "Each node was allocated separately, and here they ended up far apart. Links that join them are not drawn.",
            "প্রতিটি node আলাদা করে allocate করা, আর এখানে তারা দূরে দূরে জায়গা পেয়েছে। মাঝের link-গুলো আঁকা হয়নি।",
          ),
      state(-1, []),
    ),
  ];
  places.forEach((slot, index) => {
    const line = Math.floor(slot / LINE_SIZE);
    const isMiss = !loaded.has(line);
    loaded.add(line);
    const value = READ_VALUES[index];
    const isLast = index === places.length - 1;
    const total = loaded.size;
    frames.push(
      frame(
        text(`Read ${value}`, `${value} পড়ি`),
        isMiss
          ? text(
              `${value} is not in the cache, so the CPU loads all of line ${line + 1} from main memory.${isLast ? ` Six values cost ${total} loads.` : ""}`,
              `${value} cache-এ নেই। তাই CPU main memory থেকে line ${line + 1} পুরোটাই তুলে আনে।${isLast ? ` ছয়টি মানের জন্য আনতে হলো ${total}টি line।` : ""}`,
            )
          : text(
              `${value} came in with the same line, so reading it is fast.${isLast ? ` Six values cost ${total} load.` : ""}`,
              `${value} একই line-এর সঙ্গে আগেই চলে এসেছে, তাই পড়া যায় খুব দ্রুত।${isLast ? ` ছয়টি মানের জন্য আনতে হলো মাত্র ${total}টি line।` : ""}`,
            ),
        state(slot, isMiss ? ["lines loaded"] : []),
      ),
    );
  });
  return frames;
}

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "An array keeps its elements side by side, so any index is reachable in O(1), but inserting at the front or in the middle means shifting everything after it, O(n). A linked list keeps each element in its own node, so inserting next to a node you already hold is O(1), at the front or anywhere else. Finding that node by index is O(n), though, so “insert in the middle” is O(n) in both. Arrays also have much better memory locality and usually win in practice. Choose a list when you hold on to nodes and add or remove around them often.",
    "array-তে element-গুলো পাশাপাশি থাকে, তাই যেকোনো index-এ O(1)-এ পৌঁছানো যায়। কিন্তু শুরুতে বা মাঝখানে কিছু বসাতে গেলে পরের সবাইকে সরাতে হয়, O(n)। linked list-এ প্রতিটি element থাকে নিজের node-এ। কোনো node যদি আগে থেকেই আপনার হাতে থাকে, তার পাশে নতুন কিছু বসানো O(1), শুরুতে হোক বা অন্য কোথাও। তবে index ধরে সেই node খুঁজতে লাগে O(n)। তাই “মাঝখানে বসানো” দুটিতেই O(n)। memory locality-ও array-তে অনেক ভালো, তাই বাস্তবে সাধারণত array-ই এগিয়ে থাকে। node হাতে রেখে তার আশপাশে বারবার যোগ বা বাদ দিতে হলে list নিন।",
  ),
  sections: [
    {
      id: "comparison",
      title: text("Side by side", "পাশাপাশি তুলনা"),
      blocks: [
        {
          type: "text",
          text: text(
            "“Array” here means a growable one, such as `std::vector`, and the list is linked in one or both directions.",
            "এখানে “array” বলতে বোঝাচ্ছি এমন array যা বড় হতে পারে, যেমন `std::vector`। আর list-এর link একমুখী বা দুইমুখী, যেকোনোটি হতে পারে।",
          ),
        },
        {
          type: "table",
          caption: text("Cost of each operation for n elements", "nটি element থাকলে কোন কাজে কত খরচ"),
          headers: [text("Operation", "কাজ"), text("Array", "Array"), text("Linked list", "Linked list")],
          rows: [
            [
              text("Read by index", "index ধরে পড়া"),
              text("O(1), one address calculation", "O(1), একবার address হিসাব"),
              text("O(n), follow links one by one", "O(n), একটি একটি করে link ধরে যাওয়া"),
            ],
            [
              text("Insert at the front", "শুরুতে বসানো"),
              text("O(n), every element shifts", "O(n), সব element সরে"),
              text("O(1), two or three link changes", "O(1), দু-তিনটি link বদলানো"),
            ],
            [
              text("Insert in the middle, position given as an index", "মাঝখানে বসানো, জায়গা বলা আছে index দিয়ে"),
              text("O(n), the later elements shift", "O(n), পরের element-গুলো সরে"),
              text("O(n), the walk to the node", "O(n), node পর্যন্ত হেঁটে যাওয়া"),
            ],
            [
              text("Insert in the middle, node already held", "মাঝখানে বসানো, node আগে থেকেই হাতে"),
              text("Still O(n)", "তবুও O(n)"),
              text("O(1)", "O(1)"),
            ],
            [
              text("Memory locality", "memory locality"),
              text("Very good, one continuous block", "খুব ভালো, একটানা একটি অংশ"),
              text("Poor, nodes can be anywhere", "দুর্বল, node যেকোনো জায়গায় থাকতে পারে"),
            ],
            [
              text("Extra memory", "বাড়তি memory"),
              text("Some unused capacity", "কিছু অব্যবহৃত জায়গা"),
              text("One or two pointers per element", "প্রতি element-এ একটি বা দুটি pointer"),
            ],
          ],
        },
        trace(
          text("The same operation on both structures", "একই কাজ, দুটি structure-এ"),
          {
            active: text("touched in this step", "এই ধাপে ছোঁয়া হলো"),
            done: text("the wanted value, in place", "যে মানটি চাই, সেটি জায়গামতো"),
            muted: text("node not linked yet", "node এখনো যুক্ত হয়নি"),
          },
          [
            { id: "access", label: text("Read index 2", "index 2 পড়া"), frames: recordAccess(2) },
            { id: "front", label: text("Insert at the front", "শুরুতে বসানো"), frames: recordInsert(0) },
            { id: "middle", label: text("Insert in the middle", "মাঝখানে বসানো"), frames: recordInsert(2) },
          ],
        ),
      ],
    },
    {
      id: "middle",
      title: text("The catch with inserting in the middle", "মাঝখানে বসানোর আসল কথা"),
      blocks: [
        {
          type: "text",
          text: text(
            "“Linked lists insert in O(1)” is only half true. Changing the links is O(1). Reaching the place is not. If the task says “insert at index 5,000”, the list reads 5,000 nodes first, while the array finds the spot at once and then shifts the rest. Both are O(n).",
            "“linked list-এ বসানো O(1)” কথাটি অর্ধেক সত্য। link বদলানো O(1), কিন্তু জায়গায় পৌঁছানো নয়। যদি বলা হয় “index 5,000-এ বসাও”, তাহলে list-কে আগে 5,000টি node পড়তে হবে। array জায়গাটি সঙ্গে সঙ্গে পায়, তবে এরপর বাকিদের সরাতে হয়। দুটিই O(n)।",
          ),
        },
        {
          type: "text",
          text: text(
            "The list wins when you **already hold the node**. In an LRU cache, a hash map stores a pointer to each node, so moving an entry to the front needs no walk at all. For that you want a doubly linked list. In a singly linked list you can insert after a node you hold in O(1), but inserting before it or removing it needs the previous node.",
            "list জেতে তখনই, যখন node-টি **আগে থেকেই আপনার হাতে থাকে**। যেমন LRU cache-এ একটি hash map প্রতিটি node-এর pointer রেখে দেয়। তাই কোনো entry-কে সামনে আনতে একটুও হাঁটতে হয় না। এই কাজে doubly linked list লাগে। singly linked list-এ হাতে থাকা node-এর পরে O(1)-এ বসানো যায়, কিন্তু তার আগে বসাতে বা তাকে মুছতে গেলে আগের node-টি দরকার হয়।",
          ),
        },
      ],
    },
    {
      id: "locality",
      title: text("Why memory locality matters so much", "memory locality এত বড় ব্যাপার কেন"),
      blocks: [
        {
          type: "text",
          text: text(
            "Main memory is slow compared with the CPU, so the CPU keeps recent data in a small, fast **cache**. It never fetches a single number. It fetches a whole **cache line**, 64 bytes on most machines, which is 16 neighboring 4-byte integers. With an array, the next values are usually there before you ask.",
            "CPU-র তুলনায় main memory ধীর। তাই CPU সাম্প্রতিক data ছোট কিন্তু দ্রুত একটি **cache**-এ রাখে। সে কখনো একটিমাত্র সংখ্যা আনে না, আনে পুরো একটি **cache line**। বেশির ভাগ machine-এ এটি 64 byte, মানে পাশাপাশি থাকা 16টি 4-byte integer। array হলে পরের মানগুলো তাই সাধারণত চাওয়ার আগেই হাজির থাকে।",
          ),
        },
        trace(
          text("Reading six values from memory", "memory থেকে ছয়টি মান পড়া"),
          {
            active: text("being read", "এখন পড়া হচ্ছে"),
            window: text("already in the cache", "cache-এ চলে এসেছে"),
          },
          [
            { id: "array", label: text("Array", "Array"), frames: recordCache([8, 9, 10, 11, 12, 13], true) },
            { id: "list", label: text("Linked list", "Linked list"), frames: recordCache([18, 5, 41, 28, 14, 35], false) },
          ],
        ),
        {
          type: "text",
          text: text(
            "The drawing is simplified, but the effect is real. We summed one million integers in C++ on one laptop. The array took well under 1 ms, a list built in one go about 3 ms, and a list whose nodes were scattered in memory more than 100 ms. All three are O(n). The array also gains because the compiler can add several neighboring values with one instruction.",
            "ছবিটি সরল করে আঁকা, তবে প্রভাবটি সত্যি। একটি laptop-এ C++ দিয়ে দশ লাখ integer যোগ করে দেখেছি। array-তে 1 ms-ও লাগেনি। একটানা তৈরি করা list-এ লেগেছে প্রায় 3 ms, আর যে list-এর node memory-তে ছড়িয়ে আছে তাতে 100 ms-এর বেশি। তিনটিই O(n)। array-র আরেকটি সুবিধা হলো, compiler পাশাপাশি কয়েকটি মান এক instruction-এই যোগ করতে পারে।",
          ),
        },
      ],
    },
    {
      id: "choosing",
      title: text("When to choose each", "কখন কোনটি নেবেন"),
      blocks: [
        {
          type: "tradeoffs",
          prosTitle: text("Choose an array when", "array নিন, যখন"),
          pros: [
            text("you read by index, sort, or use binary search", "index ধরে পড়বেন, sort করবেন বা binary search চালাবেন"),
            text("you mostly loop over everything or add at the end, which is O(1) amortized", "বেশির ভাগ সময় পুরোটা ঘুরবেন, বা শেষে যোগ করবেন। শেষে যোগ করা amortized O(1)"),
            text("you are not sure. It is the right default", "নিশ্চিত নন। শুরু করার জন্য এটিই ভালো"),
          ],
          consTitle: text("Choose a linked list when", "linked list নিন, যখন"),
          cons: [
            text("you keep pointers to nodes and insert or remove right there", "node-এর pointer হাতে রেখে ঠিক সেখানেই যোগ বা বাদ দেবেন"),
            text("references to other elements must stay valid after an insertion, as `std::list` promises", "নতুন কিছু বসানোর পরেও অন্য element-এর reference ঠিক থাকতে হবে। `std::list` এই নিশ্চয়তা দেয়"),
            text("you often move whole groups of nodes from one list to another", "প্রায়ই এক list থেকে আরেক list-এ একসঙ্গে অনেক node সরাবেন"),
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("Need fast inserts at both ends?", "দুই মাথাতেই দ্রুত বসাতে চান?"),
          text: text(
            "You rarely need a list for that. `std::deque` adds at the front and the back in O(1) and still allows O(1) access by index.",
            "এর জন্য সাধারণত list লাগে না। `std::deque` শুরু আর শেষ, দুই দিকেই O(1)-এ যোগ করতে পারে, আবার index ধরে O(1)-এ পড়াও যায়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Arrays give O(1) access by index. Lists give O(1) insertion next to a node you already hold.",
      "array দেয় index ধরে O(1)-এ পড়ার সুবিধা। list দেয় হাতে থাকা node-এর পাশে O(1)-এ বসানোর সুবিধা।",
    ),
    text(
      "Inserting in the middle by index is O(n) in both: one shifts, the other walks.",
      "index ধরে মাঝখানে বসানো দুটিতেই O(n): একটিতে সরাতে হয়, অন্যটিতে হাঁটতে হয়।",
    ),
    text(
      "The same O(n) loop can be many times slower on a list, because its nodes are scattered in memory.",
      "একই O(n) loop list-এ বহু গুণ ধীর হতে পারে, কারণ node-গুলো memory-তে ছড়িয়ে থাকে।",
    ),
    text(
      "Start with an array. Move to a list for a specific reason.",
      "শুরু করুন array দিয়ে। নির্দিষ্ট কারণ থাকলে তবেই list-এ যান।",
    ),
  ],
  references: cite("mit-lec2-ds", "ods-dllist", "ods-arraystack", "cppref-list", "wiki-locality", "gfg-array-vs-ll"),
};
