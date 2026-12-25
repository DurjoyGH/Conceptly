import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { frame, objects, text, trace, vars, type NamedMarks } from "../builders";

/** One mutable shape behind the variable `r`, and what the caller can work out about it. */
function resized(type: "Rectangle" | "Square", width: number, height: number, expected: string, marks: NamedMarks = {}) {
  return [
    objects(
      {
        variables: [{ name: "r", to: "shape" }],
        objects: [{ id: "shape", type, fields: [{ name: "width", value: String(width) }, { name: "height", value: String(height) }] }],
      },
      marks,
    ),
    vars({ "expected area": expected, "r.area()": width * height }),
  ];
}

/** The remodeled, immutable square, and the shape that `withHeight` returns. */
function remodeled(result: boolean, marks: NamedMarks = {}) {
  return [
    objects(
      {
        variables: [{ name: "square", to: "square" }, ...(result ? [{ name: "result", to: "rectangle" }] : [])],
        objects: [
          { id: "square", type: "Square", fields: [{ name: "side", value: "5" }] },
          ...(result
            ? [{ id: "rectangle", type: "Rectangle", fields: [{ name: "width", value: "5" }, { name: "height", value: "4" }] }]
            : []),
        ],
      },
      marks,
    ),
    vars({ "square.area()": 25, ...(result && { "result.area()": 20 }) }),
  ];
}

const resizing = trace(
  text("The same two calls on three designs", "একই resize, তিন রকম design"),
  {
    active: text("Set or created by this call", "এই call যা বসাল বা বানাল"),
    done: text("Kept its value, as the caller expects", "আগের মানেই আছে, caller যেমন ভেবেছিল"),
    warn: text("Changed behind the caller's back", "Caller-এর অজান্তে বদলে গেল"),
  },
  [
    {
      id: "rectangle",
      label: text("Rectangle", "Rectangle"),
      frames: [
        frame(
          text("The caller receives a rectangle", "Caller-এর হাতে একটি rectangle"),
          text(
            "`resize` is about to set the width to 5 and the height to 4. From those two numbers it already knows the answer: 20.",
            "`resize` এখন width করবে 5, height করবে 4। এই দুটি সংখ্যা থেকেই সে আগেভাগে জানে, area হবে 20।",
          ),
          resized("Rectangle", 2, 3, "20"),
        ),
        frame(
          text("setWidth(5) touches the width only", "setWidth(5) শুধু width-এ হাত দেয়"),
          text(
            "The width becomes 5 and the height is still 3. The two setters are independent, and callers rely on it.",
            "Width হলো 5, height আগের মতোই 3। Setter দুটি একে অন্যের field বদলায় না, আর caller-রা এই ভরসাতেই code লেখে।",
          ),
          resized("Rectangle", 5, 3, "20", { active: ["shape.width"], done: ["shape.height"] }),
        ),
        frame(
          text("setHeight(4) gives 20", "setHeight(4)-এর পর area 20"),
          text(
            "The width set a moment ago is still 5, so the area is 5 × 4 = 20, exactly what the caller worked out.",
            "একটু আগে বসানো width এখনও 5। তাই area 5 × 4 = 20, caller-এর হিসাবের সঙ্গে হুবহু মিলে গেল।",
          ),
          resized("Rectangle", 5, 4, "20", { active: ["shape.height"], done: ["shape.width"] }),
          "success",
        ),
      ],
    },
    {
      id: "square",
      label: text("Mutable Square", "Mutable Square"),
      frames: [
        frame(
          text("The same caller receives a square", "একই caller, এবার হাতে square"),
          text(
            "`Square` extends `Rectangle`, so the compiler accepts it. The caller still sees a `Rectangle` and still expects 20.",
            "`Square` যেহেতু `Rectangle`-কে extend করে, compiler আপত্তি করল না। Caller দেখছে একটি `Rectangle`, তাই এখনও 20-ই আশা করছে।",
          ),
          resized("Square", 2, 2, "20"),
        ),
        frame(
          text("setWidth(5) also moves the height", "setWidth(5) height-ও বদলে দিল"),
          text(
            "A square must keep its sides equal, so its override changes both fields. The caller never asked for a new height.",
            "Square-এর সব বাহু সমান রাখতে হয়, তাই override করা setter দুটি field-ই বদলাল। অথচ caller height বদলাতে বলেনি।",
          ),
          resized("Square", 5, 5, "20", { active: ["shape.width"], warn: ["shape.height"] }),
        ),
        frame(
          text("setHeight(4) destroys the 5", "setHeight(4) এসে 5 মুছে দিল"),
          text(
            "Now the width silently drops from 5 to 4. The area is 16, not 20. Nothing crashed and nothing was logged.",
            "এবার চুপচাপ width 5 থেকে 4 হয়ে গেল। Area এলো 16, 20 নয়। কোনো error নেই, log-এও কিছু নেই।",
          ),
          resized("Square", 4, 4, "20", { active: ["shape.height"], warn: ["shape.width"] }),
          "error",
        ),
      ],
    },
    {
      id: "immutable",
      label: text("Remodeled", "নতুন design"),
      frames: [
        frame(
          text("A square with one side", "একটিমাত্র side-এর square"),
          text(
            "This `Square` stores a single number and has no setters. There is no second field that could get out of step.",
            "এই `Square`-এ আছে একটিই সংখ্যা, setter নেই। কাজেই দুটি field-এর মধ্যে অমিল হওয়ার সুযোগই নেই।",
          ),
          remodeled(false),
        ),
        frame(
          text("withHeight(4) returns a new shape", "withHeight(4) দেয় নতুন একটি object"),
          text(
            "A 5 by 4 shape is not a square, and the return type says so: it is a `Rectangle`. The original square is untouched.",
            "5 বাই 4 মাপের জিনিস আর square নয়। Return type-ও সেটাই বলে, ফল একটি `Rectangle`। আগের square যেমন ছিল তেমনই আছে।",
          ),
          remodeled(true, { active: ["result", "rectangle"], done: ["square"] }),
          "success",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Yes, it violates the principle. `Rectangle` promises that `setWidth` leaves the height alone, and callers use that promise: set width 5 and height 4, and the area must be 20. A `Square` has to keep its sides equal, so the second call also changes the width and the area comes out as 16. Geometry is not the problem, because what a subtype must match is the behavior of the parent class. I would remove the inheritance: a small `Shape` interface with `area()`, and `Rectangle` and `Square` as two separate, immutable types.",
    "হ্যাঁ, এতে Liskov Substitution Principle ভাঙে। `Rectangle`-এর কথা হলো, `setWidth` height-এ হাত দেবে না। Caller-রা এর ওপরেই ভরসা করে: width 5 আর height 4 বসালে area 20 হতেই হবে। কিন্তু `Square`-কে সব বাহু সমান রাখতে হয়, তাই দ্বিতীয় call-টি width-ও বদলে দেয়, আর area আসে 16। জ্যামিতির এখানে দোষ নেই, কারণ subtype-কে মিলতে হয় parent class-এর আচরণের সঙ্গে। আমি inheritance-টি তুলে দিতাম: `area()` নিয়ে ছোট একটি `Shape` interface, আর `Rectangle` ও `Square` হবে দুটি আলাদা immutable type।",
  ),
  sections: [
    {
      id: "broken-promise",
      title: text("Where the substitution breaks", "ঠিক কোথায় গিয়ে ভাঙে"),
      blocks: [
        {
          type: "text",
          text: text(
            "The principle asks one thing of a subtype: code that works with the parent must keep working when it is handed the child, without knowing about it. So the test is always a piece of calling code. Here it is `resize`.",
            "Subtype-এর কাছে এই principle-এর দাবি একটিই। Parent নিয়ে যে code ঠিকঠাক চলে, তার হাতে child ধরিয়ে দিলেও সেটি একইভাবে চলবে, আর বদলটা তার জানারও দরকার হবে না। তাই যাচাই করতে হয় caller-এর দিক থেকে। এখানে সেই caller হলো `resize`।",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("Correct for a rectangle, wrong for a square", "Rectangle-এ ঠিক, square-এ ভুল"),
          code: `class Rectangle {
    protected int width, height;

    void setWidth(int width) { this.width = width; }
    void setHeight(int height) { this.height = height; }
    int area() { return width * height; }
}

class Square extends Rectangle {
    @Override
    void setWidth(int side) { width = side; height = side; }
    @Override
    void setHeight(int side) { width = side; height = side; }
}

class Layout {
    static int resize(Rectangle r) {
        r.setWidth(5);
        r.setHeight(4);
        return r.area(); // Rectangle: 20, Square: 16
    }
}`,
        },
        resizing,
        {
          type: "text",
          text: text(
            "`Square` had no good option. If its setters keep the sides equal, it breaks the promise of `Rectangle`. If they do not, you get a “square” of 5 by 4 and it breaks its own rule. The compiler cannot warn you, because it compares method signatures, and those match perfectly.",
            "`Square`-এর সামনে আসলে ভালো কোনো পথই ছিল না। Setter দুটি বাহু সমান রাখলে `Rectangle`-এর দেওয়া কথা ভাঙে। আর সমান না রাখলে তৈরি হয় 5 বাই 4 মাপের একটি “square”, মানে নিজের নিয়মই ভাঙে। Compiler-ও সাবধান করতে পারে না। সে মেলায় শুধু method signature, আর সেখানে কোনো গরমিল নেই।",
          ),
        },
      ],
    },
    {
      id: "not-geometry",
      title: text("But a square is a rectangle, isn't it?", "কিন্তু square তো একধরনের rectangle-ই?"),
      blocks: [
        {
          type: "text",
          text: text(
            "In mathematics, yes. A mathematical rectangle, though, never changes. This class does, and its behavior includes “I can take any width and any height, one at a time”. A square cannot do that, so it cannot stand in for this `Rectangle`. Two conditions create the conflict, and both are in the question:",
            "গণিতে অবশ্যই। তবে গণিতের rectangle একবার আঁকা হলে আর বদলায় না। আমাদের class-টি বদলায়, আর তার আচরণের মধ্যেই আছে, “আমার width আর height আলাদা আলাদা করে যা খুশি বসানো যায়”। Square এটা পারে না, তাই এই `Rectangle`-এর জায়গায় সে বসতেও পারে না। গোলমালটা হয় দুটি শর্ত মিললে, আর প্রশ্নে দুটিই আছে:",
          ),
        },
        {
          type: "list",
          items: [
            text(
              "**Mutability.** Without setters there is nothing to break. A read-only square answers `width()`, `height()` and `area()` just as a read-only rectangle would.",
              "**Object বদলানো যায়।** Setter না থাকলে ভাঙার মতো কিছু থাকত না। `width()`, `height()` আর `area()` জিজ্ঞেস করলে read-only square ঠিক read-only rectangle-এর মতোই উত্তর দেয়।",
            ),
            text(
              "**A contract with independent setters.** If `Rectangle` had documented that setting one side may adjust the other, `Square` would be legal. But then `resize` could no longer count on 20, and the setters would be nearly useless to every caller.",
              "**Setter দুটি স্বাধীন, contract-ই তাই বলে।** `Rectangle`-এর documentation-এ যদি লেখা থাকত যে এক বাহু বসালে অন্যটিও বদলাতে পারে, `Square` নিয়ে আপত্তি উঠত না। তবে তখন `resize` আর 20 পাওয়ার ভরসা করতে পারত না, আর এমন setter কোনো caller-এরই তেমন কাজে আসত না।",
            ),
          ],
        },
      ],
    },
    {
      id: "remodel",
      title: text("How I would remodel it", "আমি যেভাবে সাজাতাম"),
      blocks: [
        {
          type: "text",
          text: text(
            "Start from what callers need. Most of them, such as code that estimates paint or price, only ask for the area. That is the common type. Everything about changing a side stays in the concrete types, where it can be honest.",
            "শুরু করুন caller-দের কী লাগে তা দিয়ে। কেউ হিসাব করছে কত রং লাগবে, কেউ দেখছে দাম কত পড়বে, বেশির ভাগেরই দরকার শুধু area। তাহলে সাধারণ type-এ থাকবে ওটুকুই। বাহু বদলানোর ব্যাপারটি থাকুক যার যার নিজের class-এ, সেখানে সে ঠিক ততটুকুই কথা দেবে যতটুকু রাখতে পারে।",
          ),
        },
        {
          type: "code",
          language: "java",
          title: text("Siblings, not parent and child", "Parent-child নয়, পাশাপাশি দুটি type"),
          code: `interface Shape {
    int area();
}

record Rectangle(int width, int height) implements Shape {
    public int area() { return width * height; }
    Rectangle withWidth(int newWidth) {
        return new Rectangle(newWidth, height);
    }
    Rectangle withHeight(int newHeight) {
        return new Rectangle(width, newHeight);
    }
}

record Square(int side) implements Shape {
    public int area() { return side * side; }
    Square withSide(int newSide) { return new Square(newSide); }
    Rectangle withHeight(int newHeight) {
        return new Rectangle(side, newHeight); // no longer a square
    }
}

class Demo {
    public static void main(String[] args) {
        Rectangle r = new Rectangle(2, 3).withWidth(5).withHeight(4);
        System.out.println(r.area());                          // 20
        System.out.println(new Square(5).withHeight(4).area()); // 20
    }
}`,
        },
        {
          type: "text",
          text: text("That is my default. The situation can point to another option:", "সাধারণত আমি এটিই নেব। তবে পরিস্থিতি বুঝে অন্য পথও আছে:"),
        },
        {
          type: "table",
          caption: text("Which remodel fits", "কোন অবস্থায় কোনটি"),
          headers: [text("Option", "উপায়"), text("Choose it when", "কখন নেবেন"), text("What it costs", "বিনিময়ে")],
          rows: [
            [
              text("Separate types behind `Shape`", "`Shape`-এর আড়ালে আলাদা type"),
              text("Both shapes have a life of their own in the program.", "Program-এ দুটি shape-এরই নিজস্ব কাজ আছে।"),
              text("A square must be converted when a `Rectangle` is required.", "যেখানে `Rectangle`-ই চাই, সেখানে square-কে convert করে দিতে হয়।"),
            ],
            [
              text("No `Square` class, only `Rectangle`", "`Square` class বাদ, শুধু `Rectangle`"),
              text("Being square is just a state, and no rule depends on it.", "Square হওয়াটা একটি অবস্থা মাত্র, এর ওপর কোনো নিয়ম দাঁড়িয়ে নেই।"),
              text("The type no longer guarantees equal sides.", "বাহু যে সমান, type আর সেই নিশ্চয়তা দেয় না।"),
            ],
            [
              text("Immutable `Rectangle` with a `Square` subtype", "Immutable `Rectangle`, তার subtype `Square`"),
              text("Many callers take a `Rectangle` and only read it.", "অনেক caller `Rectangle` নেয়, কিন্তু শুধু পড়ে।"),
              text("Nobody may ever add a setter to the parent.", "Parent-এ কেউ কোনো দিন setter যোগ করতে পারবে না।"),
            ],
            [
              text("Mutable, unrelated classes", "Mutable, তবে সম্পর্কহীন দুটি class"),
              text("An editor must change the object in place.", "কোনো editor-কে যখন একই object বদলাতে হয়।"),
              text("`Square` offers only `setSide`, so resizing code differs.", "`Square`-এ থাকে শুধু `setSide`, ফলে resize-এর code আলাদা হয়।"),
            ],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: text("Fixes that only hide it", "যেসব সমাধানে সমস্যাটি শুধু আড়াল হয়"),
          text: text(
            "Throwing an exception from `setHeight` in `Square` still surprises a caller that was promised a working setter. Checking `instanceof Square` inside `resize` admits that the child cannot stand in for the parent, and every other caller will need the same check.",
            "`Square`-এর `setHeight` থেকে exception throw করলেও caller-এর কাছে সেটি অপ্রত্যাশিত, কারণ তাকে বলা হয়েছিল setter কাজ করবে। আর `resize`-এর ভেতরে `instanceof Square` লেখা মানে মেনে নেওয়া যে child দিয়ে parent-এর কাজ চলছে না। এরপর বাকি সব caller-এও একই check বসাতে হবে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Judge a subtype by what callers may expect from the parent, not by whether “is a” sounds right.",
      "“এটি একধরনের ওটি” শুনতে ঠিক লাগলেই চলবে না। Parent-এর কাছে caller যা আশা করে, child তা দেয় কি না সেটিই দেখুন।",
    ),
    text(
      "With independent setters, a square breaks either the promise of `Rectangle` or its own rule.",
      "Setter দুটি স্বাধীন হলে square-কে যেকোনো একটি ভাঙতেই হয়: `Rectangle`-এর কথা, নয়তো নিজের নিয়ম।",
    ),
    text(
      "Remove the setters or remove the inheritance. Either one ends the conflict.",
      "হয় setter সরান, নয় inheritance সরান। যেকোনো একটিতেই বিরোধ মিটে যায়।",
    ),
    text(
      "A subtype that needs `instanceof` checks or exceptions in its overrides is asking to be a sibling.",
      "Child-এর জন্য `instanceof` লিখতে হলে, কিংবা override থেকে exception throw করতে হলে, বুঝবেন তাকে child বানানোই ঠিক হয়নি।",
    ),
  ],
  references: cite("cpp-faq-proper-inheritance", "wiki-lsp", "wiki-circle-ellipse", "martin-solid", "fcc-solid"),
};
