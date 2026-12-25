import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import { cite } from "../../sources";
import { frame, objects, stack, text, trace, type NamedMarks } from "../builders";

type Shown = string | LocalizedText;

interface Moment {
  /** Constructors and methods that have started and not returned, oldest first. */
  running: string[];
  type?: Shown;
  title: Shown;
  userName: Shown;
}

/** The newest call is the one that is running, so it is always marked. */
function moment({ running, type = "ProfileScreen", title, userName }: Moment, marks: NamedMarks) {
  return [
    stack(text("Calls in progress", "যে call-গুলো চলছে"), running, { active: [running.length - 1] }),
    objects(
      {
        variables: [{ name: "this", to: "screen" }],
        objects: [
          {
            id: "screen",
            type,
            fields: [
              { name: "title", value: title },
              { name: "userName", value: userName },
            ],
          },
        ],
      },
      marks,
    ),
  ];
}

const DERIVED = "ProfileScreen()";
const BASE = "Screen()";
const HOOK = "buildTitle()";
const NOT_BUILT = text("not built yet", "এখনও তৈরি হয়নি");
const ONLY_BASE = text("Screen (so far)", "Screen (এ পর্যন্ত)");

const creating = trace(
  text("What happens inside new ProfileScreen(\"Rima\")", "new ProfileScreen(\"Rima\")-এর ভেতরে যা ঘটে"),
  {
    active: text("Running, or written in this step", "এখন চলছে, বা এই ধাপে মান বসল"),
    window: text("Read in this step", "এই ধাপে পড়া হচ্ছে"),
    done: text("Correct and final", "ঠিকঠাক, আর বদলাবে না"),
    warn: text("Wrong value", "ভুল মান"),
  },
  [
    {
      id: "java",
      label: text("Java: too early", "Java: সময়ের আগেই"),
      frames: [
        frame(
          text("Memory first, values later", "আগে memory, মান পরে"),
          text(
            "Java reserves room for the whole object, including the fields of the subclass. Every field starts with its default, which is null here.",
            "Java পুরো object-এর জায়গা একবারেই নেয়, subclass-এর field-সহ। শুরুতে প্রতিটি field-এ থাকে default মান, এখানে null।",
          ),
          moment({ running: [DERIVED], title: "null", userName: "null" }, { active: ["screen"] }),
        ),
        frame(
          text("The base constructor goes first", "আগে চলে base constructor"),
          text(
            "Before its own body, `ProfileScreen` calls the constructor of `Screen`. The line that stores the name has to wait.",
            "`ProfileScreen` নিজের body-তে ঢোকার আগে `Screen`-এর constructor call করে। নাম রাখার লাইনটি তাই অপেক্ষায়।",
          ),
          moment({ running: [DERIVED, BASE], title: "null", userName: "null" }, {}),
        ),
        frame(
          text("The override is called", "Override-টি call হলো"),
          text(
            "`Screen` calls `buildTitle()`. The object is already a `ProfileScreen`, so Java runs the subclass version, which reads `userName`. It is still null.",
            "`Screen` call করল `buildTitle()`। Java-র চোখে object-টি এখনই একটি `ProfileScreen`, তাই চলল subclass-এর version। সেটি পড়তে গেল `userName`, যেখানে এখনও null।",
          ),
          moment({ running: [DERIVED, BASE, HOOK], title: "null", userName: "null" }, { window: ["screen.userName"] }),
        ),
        frame(
          text("A wrong title is stored", "ভুল title জমা হলো"),
          text(
            "The method returns “Profile of null”, and the base stores it. No exception, no warning.",
            "Method ফেরত দিল “Profile of null”, base সেটিই রেখে দিল। কোনো exception নেই, warning-ও নেই।",
          ),
          moment({ running: [DERIVED, BASE], title: '"Profile of null"', userName: "null" }, { warn: ["screen.title"] }),
        ),
        frame(
          text("The name arrives too late", "নাম এলো, তবে দেরিতে"),
          text(
            "Now the body of `ProfileScreen` runs and sets the name. The title was computed earlier and stays wrong for the life of the object.",
            "এবার চলল `ProfileScreen`-এর body, নামও বসল। কিন্তু title বানানো হয়ে গেছে আগেই। Object যতদিন থাকবে, ভুলটিও থাকবে।",
          ),
          moment(
            { running: [DERIVED], title: '"Profile of null"', userName: '"Rima"' },
            { active: ["screen.userName"], warn: ["screen.title"] },
          ),
          "error",
        ),
      ],
    },
    {
      id: "cpp",
      label: text("C++: base version", "C++: base version"),
      frames: [
        frame(
          text("So far it is only a Screen", "এখন পর্যন্ত শুধুই Screen"),
          text(
            "C++ also builds the base part first. Until that is finished, the object counts as a `Screen`, and `userName` has not been constructed.",
            "C++-ও আগে base অংশটি বানায়। সেটি শেষ না হওয়া পর্যন্ত object-টিকে ধরা হয় `Screen` হিসেবে। `userName` তখনও তৈরিই হয়নি।",
          ),
          moment({ running: [DERIVED, BASE], type: ONLY_BASE, title: '""', userName: NOT_BUILT }, { active: ["screen"] }),
        ),
        frame(
          text("The override is ignored", "Override-কে ডাকা হলো না"),
          text(
            "The virtual call goes to `Screen::buildTitle`. That is safe, because the derived version would touch a string that does not exist yet.",
            "Virtual call গেল `Screen::buildTitle`-এ। এতে অন্তত বিপদ নেই, কারণ derived version এমন একটি string-এ হাত দিত যেটি এখনও তৈরিই হয়নি।",
          ),
          moment({ running: [DERIVED, BASE, HOOK], type: ONLY_BASE, title: '""', userName: NOT_BUILT }, {}),
        ),
        frame(
          text("Safe, but still not what you meant", "নিরাপদ, তবে যা চেয়েছিলেন তা নয়"),
          text(
            "The object becomes a `ProfileScreen` only after the base is done. Its title is “Untitled”, and your override was skipped without a word.",
            "Base-এর কাজ শেষ হলে তবেই object-টি `ProfileScreen` হলো। Title কিন্তু “Untitled”। আপনার override যে বাদ পড়ল, কেউ জানালও না।",
          ),
          moment(
            { running: [DERIVED], title: '"Untitled"', userName: '"Rima"' },
            { active: ["screen.userName"], warn: ["screen.title"] },
          ),
          "error",
        ),
      ],
    },
    {
      id: "redesigned",
      label: text("Redesigned", "নতুন design"),
      frames: [
        frame(
          text("The subclass prepares the title", "Title বানায় subclass নিজেই"),
          text(
            "The title is built from the constructor parameter, not from a field. It is ready before the base constructor starts.",
            "Title তৈরি হচ্ছে constructor-এর parameter থেকে, field থেকে নয়। তাই base constructor শুরুর আগেই সেটি তৈরি।",
          ),
          moment({ running: [DERIVED], title: "null", userName: "null" }, {}),
        ),
        frame(
          text("The base only stores it", "Base শুধু রেখে দেয়"),
          text(
            "`Screen` receives a finished value. It calls nothing that a subclass could replace, so the order of construction no longer matters.",
            "`Screen` হাতে পায় তৈরি একটি মান। Subclass বদলে দিতে পারে এমন কিছুই সে call করে না। কোন constructor আগে চলল, তাতে আর কিছু যায় আসে না।",
          ),
          moment({ running: [DERIVED, BASE], title: '"Profile of Rima"', userName: "null" }, { active: ["screen.title"] }),
        ),
        frame(
          text("Every field is right", "সব field ঠিক"),
          text(
            "The body of `ProfileScreen` stores the name. When `new` returns, the object is complete and consistent.",
            "`ProfileScreen`-এর body নামটি রাখল। `new` যখন object ফেরত দিচ্ছে, তখন সেটি সম্পূর্ণ, কোথাও গরমিল নেই।",
          ),
          moment(
            { running: [DERIVED], title: '"Profile of Rima"', userName: '"Rima"' },
            { active: ["screen.userName"], done: ["screen.title"] },
          ),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "The base constructor runs before the subclass constructor. In Java and C#, a call from it to an overridden method runs the subclass version, at a moment when the subclass constructor has not yet set its fields. The method may read null and crash, or worse, store a wrong value quietly. C++ avoids that by running the base version instead, so the override is ignored, and a call to a pure virtual function there is undefined behavior. The cure is that a constructor never calls anything a subclass can replace. Let the subclass pass the finished value up, make the method private or final, or run the overridable step after construction, from a factory method.",
    "Base constructor চলে subclass-এর constructor-এর আগে। Java আর C#-এ সেখান থেকে override করা method call করলে subclass-এর version-ই চলে, অথচ subclass-এর constructor তখনও নিজের field-এ মান বসায়নি। Method-টি null পেয়ে crash করতে পারে। আরও খারাপ হলো, চুপচাপ একটি ভুল মান রেখে দেওয়া। C++ এটি এড়ায় base version চালিয়ে, ফলে override-টি চলেই না, আর সেখানে pure virtual function call করলে তা undefined behavior। সমাধান হলো, subclass বদলে দিতে পারে এমন কিছুই constructor থেকে call না করা। তৈরি মানটি subclass-ই উপরে পাঠাক, অথবা method-টি private বা final করুন, নয়তো override করা যায় এমন ধাপটি object তৈরির পরে চালান, factory method থেকে।",
  ),
  sections: [
    {
      id: "problem",
      title: text("An innocent base class", "দেখতে নিরীহ একটি base class"),
      blocks: [
        {
          type: "text",
          text: text(
            "The author of `Screen` wants every screen to have a title and lets subclasses decide what it is. Each class looks correct on its own:",
            "`Screen` যিনি লিখেছেন, তিনি চান প্রতিটি screen-এর একটি title থাকুক, আর সেটি কী হবে তা ঠিক করুক subclass। আলাদা করে দেখলে দুটি class-ই ঠিক মনে হয়:",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("The constructor calls a method that can be overridden", "Constructor এমন method call করছে যা override করা যায়"),
          code: `class Screen {
    private final String title;

    Screen() { title = buildTitle(); }       // the mistake

    protected String buildTitle() { return "Untitled"; }
    String title() { return title; }
}

class ProfileScreen extends Screen {
    private final String userName;

    ProfileScreen(String userName) {
        // super() is called here, before the next line
        this.userName = userName;
    }

    @Override
    protected String buildTitle() { return "Profile of " + userName; }
}

class ScreenDemo {
    public static void main(String[] args) {
        Screen screen = new ProfileScreen("Rima");
        System.out.println(screen.title()); // Profile of null
    }
}`,
        },
        creating,
      ],
    },
    {
      id: "symptoms",
      title: text("What can go wrong", "কী কী ভুল হতে পারে"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**A quiet wrong value**, as above. Even `final` does not help: the field is read before its only assignment.",
              "**চুপচাপ ভুল মান**, উপরে যেমন হলো। `final` লিখেও লাভ নেই, কারণ একমাত্র মানটি বসার আগেই field পড়া হয়ে যাচ্ছে।",
            ),
            text(
              "**A crash in an odd place.** If the override adds to `tabs`, a list declared in the subclass, Java throws a `NullPointerException` from inside `new`.",
              "**অদ্ভুত জায়গায় crash।** Override যদি subclass-এর `tabs` নামের list-এ কিছু যোগ করতে যায়, Java `new`-এর ভেতর থেকেই `NullPointerException` throw করে।",
            ),
            text(
              "**Work that disappears.** If the override sets a field declared as `int calls = 0`, that initializer runs afterwards and wipes the value.",
              "**করা কাজ মুছে যাওয়া।** Override যদি `int calls = 0` হিসেবে declare করা field-এ মান বসায়, পরে ওই initializer চলে মানটি মুছে দেয়।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "The person who hits the bug is usually the author of the subclass, and their code is fine. That is why the repair belongs in the base class. The details depend on the language:",
            "Bug-টি সাধারণত চোখে পড়ে subclass-এর লেখকের, অথচ তার code-এ কোনো ভুল নেই। তাই সারাতে হবে base class-কেই। খুঁটিনাটি একেক ভাষায় একেক রকম:",
          ),
        },
        {
          type: "table",
          caption: text("A call to an overridden method from the base constructor", "Base constructor থেকে override করা method call করলে"),
          headers: [
            text("Language", "ভাষা"),
            text("Which version runs", "কোন version চলে"),
            text("What the subclass fields hold", "Subclass-এর field-এ তখন কী থাকে"),
          ],
          rows: [
            [
              text("Java", "Java"),
              text("The subclass version", "Subclass-এর version"),
              text("Default values. Initializers run after the base constructor.", "Default মান। Initializer চলে base constructor-এর পরে।"),
            ],
            [
              text("C#", "C#"),
              text("The subclass version", "Subclass-এর version"),
              text(
                "Field initializers have already run. Values set in the constructor body are missing.",
                "Field initializer আগেই চলে গেছে। কিন্তু constructor-এর body-তে যা বসার কথা, তা নেই।",
              ),
            ],
            [
              text("C++", "C++"),
              text("The base version. If it is pure virtual, undefined behavior.", "Base version। সেটি pure virtual হলে undefined behavior।"),
              text("They have not been constructed.", "Field-গুলো তখনও তৈরিই হয়নি।"),
            ],
            [
              text("TypeScript", "TypeScript"),
              text("The subclass version", "Subclass-এর version"),
              text("`undefined`, and the strict compiler does not object.", "`undefined`, strict mode-এও compiler আপত্তি করে না।"),
            ],
            [
              text("Python", "Python"),
              text("The subclass version", "Subclass-এর version"),
              text(
                "Attributes set after `super().__init__()` do not exist, so reading one raises `AttributeError`.",
                "`super().__init__()`-এর পরে বসানো attribute তখনও নেই, পড়তে গেলে `AttributeError`।",
              ),
            ],
          ],
        },
      ],
    },
    {
      id: "redesign",
      title: text("Removing the risk", "ঝুঁকিটা সরাবেন যেভাবে"),
      blocks: [
        {
          type: "text",
          text: text(
            "First ask what the base really needs. Here it needs a string, not a method. So the subclass should hand over the string:",
            "আগে ভাবুন, base-এর আসলে কী দরকার। এখানে দরকার একটি string, কোনো method নয়। তাহলে subclass string-টিই দিয়ে দিক:",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("Pass the value up", "মানটি উপরে পাঠিয়ে দিন"),
          code: `abstract class Screen {
    private final String title;

    protected Screen(String title) { this.title = title; }
    final String title() { return title; }
}

final class ProfileScreen extends Screen {
    private final String userName;

    ProfileScreen(String userName) {
        super("Profile of " + userName); // uses the parameter, not the field
        this.userName = userName;
    }

    String userName() { return userName; }
}`,
        },
        {
          type: "text",
          text: text(
            "The rule is now visible in the signature: you cannot write a subclass without supplying a title. When a plain value is not enough, choose by the reason the method existed:",
            "নিয়মটি এখন constructor-এর signature-এই লেখা: title না দিয়ে subclass লেখাই যাবে না। শুধু একটি মানে কাজ না হলে দেখুন method-টি কেন ছিল, সেই অনুযায়ী বাছুন:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Nobody needs to vary it:** make the method `private` or `final`. Check what it calls in turn, because a private method that calls an overridable one has the same problem.",
              "**কারও বদলানোর দরকার নেই:** method-টি `private` বা `final` করে দিন। সেটি আবার কাকে call করে, তা-ও দেখুন। Private method-এর ভেতর থেকে override করা যায় এমন method call হলে সমস্যা একই থেকে যায়।",
            ),
            text(
              "**The value can wait:** do not store it. Let `title()` call `buildTitle()` when someone asks, which is after construction.",
              "**মানটি পরে হলেও চলে:** রেখে দেওয়ার দরকার নেই। কেউ চাইলে তখন `title()` থেকে `buildTitle()` call করুন। ততক্ষণে object পুরো তৈরি।",
            ),
            text(
              "**The subclass must act once at the start,** for example to register itself: make the constructor protected and give callers a factory method. It creates the object, then calls the overridable step on the finished object.",
              "**শুরুতে subclass-কে একবার কিছু করতেই হবে,** যেমন নিজেকে register করা: constructor-টি protected করে caller-কে দিন একটি factory method। সে আগে object বানাবে, তারপর তৈরি object-এ override করা যায় এমন ধাপটি চালাবে।",
            ),
            text(
              "**The behavior is a topic of its own:** use composition. Pass a complete helper object, such as a `TitleSource`, into `Screen`. It was built earlier, so calling it from the constructor is safe, and the subclass may not be needed at all.",
              "**আচরণটি নিজেই আলাদা একটি বিষয়:** composition নিন। `Screen`-কে দিন পুরোপুরি তৈরি একটি helper object, যেমন `TitleSource`। সেটি আগেই বানানো, তাই constructor থেকে call করলেও ভয় নেই। হয়তো subclass-ই আর লাগবে না।",
            ),
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("Tools, and a change in Java 25", "যেসব tool ধরিয়ে দেয়, আর Java 25-এর একটি বদল"),
          text: text(
            "`javac -Xlint:this-escape` (JDK 21 and later) warns about public classes that do this, and .NET has rule CA2214. Since Java 25, a constructor may set its own fields before calling `super(...)`, which also repairs `ProfileScreen`. It relies on every subclass author remembering, so repair the base class anyway.",
            "JDK 21 থেকে `javac -Xlint:this-escape` দিলে public class-এর এমন ভুলে warning আসে, .NET-এ আছে CA2214 নামের নিয়ম। Java 25 থেকে constructor নিজের field-এ মান বসাতে পারে `super(...)` call করার আগেই, তাতেও `ProfileScreen` ঠিক হয়ে যায়। তবে সেটি প্রতিটি subclass-এর লেখককে মনে রাখতে হয়। তাই এই সুবিধা থাকলেও base class-টিই ঠিক করুন।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Construction goes from base to subclass, so the subclass part is not ready while the base constructor runs.",
      "Object তৈরি হয় base থেকে subclass-এর দিকে। তাই base constructor চলার সময় subclass-এর অংশ তৈরি থাকে না।",
    ),
    text(
      "Java and C# run the override too early. C++ runs the base version. Neither is what you meant.",
      "Java আর C# override চালায় সময়ের আগে, C++ চালায় base version। আপনি যা চেয়েছিলেন, কোনোটিই তা নয়।",
    ),
    text(
      "From a constructor, call only what no subclass can replace.",
      "Constructor থেকে শুধু সেটুকুই call করুন, যা কোনো subclass বদলাতে পারে না।",
    ),
    text(
      "Prefer passing a finished value up. Use a factory method when an overridable step must run once at the start.",
      "তৈরি মান উপরে পাঠানোই প্রথম পছন্দ। শুরুতে একবার override করা যায় এমন ধাপ চালাতেই হলে factory method নিন।",
    ),
  ],
  references: cite("jls-execution", "ms-constructor-design", "cpp-core-guidelines", "cpp-faq-virtual", "java-final", "cs-spec-classes", "ms-ca2214", "jep-513"),
};
