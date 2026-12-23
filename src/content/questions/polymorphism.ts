import type { QuestionInput } from "@/domain/question";

export const polymorphism: QuestionInput = {
  slug: "polymorphism-and-composition",
  order: 3,
  category: "oop",
  kind: "concept",
  difficulty: "junior",
  readingMinutes: 9,
  title: { en: "Polymorphism, inheritance and composition", bn: "Polymorphism, Inheritance ও Composition" },
  prompt: {
    en: "What is polymorphism in OOP? How does it work in practice, and what is the difference between inheritance and composition? Explain using a real-world payment processing example.",
    bn: "OOP-তে Polymorphism কী? বাস্তবে এটি কীভাবে কাজ করে? Inheritance আর Composition-এর পার্থক্য কী? একটি বাস্তব payment processing-এর উদাহরণ দিয়ে ব্যাখ্যা করুন।",
  },
  shortAnswer: {
    en: "Polymorphism means one call can behave differently depending on the object that receives it. Checkout calls `pay()`, and a card, a mobile wallet or cash on delivery each does its own work. Inheritance says a class **is a** kind of another class. Composition says an object **has** other objects and uses them. Use inheritance for a shared contract and composition for optional behavior.",
    bn: "Polymorphism মানে একই call, কিন্তু কোন object সেটি পেল তার ওপর নির্ভর করে আচরণ আলাদা। Checkout শুধু `pay()` call করে, আর কার্ড, মোবাইল ওয়ালেট বা ক্যাশ অন ডেলিভারি যার যার মতো কাজ করে। Inheritance বলে, একটি class আরেকটির **একটি ধরন** (is-a)। Composition বলে, একটি object-এর **ভেতরে অন্য object আছে** (has-a) এবং সে তাদের কাজে লাগায়। সবার জন্য এক চুক্তি দরকার হলে inheritance, আর বাড়তি আচরণ জুড়তে composition ব্যবহার করুন।",
  },
  sections: [
    {
      id: "problem-it-solves",
      title: { en: "The problem it solves", bn: "এটি কোন সমস্যার সমাধান করে" },
      blocks: [
        {
          type: "text",
          text: {
            en: "Imagine a checkout that supports cards. Then the business adds mobile wallets, then cash on delivery. Without polymorphism, checkout has to know every payment type.",
            bn: "ধরুন, একটি checkout শুধু কার্ড নেয়। এরপর যোগ হলো মোবাইল ওয়ালেট, তারপর ক্যাশ অন ডেলিভারি। Polymorphism না থাকলে checkout-কে প্রতিটি payment type আলাদা করে চিনতে হয়।",
          },
        },
        {
          type: "code",
          language: "cpp",
          title: { en: "Without polymorphism", bn: "Polymorphism ছাড়া" },
          code: `void checkout(const std::string& type, int amount) {
    if (type == "card") {
        chargeCard(amount);
    } else if (type == "wallet") {
        openWallet(amount);
    } else if (type == "cash") {
        markAsUnpaid(amount);
    }
    // Every new payment type means editing this function again.
}
`,
        },
        {
          type: "text",
          text: {
            en: "This function grows with each new type. The same `if` chain soon appears in refunds, receipts and reports, and one forgotten branch becomes a bug.",
            bn: "নতুন type এলেই function-টি বড় হয়। একই `if`-এর সারি পরে refund, receipt আর report-এও চলে আসে। কোথাও একটি শাখা যোগ করতে ভুলে গেলেই bug।",
          },
        },
      ],
    },
    {
      id: "polymorphism",
      title: { en: "How polymorphism works", bn: "Polymorphism যেভাবে কাজ করে" },
      blocks: [
        {
          type: "text",
          text: {
            en: "First we write a contract: every payment method can `pay`. Then each class fulfils that contract in its own way. Checkout only knows the contract.",
            bn: "প্রথমে একটি চুক্তি লিখি: প্রতিটি payment method-এর একটি `pay` থাকবে। এরপর প্রতিটি class নিজের মতো করে সেই চুক্তি পূরণ করে। Checkout শুধু চুক্তিটুকু চেনে।",
          },
        },
        {
          type: "code",
          language: "cpp",
          title: { en: "With polymorphism", bn: "Polymorphism সহ" },
          code: `class PaymentMethod {
public:
    virtual ~PaymentMethod() = default;
    virtual void pay(int amount) = 0;  // the contract
};

class CardPayment : public PaymentMethod {
public:
    void pay(int amount) override {
        std::cout << "Charging card: " << amount << "\\n";
    }
};

class CashOnDelivery : public PaymentMethod {
public:
    void pay(int amount) override {
        std::cout << "Rider will collect: " << amount << "\\n";
    }
};

// Knows nothing about cards or cash, and never has to change.
void checkout(PaymentMethod& method, int amount) {
    method.pay(amount);
}
`,
        },
        {
          type: "visual",
          id: "payment-dispatch",
          caption: {
            en: "Change the payment type. The call stays the same and only the running class changes.",
            bn: "payment type বদলে দেখুন। call একই থাকে, শুধু কোন class চলছে সেটি বদলায়।",
          },
        },
        {
          type: "text",
          text: {
            en: "The choice happens while the program runs. This is called **runtime polymorphism** or dynamic dispatch. In C++, `virtual` turns it on: the object carries a hidden pointer to its class's table of functions, and the call looks up `pay` there.",
            bn: "কোনটি চলবে, তা ঠিক হয় program চলার সময়। একে বলে **runtime polymorphism** বা dynamic dispatch। C++-এ `virtual` লিখলে এটি চালু হয়। প্রতিটি object-এর ভেতরে তার class-এর function-এর তালিকার একটি লুকানো pointer থাকে, আর call-টি সেখান থেকে সঠিক `pay` খুঁজে নেয়।",
          },
        },
        {
          type: "table",
          caption: { en: "Two kinds of polymorphism", bn: "দুই ধরনের Polymorphism" },
          headers: [
            { en: "Kind", bn: "ধরন" },
            { en: "Decided", bn: "কখন ঠিক হয়" },
            { en: "Example", bn: "উদাহরণ" },
          ],
          rows: [
            [
              { en: "Compile time", bn: "Compile time" },
              { en: "By the compiler, from the argument types", bn: "Compiler ঠিক করে, argument-এর type দেখে" },
              { en: "Overloading: `print(int)` and `print(string)`", bn: "Overloading: `print(int)` আর `print(string)`" },
            ],
            [
              { en: "Runtime", bn: "Runtime" },
              { en: "While running, from the real object", bn: "চলার সময়, আসল object দেখে" },
              { en: "Overriding: `CardPayment::pay`", bn: "Overriding: `CardPayment::pay`" },
            ],
          ],
        },
        {
          type: "analogy",
          scene: "wall-socket",
          title: { en: "The wall socket at home", bn: "ঘরের দেয়ালের সকেট" },
          text: {
            en: "A socket does not ask whether you plugged in a lamp or a fan. It offers one standard shape and power. Each device decides what to do with it.",
            bn: "সকেট জানতে চায় না আপনি বাতি লাগিয়েছেন নাকি ফ্যান। সে শুধু একটি নির্দিষ্ট আকার আর বিদ্যুৎ দেয়। তা দিয়ে কী হবে, সেটি প্রতিটি যন্ত্র নিজে ঠিক করে।",
          },
          pairs: [
            {
              real: { en: "The socket's shape", bn: "সকেটের আকার" },
              concept: { en: "The `PaymentMethod` contract", bn: "`PaymentMethod` চুক্তি" },
              why: {
                en: "Anything that fits can be used, including devices invented after the house was built.",
                bn: "আকার মিললেই ব্যবহার করা যায়, এমনকি বাড়ি বানানোর পরে তৈরি হওয়া যন্ত্রও।",
              },
            },
            {
              real: { en: "A lamp or a fan", bn: "বাতি বা ফ্যান" },
              concept: { en: "`CardPayment`, `CashOnDelivery`", bn: "`CardPayment`, `CashOnDelivery`" },
              why: {
                en: "Same plug, different result. This is polymorphism.",
                bn: "প্লাগ একই, ফল আলাদা। এটাই polymorphism।",
              },
            },
            {
              real: { en: "A surge protector in between", bn: "মাঝখানে একটি surge protector" },
              concept: { en: "Composition", bn: "Composition" },
              why: {
                en: "You add protection by connecting another piece. You do not have to buy a special protected lamp.",
                bn: "আরেকটি অংশ জুড়ে দিয়েই সুরক্ষা যোগ করা যায়। এজন্য আলাদা “সুরক্ষিত বাতি” কিনতে হয় না।",
              },
            },
          ],
          limit: {
            en: "A socket accepts anything that fits. In code, the compiler checks that a class really implements the whole contract.",
            bn: "আকার মিললে সকেট যেকোনো কিছু নেয়। code-এ compiler দেখে নেয় class-টি পুরো চুক্তি পূরণ করেছে কি না।",
          },
        },
      ],
    },
    {
      id: "inheritance-vs-composition",
      title: { en: "Inheritance versus composition", bn: "Inheritance বনাম Composition" },
      blocks: [
        {
          type: "text",
          text: {
            en: "Now the business wants logging on some payments, retries on others, and a fraud check on a few. If each combination becomes a subclass, the number of classes doubles with every feature.",
            bn: "এবার চাওয়া হলো কিছু payment-এ logging, কিছুতে retry, আর কয়েকটিতে fraud check। প্রতিটি সমন্বয়ের জন্য আলাদা subclass বানালে প্রতি নতুন feature-এ class-এর সংখ্যা দ্বিগুণ হয়।",
          },
        },
        {
          type: "visual",
          id: "class-explosion",
          caption: {
            en: "Turn on all three features and compare 24 classes with 6.",
            bn: "তিনটি feature-ই চালু করুন, তারপর 24টি class-এর সঙ্গে 6টির তুলনা করুন।",
          },
        },
        {
          type: "code",
          language: "cpp",
          title: { en: "Composition: retry wraps any payment method", bn: "Composition: retry যেকোনো payment method-কে মুড়ে নেয়" },
          code: `class RetryingPayment : public PaymentMethod {
public:
    RetryingPayment(std::unique_ptr<PaymentMethod> inner, int maxAttempts)
        : inner_(std::move(inner)), maxAttempts_(maxAttempts) {}

    void pay(int amount) override {
        for (int attempt = 1; ; ++attempt) {
            try {
                inner_->pay(amount);
                return;
            } catch (const std::runtime_error&) {
                if (attempt >= maxAttempts_) throw;  // out of attempts
            }
        }
    }

private:
    std::unique_ptr<PaymentMethod> inner_;  // has a payment method
    int maxAttempts_;
};

// Pick the parts when you create the object.
RetryingPayment method(std::make_unique<CardPayment>(), 3);
`,
        },
        {
          type: "text",
          text: {
            en: "This class uses both ideas. It inherits the contract, so checkout can use it like any other payment method. It holds another payment method inside, so it can add retries to all of them. This arrangement is known as the Decorator pattern.",
            bn: "এই class দুটি ধারণাই ব্যবহার করছে। সে চুক্তিটি inherit করে, তাই checkout তাকে অন্য যেকোনো payment method-এর মতোই ব্যবহার করতে পারে। আবার তার ভেতরে আরেকটি payment method আছে, তাই সে সবগুলোতেই retry যোগ করতে পারে। এই সাজানোর নাম Decorator pattern।",
          },
        },
        {
          type: "table",
          caption: { en: "Which one to choose", bn: "কোনটি বেছে নেবেন" },
          headers: [
            { en: "Question", bn: "প্রশ্ন" },
            { en: "Inheritance", bn: "Inheritance" },
            { en: "Composition", bn: "Composition" },
          ],
          rows: [
            [
              { en: "Relationship", bn: "সম্পর্ক" },
              { en: "Is a: a card payment is a payment method", bn: "Is-a: কার্ড একটি payment method" },
              { en: "Has a: a checkout has a payment method", bn: "Has-a: checkout-এর একটি payment method আছে" },
            ],
            [
              { en: "When is it fixed?", bn: "কখন ঠিক হয়?" },
              { en: "When you write the class", bn: "class লেখার সময়" },
              { en: "When you create the object", bn: "object বানানোর সময়" },
            ],
            [
              { en: "Coupling", bn: "নির্ভরতা" },
              { en: "Tight: changing the base can break every child", bn: "বেশি: base বদলালে সব child ভাঙতে পারে" },
              { en: "Loose: parts only know each other's contract", bn: "কম: অংশগুলো শুধু একে অন্যের চুক্তি চেনে" },
            ],
            [
              { en: "Good for", bn: "যেখানে ভালো" },
              { en: "A stable contract with real subtypes", bn: "স্থির চুক্তি, যার সত্যিকারের subtype আছে" },
              { en: "Optional or mixed behavior", bn: "ঐচ্ছিক বা মিশ্র আচরণ" },
            ],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: { en: "Retries on real payments", bn: "আসল payment-এ retry" },
          text: {
            en: "Retrying a payment can charge a customer twice if the first attempt succeeded but its reply was lost. Real systems send an idempotency key with every retry. Question 9 explains it.",
            bn: "প্রথম চেষ্টা সফল হয়ে শুধু উত্তরটি হারিয়ে গেলে, retry করলে গ্রাহকের কাছ থেকে দুবার টাকা কাটতে পারে। তাই বাস্তব system প্রতিটি retry-র সঙ্গে idempotency key পাঠায়। প্রশ্ন ৯-এ এটি ব্যাখ্যা করা হয়েছে।",
          },
        },
      ],
    },
  ],
  takeaways: [
    {
      en: "Polymorphism lets the caller depend on a contract, so new types do not change the caller.",
      bn: "Polymorphism থাকলে caller শুধু চুক্তির ওপর নির্ভর করে, তাই নতুন type এলেও caller বদলাতে হয় না।",
    },
    {
      en: "Overloading is resolved by the compiler. Overriding is resolved while the program runs.",
      bn: "Overloading ঠিক করে compiler। Overriding ঠিক হয় program চলার সময়।",
    },
    {
      en: "Inherit to share a contract. Compose to add or mix behavior.",
      bn: "চুক্তি ভাগ করতে inherit করুন। আচরণ যোগ বা মেশাতে compose করুন।",
    },
    {
      en: "In C++, give a polymorphic base class a virtual destructor, or deleting through a base pointer is undefined behavior.",
      bn: "C++-এ polymorphic base class-এ virtual destructor রাখুন। না হলে base pointer দিয়ে derived object delete করা undefined behavior।",
    },
  ],
};
