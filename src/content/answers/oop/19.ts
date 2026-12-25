import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { classes, frame, text, trace, type ClassSpecs, type NamedMarks } from "../builders";

const PROFESSORS: ClassSpecs = {
  rina: { name: "rina: Professor", type: "object", at: [0, 1] },
  tariq: { name: "tariq: Professor", type: "object", at: [1, 1] },
};
const MATH: ClassSpecs = { math: { name: "math: Department", type: "object", at: [1, 0] } };
const CSE: ClassSpecs = { cse: { name: "cse: Department", type: "object", at: [0, 0] } };

const campus = (open: boolean, marks: NamedMarks = {}) => [
  classes(
    { ...(open && CSE), ...MATH, ...PROFESSORS },
    [...(open ? ["cse aggregation rina", "cse aggregation tariq"] : []), "math aggregation tariq"],
    marks,
  ),
];

const PRODUCTS: ClassSpecs = {
  pen: { name: "pen: Product", type: "object", at: [0, 2], fields: ["price: 10"] },
  book: { name: "book: Product", type: "object", at: [1, 2], fields: ["price: 250"] },
};
const ORDER: ClassSpecs = {
  order: { name: "order7: Order", type: "object", at: [0.5, 0] },
  line1: { name: "line1: OrderLine", type: "object", at: [0, 1], fields: ["quantity: 2"] },
  line2: { name: "line2: OrderLine", type: "object", at: [1, 1], fields: ["quantity: 1"] },
};
const ORDER_LINKS = [
  "order composition line1",
  "order composition line2",
  "line1 association pen",
  "line2 association book",
];

const shop = (exists: boolean, marks: NamedMarks = {}) => [
  classes({ ...(exists && ORDER), ...PRODUCTS }, exists ? ORDER_LINKS : [], marks),
];

const deleting = trace(
  text("Delete the whole, then count what is left", "মূল object মুছে দিন, তারপর দেখুন কে রইল"),
  {
    active: text("The object and links under discussion", "এই ধাপে যার কথা হচ্ছে"),
    warn: text("Deleted by this operation", "এই কাজে যা মুছে যাচ্ছে"),
    done: text("Still there afterwards", "মোছার পরেও যা আছে"),
  },
  [
    {
      id: "department",
      label: text("A department closes", "Department বন্ধ হলো"),
      frames: [
        frame(
          text("Two departments, two professors", "দুটি department, দুজন professor"),
          text(
            "Rina works in CSE. Tariq has a joint post in CSE and Math. The hollow diamond marks the side that groups the others.",
            "রিনা আছেন CSE-তে। তারিক একসঙ্গে CSE আর Math, দুই জায়গাতেই পড়ান। ফাঁপা diamond-টি থাকে যে object অন্যদের একত্র করে, তার দিকে।",
          ),
          campus(true),
        ),
        frame(
          text("One professor, two departments", "একজন professor, দুটি department"),
          text(
            "Tariq belongs to both at the same time. A part in a composition has one owner at a time, so composition is already ruled out.",
            "তারিক একই সময়ে দুই department-এর সদস্য। Composition হলে এক সময়ে মালিক থাকত একটিই। কাজেই composition এখানেই বাদ।",
          ),
          campus(true, { active: ["tariq", "cse>tariq", "math>tariq"] }),
        ),
        frame(
          text("CSE closes", "CSE বন্ধ হয়ে গেল"),
          text(
            "Deleting the department removes that object and its list of members. The list only held references to people.",
            "মুছল department object-টি আর তার সদস্য-তালিকা। তালিকায় ছিল শুধু মানুষগুলোর reference, মানুষ নয়।",
          ),
          campus(true, { warn: ["cse", "cse>rina", "cse>tariq"] }),
        ),
        frame(
          text("Both professors are still there", "দুজন professor-ই রয়ে গেছেন"),
          text(
            "Rina has no department for now, and Tariq still teaches in Math. Their lives never depended on CSE.",
            "রিনার আপাতত কোনো department নেই, তারিক Math-এ আগের মতোই পড়াচ্ছেন। তাঁরা থাকবেন কি না, তা কখনও CSE-র ওপর নির্ভর করেনি।",
          ),
          campus(false, { done: ["rina", "tariq"] }),
        ),
      ],
    },
    {
      id: "order",
      label: text("An order is deleted", "Order মুছে গেল"),
      frames: [
        frame(
          text("One order, two lines", "একটি order, দুটি line"),
          text(
            "The filled diamond says the order owns its lines. Each line also refers to a product, and that is a plain association.",
            "ভরাট diamond বলছে, line-গুলোর মালিক এই order। প্রতিটি line আবার একটি product-কে চেনে। সেটি সাধারণ association।",
          ),
          shop(true),
        ),
        frame(
          text("A line means nothing on its own", "একা একটি line-এর কোনো মানে নেই"),
          text(
            "“2 pens” is only useful once you know which order it is on. Order 7 created this line, and no other order can hold it.",
            "“২টি pen”, কিন্তু কার order-এ? সেটি না জানলে তথ্যটি অর্থহীন। Line-টি বানিয়েছে order 7, অন্য কোনো order একে রাখতে পারে না।",
          ),
          shop(true, { active: ["line1", "order>line1"] }),
        ),
        frame(
          text("Order 7 is deleted", "Order 7 মুছে ফেলা হলো"),
          text(
            "The lines go with it. A line left behind would be a record that adds up to nobody's total.",
            "সঙ্গে গেল line দুটিও। একটি line থেকে গেলে সেটি হতো এমন এক record, যা কারও মোট দামে যোগ হয় না।",
          ),
          shop(true, { warn: ["order", "line1", "line2", "order>line1", "order>line2", "line1>pen", "line2>book"] }),
        ),
        frame(
          text("The products stay", "Product রয়ে গেল"),
          text(
            "The deletion stopped at the association. Other orders sell the same pen, so no single order may take it away.",
            "মোছার কাজ association পর্যন্ত এসে থেমেছে। একই pen আরও অনেক order-এ আছে, তাই একটি order মুছলে pen মোছা যায় না।",
          ),
          shop(false, { done: ["pen", "book"] }),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Association means that objects of one class know objects of another. Aggregation is an association in which one side groups the other, but the members can exist without the group and can be shared. Composition is ownership: a part belongs to one whole at a time and is deleted with it. A department and its professors are an aggregation, because a professor can belong to two departments and is still there when one closes. An order and its order lines are a composition, because a line has no meaning outside its order. Plain association is also a fair choice for the department, since UML gives aggregation almost no meaning of its own.",
    "Association মানে এক class-এর object আরেক class-এর object-কে চেনে, এটুকুই। Aggregation-ও association, তবে একদিকের object অন্যদের একত্র করে রাখে। সদস্যরা তাকে ছাড়াও থাকতে পারে, একাধিক দলেও থাকতে পারে। Composition মানে মালিকানা: অংশটি এক সময়ে একজনেরই, আর মালিক মুছে গেলে সেও মুছে যায়। Department আর professor-এর সম্পর্ক aggregation, কারণ একজন professor দুই department-এ থাকতে পারেন, আর একটি বন্ধ হলেও তিনি থাকেন। Order আর order line হলো composition, কারণ order ছাড়া একটি line-এর কোনো অর্থ নেই। Department-এর বেলায় কেউ শুধু association বললে তাঁকেও ভুল বলা যায় না, কারণ UML নিজেই aggregation-এর আলাদা অর্থ প্রায় কিছুই ঠিক করে দেয়নি।",
  ),
  sections: [
    {
      id: "three-claims",
      title: text("Three claims, each stronger than the last", "তিনটি সম্পর্ক, একটির চেয়ে আরেকটি শক্ত"),
      blocks: [
        {
          type: "text",
          text: text(
            "The three words are not three separate boxes. Composition is a strict kind of aggregation, and aggregation is a kind of association. What changes from one to the next is how much you promise about **ownership** and **lifetime**.",
            "শব্দ তিনটি আলাদা তিনটি খোপ নয়। Aggregation এক ধরনের association, আর composition হলো আরও কড়া এক aggregation। এক ধাপ থেকে আরেক ধাপে গেলে বাড়ে দুটি বিষয়ে আপনার প্রতিশ্রুতি: **মালিক কে**, আর **কে কতদিন বাঁচবে**।",
          ),
        },
        {
          type: "table",
          caption: text("What each relationship promises", "কোন সম্পর্ক কী কথা দেয়"),
          headers: [
            text("Relationship", "সম্পর্ক"),
            text("What you are saying", "আপনি যা বলছেন"),
            text("If the first object is deleted", "প্রথম object মুছে গেলে"),
            text("UML line", "UML-এর রেখা"),
          ],
          rows: [
            [
              text("Association", "Association"),
              text("One object keeps a link to another and uses it.", "এক object আরেকটির খোঁজ রাখে, দরকারে কাজে লাগায়।"),
              text("Nothing happens to the other one.", "অন্যটির কিছু হয় না।"),
              text("Plain line, often with an arrow", "সাধারণ রেখা, অনেক সময় তিরসহ"),
            ],
            [
              text("Aggregation", "Aggregation"),
              text("One object groups others, without owning their lives.", "একজন অন্যদের একত্র করে, কিন্তু তাদের জীবন তার হাতে নয়।"),
              text("The members remain and may be in other groups.", "সদস্যরা থাকে, অন্য দলেও থাকতে পারে।"),
              text("Hollow diamond at the group", "দলের দিকে ফাঁপা diamond"),
            ],
            [
              text("Composition", "Composition"),
              text("One object is made of parts that are only its own.", "অংশগুলো দিয়েই object-টি গড়া, আর সেগুলো কেবল তারই।"),
              text("The parts are deleted too.", "অংশগুলোও মুছে যায়।"),
              text("Filled diamond at the owner", "মালিকের দিকে ভরাট diamond"),
            ],
          ],
        },
      ],
    },
    {
      id: "classify",
      title: text("Classifying the two pairs", "এবার প্রশ্নের দুটি জোড়া"),
      blocks: [
        {
          type: "text",
          text: text(
            "Two questions settle most cases. Can the part belong to two wholes at once? And what should be left when the whole is deleted? Try both on real objects:",
            "বেশির ভাগ সময় দুটি প্রশ্নেই মীমাংসা হয়ে যায়। অংশটি কি একসঙ্গে দুজনের হতে পারে? আর মূল object-টি মুছে দিলে কী থেকে যাওয়া উচিত? কয়েকটি object নিয়ে নিজেই দেখুন:",
          ),
        },
        deleting,
        {
          type: "list",
          items: [
            text(
              "**Department and professors: aggregation.** Professors are hired by the university, may hold joint posts, and move between departments. Closing a department is an administrative change, not the end of a person's record.",
              "**Department ও professor: aggregation।** Professor-কে নিয়োগ দেয় university। তিনি দুই department-এ পড়াতে পারেন, এক department ছেড়ে আরেকটিতে যেতেও পারেন। Department উঠে যাওয়া একটি প্রশাসনিক ব্যাপার, তাতে মানুষটির record মুছে যায় না।",
            ),
            text(
              "**Order and order lines: composition.** A line is created through the order, belongs to that order alone, and is part of its total. If another object could change a line directly, the order could no longer guarantee that the total is right.",
              "**Order ও order line: composition।** Line তৈরি হয় order-এর হাত দিয়ে, থাকে শুধু ওই order-এ, আর মোট দামের হিসাবেও ঢোকে। বাইরের কেউ সরাসরি line বদলাতে পারলে মোট দাম ঠিক আছে কি না, order আর সেই নিশ্চয়তা দিতে পারত না।",
            ),
          ],
        },
      ],
    },
    {
      id: "in-code",
      title: text("How ownership looks in code", "Code-এ মালিকানা কোথায় দেখা যায়"),
      blocks: [
        {
          type: "text",
          text: text(
            "C++ shows the difference in the types. The department holds pointers to professors who live elsewhere. The order holds the lines themselves.",
            "পার্থক্যটি C++-এ type দেখেই ধরা যায়। Department রাখে pointer, professor-রা থাকেন অন্য কোথাও। আর order-এর ভেতরে থাকে আস্ত line-গুলোই।",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("Pointers to members, values for parts", "সদস্যের জন্য pointer, অংশের জন্য value"),
          code: `struct Professor {
    std::string name;
};

class Department {
public:
    void add(Professor& professor) { members.push_back(&professor); }
private:
    std::vector<Professor*> members; // people who live elsewhere
};

class Order {
public:
    void addLine(std::string product, int quantity) {
        lines.push_back({std::move(product), quantity});
    }
private:
    struct Line {
        std::string product;
        int quantity;
    };
    std::vector<Line> lines; // destroyed together with the order
};

int main() {
    Professor rina{"Rina"};
    {
        Department cse;
        cse.add(rina);
    } // cse is destroyed here
    std::cout << rina.name << "\\n"; // prints Rina
}`,
        },
        {
          type: "text",
          text: text(
            "In Java, C#, Python or JavaScript both fields would look the same, a list of references, because the runtime frees an object only when the program can no longer reach it. There, composition shows in behavior: the order creates its own lines, never hands out the changeable list, and nobody else keeps a line. In a relational database the same decision appears as `ON DELETE CASCADE` for order lines, but not for professors.",
            "Java, C#, Python বা JavaScript-এ দুটি field দেখতে একই রকম হতো, দুটিই reference-এর list। Program কোনো object-এর নাগাল আর না পেলে তবেই runtime তার memory খালি করে। তাই composition চিনতে হয় আচরণ দেখে: order নিজের line নিজেই বানায়, বদলানো যায় এমন list বাইরে দেয় না, আর অন্য কেউ কোনো line ধরে রাখে না। Relational database-এ একই সিদ্ধান্ত দেখা যায় `ON DELETE CASCADE` হিসেবে। Order line-এ এটি দেবেন, professor-এ নয়।",
          ),
        },
      ],
    },
    {
      id: "disagreement",
      title: text("Why people argue about aggregation", "Aggregation নিয়ে এত তর্ক কেন"),
      blocks: [
        {
          type: "text",
          text: text(
            "Composition has a clear test. Aggregation does not: UML 2 gives the hollow diamond no fixed meaning beyond a normal association, and the code usually comes out the same. Tutorials even contradict each other about whether an aggregate “owns” its members. So if an interviewer says the department and its professors are just an association, agree that the difference is small, and repeat the part that matters: it is **not** composition.",
            "Composition যাচাই করার পরিষ্কার উপায় আছে, aggregation-এর নেই। ফাঁপা diamond সাধারণ association-এর চেয়ে বাড়তি কী বোঝায়, UML 2 তা ঠিক করে দেয়নি। Code-ও সাধারণত একই দাঁড়ায়। এমনকি aggregation-এ “মালিকানা” আছে কি না, তা নিয়ে tutorial-গুলোও একেক রকম কথা বলে। তাই interviewer যদি বলেন department আর professor তো শুধুই association, মেনে নিন যে তফাত সামান্য। তারপর আসল কথাটি আবার বলুন: এটি composition **নয়**।",
          ),
        },
        {
          type: "note",
          tone: "tip",
          title: text("The domain decides, not the nouns", "শব্দ দেখে নয়, কাজের ধরন দেখে ঠিক করুন"),
          text: text(
            "The same two classes can be classified differently in two systems. For a car dealer, an engine is part of one car and is sold with it: composition. For a repair workshop that takes engines out, stores them and fits them into other cars, an engine has a life of its own: aggregation. Say which rule of the business you are relying on, and your answer is easy to defend.",
            "একই দুটি class, অথচ দুই system-এ উত্তর দুই রকম হতে পারে। গাড়ির showroom-এ engine একটি গাড়িরই অংশ, গাড়ির সঙ্গেই বিক্রি হয়, তাই composition। কিন্তু যে workshop engine খুলে রেখে দেয়, পরে অন্য গাড়িতে লাগায়, সেখানে engine-এর নিজের জীবন আছে, তাই aggregation। ব্যবসার কোন নিয়মের ওপর ভর করে বলছেন সেটি জানিয়ে দিন, তাহলে উত্তরের পক্ষে যুক্তি দেওয়া সহজ হবে।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Association: knows it. Aggregation: groups it. Composition: owns it, and takes it along when deleted.",
      "Association মানে চেনে, aggregation মানে দলে রাখে, composition মানে মালিক, নিজে মুছলে অংশকেও সঙ্গে নেয়।",
    ),
    text(
      "Professors outlive a department and can be shared, so it is an aggregation, or simply an association.",
      "Department উঠে গেলেও professor থাকেন, আবার দুই department-এও থাকতে পারেন। তাই aggregation, কিংবা শুধু association।",
    ),
    text(
      "Order lines belong to one order and make no sense without it, so it is a composition.",
      "Order line একটি order-এরই, তাকে ছাড়া তার মানে থাকে না। তাই composition।",
    ),
    text(
      "Two questions: can the part be shared, and what should remain after a delete?",
      "প্রশ্ন দুটি মনে রাখুন: অংশটি কি একসঙ্গে দুজনের হতে পারে, আর মোছার পরে কী থাকা উচিত?",
    ),
  ],
  references: cite("wiki-class-diagram", "vp-aggregation", "gfg-association", "fowler-ddd-aggregate"),
};
