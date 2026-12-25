import type { AnswerInput } from "@/domain/answer";
import type { FrameInput } from "@/domain/visual";
import type { LocalizedText } from "@/domain/localized";
import { cite } from "../../sources";
import { frame, text, trace, vars } from "../builders";

interface Step {
  call: string;
  title: LocalizedText;
  body: LocalizedText;
}

const isValid = (balance: number) => Number.isSafeInteger(balance) && balance >= 0;

/** Every line of code writes the field directly. Nothing checks it. */
function openField(steps: readonly (Step & { next: (balance: number) => number })[]): FrameInput[] {
  let balance = 50_000;
  return steps.map(({ call, title, body, next }) => {
    balance = next(balance);
    const broken = !isValid(balance);
    const panel = vars({ code: call, check: text("none", "নেই"), balance }, ["code"]);
    return frame(title, body, [broken ? markBalance(panel, "warn") : panel], broken ? "error" : "normal");
  });
}

/** Every call passes through the checks of the class. */
function guardedField(steps: readonly (Step & { amount?: number; kind?: "deposit" | "withdraw" })[]): FrameInput[] {
  let balance = 50_000;
  return steps.map(({ call, title, body, amount = 0, kind }) => {
    const wholeAndPositive = Number.isSafeInteger(amount) && amount > 0;
    const covered = kind !== "withdraw" || amount <= balance;
    const accepted = wholeAndPositive && covered;
    if (kind && accepted) balance += kind === "deposit" ? amount : -amount;
    const check = !kind
      ? text("passed", "পাস")
      : !wholeAndPositive
        ? text("refused: bad amount", "নাকচ: অঙ্ক ঠিক নেই")
        : covered
          ? text("passed", "পাস")
          : text("refused: not enough", "নাকচ: টাকা কম");
    return frame(title, body, [markBalance(vars({ code: call, check, "#balance": balance }, ["code"]), "done")]);
  });
}

function markBalance(panel: ReturnType<typeof vars>, mark: "warn" | "done"): ReturnType<typeof vars> {
  return { ...panel, items: panel.items.map((item, index) => (index === panel.items.length - 1 ? { ...item, mark } : item)) };
}

const guarding = trace(
  text("The same mistakes, with and without a guard", "একই ভুল, একবার পাহারা ছাড়া, একবার পাহারাসহ"),
  {
    active: text("The code that runs", "যে code চলছে"),
    done: text("Valid balance", "Balance ঠিক আছে"),
    warn: text("Invalid balance", "Balance ঠিক নেই"),
  },
  [
    {
      id: "open",
      label: text("Public field", "Public field"),
      frames: openField([
        {
          call: "balance = 50000",
          title: text("Everything looks fine", "শুরুতে সব ঠিকঠাক"),
          body: text(
            "The account holds 50000 poisha, which is 500 taka. The field is public, so any code can write to it.",
            "Account-এ আছে ৫০০ টাকা, মানে 50000 পয়সা। Field-টি public, তাই যেকোনো code এতে লিখতে পারে।",
          ),
          next: (balance) => balance,
        },
        {
          call: "balance -= 90000",
          title: text("One screen forgets the check", "একটি screen যাচাই করতে ভুলে গেল"),
          body: text(
            "Other screens compare with the balance first. This one does not, and the account is now below zero.",
            "অন্য screen-গুলো আগে balance মিলিয়ে নেয়। এটি নেয়নি, আর account চলে গেল শূন্যের নিচে।",
          ),
          next: (balance) => balance - 90_000,
        },
        {
          call: 'balance = Number("12o0")',
          title: text("A typo in an admin form", "Admin form-এ একটি টাইপের ভুল"),
          body: text(
            "Someone typed the letter o. The result is `NaN`, and `NaN < 0` is false, so a later test for a negative balance finds nothing.",
            "কেউ শূন্যের জায়গায় o অক্ষর টাইপ করেছেন। ফল হলো `NaN`। আবার `NaN < 0` false, তাই পরে ঋণাত্মক balance খুঁজলেও এটি ধরা পড়বে না।",
          ),
          next: () => Number("12o0"),
        },
      ]),
    },
    {
      id: "guarded",
      label: text("Private field, checked methods", "Private field, যাচাই করা method"),
      frames: guardedField([
        {
          call: "new BankAccount(50000)",
          title: text("Valid from the first moment", "প্রথম মুহূর্ত থেকেই ঠিক"),
          body: text(
            "The constructor checks the opening balance. An account with a bad balance is never created at all.",
            "Constructor শুরুর balance যাচাই করে নেয়। ভুল balance-এর account তৈরিই হতে পারে না।",
          ),
        },
        {
          call: "deposit(20000)",
          kind: "deposit",
          amount: 20_000,
          title: text("A normal deposit", "সাধারণ একটি জমা"),
          body: text("The amount is a positive whole number, so it is added.", "অঙ্কটি ধনাত্মক পূর্ণসংখ্যা, তাই যোগ হলো।"),
        },
        {
          call: "withdraw(90000)",
          kind: "withdraw",
          amount: 90_000,
          title: text("Too much is asked", "যা আছে তার বেশি চাওয়া হলো"),
          body: text(
            "The check runs before the subtraction. The method throws, and the balance is exactly what it was.",
            "বিয়োগ করার আগেই যাচাই হয়। Method error throw করল, balance যা ছিল হুবহু তা-ই রইল।",
          ),
        },
        {
          call: "deposit(-5000)",
          kind: "deposit",
          amount: -5_000,
          title: text("A withdrawal in disguise", "জমার নামে টাকা তোলা"),
          body: text(
            "Adding a negative number would take money out without the withdrawal check. The amount rule stops it.",
            "ঋণাত্মক সংখ্যা যোগ করা মানে তোলার যাচাই এড়িয়ে টাকা বের করা। অঙ্কের নিয়মটি এখানে আটকে দিল।",
          ),
        },
        {
          call: 'deposit(Number("12o0"))',
          kind: "deposit",
          amount: Number("12o0"),
          title: text("The typo again", "আবার সেই টাইপের ভুল"),
          body: text(
            "`NaN` is not a whole number, so it never reaches the balance. The error appears at the line that caused it.",
            "`NaN` পূর্ণসংখ্যা নয়, তাই balance পর্যন্ত পৌঁছাতেই পারল না। Error দেখা দিল ঠিক সেই লাইনে, যেখানে ভুলটি হয়েছে।",
          ),
        },
      ]),
    },
  ],
);

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "Encapsulation means keeping data together with the code that works on it, and letting the outside reach that data only through operations the class has chosen. For a `BankAccount`, I would make the balance private and offer `deposit` and `withdraw`, with no `setBalance`. Each method checks its input first and changes the balance only when the result is valid. The constructor applies the same rule, so an invalid account cannot exist. I would store money as a whole number of the smallest unit, not as a decimal fraction. One limit is worth mentioning: a class protects one object in memory, so two servers withdrawing at the same time still need the database to guard the row.",
    "Encapsulation মানে data আর তা নিয়ে কাজ করা code একসঙ্গে রাখা, আর বাইরের সবাইকে শুধু class-এর বেছে দেওয়া কাজগুলোর মধ্য দিয়ে সেই data-র কাছে আসতে দেওয়া। `BankAccount`-এ balance থাকবে private, বাইরে থাকবে `deposit` আর `withdraw`, `setBalance` বলে কিছু থাকবে না। প্রতিটি method আগে input যাচাই করবে, ফল ঠিক থাকলে তবেই balance বদলাবে। Constructor-ও একই নিয়ম মানবে, তাই ভুল অবস্থার account তৈরিই হবে না। টাকার হিসাব রাখব সবচেয়ে ছোট এককের পূর্ণসংখ্যায়, দশমিকে নয়। একটি সীমার কথাও বলে রাখা ভালো: class পাহারা দেয় memory-র একটি object-কে। দুটি server একই সময়ে টাকা তুললে row-টিকে পাহারা দিতে হবে database-কেই।",
  ),
  sections: [
    {
      id: "rule",
      title: text("Start from the rule, not from the keyword", "শুরু করুন নিয়ম থেকে, keyword থেকে নয়"),
      blocks: [
        {
          type: "text",
          text: text(
            "Before you write `private`, say what must always be true. For this account: **the balance is a whole number of poisha and never below zero**. A rule like this, which has to hold before and after every call, is called an **invariant**. Encapsulation is how you make sure only a few lines of code are able to break it.",
            "`private` লেখার আগে ঠিক করুন কোন কথাটি সবসময় সত্যি থাকতে হবে। এই account-এর বেলায় সেটি হলো: **balance হবে পয়সার পূর্ণসংখ্যা, আর কখনও শূন্যের নিচে নামবে না**। প্রতিটি call-এর আগে ও পরে যে নিয়ম টিকে থাকতে হয়, তাকে বলে **invariant**। Encapsulation-এর কাজ হলো এই নিয়ম ভাঙার ক্ষমতা মাত্র কয়েক লাইন code-এর মধ্যে আটকে রাখা।",
          ),
        },
        {
          type: "text",
          text: text(
            "It has a second benefit. Callers never see how the balance is stored. If you later calculate it from a list of transactions, their code stays the same.",
            "আরেকটি লাভও আছে। Balance ভেতরে কীভাবে রাখা হয়, caller তা দেখে না। পরে যদি transaction-এর list থেকে হিসাব করে balance বের করতে চান, তাদের code বদলাতে হবে না।",
          ),
        },
      ],
    },
    {
      id: "design",
      title: text("A BankAccount that guards itself", "যে BankAccount নিজেকে নিজেই আগলায়"),
      blocks: [
        {
          type: "code",
          language: "typescript",
          title: text("Check first, change second", "আগে যাচাই, তারপর বদল"),
          code: `class InsufficientFunds extends Error {}

function requireValidAmount(poisha: number): void {
  if (!Number.isSafeInteger(poisha) || poisha <= 0) {
    throw new RangeError("Amount must be a positive whole number");
  }
}

class BankAccount {
  #balance: number; // in poisha: whole, never below zero

  constructor(openingBalance = 0) {
    if (openingBalance !== 0) requireValidAmount(openingBalance);
    this.#balance = openingBalance;
  }

  get balance(): number {
    return this.#balance;
  }

  deposit(poisha: number): void {
    requireValidAmount(poisha);
    requireValidAmount(this.#balance + poisha); // still exact, not too large
    this.#balance += poisha;
  }

  withdraw(poisha: number): void {
    requireValidAmount(poisha);
    if (poisha > this.#balance) {
      throw new InsufficientFunds("Not enough money in the account");
    }
    this.#balance -= poisha;
  }
}`,
        },
        {
          type: "list",
          items: [
            text(
              "**No `setBalance`.** A setter lets the caller decide the new balance, and with it the rules. `withdraw` says what happened, and the account decides whether it may. If staff must correct a mistake, add a named operation for that, with its own checks and a record of who did it.",
              "**`setBalance` নেই।** Setter থাকলে নতুন balance কত হবে তা caller ঠিক করে, মানে নিয়মও তখন তার হাতে। `withdraw` শুধু জানায় কী করতে চাই, অনুমতি দেয় account। কর্মীদের কখনও কোনো ভুল শোধরাতে হলে সেই কাজের নামে আলাদা একটি method দিন, যার নিজের যাচাই থাকবে আর কে করলেন তা লেখা থাকবে।",
            ),
            text(
              "**Reading is allowed.** `balance` returns a number, which is a copy, so nobody can change the account through it. If you returned an internal list of transactions, you would need a copy or a read-only view.",
              "**পড়তে মানা নেই।** `balance` ফেরত দেয় একটি সংখ্যা, মানে copy, তাই এর মধ্য দিয়ে কেউ account বদলাতে পারবে না। ভেতরের transaction-এর list ফেরত দিলে অবশ্য copy বা read-only view দিতে হতো।",
            ),
            text(
              "**Whole numbers for money.** In binary floating point, `0.1 + 0.2` gives `0.30000000000000004`. Counting poisha, or cents, avoids that. Fractions still appear when you calculate interest, so decide explicitly how to round there.",
              "**টাকার জন্য পূর্ণসংখ্যা।** Floating point-এ `0.1 + 0.2` করলে আসে `0.30000000000000004`। পয়সা বা cent ধরে গুনলে এই ঝামেলা থাকে না। সুদের হিসাবে ভগ্নাংশ তবু আসবে, সেখানে কীভাবে round করবেন তা স্পষ্ট করে ঠিক করে নিন।",
            ),
          ],
        },
        guarding,
      ],
    },
    {
      id: "invalid-input",
      title: text("What should happen on invalid input?", "ভুল input এলে কী হওয়া উচিত?"),
      blocks: [
        {
          type: "text",
          text: text(
            "Refuse loudly and change nothing. The worst choice is a method that quietly ignores a bad amount: the caller believes the money arrived. Here a bad amount is a bug in the calling code, so it throws a `RangeError`. Too little money is a normal event in banking, so it has its own error type that the caller can catch and explain to the customer. Returning a result such as `{ ok: false }` for that second case is just as good, as long as the caller cannot miss it.",
            "সোজাসুজি না বলে দিন, আর কিছুই বদলাবেন না। সবচেয়ে খারাপ হলো এমন method, যেটি ভুল অঙ্ক পেয়ে চুপ করে থাকে। Caller তখন ধরে নেয় টাকা জমা হয়ে গেছে। এখানে ভুল অঙ্ক মানে call করা code-এই bug, তাই `RangeError` throw হয়। কিন্তু account-এ টাকা কম থাকা ব্যাংকে রোজকার ঘটনা। তাই তার জন্য আলাদা error type আছে, caller সেটি ধরে গ্রাহককে বুঝিয়ে বলতে পারে। এই দ্বিতীয় ক্ষেত্রে `{ ok: false }`-এর মতো ফল return করাও সমান ভালো, শুধু caller-এর চোখ এড়িয়ে যাওয়ার সুযোগ না থাকলেই হলো।",
          ),
        },
      ],
    },
    {
      id: "limits",
      title: text("Where the protection ends", "এই পাহারা কতদূর যায়"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**TypeScript's `private` disappears when the code is compiled.** It stops honest mistakes, but with a `private balance` field, `account[\"balance\"] = -500` passes even the type checker, and plain JavaScript can always write to it. A `#` field is private at runtime as well, which is why the example uses it.",
              "**TypeScript-এর `private` compile হওয়ার পর আর থাকে না।** ভুল করে হাত দেওয়া এতে ঠেকে, কিন্তু field-টি `private balance` হলেও `account[\"balance\"] = -500` type checker-ও মেনে নেয়, আর সাধারণ JavaScript থেকে তো সবসময়ই লেখা যায়। `#` দেওয়া field runtime-এও private থাকে, উদাহরণে সেটি নেওয়ার কারণ এটাই।",
            ),
            text(
              "**Java and C# check `private` at runtime too,** though reflection can still get around it in many setups. Access levels prevent mistakes. They are not a defense against hostile code in the same program.",
              "**Java আর C# runtime-এও `private` মেনে চলে,** তবে অনেক ক্ষেত্রে reflection দিয়ে তা পাশ কাটানো যায়। Access level ভুল ঠেকানোর জন্য। একই program-এর ভেতরে ঢুকে পড়া ক্ষতিকর code ঠেকানো এর কাজ নয়।",
            ),
            text(
              "**Two withdrawals at the same time can both pass the check.** Between threads you need a lock around check and change. Between servers, each with its own copy of the account, only the database can decide, for example with an update that subtracts only `WHERE balance >= 40000`.",
              "**একই সময়ে দুটি টাকা তোলার অনুরোধ, দুটিই যাচাই পেরিয়ে যেতে পারে।** একাধিক thread থাকলে যাচাই আর বদল দুটিকে একসঙ্গে lock-এর ভেতরে রাখতে হয়। আর একাধিক server-এর প্রত্যেকের কাছে account-এর আলাদা copy থাকলে সিদ্ধান্ত নিতে পারে শুধু database, যেমন এমন একটি update, যা কেবল `WHERE balance >= 40000` হলেই বিয়োগ করে।",
            ),
          ],
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Name the invariant first. Then make sure only the class itself can break it.",
      "আগে invariant-টি ঠিক করুন। তারপর দেখুন, class নিজে ছাড়া আর কেউ যেন তা ভাঙতে না পারে।",
    ),
    text(
      "Offer operations such as `deposit` and `withdraw`, not a setter for the raw value.",
      "`deposit` আর `withdraw`-এর মতো কাজ দিন, সরাসরি মান বসানোর setter নয়।",
    ),
    text(
      "Check, then change. A refused call must leave the balance as it was.",
      "আগে যাচাই, পরে বদল। Call ফিরিয়ে দিলে balance যেন আগের মতোই থাকে।",
    ),
    text(
      "A class protects one object in memory. Shared data in a database needs its own protection.",
      "Class আগলায় memory-র একটি object-কে। Database-এর shared data-র জন্য আলাদা পাহারা লাগে।",
    ),
  ],
  references: cite("wiki-parnas", "ms-ddd-validations", "ts-classes", "fowler-money", "java-interference"),
};
