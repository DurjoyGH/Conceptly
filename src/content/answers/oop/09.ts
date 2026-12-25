import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { classes, frame, text, trace, type NamedMarks } from "../builders";

/** Two callers above, a subclass below. `+`, `#` and `-` are the UML signs for public, protected and private. */
const design = (members: { fields: string[]; methods: string[] }, marks: NamedMarks): PanelInput[] => [
  classes(
    {
      checkout: { name: "Checkout", at: [0, 0] },
      report: { name: "TaxReport", at: [1, 0] },
      prices: { name: "Prices", at: [0.5, 1], ...members },
      member: { name: "MemberPrices", at: [0.5, 2], methods: ["#discount(net)"] },
    },
    ["checkout depends prices", "report depends prices", "member inherits prices"],
    marks,
  ),
];

const NARROW = { fields: ["-taxPercent"], methods: ["+total(net)", "#discount(net)", "-tax(net)"] };
const RENAMED = { fields: ["-taxTable"], methods: ["+total(net)", "#discount(net)", "-tax(net)"] };
const WIDENED = { fields: ["-taxTable"], methods: ["+total(net)", "+tax(net)", "#discount(net)"] };
const OPEN = { fields: ["+taxPercent"], methods: ["+total(net)", "+tax(net)", "#discount(net)"] };
const CHANGED_HOOK = { fields: ["-taxPercent"], methods: ["+total(net)", "#discount(cart)", "-tax(net)"] };

const changing = trace(
  text("What a change costs at each level", "কোন level-এ বদলের খরচ কত"),
  {
    active: text("Changed in this step", "এই ধাপে বদলাল"),
    window: text("In use from outside the class", "Class-এর বাইরে থেকে ব্যবহার হচ্ছে"),
    muted: text("Out of reach for outside code", "বাইরের code-এর নাগালের বাইরে"),
    done: text("Still works, untouched", "হাত না দিয়েই ঠিকঠাক চলছে"),
    warn: text("Stops compiling", "আর compile হয় না"),
  },
  [
    {
      id: "private-first",
      label: text("Start private", "শুরু private দিয়ে"),
      frames: [
        frame(
          text("Callers see one method", "Caller দেখে একটিই method"),
          text(
            "`Checkout` and `TaxReport` can use only `total`. How tax is stored and calculated is nobody else's business.",
            "`Checkout` আর `TaxReport` ব্যবহার করতে পারে শুধু `total`। Tax কোথায় থাকে, কীভাবে হিসাব হয়, সে খবর বাইরের কারও দরকার নেই।",
          ),
          design(NARROW, { window: ["prices.+total(net)", "checkout>prices", "report>prices"], muted: ["prices.-taxPercent", "prices.-tax(net)"] }),
        ),
        frame(
          text("The inside changes freely", "ভেতরটা নিশ্চিন্তে বদলানো যায়"),
          text(
            "One tax rate becomes a table of rates. The field was private, so every line that used it is inside `Prices`.",
            "একটি tax rate-এর জায়গায় এলো rate-এর table। Field-টি private ছিল, তাই যত লাইনে এটি ব্যবহার হয়েছে, সব `Prices`-এর ভেতরেই।",
          ),
          design(RENAMED, { active: ["prices.-taxTable", "prices.-tax(net)"], done: ["checkout", "report", "member"] }),
        ),
        frame(
          text("Later, one member goes public", "পরে একটি member public হলো"),
          text(
            "`TaxReport` turns out to need the tax alone. Making `tax` public adds a possibility, and no existing line has to change.",
            "দেখা গেল `TaxReport`-এর আলাদা করে tax-এর অঙ্কটি লাগে। `tax` public করলে নতুন সুযোগ বাড়ে, পুরোনো কোনো লাইনে হাত দিতে হয় না।",
          ),
          design(WIDENED, { active: ["prices.+tax(net)", "report"], done: ["checkout", "member"] }),
          "success",
        ),
      ],
    },
    {
      id: "public-first",
      label: text("Start public", "শুরু public দিয়ে"),
      frames: [
        frame(
          text("Everything is open, so it gets used", "সব খোলা, তাই সবাই ব্যবহার করে"),
          text(
            "`taxPercent` is public. Both callers read it and do their own arithmetic. No one asked whether that was intended.",
            "`taxPercent` public। দুই caller-ই সেটি পড়ে নিজের মতো হিসাব কষছে। এমনটা হওয়ার কথা ছিল কি না, কেউ জিজ্ঞেস করেনি।",
          ),
          design(OPEN, { window: ["checkout", "report", "checkout>prices", "report>prices", "prices.+taxPercent"] }),
        ),
        frame(
          text("Taking it back breaks the callers", "ফিরিয়ে নিতে গেলে caller ভাঙে"),
          text(
            "Rates now differ by product, so the field must go. Both callers stop compiling. In a published library you cannot even see who they are.",
            "এখন পণ্যভেদে rate আলাদা, field-টি আর রাখা চলে না। সরাতেই দুই caller-এর compile আটকে গেল। Library publish করা থাকলে caller কারা, তা জানারও উপায় নেই।",
          ),
          design(WIDENED, { active: ["prices.-taxTable"], warn: ["checkout", "report", "checkout>prices", "report>prices"] }),
          "error",
        ),
      ],
    },
    {
      id: "protected",
      label: text("Change something protected", "Protected কিছু বদলানো"),
      frames: [
        frame(
          text("A step left open for subclasses", "Subclass-এর জন্য খোলা একটি ধাপ"),
          text(
            "`discount` is protected. `MemberPrices` overrides it, while `Checkout` and `TaxReport` cannot call it.",
            "`discount` protected। `MemberPrices` এটি override করেছে, কিন্তু `Checkout` বা `TaxReport` একে call করতে পারে না।",
          ),
          design(NARROW, { window: ["member", "member>prices", "prices.#discount(net)"] }),
        ),
        frame(
          text("Subclasses are callers too", "Subclass-ও একরকম caller"),
          text(
            "The parameter becomes a cart. No public method changed, yet `MemberPrices` no longer compiles. Anyone may have written more subclasses.",
            "Parameter বদলে হলো cart। কোনো public method বদলায়নি, তবু `MemberPrices` আর compile হয় না। এমন subclass আরও কেউ লিখে রেখেছে কি না, কে জানে।",
          ),
          design(CHANGED_HOOK, { active: ["prices.#discount(cart)"], warn: ["member", "member>prices"], done: ["checkout", "report"] }),
          "error",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Access levels say who may use a member, and so who you have made a promise to. Public is for every caller, protected is mainly for subclasses, and private is for the class itself. For a new field or method I start with private and widen only when a real need appears. The reason is that the two directions do not cost the same. Making a private member public later almost never breaks anyone, but making a public one private can break every piece of code that already uses it. I treat protected as part of the contract too, because subclasses I have never seen may depend on it.",
    "কোন member কারা ব্যবহার করতে পারবে, access level সেটিই বলে। আর তাতেই ঠিক হয়ে যায়, আপনি কাদের কথা দিয়ে রাখলেন। Public সব caller-এর জন্য, protected মূলত subclass-এর জন্য, আর private কেবল class-এর নিজের জন্য। নতুন field বা method আমি private দিয়ে শুরু করি, সত্যিকারের দরকার পড়লে তবেই খুলি। কারণ দুই দিকের খরচ সমান নয়। Private জিনিস পরে public করলে প্রায় কখনোই কারও কিছু ভাঙে না। কিন্তু public জিনিস private করলে যারা আগে থেকে ব্যবহার করছে, তাদের সবার code ভাঙতে পারে। Protected-কেও আমি চুক্তির অংশ ধরি, কারণ এমন subclass-ও এর ওপর ভরসা করে থাকতে পারে যা আমি কখনও দেখিনি।",
  ),
  sections: [
    {
      id: "who-may-use-it",
      title: text("Three levels, three audiences", "তিনটি level, তিন রকম ব্যবহারকারী"),
      blocks: [
        {
          type: "code",
          language: "cpp",
          title: text("Every member has a reason for its level", "প্রতিটি member-এর level-এর পেছনে কারণ আছে"),
          code: `class Prices {
public:
    virtual ~Prices() = default;

    // For callers: the reason this class exists.
    long total(long net) const { return net - discount(net) + tax(net); }

protected:
    // For subclasses: the one step they may replace.
    virtual long discount(long /*net*/) const { return 0; }

private:
    // For this class only: free to change on any day.
    long tax(long net) const { return net * taxPercent / 100; }
    long taxPercent = 15;
};

class MemberPrices : public Prices {
protected:
    long discount(long net) const override { return net / 10; }
};`,
        },
        {
          type: "list",
          items: [
            text(
              "**Public** is what the class is for. Keep it small, because every public member is something you have to keep working.",
              "**Public** হলো class-টি যে কাজের জন্য আছে, সেটুকু। এটি ছোট রাখুন, কারণ public মানেই তা চালু রাখার দায় আপনার।",
            ),
            text(
              "**Protected** is a second public interface, meant for people who write subclasses. A protected method can be a clean way to let them change one step. A protected field that can be modified is a bad idea: any subclass can put it into a state the parent never expected.",
              "**Protected** আসলে দ্বিতীয় একটি public interface, যাঁরা subclass লেখেন তাঁদের জন্য। একটি ধাপ বদলাতে দেওয়ার জন্য protected method বেশ পরিষ্কার উপায়। কিন্তু বদলানো যায় এমন protected field ভালো নয়: যেকোনো subclass তাকে এমন অবস্থায় নিয়ে যেতে পারে, যা parent কল্পনাও করেনি।",
            ),
            text(
              "**Private** is everything else: stored data, helper methods, half-finished ideas.",
              "**Private** হলো বাকি সব: জমা রাখা data, সাহায্যকারী method, এখনও পাকা না হওয়া ভাবনা।",
            ),
          ],
        },
      ],
    },
    {
      id: "default",
      title: text("Why private is the better default", "শুরুতে private কেন ভালো"),
      blocks: [
        changing,
        {
          type: "text",
          text: text(
            "So being wrong with private costs one small edit on the day somebody needs the member. (The rare exception is a subclass that already has a method with the same name.) Being wrong with public costs a search through all callers, and in a library a new major version. When you do not know yet, choose the mistake that is cheap to fix.",
            "Private দিয়ে ভুল করলে খরচ সামান্য: যেদিন কারও দরকার হবে, সেদিন এক শব্দ বদলানো। (কদাচিৎ ঝামেলা হয়, যদি কোনো subclass-এ আগে থেকেই একই নামের method থাকে।) Public দিয়ে ভুল করলে সব caller খুঁজে বের করতে হয়, আর library হলে ছাড়তে হয় নতুন major version। এখনও নিশ্চিত না হলে সেই ভুলটিই বেছে নিন, যা শোধরানো সস্তা।",
          ),
        },
        {
          type: "text",
          text: text(
            "When something does need to be opened, take the smallest step that works, and ask first whether the caller really needs the data or an answer. `TaxReport` needed `tax(net)`, not the tax table.",
            "কিছু খুলতেই হলে যতটুকুতে কাজ চলে ততটুকুই খুলুন। তার আগে দেখুন, caller-এর কি সত্যিই data দরকার, নাকি একটি উত্তর? `TaxReport`-এর লেগেছিল `tax(net)`, পুরো tax table নয়।",
          ),
        },
        {
          type: "heading",
          text: text("When I would not use private", "যখন private নেব না"),
        },
        {
          type: "list",
          items: [
            text(
              "The method is the reason the class exists, such as `total`. It is public from the start.",
              "Method-টির জন্যই class, যেমন `total`। এটি শুরু থেকেই public।",
            ),
            text(
              "The type only carries values and has no rule to protect, such as a point with `x` and `y`. A C++ `struct` with public fields is honest and simple.",
              "Type-টি শুধু কিছু মান রাখে, আগলে রাখার মতো নিয়ম নেই, যেমন `x` আর `y` নিয়ে একটি point। Public field-ওয়ালা একটি C++ `struct` এখানে সোজাসাপটা সমাধান।",
            ),
            text(
              "Constants that never change can be public.",
              "যে constant কখনও বদলায় না, তা public হতে পারে।",
            ),
            text(
              "A test wants to reach a private method. This is not a good reason to open it. Test it through the public methods, and if that is hard, the method may belong in a class of its own.",
              "Test থেকে একটি private method ধরতে চাইছেন? খুলে দেওয়ার জন্য এটি ভালো কারণ নয়। Public method দিয়েই test করুন। তাতে কষ্ট হলে হয়তো method-টির জায়গা আলাদা একটি class-এ।",
            ),
          ],
        },
      ],
    },
    {
      id: "languages",
      title: text("The same words, different rules", "শব্দ একই, নিয়ম আলাদা"),
      blocks: [
        {
          type: "table",
          caption: text("Members of a class in five languages", "পাঁচ ভাষায় class-এর member"),
          headers: [
            text("Language", "ভাষা"),
            text("If you write nothing", "কিছু না লিখলে"),
            text("What protected means", "Protected মানে"),
            text("Worth knowing", "জেনে রাখুন"),
          ],
          rows: [
            [
              text("Java", "Java"),
              text("Package-private: the same package only", "Package-private: শুধু একই package"),
              text("Subclasses and the whole package", "Subclass, সঙ্গে পুরো package"),
              text("So protected is wider than the default. Write `private` yourself.", "মানে protected এখানে default-এর চেয়েও খোলা। `private` নিজে লিখতে হয়।"),
            ],
            [
              text("C++", "C++"),
              text("Private in a `class`, public in a `struct`", "`class`-এ private, `struct`-এ public"),
              text("Derived classes only", "শুধু derived class"),
              text("A `friend` can use private members. There is no package level.", "`friend` ঘোষণা করলে সে private member-ও ব্যবহার করতে পারে। Package বলে কোনো level নেই।"),
            ],
            [
              text("C#", "C#"),
              text("Private", "Private"),
              text("Derived classes only", "শুধু derived class"),
              text("`internal` means the same assembly. `protected internal` allows either one.", "`internal` মানে একই assembly। `protected internal` হলে দুটির যেকোনো একটি হলেই চলে।"),
            ],
            [
              text("TypeScript", "TypeScript"),
              text("Public", "Public"),
              text("Subclasses only", "শুধু subclass"),
              text("Checked by the compiler only. A `#name` field is private at runtime too.", "যাচাই করে শুধু compiler। `#name` field runtime-এও private।"),
            ],
            [
              text("Python", "Python"),
              text("Public", "Public"),
              text("No such level", "এমন কোনো level নেই"),
              text("`_name` is a request to stay away. `__name` is renamed to avoid clashes in subclasses, not locked.", "`_name` মানে দূরে থাকার অনুরোধ। `__name`-এর নাম বদলে দেওয়া হয় subclass-এর সঙ্গে নামের সংঘর্ষ এড়াতে, আটকে রাখতে নয়।"),
            ],
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("Private belongs to the class, not to the object", "Private-এর সীমানা class, object নয়"),
          text: text(
            "In Java, C++, C# and TypeScript, one `Prices` object may read the private fields of another `Prices` object. That is why an `equals` method can compare private fields directly. The keyword protects against other code, not against other objects.",
            "Java, C++, C# আর TypeScript-এ একটি `Prices` object আরেকটি `Prices` object-এর private field পড়তে পারে। `equals` method যে সরাসরি private field মেলাতে পারে, তা এই কারণেই। Keyword-টি আড়াল করে অন্য class-এর code থেকে, অন্য object থেকে নয়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "An access level is a promise to an audience: everyone, subclasses, or nobody but you.",
      "Access level মানে কাউকে কথা দেওয়া: সবাইকে, subclass-কে, কিংবা নিজেকে ছাড়া আর কাউকে নয়।",
    ),
    text(
      "Start private. Opening later is easy, closing later breaks code.",
      "শুরু করুন private দিয়ে। পরে খোলা সহজ, পরে বন্ধ করতে গেলে code ভাঙে।",
    ),
    text(
      "Protected members are part of the contract. Prefer protected methods, avoid protected fields that can change.",
      "Protected member-ও চুক্তির অংশ। দরকার হলে protected method দিন, বদলানো যায় এমন protected field এড়িয়ে চলুন।",
    ),
    text(
      "Know the default of your language. In Java, no keyword is not private.",
      "নিজের ভাষার default জেনে রাখুন। Java-তে কিছু না লেখা মানে private নয়।",
    ),
  ],
  references: cite("java-access", "ms-access-modifiers", "cpp-access", "cpp-core-guidelines", "py-classes", "ts-classes"),
};
