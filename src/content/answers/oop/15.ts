import type { AnswerInput } from "@/domain/answer";
import type { Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, text, trace, vars } from "../builders";

const BUCKETS = 4;

class Seat {
  constructor(
    public row: number,
    readonly number: number,
  ) {}
  hash() {
    return 31 * this.row + this.number;
  }
  toString() {
    return `(${this.row},${this.number})`;
  }
}

interface Entry {
  key: Seat;
  value: string;
  bucket: number;
}

/** The hash used for a lookup, and a table with one entry at most. */
function table(lookup: { key: string; hash: number } | null, entry: Entry | null, options: { entry?: Mark; visited?: Mark } = {}): PanelInput[] {
  const target = lookup && lookup.hash % BUCKETS;
  return [
    vars({ key: lookup?.key ?? "–", hash: lookup?.hash ?? "–", bucket: target ?? "–" }),
    {
      kind: "grid",
      label: text("Buckets, each with key and value", "Bucket, প্রতিটিতে key আর value"),
      rowLabels: Array.from({ length: BUCKETS }, (_, bucket) => String(bucket)),
      rows: Array.from({ length: BUCKETS }, (_, bucket) => {
        const here = entry?.bucket === bucket;
        const mark = here ? (options.entry ?? (bucket === target ? options.visited : undefined)) : bucket === target ? options.visited : undefined;
        const values = here ? [entry.key.toString(), entry.value] : ["", ""];
        return values.map((value) => ({ value, ...(mark && { mark }) }));
      }),
    },
  ];
}

const lookupOf = (seat: Seat) => ({ key: seat.toString(), hash: seat.hash() });

const seat = new Seat(2, 3);
const home = seat.hash() % BUCKETS;
const stored = (key: Seat): Entry => ({ key, value: "Rima", bucket: home });
const moved = new Seat(5, 3);

const lostKeys = trace(
  text("Where the map looks for a seat", "Map একটি seat কোথায় খোঁজে"),
  {
    active: text("Stored in this step", "এই ধাপে রাখা হলো"),
    window: text("The bucket being searched", "যে bucket-এ খোঁজা হচ্ছে"),
    done: text("Found", "পাওয়া গেল"),
    warn: text("The entry that is missed", "যে entry চোখ এড়িয়ে গেল"),
  },
  [
    {
      id: "correct",
      label: text("Both methods", "দুটি method-ই আছে"),
      frames: [
        frame(
          text("Store a booking for seat (2,3)", "(2,3) seat-এ booking রাখি"),
          text(
            "`hashCode` gives 31 × 2 + 3 = 65. With four buckets, 65 % 4 = 1, so the entry goes into bucket 1.",
            "`hashCode` দিল 31 × 2 + 3 = 65। Bucket চারটি, 65 % 4 = 1, তাই entry গেল 1 নম্বর bucket-এ।",
          ),
          table(lookupOf(seat), stored(seat), { entry: "active" }),
        ),
        frame(
          text("Look it up with a different object", "এবার খুঁজি অন্য একটি object দিয়ে"),
          text(
            "A new `Seat` with row 2 and number 3 has the same hash, so the map goes straight to the same bucket.",
            "নতুন একটি `Seat`, row 2 আর number 3। Hash একই, তাই map সোজা একই bucket-এ চলে গেল।",
          ),
          table(lookupOf(new Seat(2, 3)), stored(seat), { visited: "window" }),
        ),
        frame(
          text("equals confirms the match", "equals মিলিয়ে নিল"),
          text(
            "Different seats can share a bucket, so the map also asks `equals`. It says yes, and the lookup returns Rima.",
            "আলাদা seat-ও একই bucket-এ পড়তে পারে, তাই map `equals`-কেও জিজ্ঞেস করে। উত্তর হ্যাঁ, ফলে পাওয়া গেল Rima।",
          ),
          table(lookupOf(new Seat(2, 3)), stored(seat), { entry: "done" }),
        ),
      ],
    },
    {
      id: "no-hash",
      label: text("Only equals", "শুধু equals"),
      frames: [
        frame(
          text("The hash comes from Object", "Hash আসছে Object থেকে"),
          text(
            "`Seat` defines `equals` but not `hashCode`. The inherited version gives this object some number of its own, say 913.",
            "`Seat`-এ `equals` লেখা, `hashCode` নেই। Object থেকে পাওয়া version এই object-কে নিজের মতো একটি সংখ্যা দেয়, ধরুন 913।",
          ),
          table({ key: seat.toString(), hash: 913 }, stored(seat), { entry: "active" }),
        ),
        frame(
          text("An equal seat gets another hash", "সমান seat, কিন্তু hash আলাদা"),
          text(
            "The second object receives 446, so the map searches bucket 2. It is empty. `equals` would have said yes, but nobody asks it.",
            "দ্বিতীয় object পেল 446, তাই map খুঁজল 2 নম্বর bucket-এ। সেটি খালি। `equals` ঠিকই হ্যাঁ বলত, কিন্তু তাকে কেউ জিজ্ঞেসই করল না।",
          ),
          table({ key: seat.toString(), hash: 446 }, stored(seat), { visited: "window", entry: "warn" }),
        ),
      ],
    },
    {
      id: "mutated",
      label: text("The key changes", "Key বদলে গেল"),
      frames: [
        frame(
          text("The booking sits in bucket 1", "Booking আছে 1 নম্বর bucket-এ"),
          text(
            "Both methods are correct in this version, but its `row` is not `final`. The hash of (2,3) is 65.",
            "এই version-এ দুটি method-ই ঠিকঠাক, তবে `row` এখানে `final` নয়। (2,3)-এর hash 65।",
          ),
          table(lookupOf(seat), stored(seat), { entry: "active" }),
        ),
        frame(
          text("Somebody runs seat.row = 5", "কেউ লিখল seat.row = 5"),
          text(
            "The key object is changed while it is in the map. The map is not told, so the entry stays in bucket 1.",
            "Map-এর ভেতরে থাকা অবস্থাতেই key object-টি বদলে গেল। Map-কে কেউ জানায়নি, তাই entry পড়ে রইল 1 নম্বর bucket-এই।",
          ),
          table(null, stored(moved), { entry: "warn" }),
        ),
        frame(
          text("Search for (5,3): wrong bucket", "(5,3) খুঁজি: ভুল bucket"),
          text(
            "Its hash is now 158, and 158 % 4 = 2. The map finds bucket 2 empty and answers null, even for the very same object.",
            "এখন hash 158, আর 158 % 4 = 2। 2 নম্বর bucket খালি, তাই উত্তর null। হুবহু ওই object-টি দিয়ে খুঁজলেও তা-ই।",
          ),
          table(lookupOf(moved), stored(moved), { visited: "window", entry: "warn" }),
        ),
        frame(
          text("Search for (2,3): right bucket, no match", "(2,3) খুঁজি: bucket ঠিক, মিল নেই"),
          text(
            "Bucket 1 is correct, but the key there now says (5,3), so `equals` says no. The booking still takes up space, and `get` cannot reach it.",
            "Bucket ঠিক আছে, কিন্তু সেখানকার key এখন (5,3), তাই `equals` জানাল, সমান নয়। Booking জায়গা দখল করে আছে, অথচ `get` তার নাগাল পায় না।",
          ),
          table(lookupOf(new Seat(2, 3)), stored(moved), { entry: "warn" }),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Identity asks whether two variables refer to the same object in memory. Equality asks whether two objects count as the same value, and the class decides what that means. Two `Seat` objects for row 2, number 3 are equal but not identical. If such a class is used as a hash map key, equal objects must also return equal hash codes, because the map uses the hash to decide where to look before it compares anything. The fields used for equality must not change while the object is a key. The easiest way to get all of this right is an immutable value type, such as a Java record.",
    "Identity-র প্রশ্ন হলো, দুটি variable কি memory-র একই object-কে দেখাচ্ছে? Equality-র প্রশ্ন, দুটি object-কে কি একই মান ধরা যায়? কখন ধরা যাবে, তা ঠিক করে class নিজে। Row 2, number 3-এর দুটি `Seat` object সমান, কিন্তু একই object নয়। এমন class hash map-এর key হলে সমান object-দের hash code-ও সমান হতে হবে, কারণ map তুলনা করার আগেই hash দেখে ঠিক করে কোথায় খুঁজবে। আর key থাকা অবস্থায় equality-তে ব্যবহার করা field বদলানো চলবে না। সবচেয়ে সহজ উপায় একটি immutable value type, যেমন Java-র record।",
  ),
  sections: [
    {
      id: "two-questions",
      title: text("Two different questions", "প্রশ্ন আসলে দুটি"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("A seat that defines its own equality", "যে seat নিজের equality নিজে ঠিক করে"),
          code: `final class Seat {
    private final int row;
    private final int number;

    Seat(int row, int number) {
        this.row = row;
        this.number = number;
    }

    @Override
    public boolean equals(Object other) {
        return other instanceof Seat seat
            && seat.row == row && seat.number == number;
    }

    @Override
    public int hashCode() { // built from the same fields as equals
        return 31 * row + number;
    }
}

class Demo {
    static void compare() {
        Seat a = new Seat(2, 3);
        Seat b = new Seat(2, 3);
        System.out.println(a == b);      // false: two objects
        System.out.println(a.equals(b)); // true: the same seat
    }
}`,
        },
        {
          type: "text",
          text: text(
            "Without the custom `equals`, the last line would print false as well, because the version inherited from `Object` only checks identity. That default is right for things that are more than their data. Two customers who are both called Rima are not one customer, so compare such objects by identity or by their id. For values such as a seat, a date or an amount of money, the content is all there is.",
            "নিজের `equals` না লিখলে শেষ লাইনেও false আসত, কারণ `Object` থেকে পাওয়া version দেখে শুধু identity। যেসব জিনিস তার data-র চেয়ে বেশি কিছু, তাদের জন্য ওই default-ই ঠিক। Rima নামে দুজন customer থাকলেই তারা একজন হয়ে যায় না। এদের মেলান identity বা id দিয়ে। কিন্তু seat, তারিখ বা টাকার অঙ্কের বেলায় ভেতরের মানটিই সব।",
          ),
        },
      ],
    },
    {
      id: "as-a-key",
      title: text("What a hash map needs from its keys", "Key-র কাছে hash map যা চায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "A hash map does not compare your key with every stored key. It turns the hash code into a bucket number and looks only there. The picture is simplified to four buckets, but the rules it shows are the real ones.",
            "Hash map আপনার key-কে জমা থাকা সব key-র সঙ্গে মেলায় না। Hash code থেকে একটি bucket নম্বর বের করে, তারপর খোঁজে শুধু সেখানে। ছবিতে সহজ করার জন্য bucket রাখা হয়েছে চারটি, তবে নিয়মগুলো আসল map-এরই।",
          ),
        },
        lostKeys,
        {
          type: "list",
          ordered: true,
          items: [
            text(
              "**Equal objects have equal hash codes.** The reverse is not required. Two different seats may share a hash, which only makes lookups slower. Returning 1 for every object is legal and terrible.",
              "**সমান object-এর hash code সমান।** উল্টোটি জরুরি নয়। দুটি আলাদা seat-এর hash মিলে যেতেই পারে, তাতে শুধু খুঁজতে একটু বেশি সময় লাগে। সব object-এর জন্য 1 return করাও নিয়মে আটকায় না, তবে map তখন ভীষণ ধীর হয়ে যায়।",
            ),
            text(
              "**Equality behaves like equality.** An object equals itself. If a equals b, then b equals a. If a equals b and b equals c, then a equals c. Asking twice gives the same answer, and nothing equals null.",
              "**Equality-র আচরণ equality-র মতোই হবে।** Object নিজের সমান। a যদি b-এর সমান হয়, b-ও a-এর সমান। a আর b সমান, b আর c সমান হলে a আর c-ও সমান। দুবার জিজ্ঞেস করলে একই উত্তর, আর null-এর সমান কেউ নয়।",
            ),
            text(
              "**Key fields stay still.** Whatever `equals` and `hashCode` read must not change while the object is in the map. Making those fields `final` settles it.",
              "**Key-র field নড়ে না।** `equals` আর `hashCode` যা যা পড়ে, object map-এ থাকা পর্যন্ত তা বদলাবে না। Field-গুলো `final` করে দিলেই নিশ্চিন্ত।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "The second rule is broken more often than people expect. “Two prices are equal if they differ by less than 0.01” sounds sensible, but 1.000 equals 1.009, 1.009 equals 1.018, and 1.000 does not equal 1.018. Inheritance is the other trap. If `VipSeat` also compares its lounge, a plain seat may say “equal” while the VIP seat says “not equal”. Making the class `final`, as above, avoids that.",
            "দ্বিতীয় নিয়মটি যত ভাবা হয়, তার চেয়ে অনেক বেশি ভাঙা হয়। “দুটি দামের তফাত 0.01-এর কম হলে সমান”, শুনতে তো ঠিকই লাগে। কিন্তু 1.000 আর 1.009 সমান, 1.009 আর 1.018 সমান, অথচ 1.000 আর 1.018 সমান নয়। আরেকটি ফাঁদ inheritance। `VipSeat` যদি নিজের lounge-ও মেলায়, তাহলে সাধারণ seat বলবে “সমান”, VIP seat বলবে “সমান না”। উপরের মতো class-টি `final` রাখলে এ ঝামেলা হয় না।",
          ),
        },
      ],
    },
    {
      id: "in-practice",
      title: text("Let the language write it", "লেখার ভার ভাষার ওপর ছাড়ুন"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("Equality, hash code and final fields in one line", "এক লাইনেই equality, hash code আর final field"),
          code: `record SeatKey(int row, int number) {}

class Bookings {
    private final Map<SeatKey, String> guests = new HashMap<>();

    void book(int row, int number, String guest) {
        guests.put(new SeatKey(row, number), guest);
    }

    String guestAt(int row, int number) {
        return guests.get(new SeatKey(row, number)); // a new, equal key
    }
}`,
        },
        {
          type: "table",
          caption: text("Using your own class as a key", "নিজের class-কে key বানাতে গেলে"),
          headers: [text("Language", "ভাষা"), text("What you do", "যা করবেন"), text("If you forget", "ভুলে গেলে")],
          rows: [
            [
              text("Java", "Java"),
              text("Override `equals` and `hashCode` together, or use a `record`.", "`equals` আর `hashCode` একসঙ্গে override করুন, নয়তো `record` নিন।"),
              text("It compiles, and lookups fail silently.", "Compile হয় ঠিকই, কিন্তু খুঁজলে কিছু মেলে না, error-ও আসে না।"),
            ],
            [
              text("C#", "C#"),
              text("Override `Equals` and `GetHashCode`, or use a `record`.", "`Equals` আর `GetHashCode` override করুন, নয়তো `record` নিন।"),
              text("The compiler warns when only `Equals` is there.", "শুধু `Equals` থাকলে compiler warning দেয়।"),
            ],
            [
              text("Python", "Python"),
              text("Define `__eq__` and `__hash__`, or use `@dataclass(frozen=True)`.", "`__eq__` আর `__hash__` লিখুন, নয়তো `@dataclass(frozen=True)` নিন।"),
              text("With only `__eq__`, using it as a key raises a `TypeError`.", "শুধু `__eq__` থাকলে key বানাতে গেলেই `TypeError`।"),
            ],
            [
              text("JavaScript, TypeScript", "JavaScript, TypeScript"),
              text("Build a string key, such as `\"2-3\"`.", "একটি string key বানিয়ে নিন, যেমন `\"2-3\"`।"),
              text("A `Map` compares objects by identity, and you cannot change that.", "`Map` object মেলায় identity দেখে, সেটি বদলানোর উপায় নেই।"),
            ],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("A record is only as fixed as its parts", "Record-ও ততটাই স্থির, যতটা তার ভেতরের জিনিস"),
          text: text(
            "If a record holds a list, its hash is calculated from that list. Someone who adds an element to the list has changed your key. Keep keys small and made of numbers, strings and other immutable values.",
            "Record-এর ভেতরে list থাকলে hash-ও হিসাব হয় ওই list থেকে। কেউ list-এ একটি element যোগ করল মানে আপনার key-ই বদলে দিল। Key ছোট রাখুন, আর বানান সংখ্যা, string বা এ রকম immutable মান দিয়ে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Identity: the same object. Equality: the same value, as the class defines it.",
      "Identity মানে একই object। Equality মানে একই মান, আর সংজ্ঞাটি class-এর হাতে।",
    ),
    text(
      "Equal objects must have equal hash codes, so `hashCode` may use only fields that `equals` compares.",
      "সমান object-এর hash code সমান হতেই হবে। তাই `equals` যে field মেলায় না, `hashCode`-এও তা রাখবেন না।",
    ),
    text(
      "If a key changes inside the map, the entry is still there but lookups no longer find it.",
      "Map-এর ভেতরে key বদলে গেলে entry থাকে ঠিকই, কিন্তু খুঁজে আর পাওয়া যায় না।",
    ),
    text(
      "Prefer an immutable value type and let the language generate both methods.",
      "Immutable value type নিন, method দুটি ভাষাকেই বানাতে দিন।",
    ),
  ],
  references: cite("java-object-class", "oracle-collections-hash", "py-datamodel", "mdn-map", "ms-value-equality"),
};
