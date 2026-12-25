import type { AnswerInput } from "@/domain/answer";
import type { LocalizedText } from "@/domain/localized";
import type { Mark, PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { classes, frame, text, trace, vars, type ClassSpecs, type NamedMarks } from "../builders";

const ALL: ClassSpecs = {
  machine: { name: "VendingMachine", at: [1, 0], fields: ["state", "credit"], methods: ["insert()", "select()", "cancel()", "onDropped()", "onJammed()"] },
  slot: { name: "Slot", at: [0, 1], fields: ["price", "count", "blocked"] },
  cash: { name: "CashBox", at: [1, 1], fields: ["notes"], methods: ["changeFor()", "pay()"] },
  dispenser: { name: "Dispenser", type: "interface", at: [2, 1], methods: ["start(slot)"] },
};
const LINKS = ["machine composition slot: 1..*", "machine composition cash: 1", "machine association dispenser: 1"];

function part(ids: readonly string[], marks: NamedMarks) {
  const specs = Object.fromEntries(Object.entries(ALL).filter(([id]) => ids.includes(id)));
  const links = LINKS.filter((link) => ids.includes(link.split(": ")[0].split(" ")[2]));
  return classes(specs, links, marks);
}

const structure = trace(
  text("Four classes around one sale", "একটি বিক্রি ঘিরে চারটি class"),
  { active: text("Added in this step", "এই ধাপে যোগ হলো") },
  [
    {
      id: "classes",
      label: text("The classes", "Class-গুলো"),
      frames: [
        frame(
          text("The machine and its slots", "Machine আর তার slot"),
          text(
            "Each `Slot` holds one kind of product with its price and how many are left. `VendingMachine` has the buttons, the current state and the customer's credit.",
            "প্রতিটি `Slot`-এ এক রকমের product, তার দাম আর কয়টি বাকি। Button-গুলো, এখনকার state আর ক্রেতার জমা টাকা থাকে `VendingMachine`-এর কাছে।",
          ),
          [part(["machine", "slot"], { active: ["machine", "slot", "machine>slot"] })],
        ),
        frame(
          text("The cash box answers one hard question", "একটি কঠিন প্রশ্নের উত্তর দেয় cash box"),
          text(
            "Can I pay back exactly this amount with the notes I have? That needs its own logic, so it does not sit in the button code.",
            "হাতে যে নোট আছে, তা দিয়ে ঠিক এই অঙ্কটি ফেরত দেওয়া যাবে তো? এর নিজস্ব হিসাব আছে, তাই এটি button-এর code-এর মধ্যে রাখা হয়নি।",
          ),
          [part(["machine", "slot", "cash"], { active: ["cash", "machine>cash", "cash.changeFor()"] })],
        ),
        frame(
          text("The motor sits behind an interface", "Motor থাকে interface-এর আড়ালে"),
          text(
            "`start(slot)` only starts the motor. A sensor reports later through `onDropped()` or `onJammed()`. In a test, a fake dispenser can report a jam whenever you like.",
            "`start(slot)` শুধু motor চালু করে। ফল জানায় sensor, একটু পরে, `onDropped()` বা `onJammed()` ডেকে। Test-এ নকল dispenser দিয়ে যখন খুশি আটকে যাওয়ার খবর পাঠানো যায়।",
          ),
          [
            part(["machine", "slot", "cash", "dispenser"], {
              active: ["dispenser", "machine>dispenser", "machine.onDropped()", "machine.onJammed()"],
            }),
          ],
        ),
      ],
    },
  ],
);

type State = "idle" | "money" | "dispensing" | "sold-out";
const PRICE = 40;

interface View {
  state: State;
  credit: number;
  stock: number;
  screen: LocalizedText;
  /** The arrow just taken. */
  via?: `${State}>${State}`;
  refused?: boolean;
  changed?: string[];
}

function machine({ state, credit, stock, screen, via, refused, changed = [] }: View): PanelInput[] {
  const nodes: { id: State; value: string; x: number; y: number }[] = [
    { id: "idle", value: "Idle", x: 2, y: 5 },
    { id: "money", value: "Has\nmoney", x: 98, y: 5 },
    { id: "dispensing", value: "Dispensing", x: 98, y: 95 },
    { id: "sold-out", value: "Sold\nout", x: 2, y: 95 },
  ];
  const edges: { from: State; to: State; label: string }[] = [
    { from: "idle", to: "money", label: "insert" },
    { from: "money", to: "idle", label: "cancel" },
    { from: "money", to: "dispensing", label: "select" },
    { from: "dispensing", to: "idle", label: "dropped, jammed" },
    { from: "dispensing", to: "sold-out", label: "last one" },
    { from: "sold-out", to: "idle", label: "refill" },
  ];
  const here: Mark = refused ? "warn" : "active";
  return [
    {
      kind: "graph",
      directed: true,
      nodes: nodes.map((node) => (node.id === state ? { ...node, mark: here } : node)),
      edges: edges.map((edge) => (via === `${edge.from}>${edge.to}` ? { ...edge, mark: "window" as const } : edge)),
    },
    vars({ credit, price: PRICE, stock, screen }, changed),
  ];
}

const say = {
  welcome: text("Insert money", "টাকা দিন"),
  payFirst: text("Insert money first", "আগে টাকা দিন"),
  choose: text("Choose a product", "Product বেছে নিন"),
  short: text("20 more needed", "আরও 20 লাগবে"),
  wait: text("Please wait", "একটু অপেক্ষা করুন"),
  change: text("Take your change: 60", "ফেরত নিন: 60"),
  refund: text("Sorry, refund: 100", "দুঃখিত, ফেরত: 100"),
  blocked: text("Not available", "এটি এখন নেই"),
};

const states = trace(
  text("The machine changes state, or refuses", "Machine হয় state বদলায়, নয়তো অনুরোধ ফিরিয়ে দেয়"),
  {
    active: text("Current state, or a changed value", "এখনকার state, বা বদলে যাওয়া মান"),
    window: text("The transition just taken", "এইমাত্র যে পথে এলো"),
    warn: text("Request refused, state unchanged", "অনুরোধ ফিরিয়ে দিল, state বদলায়নি"),
  },
  [
    {
      id: "select-first",
      label: text("Selecting before paying", "টাকা না দিয়েই select"),
      frames: [
        frame(
          text("Waiting", "অপেক্ষায়"),
          text(
            "No arrow for select leaves Idle. That missing arrow is the whole rule against dispensing before payment.",
            "Idle থেকে select নামের কোনো তির বেরোয়নি। এই তিরটি না থাকাই টাকার আগে product না দেওয়ার পুরো নিয়ম।",
          ),
          machine({ state: "idle", credit: 0, stock: 2, screen: say.welcome }),
        ),
        frame(
          text("Select is pressed too early", "আগেই select চাপা হলো"),
          text(
            "The machine checks its state, finds that select is not allowed and stops there. The motor code is never reached.",
            "Machine নিজের state দেখে বুঝল এখানে select চলে না, আর ওখানেই থামল। Motor চালানোর code পর্যন্ত কিছু পৌঁছায়ইনি।",
          ),
          machine({ state: "idle", credit: 0, stock: 2, screen: say.payFirst, refused: true, changed: ["screen"] }),
          "error",
        ),
        frame(
          text("20 taka goes in", "20 টাকা ঢুকল"),
          text("Insert is allowed in Idle, so the machine moves to Has money.", "Idle-এ insert চলে, তাই machine গেল Has money-তে।"),
          machine({ state: "money", credit: 20, stock: 2, screen: say.choose, via: "idle>money", changed: ["credit", "screen"] }),
        ),
        frame(
          text("Right state, too little money", "State ঠিক, টাকা কম"),
          text(
            "Select is allowed now, but the state only says that some money is in. The amount needs a second check, 20 against 40.",
            "এবার select চলে। কিন্তু state শুধু বলে কিছু টাকা ঢুকেছে, কত তা বলে না। তাই আরেকটি যাচাই লাগে: দাম 40, আছে 20।",
          ),
          machine({ state: "money", credit: 20, stock: 2, screen: say.short, refused: true, changed: ["screen"] }),
          "error",
        ),
      ],
    },
    {
      id: "sale",
      label: text("A normal sale", "স্বাভাবিক বিক্রি"),
      frames: [
        frame(
          text("100 taka goes in", "100 টাকা ঢুকল"),
          text("The credit is 100 and the machine is in Has money.", "জমা হলো 100, machine এখন Has money-তে।"),
          machine({ state: "money", credit: 100, stock: 2, screen: say.choose, via: "idle>money", changed: ["credit", "screen"] }),
        ),
        frame(
          text("Every check passes, then the motor starts", "সব যাচাই শেষে motor চালু"),
          text(
            "In stock, paid, and 60 can be given back. The state changes before the motor starts, so a second press of select is already refused.",
            "Stock আছে, টাকা আছে, 60 ফেরতও দেওয়া যাবে। Motor চালুর আগেই state বদলায়, তাই দ্বিতীয়বার select চাপলে আর কাজ হয় না।",
          ),
          machine({ state: "dispensing", credit: 100, stock: 2, screen: say.wait, via: "money>dispensing", changed: ["screen"] }),
        ),
        frame(
          text("The sensor sees the item fall", "Sensor দেখল product পড়েছে"),
          text(
            "Only now is the sale final. The stock goes down, the 60 is paid out, the credit becomes 0 and the machine is Idle again.",
            "বিক্রি চূড়ান্ত হলো এবারই। Stock কমল, 60 টাকা ফেরত গেল, জমা হলো 0, আর machine ফিরল Idle-এ।",
          ),
          machine({ state: "idle", credit: 0, stock: 1, screen: say.change, via: "dispensing>idle", changed: ["credit", "stock", "screen"] }),
          "success",
        ),
      ],
    },
    {
      id: "jam",
      label: text("The item gets stuck", "Product আটকে গেল"),
      frames: [
        frame(
          text("The motor is running", "Motor চলছে"),
          text(
            "The customer has paid 100 and chosen. The money is still counted as credit, because nothing has been delivered.",
            "ক্রেতা 100 টাকা দিয়ে product বেছেছেন। টাকাটি এখনও credit হিসেবেই আছে, কারণ হাতে কিছু পৌঁছায়নি।",
          ),
          machine({ state: "dispensing", credit: 100, stock: 2, screen: say.wait, via: "money>dispensing" }),
        ),
        frame(
          text("Nothing falls", "কিছুই পড়ল না"),
          text(
            "The sensor reports a jam. The full 100 goes back, the stock number stays, and the slot is blocked so that the next customer cannot lose money there. Other slots still work, so the machine is Idle.",
            "Sensor জানাল product আটকে গেছে। পুরো 100 টাকা ফেরত গেল, stock-এর সংখ্যা একই থাকল। আর slot-টি বন্ধ হলো, যাতে পরের ক্রেতার টাকা ওখানে না আটকায়। অন্য slot চালু আছে, তাই machine Idle-এ।",
          ),
          machine({ state: "idle", credit: 0, stock: 2, screen: say.refund, via: "dispensing>idle", changed: ["credit", "screen"] }),
        ),
        frame(
          text("The next customer tries the same slot", "পরের ক্রেতা একই slot চাপলেন"),
          text(
            "50 taka is in and the state allows select, but the slot is blocked. The credit stays, so the customer can choose something else or cancel.",
            "50 টাকা ঢুকেছে, state অনুযায়ী select-ও চলে, কিন্তু slot বন্ধ। টাকা জমাই আছে, ক্রেতা অন্য কিছু নিতে পারেন বা cancel করতে পারেন।",
          ),
          machine({ state: "money", credit: 50, stock: 2, screen: say.blocked, refused: true, changed: ["credit", "screen"] }),
          "error",
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "I would have a `VendingMachine` that holds the current state and the credit, `Slot` objects for products, a `CashBox` that works out change, and a `Dispenser` interface in front of the motor. The machine is always in exactly one state: idle, has money, dispensing or sold out. Each action first checks whether it is allowed in the current state, so selecting while idle is refused before any motor code runs. For four states I would use an enum and one table of allowed actions, and move to the State pattern when the states get a lot of behavior of their own. Before starting the motor I check that exact change is possible, and I keep the money refundable until a sensor confirms that the item fell.",
    "আমি রাখব একটি `VendingMachine`, যার কাছে থাকে এখনকার state আর ক্রেতার জমা টাকা। সঙ্গে product-এর জন্য `Slot`, ভাঙতির হিসাবের জন্য `CashBox`, আর motor-এর সামনে `Dispenser` interface। Machine সবসময় ঠিক একটি state-এ থাকে: idle, has money, dispensing বা sold out। যেকোনো কাজের আগে দেখা হয় এই state-এ সেটি চলে কি না। তাই idle অবস্থায় select চাপলে motor-এর code পর্যন্ত পৌঁছানোর আগেই অনুরোধ ফিরে যায়। State মোটে চারটি, তাই আমি নেব enum আর কোন state-এ কী চলে তার একটি table। State-গুলোর নিজস্ব কাজ অনেক বেড়ে গেলে যাব State pattern-এ। Motor চালুর আগে দেখে নেব ঠিক ভাঙতি দেওয়া যাবে কি না। আর sensor product পড়ার খবর না দেওয়া পর্যন্ত টাকা ফেরত দেওয়ার পথ খোলা রাখব।",
  ),
  sections: [
    {
      id: "classes",
      title: text("Assumptions and classes", "কী ধরে নিচ্ছি, আর কোন কোন class"),
      blocks: [
        {
          type: "text",
          text: text(
            "I assume one item for each payment, notes of 10, 20, 50 and 100 taka, and change paid right after the item. Cancel works until the motor starts. “Sold out” means that no slot can sell anything. One empty slot is only a reason to refuse that choice.",
            "ধরে নিচ্ছি একবারের টাকায় একটি product, নোট 10, 20, 50 আর 100 টাকার, আর product পড়ার পরপরই ভাঙতি ফেরত। Motor চালু না হওয়া পর্যন্ত cancel করা যায়। “Sold out” মানে কোনো slot থেকেই আর কিছু বেচা যাবে না। একটি slot খালি হলে শুধু ওই পছন্দটি ফিরিয়ে দেওয়া হয়।",
          ),
        },
        structure,
      ],
    },
    {
      id: "states",
      title: text("States and allowed actions", "State, আর কোথায় কী চলে"),
      blocks: [
        states,
        {
          type: "table",
          caption: text("What each action does in each state", "কোন state-এ কোন কাজে কী হয়"),
          headers: [text("State", "State"), text("Insert", "Insert"), text("Select", "Select"), text("Cancel", "Cancel")],
          rows: [
            [
              text("Idle", "Idle"),
              text("Go to Has money", "Has money-তে যায়"),
              text("**Refused**: pay first", "**না**: আগে টাকা"),
              text("Nothing to cancel", "Cancel করার কিছু নেই"),
            ],
            [
              text("Has money", "Has money"),
              text("Credit grows", "জমা বাড়ে"),
              text("Go to Dispensing if stock, credit and change are all fine", "Stock, টাকা, ভাঙতি সব ঠিক থাকলে Dispensing-এ যায়"),
              text("Refund, go to Idle", "টাকা ফেরত, তারপর Idle"),
            ],
            [
              text("Dispensing", "Dispensing"),
              text("**Refused**, money returned", "**না**, টাকা ফেরত"),
              text("**Refused**: already busy", "**না**: কাজ চলছে"),
              text("**Refused**: too late", "**না**: দেরি হয়ে গেছে"),
            ],
            [
              text("Sold out", "Sold out"),
              text("**Refused**, money returned", "**না**, টাকা ফেরত"),
              text("**Refused**", "**না**"),
              text("Nothing to cancel", "Cancel করার কিছু নেই"),
            ],
          ],
        },
        {
          type: "code",
          language: "cpp",
          title: text("The table as code", "Table-টিই code হিসেবে"),
          code: `enum class State { Idle, HasMoney, Dispensing, SoldOut };
enum class Event { Insert, Select, Cancel, Dropped, Jammed, Refill };

bool allowed(State state, Event event) {
    switch (state) { // no default: the compiler can point out a missing state
        case State::Idle:
            return event == Event::Insert || event == Event::Refill;
        case State::HasMoney:
            return event == Event::Insert || event == Event::Select ||
                   event == Event::Cancel;
        case State::Dispensing:
            return event == Event::Dropped || event == Event::Jammed;
        case State::SoldOut:
            return event == Event::Refill;
    }
    return false;
}`,
        },
        {
          type: "text",
          text: text(
            "Avoid a set of flags such as `hasMoney`, `isDispensing` and `isSoldOut`. Three booleans have eight combinations, and most of them, like dispensing and sold out together, make no sense. One state variable cannot hold a contradiction.",
            "`hasMoney`, `isDispensing`, `isSoldOut`-এর মতো আলাদা flag রাখবেন না। তিনটি boolean মিলে আটটি অবস্থা হয়, আর তার বেশির ভাগেরই কোনো মানে নেই। যেমন একসঙ্গে dispensing আর sold out। State যদি একটিই variable হয়, এমন উল্টোপাল্টা অবস্থা তৈরিই হতে পারে না।",
          ),
        },
      ],
    },
    {
      id: "actions",
      title: text("Refusing invalid actions", "ভুল সময়ের কাজ ঠেকানো"),
      blocks: [
        {
          type: "code",
          language: "cpp",
          title: text("What the machine keeps, and what it can be told", "Machine যা মনে রাখে, আর তাকে যা বলা যায়"),
          code: `// The CashBox, kept here as a plain map: note -> how many are left.
using Cash = std::map<int, int, std::greater<int>>;
std::optional<Cash> changeFor(const Cash& box, int amount); // defined below

struct Slot { int price; int count; bool blocked = false; };

class Dispenser {
public:
    virtual ~Dispenser() = default;
    virtual void start(std::size_t slot) = 0; // the sensor answers later
};

class VendingMachine {
public:
    VendingMachine(std::vector<Slot> slots, Cash box, Dispenser& dispenser);
    std::string insert(int note);
    std::string select(std::size_t number);
    std::string cancel();
    void onDropped();
    void onJammed();

private:
    void finish(const Cash& payOut); // pays, then goes to Idle or SoldOut

    std::vector<Slot> slots_;
    Cash box_, change_;
    Dispenser& dispenser_;
    State state_ = State::Idle;
    int credit_ = 0;
    std::size_t chosen_ = 0;
};`,
        },
        {
          type: "code",
          language: "cpp",
          title: text("Check everything, change state, then start the motor", "আগে সব যাচাই, তারপর state বদল, শেষে motor"),
          code: `std::string VendingMachine::select(std::size_t number) {
    if (!allowed(state_, Event::Select)) return "Not possible now";
    const Slot& slot = slots_.at(number);
    if (slot.blocked || slot.count == 0) return "Not available";
    if (credit_ < slot.price) return "Not enough money";
    const auto change = changeFor(box_, credit_ - slot.price);
    if (!change) return "No change, use exact money or cancel";

    chosen_ = number;
    change_ = *change;
    state_ = State::Dispensing;
    dispenser_.start(number);
    return "Please wait";
}

void VendingMachine::onDropped() {
    if (!allowed(state_, Event::Dropped)) throw std::logic_error("No sale");
    --slots_[chosen_].count;
    finish(change_);
}

void VendingMachine::onJammed() {
    if (!allowed(state_, Event::Jammed)) throw std::logic_error("No sale");
    slots_[chosen_].blocked = true;
    finish(changeFor(box_, credit_).value()); // everything goes back
}`,
        },
        {
          type: "text",
          text: text(
            "Two kinds of refusal are treated differently. A customer pressing a button at the wrong time is normal, so `select` answers with a message. A drop reported when nothing was sold means broken hardware or a bug, so `onDropped` throws.",
            "দুই রকম ভুল এখানে দুভাবে সামলানো হয়েছে। ক্রেতা ভুল সময়ে button চাপবেন, এটি স্বাভাবিক ঘটনা, তাই `select` একটি বার্তা দেয়। কিন্তু কিছু বিক্রিই হয়নি, অথচ product পড়ার খবর এলো, এর মানে hardware নষ্ট বা code-এ bug। তাই `onDropped` exception throw করে।",
          ),
        },
      ],
    },
    {
      id: "enum-or-pattern",
      title: text("Enum or State pattern?", "Enum, নাকি State pattern?"),
      blocks: [
        {
          type: "text",
          text: text(
            "In the State pattern, each state is a class with its own `insert`, `select` and `cancel`, and the machine forwards every call to its current state object. For this machine I choose the enum: four states with little logic each fit on one page, and the code can be compared with the table line by line.",
            "State pattern-এ প্রতিটি state একটি class, যার নিজের `insert`, `select` আর `cancel` আছে। Machine প্রতিটি call এগিয়ে দেয় হাতে থাকা state object-টির কাছে। এই machine-এর জন্য আমি enum-ই নেব। State চারটি, প্রতিটিতে কাজও অল্প, পুরোটা এক পাতায় ধরে। আর table-এর সঙ্গে code লাইন ধরে মিলিয়ে দেখা যায়।",
          ),
        },
        {
          type: "table",
          caption: text("What a later change costs", "পরে বদলাতে গেলে কোনটিতে কী লাগে"),
          headers: [text("Question", "প্রশ্ন"), text("Enum and table", "Enum আর table"), text("State classes", "State class")],
          rows: [
            [
              text("Adding a state", "নতুন state এলে"),
              text("Extend the enum and each `switch`", "Enum আর প্রতিটি `switch` বাড়াতে হয়"),
              text("A new class, plus the states that lead to it", "নতুন class, আর যেসব state থেকে সেখানে যাওয়া যায়"),
            ],
            [
              text("Adding an action", "নতুন কাজ এলে"),
              text("One new method and one table entry", "একটি method, table-এ একটি ঘর"),
              text("A method in every state class, or a default in their base class", "প্রতিটি state class-এ একটি করে method, বা base class-এ একটি default"),
            ],
            [
              text("Seeing all transitions", "সব transition একসঙ্গে দেখা"),
              text("In one place", "এক জায়গাতেই"),
              text("Spread over the classes", "নানা class-এ ছড়ানো"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "I would switch when card payments arrive. Waiting for the bank has a timeout, a retry and its own screen, and the same `if (state_ == ...)` would start to appear in every method.",
            "Card-এ টাকা নেওয়া শুরু হলে আমি pattern-এ চলে যেতাম। Bank-এর উত্তরের অপেক্ষায় থাকা মানে আলাদা timeout, আবার চেষ্টা, আলাদা screen। তখন একই `if (state_ == ...)` প্রতিটি method-এ ঢুকতে শুরু করে।",
          ),
        },
      ],
    },
    {
      id: "change",
      title: text("Can the machine give change?", "ভাঙতি দেওয়া যাবে তো?"),
      blocks: [
        {
          type: "text",
          text: text(
            "The usual method is greedy: take the largest note that fits, and repeat. With 10, 20, 50 and 100 and a full box it always works. A real box runs out. Suppose 60 is due and the box has one 50 and three 20s, but no 10. Greedy takes the 50 and is stuck at 10, although 20 + 20 + 20 was possible. So the search has to be able to step back:",
            "চেনা উপায়টি greedy: আঁটে এমন সবচেয়ে বড় নোটটি নিন, তারপর আবার। 10, 20, 50 আর 100-র নোট যথেষ্ট থাকলে এতে সবসময় কাজ হয়। কিন্তু আসল box-এ নোট ফুরায়। ধরুন ফেরত দিতে হবে 60, আর box-এ আছে একটি 50 ও তিনটি 20, কোনো 10 নেই। Greedy আগে 50 নিয়ে বাকি 10-এ এসে আটকে যায়, অথচ 20 + 20 + 20 দিলেই হতো। তাই দরকার হলে এক ধাপ পিছিয়ে আসার উপায় রাখতে হয়:",
          ),
        },
        {
          type: "code",
          language: "cpp",
          title: text("Largest first, but able to step back", "বড় নোট আগে, দরকারে পিছিয়ে আসা"),
          code: `std::optional<Cash> payFrom(Cash::const_iterator note,
                            Cash::const_iterator end, int amount) {
    if (amount == 0) return Cash{};
    if (note == end) return std::nullopt;
    const auto [value, count] = *note;
    for (int used = std::min(count, amount / value); used >= 0; --used) {
        auto rest = payFrom(std::next(note), end, amount - used * value);
        if (!rest) continue; // the smaller notes cannot finish it
        if (used > 0) (*rest)[value] = used;
        return rest;
    }
    return std::nullopt;
}

std::optional<Cash> changeFor(const Cash& box, int amount) {
    return payFrom(box.begin(), box.end(), amount);
}`,
        },
        {
          type: "text",
          text: text(
            "`select` calls this before the motor starts. If the answer is no, the sale does not begin and the customer can cancel. A full refund is always possible, because the inserted notes are in the box until the sale is final.",
            "`select` এটি call করে motor চালুর আগে। উত্তর না হলে বিক্রি শুরুই হয় না, ক্রেতা cancel করতে পারেন। আর পুরো টাকা ফেরত দেওয়া সবসময়ই সম্ভব, কারণ বিক্রি চূড়ান্ত হওয়ার আগে ক্রেতার দেওয়া নোটগুলো box-এই থাকে।",
          ),
        },
      ],
    },
    {
      id: "failure",
      title: text("If it fails halfway", "মাঝপথে ভেঙে পড়লে"),
      blocks: [
        {
          type: "text",
          text: text(
            "A sale either completes or leaves the customer with their money. A jam is the easy case, since the sensor reports it. In a power cut, memory is lost and the item may or may not have fallen. So write “dispensing slot 3, credit 100” to permanent storage **before** starting the motor. After a restart that record says a sale was left open. The software cannot know whether the item fell, so block the slot, log the case for the operator, and agree with the business in advance who gets the benefit of the doubt.",
            "বিক্রি হয় পুরোটা হবে, নয়তো ক্রেতার টাকা ক্রেতার কাছেই থাকবে। Product আটকে গেলে সামলানো সহজ, sensor-ই জানিয়ে দেয়। বিদ্যুৎ চলে গেলে ঝামেলা বেশি। Memory মুছে গেল, product পড়েছে কি না সেটিও জানা নেই। তাই motor চালুর **আগেই** স্থায়ী storage-এ লিখে রাখুন, “slot 3 থেকে product যাচ্ছে, জমা 100”। আবার চালু হলে এই লেখা দেখে বোঝা যাবে একটি বিক্রি শেষ হয়নি। Product পড়েছিল কি না, software তা জানতে পারে না। তাই slot বন্ধ রাখুন, operator-এর জন্য ঘটনাটি log করুন, আর এমন সন্দেহের বেলায় টাকা ফেরত যাবে কি না, সেটি ব্যবসার সঙ্গে আগেই ঠিক করে রাখুন।",
          ),
        },
        {
          type: "text",
          text: text(
            "Next I would add a timeout that returns forgotten money, the refill flow with its door sensor, and tests that try every event in every state. With six events and four states that is only 24 cases.",
            "এরপর যোগ করতাম ভুলে ফেলে যাওয়া টাকা ফেরতের একটি timeout, দরজার sensor-সহ refill-এর কাজ, আর এমন test যা প্রতিটি state-এ প্রতিটি event চালিয়ে দেখে। ছয়টি event, চারটি state, সব মিলিয়ে মোটে 24টি case।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Keep one state variable and check every action against it first. Then no path leads to dispensing before payment.",
      "State রাখুন একটিমাত্র variable-এ, আর যেকোনো কাজের আগে সেটি দেখুন। তাহলে টাকার আগে product বেরোনোর পথই থাকে না।",
    ),
    text(
      "An enum with a table suits a few simple states. The State pattern suits states with a lot of behavior.",
      "সহজ কয়েকটি state হলে enum আর table। State-গুলোর নিজের কাজ অনেক হলে State pattern।",
    ),
    text(
      "Check stock, credit and change before the motor starts, and change the state before it too.",
      "Stock, টাকা আর ভাঙতি দেখুন motor চালুর আগে। State-ও বদলান তার আগেই।",
    ),
    text(
      "Greedy change can fail when the box lacks notes, even if a correct answer exists.",
      "Box-এ সব নোট না থাকলে greedy আটকে যেতে পারে, ঠিক উত্তর থাকা সত্ত্বেও।",
    ),
  ],
  references: cite("rg-state", "cpp-core-guidelines", "ms-exceptions", "wiki-exception-safety"),
};
