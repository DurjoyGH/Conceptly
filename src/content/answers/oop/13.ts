import type { AnswerInput } from "@/domain/answer";
import type { PanelInput } from "@/domain/visual";
import { cite } from "../../sources";
import { frame, objects, text, trace, type NamedMarks } from "../builders";

interface State {
  balance: number;
  status: "active" | "locked";
  history: string;
  /** What a caller got back from `getHistory()`, when it is a copy. */
  copy?: string;
  /** The caller holds the wallet's own list. */
  leaked?: boolean;
}

function wallet({ balance, status, history, copy, leaked }: State, marks: NamedMarks = {}): PanelInput[] {
  const seen = leaked ? "log" : copy === undefined ? undefined : "copy";
  return [
    objects(
      {
        variables: [{ name: "wallet", to: "wallet1" }, ...(seen ? [{ name: "seen", to: seen }] : [])],
        objects: [
          {
            id: "wallet1",
            type: "Wallet",
            fields: [
              { name: "balance", value: String(balance) },
              { name: "status", value: status },
              { name: "history", to: "log" },
            ],
          },
          { id: "log", type: "Array", fields: [{ name: "values", value: history }] },
          ...(copy === undefined ? [] : [{ id: "copy", type: "Array", fields: [{ name: "values", value: copy }] }]),
        ],
      },
      marks,
    ),
  ];
}

const START: State = { balance: 200, status: "locked", history: "+200" };

const twoInterfaces = trace(
  text("The same private fields, two public interfaces", "একই private field, দুই রকম public interface"),
  {
    active: text("Changed or created in this step", "এই ধাপে বদলাল বা তৈরি হলো"),
    window: text("Read in this step", "এই ধাপে পড়া হচ্ছে"),
    done: text("Protected by the wallet", "Wallet নিজে আগলে রাখল"),
    warn: text("Breaks a rule of the wallet", "Wallet-এর নিয়ম ভাঙল"),
  },
  [
    {
      id: "setters",
      label: text("A setter for each field", "Field ধরে ধরে setter"),
      frames: [
        frame(
          text("A locked wallet with 200 in it", "Lock করা wallet, ভেতরে 200"),
          text(
            "The rules of the business: a locked wallet cannot pay, the balance never goes below zero, and every change is recorded.",
            "ব্যবসার নিয়ম তিনটি: lock করা wallet থেকে টাকা যাবে না, balance শূন্যের নিচে নামবে না, আর প্রতিটি লেনদেন লেখা থাকবে।",
          ),
          wallet(START, { window: ["wallet1"] }),
        ),
        frame(
          text("setBalance(-100) is accepted", "setBalance(-100) মেনে নিল"),
          text(
            "One screen forgot to check the status and the amount. The setter stores whatever it gets, and all three rules are broken at once.",
            "একটি screen status বা টাকার পরিমাণ দেখতে ভুলে গেছে। Setter যা পেয়েছে তা-ই বসিয়ে দিল। তিনটি নিয়মই ভাঙল একসঙ্গে।",
          ),
          wallet({ ...START, balance: -100 }, { warn: ["wallet1.balance"], window: ["wallet1.status"] }),
        ),
        frame(
          text("getHistory() hands out the real list", "getHistory() আসল list-টিই দিয়ে দিল"),
          text(
            "Private protects the field, not the array behind it. The caller's `seen` now refers to the same array as the wallet does.",
            "Private আগলে রাখে field-টিকে, তার ওপারের array-কে নয়। Caller-এর `seen` আর wallet, দুজনেই এখন একই array দেখছে।",
          ),
          wallet({ ...START, balance: -100, leaked: true }, { window: ["seen", "wallet1.history"] }),
        ),
        frame(
          text("The history is emptied from outside", "বাইরে থেকেই history খালি"),
          text(
            "A report calls `seen.pop()` while building its own view. The wallet loses its record without one of its methods being called.",
            "একটি report নিজের হিসাব সাজাতে গিয়ে `seen.pop()` ডাকল। Wallet-এর একটি method-ও চলল না, অথচ তার history মুছে গেল।",
          ),
          wallet({ ...START, balance: -100, history: "–", leaked: true }, { warn: ["seen", "log", "log.values"] }),
        ),
      ],
    },
    {
      id: "operations",
      label: text("Operations with a purpose", "কাজের নামে operation"),
      frames: [
        frame(
          text("The same wallet", "সেই একই wallet"),
          text(
            "The fields are the same. The class now offers `pay`, `unlock` and `getHistory`, and no setters.",
            "Field একই আছে। তবে class এখন দেয় `pay`, `unlock` আর `getHistory`, কোনো setter নেই।",
          ),
          wallet(START, { window: ["wallet1"] }),
        ),
        frame(
          text("pay(300) is refused", "pay(300) ফিরিয়ে দিল"),
          text(
            "The wallet checks its own status first and throws an error. No caller can forget the check, because no caller makes it.",
            "Wallet আগে নিজের status দেখে error দিল। যাচাই করতে caller ভুলবে, সে সুযোগই নেই, কারণ যাচাইটি caller-এর হাতে নয়।",
          ),
          wallet(START, { done: ["wallet1.balance", "wallet1.status"] }),
        ),
        frame(
          text("unlock(), then pay(150)", "unlock(), তারপর pay(150)"),
          text(
            "One call to `pay` updates the balance and the history together, so the two can never disagree.",
            "`pay`-র এক call-এই balance আর history একসঙ্গে বদলায়। তাই একটির সঙ্গে আরেকটির গরমিল হওয়ার উপায় নেই।",
          ),
          wallet(
            { balance: 50, status: "active", history: "+200, -150" },
            { active: ["wallet1.balance", "wallet1.status", "log.values"] },
          ),
        ),
        frame(
          text("getHistory() returns a copy", "getHistory() দেয় একটি copy"),
          text(
            "The report may change its own array as it likes. `seen.pop()` shortens the copy, and the wallet keeps both entries.",
            "Report নিজের array নিয়ে যা খুশি করুক। `seen.pop()`-এ ছোট হলো copy-টি, wallet-এর দুটি লেখাই অক্ষত।",
          ),
          wallet(
            { balance: 50, status: "active", history: "+200, -150", copy: "+200" },
            { active: ["seen", "copy.values"], done: ["log", "log.values"] },
          ),
        ),
      ],
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Not really. If every private field has a public getter and setter, any code can read and replace every value, which is nearly the same as making the fields public. The class still cannot protect its own rules, so each caller has to remember them. To improve it, I would look at what callers do with those getters and setters, and offer those actions as methods, such as `pay()` or `lock()`. Then I would remove the setters, keep only the getters somebody needs, and return copies or read-only views of lists. For a class that only carries data, such as a request or response object, plain fields are fine.",
    "সত্যি বলতে, না। প্রতিটি private field-এর জন্য public getter আর setter থাকলে যে কেউ সব মান পড়তেও পারে, বদলাতেও পারে। Field-গুলো public রাখলে যা হতো, প্রায় তা-ই। Class নিজের নিয়ম নিজে রক্ষা করতে পারে না, প্রত্যেক caller-কে সেগুলো মনে রাখতে হয়। ঠিক করতে হলে আমি আগে দেখি caller-রা ওই getter আর setter দিয়ে আসলে কী কাজ করছে, তারপর সেই কাজগুলোকেই method বানাই, যেমন `pay()` বা `lock()`। এরপর setter তুলে দিই, যে getter সত্যিই কারও লাগে শুধু সেটি রাখি, আর list চাইলে দিই copy বা read-only view। যে class শুধু data বয়ে নেয়, যেমন request বা response object, তার জন্য সাদামাটা field-ই যথেষ্ট।",
  ),
  sections: [
    {
      id: "diagnosis",
      title: text("What is private here, really?", "Private হলো আসলে কোনটুকু?"),
      blocks: [
        {
          type: "code",
          language: "typescript",
          title: text("The teammate's class", "Teammate যেমন লিখেছে"),
          code: `type Status = "active" | "locked";

class OpenWallet {
  private balance = 0;
  private status: Status = "active";
  private history: number[] = [];

  getBalance() { return this.balance; }
  setBalance(value: number) { this.balance = value; }
  getStatus() { return this.status; }
  setStatus(value: Status) { this.status = value; }
  getHistory() { return this.history; }
  setHistory(value: number[]) { this.history = value; }
}

// Every place that takes money has to repeat this, correctly
function payFrom(wallet: OpenWallet, amount: number) {
  if (wallet.getStatus() === "active" && wallet.getBalance() >= amount) {
    wallet.setBalance(wallet.getBalance() - amount);
    wallet.getHistory().push(-amount);
  }
}`,
        },
        {
          type: "text",
          text: text(
            "Look at `payFrom`. It knows that a locked wallet cannot pay, that the balance must cover the amount and that history has to be updated. Those are the wallet's own rules, yet the wallet contains none of them. When checkout, bill payment and a nightly job each take money, there are three copies of the rules, and one of them will be out of date.",
            "`payFrom`-এর দিকে তাকান। Lock করা wallet থেকে টাকা যাবে না, balance-এ কুলাতে হবে, history-ও লিখতে হবে, সবই সে জানে। অথচ এগুলো wallet-এর নিজের নিয়ম, আর wallet-এর ভেতরেই তার একটিও নেই। Checkout, bill payment আর রাতের একটি job, তিন জায়গা থেকে টাকা কাটলে নিয়মেরও তিনটি copy হবে। কোনো একদিন তার একটি পুরোনো হয়ে পড়ে থাকবে।",
          ),
        },
        twoInterfaces,
        {
          type: "text",
          text: text(
            "To be fair, a setter is slightly better than a public field. It gives you one place to add a check or a log line later. But the interface still says “put any value here”, and callers will be written that way.",
            "তবে এটাও ঠিক, public field-এর চেয়ে setter একটু ভালো। পরে কোনো যাচাই বা log যোগ করার একটি জায়গা অন্তত থাকে। কিন্তু বাইরে থেকে দেখলে সে এখনও বলছে “যা খুশি মান বসাও”, আর caller-রাও সেভাবেই code লিখবে।",
          ),
        },
      ],
    },
    {
      id: "improve",
      title: text("Design the interface from the callers' side", "Caller-এর চোখ দিয়ে interface সাজান"),
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: text("Find who uses each accessor, and why", "কোন accessor কে ডাকে, কেন ডাকে"),
              text: text(
                "Delete the ones nobody calls. Generated code usually has several.",
                "যেগুলো কেউ ডাকে না, মুছে দিন। Generate করা code-এ এমন কয়েকটি থাকেই।",
              ),
            },
            {
              title: text("Turn each sequence into one operation", "একসঙ্গে ডাকা কয়েকটি call মিলিয়ে একটি কাজ"),
              text: text(
                "Get, check, set is a hidden operation waiting for a name. Here the name is `pay`. This is the advice known as “tell, don't ask”.",
                "আগে get, তারপর যাচাই, তারপর set, এর আড়ালে একটি আস্ত কাজ লুকিয়ে আছে, শুধু নামটি নেই। এখানে নাম হবে `pay`। এই পরামর্শেরই চলতি নাম “tell, don't ask”।",
              ),
            },
            {
              title: text("Move the rule inside with it", "নিয়মটিও সঙ্গে ভেতরে নিন"),
              text: text(
                "Renaming `setStatus` to `lock` changes little if callers must still check something first.",
                "`setStatus`-এর নাম বদলে `lock` রাখলেন, কিন্তু আগে কিছু যাচাই করার দায় caller-এরই রয়ে গেল, তাহলে লাভ সামান্যই।",
              ),
            },
            {
              title: text("Keep the questions callers really ask", "যে প্রশ্ন সত্যিই করা হয়, সেটির উত্তর থাকুক"),
              text: text(
                "A screen has to show the balance, so a getter for it is right. For lists, return a copy or a read-only view.",
                "Screen-এ balance দেখাতেই হবে, তাই তার getter থাকা ঠিক। List হলে copy বা read-only view দিন।",
              ),
            },
          ],
        },
        {
          type: "code",
          language: "typescript",
          title: text("Same fields, a smaller and stronger interface", "একই field, interface ছোট কিন্তু মজবুত"),
          code: `class Wallet {
  private balance = 0;
  private status: "active" | "locked" = "active";
  private history: number[] = [];

  deposit(amount: number) {
    if (amount <= 0) throw new Error("Amount must be positive");
    this.record(amount);
  }

  pay(amount: number) {
    if (this.status === "locked") throw new Error("Wallet is locked");
    if (amount <= 0) throw new Error("Amount must be positive");
    if (amount > this.balance) throw new Error("Not enough balance");
    this.record(-amount);
  }

  lock() { this.status = "locked"; }
  unlock() { this.status = "active"; }

  getBalance() { return this.balance; }
  getHistory() { return [...this.history]; } // a copy

  private record(change: number) {
    this.balance += change;
    this.history.push(change);
  }
}`,
        },
        {
          type: "text",
          text: text(
            "Now the class can promise something: the balance is never negative and always equals the sum of its history. You can check that promise by reading one file. You could also store only the history and calculate the balance, and no caller would notice. That freedom to change the inside is the real test of encapsulation.",
            "এবার class-টি একটি কথা দিতে পারে: balance কখনও শূন্যের নিচে নামবে না, আর history-র যোগফলের সঙ্গে সব সময় মিলবে। কথাটি সত্যি কি না, একটি file পড়লেই বোঝা যায়। চাইলে শুধু history জমা রেখে balance হিসাব করেও দিতে পারেন, কোনো caller টের পাবে না। ভেতরটা এভাবে স্বাধীনভাবে বদলানো যায় কি না, encapsulation-এর আসল পরীক্ষা সেখানেই।",
          ),
        },
      ],
    },
    {
      id: "exceptions",
      title: text("When getters and setters are fine", "Getter, setter যেখানে ঠিকই আছে"),
      blocks: [
        {
          type: "table",
          caption: text("Does the class have rules to protect?", "Class-টির কি আগলে রাখার মতো নিয়ম আছে?"),
          headers: [text("Kind of class", "Class-এর ধরন"), text("Public interface", "Public interface"), text("Why", "কেন")],
          rows: [
            [
              text("Wallet, order, booking", "Wallet, order, booking"),
              text("Operations, few getters, no setters", "Operation, অল্প কয়টি getter, setter নেই"),
              text("Some combinations of values are wrong.", "কিছু কিছু মান একসঙ্গে থাকাটাই ভুল।"),
            ],
            [
              text("Request or response (DTO)", "Request বা response (DTO)"),
              text("Plain fields, a `record` in Java or C#", "সাদামাটা field, Java বা C#-এ `record`"),
              text("It only carries data between two parts.", "এর কাজ শুধু এক জায়গা থেকে আরেক জায়গায় data নেওয়া।"),
            ],
            [
              text("Class filled in by a framework", "Framework যে class ভরে দেয়"),
              text("What the framework needs, kept non-public if possible", "Framework যা চায় তা-ই, পারলে public না করে"),
              text("Some libraries need accessors. Your own code does not have to use them.", "কিছু library-র accessor লাগে। তাই বলে আপনার code-কেও তা ব্যবহার করতে হবে না।"),
            ],
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: text("Do not start a war on getters", "সব getter তুলে দিতে যাবেন না"),
          text: text(
            "Experienced engineers disagree on how far to take this. Martin Fowler warns that removing every query method makes code awkward, because objects sometimes work together by giving information. Setters are the ones to question first, since they let outsiders decide the state.",
            "কতদূর যাওয়া উচিত, তা নিয়ে অভিজ্ঞদের মধ্যেও মতভেদ আছে। Martin Fowler সাবধান করেন, তথ্য দেয় এমন সব method তুলে দিলে code উল্টো জটিল হয়ে যায়, কারণ অনেক সময় object-রা একে অন্যকে তথ্য দিয়েই কাজ সারে। আগে প্রশ্ন তুলুন setter নিয়ে, কারণ setter থাকলে ভেতরের state কী হবে, তা ঠিক করে বাইরের code।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Private fields with a getter and setter each are close to public fields. The keyword alone protects nothing.",
      "Private field, কিন্তু প্রতিটির getter আর setter আছে, মানে প্রায় public-ই। শুধু keyword দিয়ে কিছু রক্ষা হয় না।",
    ),
    text(
      "Ask what callers are trying to do, and make that the method.",
      "Caller আসলে কোন কাজটি করতে চাইছে, সেটি খুঁজে বের করুন। Method হবে সেটিই।",
    ),
    text(
      "A getter that returns the internal list gives away the list. Return a copy or a read-only view.",
      "ভেতরের list ফেরত দেওয়া মানে আসল list-টিই অন্যের হাতে তুলে দেওয়া। Copy বা read-only view দিন।",
    ),
    text(
      "Classes with rules need operations. Classes that only carry data do not.",
      "যে class-এর নিয়ম আছে, তার চাই operation। যে শুধু data বয়, তার লাগে না।",
    ),
  ],
  references: cite("fowler-getter", "fowler-tell-dont-ask", "fowler-anemic", "ms-ddd-domain-model", "cpp-core-guidelines"),
};
