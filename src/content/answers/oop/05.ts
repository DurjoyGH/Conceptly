import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { array, classes, frame, text, trace, type ClassSpecs, type NamedMarks } from "../builders";

const FLEET: ClassSpecs = {
  garage: { name: "Garage", at: [0, 0], methods: ["checkIn(vehicle)"] },
  vehicle: { name: "Vehicle", at: [1, 0], fields: ["-plate", "-km"], methods: ["drive(km)", "odometer()"] },
  truck: { name: "Truck", at: [1, 1], fields: ["-cargoKg"], methods: ["load(kg)"] },
};
const fleet = (marks: NamedMarks) => [classes(FLEET, ["garage depends vehicle", "truck inherits vehicle"], marks)];

const INHERITED: ClassSpecs = {
  parent: { name: "Vector", at: [0, 0], methods: ["add(index, x)", "remove(index)", "get(index)"] },
  child: { name: "Stack", at: [0, 1], methods: ["push(x)", "pop()"] },
};
const COMPOSED: ClassSpecs = {
  child: { name: "TaskStack", at: [0, 0], fields: ["-items"], methods: ["push(x)", "pop()"] },
  parent: { name: "ArrayDeque", at: [0, 1], methods: ["push(x)", "pop()", text("and more", "আরও অনেক কিছু")] },
};

/** The class diagram next to the items it currently holds. The last cell is the top of the stack. */
function stackFrame(items: readonly string[], marks: NamedMarks, bad?: string, redesigned = false): PanelInput[] {
  const panel = redesigned
    ? classes(COMPOSED, ["child composition parent"], marks)
    : classes(INHERITED, ["child inherits parent"], marks);
  return [
    panel,
    array(items, {
      label: text("Items, top on the right", "ভেতরের item, ডানেরটি সবার উপরে"),
      ids: items,
      showIndex: false,
      marks: { warn: bad ? [items.indexOf(bad)] : [] },
    }),
  ];
}

const afterPushes = ["A", "B"];
const afterInsert = ["C", ...afterPushes];
const afterPop = afterInsert.slice(0, -1);

const inheriting = trace(
  text("Two subclasses, one of them honest", "দুটি subclass, সত্যিকারের “is-a” একটিই"),
  {
    active: text("Used in this step", "এই ধাপে কাজে লাগছে"),
    window: text("Belongs to the parent type", "Parent type-এর অংশ"),
    muted: text("Exists, but the subclass cannot name it", "আছে, তবে subclass নাম ধরে ডাকতে পারে না"),
    done: text("The promise holds", "কথা রাখা হয়েছে"),
    warn: text("The promise is broken", "কথা রাখা হয়নি"),
  },
  [
    {
      id: "truck",
      label: text("Truck extends Vehicle", "Truck extends Vehicle"),
      frames: [
        frame(
          text("Truck writes only what is new", "Truck শুধু নতুনটুকু লেখে"),
          text(
            "The source of `Truck` has one field and one method of its own. Everything else comes through the line to `Vehicle`.",
            "`Truck`-এর code-এ নিজের বলতে একটি field আর একটি method। বাকি সব আসে `Vehicle`-এর দিকে যাওয়া রেখাটি ধরে।",
          ),
          fleet({ active: ["truck", "truck.-cargoKg", "truck.load(kg)"], window: ["truck>vehicle"] }),
        ),
        frame(
          text("It can drive without any code", "এক লাইন না লিখেও সে চলতে পারে"),
          text(
            "`truck.drive(40)` is not found in `Truck`, so the inherited method from `Vehicle` runs, on the truck object.",
            "`truck.drive(40)` `Truck`-এ লেখা নেই, তাই `Vehicle` থেকে পাওয়া method-টিই চলে, truck object-টির ওপর।",
          ),
          fleet({ active: ["truck", "truck>vehicle", "vehicle.drive(km)"] }),
        ),
        frame(
          text("Private stays private", "Private মানে private-ই"),
          text(
            "Every truck object has a `km` value inside it. Still, code in `Truck` cannot write `km`. It has to ask through `odometer()`.",
            "প্রতিটি truck object-এর ভেতরে `km` আছে। তবু `Truck`-এর code থেকে `km` লেখা যায় না, জানতে হলে `odometer()` ডাকতে হয়।",
          ),
          fleet({ muted: ["vehicle.-km", "vehicle.-plate"], active: ["truck", "vehicle.odometer()"] }),
        ),
        frame(
          text("It fits wherever a Vehicle fits", "যেখানে Vehicle চলে, সেখানে Truck-ও চলে"),
          text(
            "`Garage` was written for vehicles. It drives a truck in and reads the odometer, and every result is what a vehicle promised.",
            "`Garage` লেখা হয়েছিল vehicle-এর জন্য। সে একটি truck চালিয়ে ঢোকাল, odometer পড়ল। Vehicle যা কথা দিয়েছিল, সবই মিলল।",
          ),
          fleet({ active: ["garage"], window: ["garage>vehicle", "vehicle"], done: ["truck", "truck>vehicle"] }),
        ),
      ],
    },
    {
      id: "stack",
      label: text("Stack extends Vector", "Stack extends Vector"),
      frames: [
        frame(
          text("A real class in the Java library", "Java library-রই একটি class"),
          text(
            "A stack promises that the last item in is the first out. `Stack` got its storage by extending `Vector`, a list you can edit anywhere.",
            "Stack-এর কথা হলো, যে শেষে ঢুকবে সে আগে বেরোবে। জিনিস রাখার জায়গা পেতে `Stack` extend করেছে `Vector`-কে, যে list-এর যেকোনো জায়গায় হাত দেওয়া যায়।",
          ),
          stackFrame([], { window: ["parent", "child>parent"] }),
        ),
        frame(
          text("Push A, then B", "A push, তারপর B"),
          text("So far it behaves like a stack. B is on top and would come out first.", "এ পর্যন্ত আচরণ stack-এর মতোই। B সবার উপরে, আগে সে-ই বেরোবে।"),
          stackFrame(afterPushes, { active: ["child", "child.push(x)"] }),
        ),
        frame(
          text("An inherited method slips C underneath", "Inherit করা method দিয়ে C ঢুকল সবার নিচে"),
          text(
            "`stack.add(0, \"C\")` is legal, because `add` came along with `Vector`. The newest item is now at the bottom.",
            "`stack.add(0, \"C\")` পুরোপুরি বৈধ, কারণ `Vector`-এর সঙ্গে `add`-ও চলে এসেছে। সবচেয়ে নতুন item এখন সবার নিচে।",
          ),
          stackFrame(afterInsert, { active: ["parent.add(index, x)"], warn: ["child"] }, "C"),
          "error",
        ),
        frame(
          text("Pop returns B, not C", "Pop দিল B, C নয়"),
          text(
            "C went in last and should come out first. No class has a bug in its code. The mistake is the word `extends`.",
            "C ঢুকেছে শেষে, বেরোনোর কথা আগে। কোনো class-এর code-এ ভুল নেই। ভুলটি `extends` শব্দে।",
          ),
          stackFrame(afterPop, { active: ["child.pop()"], warn: ["child", "child>parent"] }, "C"),
          "error",
        ),
        frame(
          text("Hold the list instead of being one", "List হওয়ার বদলে list রাখুন"),
          text(
            "`TaskStack` keeps an `ArrayDeque` in a private field and offers only `push` and `pop`. There is no way left to insert underneath.",
            "`TaskStack` একটি private field-এ `ArrayDeque` রাখে, বাইরে দেয় শুধু `push` আর `pop`। নিচে কিছু গুঁজে দেওয়ার আর কোনো পথ নেই।",
          ),
          stackFrame([...afterPushes, "C"], { active: ["child>parent"], done: ["child", "child.push(x)", "child.pop()"] }, undefined, true),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "A subclass gains two things. It gets the parent's accessible fields and methods without rewriting them, and it gets the parent's type, so it can be passed to any code that expects the parent. Constructors are not inherited in Java or C#, and private members stay out of reach even though the object contains them. The second gain is also an obligation: callers will treat the subclass exactly like the parent. So I do not test “is-a” by reading the sentence aloud. I ask whether every public method of the parent still makes sense on the subclass, and whether code written for the parent keeps working when it is handed a subclass object. If not, I use composition.",
    "Subclass দুটি জিনিস পায়। প্রথমত, parent-এর যেসব field আর method তার নাগালে, সেগুলো নতুন করে লিখতে হয় না। দ্বিতীয়ত, সে parent-এর type-ও পায়, তাই যে code parent চায় তাকে subclass-ও দেওয়া যায়। Java বা C#-এ constructor inherit হয় না। আর private member object-এর ভেতরে থাকলেও subclass সেগুলোর নাগাল পায় না। দ্বিতীয় পাওনাটির সঙ্গে একটি দায়ও আসে: caller subclass-কে হুবহু parent-এর মতোই ব্যবহার করবে। তাই “is-a” ঠিক কি না, তা আমি বাক্য পড়ে শুনে ঠিক করি না। দেখি parent-এর প্রতিটি public method subclass-এ মানায় কি না, আর parent-এর জন্য লেখা code subclass-এর object পেলেও ঠিকঠাক চলে কি না। না চললে composition নিই।",
  ),
  sections: [
    {
      id: "what-it-gains",
      title: text("What a subclass gets, and what it does not", "Subclass কী পায়, কী পায় না"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("Truck adds cargo to everything a Vehicle can do", "Vehicle যা পারে তার সঙ্গে Truck যোগ করে মাল বহন"),
          code: `class Vehicle {
    private final String plate;
    private int km = 0;

    Vehicle(String plate) { this.plate = plate; }

    public void drive(int distance) { km += distance; }
    public int odometer() { return km; }
}

class Truck extends Vehicle {
    private int cargoKg = 0;

    Truck(String plate) { super(plate); } // constructors are not inherited

    public void load(int kg) { cargoKg += kg; }
    // km += 10;  would not compile here: km is private in Vehicle
}

class Garage {
    int checkIn(Vehicle vehicle) { // accepts a Truck as well
        vehicle.drive(1);
        return vehicle.odometer();
    }
}`,
        },
        {
          type: "table",
          caption: text("Inheritance in Java, with the main differences elsewhere", "Java-তে inheritance, সঙ্গে অন্য ভাষার বড় তফাতগুলো"),
          headers: [text("Part of the parent", "Parent-এর অংশ"), text("Does the subclass get it?", "Subclass পায়?"), text("Detail", "বিস্তারিত")],
          rows: [
            [
              text("Public and protected methods and fields", "Public আর protected method ও field"),
              text("Yes", "হ্যাঁ"),
              text("It can use a method as it is or override it, unless it is `final`.", "Method যেমন আছে তেমন ব্যবহার করতে পারে, `final` না হলে override-ও করতে পারে।"),
            ],
            [
              text("The type", "Type"),
              text("Yes", "হ্যাঁ"),
              text("A `Truck` can be stored in a `Vehicle` variable.", "`Vehicle` variable-এ একটি `Truck` রাখা যায়।"),
            ],
            [
              text("Private members", "Private member"),
              text("Present in the object, not accessible", "Object-এর ভেতরে আছে, নাগালে নেই"),
              text("Books disagree on whether to call this “inherited”. The effect is the same.", "একে “inherited” বলা যায় কি না, তা নিয়ে বইয়ে বইয়ে মতভেদ আছে। ফল একই।"),
            ],
            [
              text("Constructors", "Constructor"),
              text("No", "না"),
              text("The subclass constructor calls `super(...)`. C++ can opt in with `using`, and a Python subclass without `__init__` uses the parent's.", "Subclass-এর constructor `super(...)` call করে। C++-এ চাইলে `using` লিখে আনা যায়, আর Python-এ subclass-এ `__init__` না থাকলে parent-এরটিই চলে।"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "There is one more thing in the package, and it is easy to overlook: the parent's future. When someone adds a public method to `Vehicle` next year, `Truck` offers it too, whether it makes sense or not.",
            "প্যাকেজে আরও একটি জিনিস থাকে, যেটি সহজে চোখ এড়ায়: parent-এর ভবিষ্যৎ। আগামী বছর কেউ `Vehicle`-এ নতুন public method যোগ করলে `Truck`-ও সেটি দিতে শুরু করবে, মানাক বা না মানাক।",
          ),
        },
      ],
    },
    {
      id: "test-is-a",
      title: text("How to test an “is-a” claim", "“Is-a” দাবি যাচাই করবেন যেভাবে"),
      blocks: [
        {
          type: "text",
          text: text(
            "The sentence “a stack is a list of items” sounds true. So does “a square is a rectangle”. English does not know what your parent class promises, so test the behavior instead:",
            "“Stack হলো item-এর একটি list”, শুনতে ঠিকই লাগে। “বর্গক্ষেত্র (square) একটি আয়তক্ষেত্র (rectangle)”, এটিও। কিন্তু আপনার parent class কী কী কথা দিয়ে রেখেছে, মুখের ভাষা তা জানে না। তাই যাচাই করুন আচরণ দিয়ে:",
          ),
        },
        {
          type: "steps",
          items: [
            {
              title: text("Read the parent's public methods one by one", "Parent-এর public method একটি একটি করে পড়ুন"),
              text: text(
                "Would you be happy to see each of them called on the subclass? If you want to hide one, or make it throw “not supported”, the relationship is not genuine.",
                "কেউ subclass-এর ওপর এগুলোর যেকোনোটি call করলে আপনার আপত্তি থাকবে কি? কোনোটি লুকাতে ইচ্ছে করলে, বা “not supported” বলে throw করাতে চাইলে এটি সত্যিকারের “is-a” নয়।",
              ),
            },
            {
              title: text("Substitute it", "বদলে বসিয়ে দেখুন"),
              text: text(
                "Run the parent's tests against a subclass object. They describe what callers rely on, so all of them should pass unchanged.",
                "Parent-এর test-গুলো subclass-এর object দিয়ে চালান। Caller কিসের ওপর ভরসা করে, তা এই test-গুলোতেই লেখা। তাই একটিও না বদলে সব পাস করা উচিত।",
              ),
            },
            {
              title: text("Check the subclass's own rule", "Subclass-এর নিজের নিয়মটিও দেখুন"),
              text: text(
                "Can an inherited method break what the subclass promises? This is where `Stack` fails.",
                "Inherit করা কোনো method কি subclass-এর নিজের কথাটি ভেঙে দিতে পারে? `Stack` আটকে যায় এখানেই।",
              ),
            },
            {
              title: text("Ask why you want it", "কেন চাইছেন, নিজেকে জিজ্ঞেস করুন"),
              text: text(
                "“Callers should be able to use it as the parent” is a good reason. “The parent already has code I need” is not enough on its own.",
                "“Caller যেন একে parent হিসেবে ব্যবহার করতে পারে”, এটি ভালো কারণ। “আমার দরকারি code ওখানে লেখা আছে”, শুধু এটুকু যথেষ্ট নয়।",
              ),
            },
          ],
        },
        inheriting,
      ],
    },
    {
      id: "when-it-fails",
      title: text("When the test fails, hold the object", "না মিললে object-টি ভেতরে রাখুন"),
      blocks: [
        {
          type: "code",
          language: "java",
          title: text("A stack that has a deque", "যে stack-এর ভেতরে একটি deque আছে"),
          code: `class TaskStack {
    private final Deque<String> items = new ArrayDeque<>();

    public void push(String task) { items.push(task); }
    public String pop() { return items.pop(); }
}`,
        },
        {
          type: "text",
          text: text(
            "You write two short forwarding methods and get back control over what the class offers. You also lose something: `TaskStack` can no longer be passed to code that wants a `Vector`. Here that is the point.",
            "দুটি ছোট method লিখতে হলো, তারা শুধু কাজটি ভেতরে পাঠিয়ে দেয়। বিনিময়ে class কী কী দেবে, সেই নিয়ন্ত্রণ ফিরে পেলেন। হারালেনও কিছু: যে code `Vector` চায়, তাকে আর `TaskStack` দেওয়া যাবে না। এখানে অবশ্য আমরা ঠিক সেটিই চেয়েছি।",
          ),
        },
        {
          type: "note",
          tone: "tip",
          title: text("The answer depends on the parent", "উত্তর নির্ভর করে parent-এর ওপর"),
          text: text(
            "A square cannot stand in for a rectangle that promises to change width and height separately. If the rectangle cannot be changed after creation, that promise is gone and the square fits. So “is A a B?” has no answer until you know what B promises.",
            "যে rectangle কথা দেয় তার width আর height আলাদা করে বদলানো যাবে, তার জায়গায় square বসতে পারে না। কিন্তু rectangle যদি তৈরির পর আর না বদলায়, তাহলে সে কথাটিই থাকে না, তখন square ঠিকই মানায়। কাজেই B কী কথা দেয় তা না জেনে “A কি B?” প্রশ্নের উত্তর হয় না।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "A subclass gets the parent's accessible members and the parent's type. Constructors stay behind, private members stay out of reach.",
      "Subclass পায় parent-এর নাগালে থাকা member আর তার type। Constructor আসে না, private member নাগালের বাইরে থাকে।",
    ),
    text(
      "Getting the type means accepting every promise the parent makes, today and later.",
      "Type পাওয়া মানে parent-এর দেওয়া সব কথা মেনে নেওয়া, আজকের আর আগামী দিনেরও।",
    ),
    text(
      "Test “is-a” with behavior: run the parent's tests on the subclass, and try the inherited methods against its own rule.",
      "“Is-a” যাচাই করুন আচরণ দিয়ে: parent-এর test চালান subclass-এ, আর দেখুন inherit করা method তার নিজের নিয়ম ভাঙে কি না।",
    ),
    text(
      "If you only want the code, keep the other object in a private field.",
      "শুধু code-টুকু দরকার হলে অন্য object-টিকে একটি private field-এ রাখুন।",
    ),
  ],
  references: cite("java-subclasses", "ms-inheritance", "cpp-faq-proper-inheritance", "tw-composition", "rg-replace-inheritance"),
};
