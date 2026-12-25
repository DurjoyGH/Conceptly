import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, type NamedMarks } from "../builders";

interface Memory {
  /** The list each cart refers to. No entry means the cart does not exist yet. */
  original: "list1";
  copy?: "list1" | "list2";
  list1: string;
  list2?: string;
}

function memory({ original, copy, list1, list2 }: Memory, marks: NamedMarks = {}): PanelInput[] {
  return [
    objects(
      {
        variables: [{ name: "original", to: "cart1" }, ...(copy ? [{ name: "copy", to: "cart2" }] : [])],
        objects: [
          { id: "cart1", type: "Cart", fields: [{ name: "owner", value: '"Rima"' }, { name: "items", to: original }] },
          ...(copy ? [{ id: "cart2", type: "Cart", fields: [{ name: "owner", value: '"Rima"' }, { name: "items", to: copy }] }] : []),
          { id: "list1", type: "Array", fields: [{ name: "values", value: list1 }] },
          ...(list2 ? [{ id: "list2", type: "Array", fields: [{ name: "values", value: list2 }] }] : []),
        ],
      },
      marks,
    ),
  ];
}

const copying = trace(
  text("Two carts, how many lists?", "Cart দুটি, list কয়টি?"),
  {
    active: text("Created or changed in this step", "এই ধাপে তৈরি হলো বা বদলাল"),
    window: text("Follows a reference", "Reference ধরে এগোচ্ছে"),
    warn: text("Changed without being asked to", "না চাইতেই বদলে গেল"),
  },
  [
    {
      id: "shallow",
      label: text("Shallow copy", "Shallow copy"),
      frames: [
        frame(
          text("One cart, one list", "একটি cart, একটি list"),
          text(
            "The cart does not contain the list itself. Its `items` field holds a reference, an arrow to an array somewhere else in memory.",
            "List-টি কিন্তু cart-এর ভেতরে নেই। `items` field-এ আছে শুধু একটি reference, মানে memory-র অন্য কোথাও থাকা array-র দিকে একটি তির।",
          ),
          memory({ original: "list1", list1: "pen" }, { window: ["cart1.items"] }),
        ),
        frame(
          text("Copy the fields as they are", "Field-গুলো যেমন আছে তেমনই copy হলো"),
          text(
            "A shallow copy creates a second cart and copies each field. Copying `items` copies the arrow, so both arrows now lead to one array.",
            "Shallow copy দ্বিতীয় একটি cart বানিয়ে প্রতিটি field টুকে নিল। `items` টোকার মানে তিরটি টোকা। তাই দুটি তিরই এখন একই array-র দিকে।",
          ),
          memory({ original: "list1", copy: "list1", list1: "pen" }, { active: ["cart2"], window: ["cart1.items", "cart2.items"] }),
        ),
        frame(
          text("Add a book through the copy", "Copy-র মাধ্যমে book যোগ করি"),
          text(
            "`copy.items.push(\"book\")` follows the arrow and changes the only array there is.",
            "`copy.items.push(\"book\")` তির ধরে গিয়ে বদলে দিল array-টিকে। Array তো ওই একটিই।",
          ),
          memory({ original: "list1", copy: "list1", list1: "pen, book" }, { window: ["cart2.items"], active: ["list1", "list1.values"] }),
        ),
        frame(
          text("The original has a book too", "Original-এও book ঢুকে গেছে"),
          text(
            "Nobody touched `original`, yet it now lists a book. This is the bug, and it appears far from the line that caused it.",
            "`original`-এ কেউ হাত দেয়নি, অথচ সেখানেও এখন book। Bug-টি এটাই। আর যে লাইনে ভুল, তার থেকে বহু দূরে গিয়ে এটি চোখে পড়ে।",
          ),
          memory({ original: "list1", copy: "list1", list1: "pen, book" }, { warn: ["original", "cart1", "cart1.items"] }),
        ),
      ],
    },
    {
      id: "deep",
      label: text("Deep copy", "Deep copy"),
      frames: [
        frame(
          text("The same start", "শুরুটা একই"),
          text("One cart whose `items` field refers to an array.", "একটি cart, যার `items` field একটি array-র দিকে তাকিয়ে আছে।"),
          memory({ original: "list1", list1: "pen" }, { window: ["cart1.items"] }),
        ),
        frame(
          text("Copy the list as well", "List-টিরও copy হলো"),
          text(
            "A deep copy also follows the arrow. It builds a second array with the same content and points the new cart at that one.",
            "Deep copy তির ধরেও এগোয়। একই জিনিস দিয়ে দ্বিতীয় একটি array বানায়, আর নতুন cart-কে সেই array-র সঙ্গে জুড়ে দেয়।",
          ),
          memory({ original: "list1", copy: "list2", list1: "pen", list2: "pen" }, { active: ["cart2", "list2"], window: ["cart2.items"] }),
        ),
        frame(
          text("Add a book through the copy", "Copy-র মাধ্যমে book যোগ করি"),
          text(
            "The same line now changes only the second array. `original` still has just the pen.",
            "একই লাইন, কিন্তু এবার বদলাল শুধু দ্বিতীয় array-টি। `original`-এ এখনও কেবল pen।",
          ),
          memory({ original: "list1", copy: "list2", list1: "pen", list2: "pen, book" }, { window: ["cart2.items"], active: ["list2", "list2.values"] }),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "A shallow copy creates a new outer object and copies its fields as they are. If a field is a reference to a list, only the reference is copied, so the original and the copy share one list. A deep copy also copies the objects behind the references, so the two share nothing that can change. The typical bug is a cart copied shallowly: you add an item to the copy and it appears in the original as well. Copy the parts that can change, and you can safely keep sharing the parts that cannot.",
    "Shallow copy নতুন একটি বাইরের object বানায় আর field-গুলো যেমন আছে তেমনই টুকে নেয়। কোনো field যদি list-এর reference হয়, তাহলে টোকা হয় শুধু reference-টি। ফলে original আর copy দুজনে একই list share করে। Deep copy reference-এর ওপারের object-গুলোরও copy বানায়, তাই বদলানো যায় এমন কিছুই আর দুজনের মধ্যে shared থাকে না। চেনা bug-টি এরকম: একটি cart-এর shallow copy করলেন, copy-তে একটি item যোগ করলেন, আর দেখলেন original-এও সেটি এসে গেছে। যে অংশ বদলাতে পারে সেটি copy করুন, যে অংশ কখনও বদলায় না সেটি নিশ্চিন্তে share করুন।",
  ),
  sections: [
    {
      id: "difference",
      title: text("What exactly gets copied", "আসলে কী copy হয়"),
      blocks: [
        {
          type: "text",
          text: text(
            "In Java, C#, Python and JavaScript, a variable or field that “holds” a list really holds a **reference**: directions to the list, not the list itself. So a copy of an object raises a question for every such field. Should the new object get the same directions, or a list of its own?",
            "Java, C#, Python বা JavaScript-এ কোনো variable বা field-এ list “আছে” বললে আসলে সেখানে থাকে একটি **reference**, মানে list-টি কোথায় আছে তার ঠিকানা। List-টি নিজে নয়। তাই object copy করতে গেলে এমন প্রতিটি field নিয়ে একটি প্রশ্ন ওঠে: নতুন object কি একই ঠিকানা পাবে, নাকি নিজের আলাদা একটি list?",
          ),
        },
        copying,
        {
          type: "text",
          text: text(
            "For numbers, booleans and strings the question does not matter. A number is copied outright, and a string cannot be changed in these languages, so sharing it is harmless. The trouble needs two things together: the object is **shared** and it is **mutable**, which means its content can change.",
            "সংখ্যা, boolean বা string-এর বেলায় এ প্রশ্নে কিছু যায় আসে না। সংখ্যা সরাসরি copy হয়ে যায়, আর এসব ভাষায় string বদলানোই যায় না, তাই share করলেও ক্ষতি নেই। সমস্যা হতে হলে দুটি শর্ত একসঙ্গে লাগে: object-টি **shared**, মানে একাধিক জায়গা থেকে ব্যবহার হচ্ছে, আর সেটি **mutable**, মানে ভেতরের জিনিস বদলানো যায়।",
          ),
        },
      ],
    },
    {
      id: "bug",
      title: text("The bug in real code", "আসল code-এ bug-টি"),
      blocks: [
        {
          type: "text",
          text: text(
            "An online shop lets a customer save a draft of the cart. The draft is made with the spread syntax, which looks like a full copy but is a shallow one.",
            "একটি online shop-এ ক্রেতা cart-এর একটি draft রেখে দিতে পারেন। Draft বানানো হয়েছে spread syntax দিয়ে। দেখে মনে হয় পুরোটাই copy হচ্ছে, আসলে এটি shallow copy।",
          ),
        },
        {
          type: "code",
          language: "typescript",
          title: text("A draft that is not really separate", "যে draft আসলে আলাদা নয়"),
          code: `interface Cart {
  owner: string;
  items: string[];
}

const cart: Cart = { owner: "Rima", items: ["pen"] };
const draft: Cart = { ...cart }; // new object, same array

draft.owner = "Karim";   // safe: the field belongs to draft
draft.items.push("book"); // not safe: the array is shared

console.log(cart.owner); // "Rima"
console.log(cart.items); // ["pen", "book"]`,
        },
        {
          type: "text",
          text: text(
            "Look at the two changes. Assigning `draft.owner` replaces a field of the draft, so the cart is untouched. Calling `push` does not assign anything. It goes through the shared reference and changes the array itself. This difference is why the bug hides well: a quick test that only changes `owner` passes.",
            "পরিবর্তন দুটি মিলিয়ে দেখুন। `draft.owner`-এ নতুন মান বসালে শুধু draft-এর নিজের field বদলায়, cart ঠিকই থাকে। কিন্তু `push` কোথাও নতুন মান বসায় না। সে shared reference ধরে গিয়ে array-টিকেই বদলে দেয়। Bug-টি এত সহজে লুকিয়ে থাকে এই কারণেই: শুধু `owner` বদলে test করলে সব ঠিক মনে হবে।",
          ),
        },
      ],
    },
    {
      id: "fix",
      title: text("How to fix it", "সমাধানের উপায়"),
      blocks: [
        {
          type: "code",
          language: "typescript",
          title: text("Copy as deep as the data can change", "যত গভীরে data বদলাতে পারে, তত গভীর copy"),
          code: `interface Line {
  product: string;
  quantity: number;
}

const lines: Line[] = [{ product: "pen", quantity: 1 }];

const newArray = [...lines];                        // new array, same Line objects
const newLines = lines.map((line) => ({ ...line })); // new array, new Line objects
const everything = structuredClone(lines);           // copies the whole tree

newArray[0].quantity = 5; // still changes lines[0]
newLines[0].quantity = 9; // does not`,
        },
        {
          type: "text",
          text: text(
            "Notice the second trap. Copying the array is enough when it holds strings, but not when it holds objects that can change. “Deep” is not a yes or no property. You have to go down until everything left is either your own or unchangeable.",
            "এখানে দ্বিতীয় একটি ফাঁদ আছে। Array-তে শুধু string থাকলে array copy করাই যথেষ্ট, কিন্তু ভেতরে যদি বদলানো যায় এমন object থাকে, তাহলে নয়। Copy “deep” কি না, তার উত্তর এক কথায় হ্যাঁ বা না দিয়ে হয় না। নামতে হবে ততক্ষণ, যতক্ষণ না বাকি সবকিছু হয় আপনার নিজের, নয়তো অপরিবর্তনীয়।",
          ),
        },
        {
          type: "table",
          caption: text("Copying tools and what they give you", "Copy করার উপায়, আর কোনটিতে কী মেলে"),
          headers: [text("Tool", "উপায়"), text("Depth", "কতটা গভীর"), text("Keep in mind", "মনে রাখুন")],
          rows: [
            [
              text("JavaScript `{...x}`, `slice()`, `Object.assign()`", "JavaScript-এর `{...x}`, `slice()`, `Object.assign()`"),
              text("Shallow", "Shallow"),
              text("Every built-in copy operation of this kind stops after one level.", "এ ধরনের সব built-in copy এক ধাপ গিয়েই থামে।"),
            ],
            [
              text("JavaScript `structuredClone(x)`", "JavaScript-এর `structuredClone(x)`"),
              text("Deep", "Deep"),
              text("Fails on functions, and class instances come back as plain objects.", "Function থাকলে error দেয়, আর class-এর instance ফেরে সাধারণ object হয়ে।"),
            ],
            [
              text("Python `copy.copy(x)`, `copy.deepcopy(x)`", "Python-এর `copy.copy(x)`, `copy.deepcopy(x)`"),
              text("Shallow, deep", "Shallow, deep"),
              text("`deepcopy` remembers what it has copied, so cycles are safe.", "`deepcopy` কী কী copy করেছে মনে রাখে, তাই cycle থাকলেও আটকায় না।"),
            ],
            [
              text("Java `clone()` of `Object`", "Java-র `Object` class-এর `clone()`"),
              text("Shallow", "Shallow"),
              text("A copy constructor that also copies the list is usually clearer.", "List-সহ copy করে এমন একটি copy constructor সাধারণত বেশি পরিষ্কার।"),
            ],
            [
              text("C++ default copy", "C++-এর default copy"),
              text("Depends on the member", "Member-এর ওপর নির্ভর করে"),
              text("A `std::vector` member is copied fully. A raw pointer member is only copied as an address.", "`std::vector` member-এর পুরোটাই copy হয়। Raw pointer হলে copy হয় শুধু ঠিকানা।"),
            ],
          ],
        },
      ],
    },
    {
      id: "choose",
      title: text("Which one should you use?", "কোনটি কখন নেবেন?"),
      blocks: [
        {
          type: "text",
          text: text(
            "Do not deep copy everything to be safe. A deep copy costs time and memory for every nested object, and sometimes it is simply wrong. If an order refers to a customer, you want both copies to refer to the same customer, not to a second Rima who will miss the next address change.",
            "নিরাপদ থাকতে গিয়ে সবকিছুর deep copy করবেন না। ভেতরের প্রতিটি object-এর জন্য সময় আর memory খরচ হয়, আর কখনও কখনও কাজটিই ভুল। একটি order যদি কোনো customer-কে দেখায়, তাহলে order-এর copy-ও সেই একই customer-কেই দেখাবে। নইলে রিমার দুটি আলাদা object থাকবে, আর পরের বার একটিতে ঠিকানা বদলালে অন্যটিতে পুরোনো ঠিকানাই থেকে যাবে।",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**The object owns the part** (a cart and its lines): copy the part too.",
              "**অংশটি object-এর নিজের** (cart আর তার line): অংশটিরও copy নিন।",
            ),
            text(
              "**The object only refers to it** (an order and its customer): keep the shared reference.",
              "**Object শুধু সেটিকে চেনে** (order আর তার customer): একই reference রেখে দিন।",
            ),
            text(
              "**The part never changes** (an immutable list or value): share it freely. This is often the best fix, because nobody has to remember to copy.",
              "**অংশটি কখনও বদলায় না** (immutable list বা value): ইচ্ছেমতো share করুন। অনেক সময় এটিই সেরা সমাধান, কারণ copy করার কথা কাউকে মনে রাখতে হয় না।",
            ),
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("Copies happen at the borders too", "Class-এর সীমানাতেও খেয়াল রাখুন"),
          text: text(
            "The same sharing occurs when a constructor stores a list it was given, or a getter returns its internal list. The caller still holds the reference and can change your object from outside. Copy on the way in and on the way out, or return a read-only view.",
            "Constructor যখন হাতে পাওয়া list-টিই রেখে দেয়, কিংবা getter যখন ভেতরের list-টিই ফেরত দেয়, তখনও ঠিক একইভাবে list-টি shared হয়ে যায়। Caller-এর হাতে reference থেকে যায়, আর সে বাইরে বসেই আপনার object বদলে দিতে পারে। তাই ঢোকার সময় আর বেরোনোর সময় copy করুন, অথবা read-only view দিন।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Shallow: new outer object, shared inner objects. Deep: the inner objects are copied as well.",
      "Shallow মানে বাইরের object নতুন, ভেতরের object shared। Deep মানে ভেতরের object-ও নতুন।",
    ),
    text(
      "Trouble needs sharing and mutability together. Remove either one and the bug disappears.",
      "সমস্যা হয় sharing আর mutability একসঙ্গে থাকলে। যেকোনো একটি সরালেই bug আর থাকে না।",
    ),
    text(
      "Replacing a field of the copy is safe. Changing a list through it reaches the original.",
      "Copy-র field-এ নতুন মান বসানো নিরাপদ। কিন্তু ওই field-এর list-এ হাত দিলে তা original-এও পৌঁছায়।",
    ),
    text(
      "Copy what the object owns, share what it only refers to.",
      "যা object-এর নিজের তা copy করুন, যাকে সে শুধু চেনে তা share করুন।",
    ),
  ],
  references: cite("mdn-shallow", "mdn-deep", "mdn-structuredclone", "py-copy", "java-object-class", "fowler-aliasing"),
};
