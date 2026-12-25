import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { text } from "../builders";

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "I ask whether the method could still do its job. If the answer is “yes, and the result is that there is nothing here”, that is a normal outcome, and the caller gets it as a return value: `null` that the compiler checks, an `Optional`, or a small result type. If the method could not do its job at all, it throws. A search that finds no user has done its job, so “user not found” is usually a result. It becomes an exception when the caller was promised that the user exists. “Database unavailable” is an exception, because the method never got to look. The worst mistake is to mix the two and report a broken database as “not found”.",
    "নিজেকে একটি প্রশ্ন করি: method-টি কি তার কাজ করতে পেরেছে? যদি পেরে থাকে, আর উত্তর হয় “এখানে কিছু নেই”, তাহলে সেটি স্বাভাবিক একটি ফল। Caller তা return value হিসেবেই পাবে: compiler যাচাই করে এমন `null`, একটি `Optional`, কিংবা ছোট একটি result type। আর কাজটিই যদি করা না যায়, তাহলে exception। খুঁজে user না পেলেও খোঁজার কাজ তো হয়েছে, তাই “user not found” সাধারণত একটি result। তবে user থাকবেই, এমন কথা দেওয়া থাকলে সেটিই হয়ে যায় exception। “Database unavailable” হলে method খুঁজতেই পারেনি, তাই সেখানে exception। সবচেয়ে বড় ভুল হলো দুটি গুলিয়ে ফেলে অচল database-কে “not found” বলে চালিয়ে দেওয়া।",
  ),
  sections: [
    {
      id: "rule",
      title: text("Did the method do its job?", "Method কি তার কাজটি করতে পেরেছে?"),
      blocks: [
        {
          type: "text",
          text: text(
            "The two tools behave differently. A result goes to the direct caller, who has to deal with it right there. An exception travels up through all the callers until one of them has a handler. So use a result when the next line of code has something sensible to do about it, and an exception when it does not.",
            "দুটি উপায় আলাদাভাবে কাজ করে। Result যায় সরাসরি caller-এর হাতে, তাকে ওখানেই এর একটা ব্যবস্থা করতে হয়। Exception উঠতে থাকে একের পর এক caller পেরিয়ে, যতক্ষণ না কারও কাছে handler মেলে। তাই ঠিক পরের লাইনেই যদি এ নিয়ে করার মতো কিছু থাকে, result দিন। না থাকলে exception।",
          ),
        },
        {
          type: "table",
          caption: text("The same question, five situations", "প্রশ্ন একটিই, পরিস্থিতি পাঁচটি"),
          headers: [
            text("Situation", "পরিস্থিতি"),
            text("Could the method do its job?", "Method কাজ করতে পেরেছে?"),
            text("Signal", "যা দেবেন"),
          ],
          rows: [
            [
              text("Support staff type an id, and no user has it", "Support-এর কেউ একটি id লিখলেন, ওই id-র কোনো user নেই"),
              text("Yes. The answer is “nobody”.", "হ্যাঁ। উত্তর হলো “কেউ নেই”।"),
              text("Empty result", "খালি result"),
            ],
            [
              text("A saved order names a customer who is missing", "Save করা order-এ যে customer-এর id, তিনি নেই"),
              text("No. The data breaks a rule.", "না। Data-ই নিয়ম ভেঙেছে।"),
              text("Exception", "Exception"),
            ],
            [
              text("The database does not answer", "Database সাড়া দিচ্ছে না"),
              text("No. It could not look.", "না। খুঁজেই দেখা যায়নি।"),
              text("Exception", "Exception"),
            ],
            [
              text("A new user picks an email that is taken", "নতুন user এমন email দিলেন, যা আগে থেকেই আছে"),
              text("Not completed, but fully expected.", "পুরোটা হয়নি, তবে এমনটা হওয়ারই কথা।"),
              text("Result with a reason", "কারণসহ result"),
            ],
            [
              text("The caller passes a negative id", "Caller negative id পাঠাল"),
              text("No. The caller has a bug.", "না। Bug আছে caller-এর code-এ।"),
              text("Exception. In C++ often an assertion.", "Exception। C++-এ অনেক সময় assertion।"),
            ],
          ],
        },
      ],
    },
    {
      id: "user-not-found",
      title: text("“User not found” depends on the promise", "“User not found” নির্ভর করে কী কথা দেওয়া ছিল তার ওপর"),
      blocks: [
        {
          type: "text",
          text: text(
            "Rows one and two run the same query. What differs is what the caller was told, and a good method name says it: `findUser` may come back empty, `getUser` may not.",
            "প্রথম দুই সারিতে query হুবহু এক। তফাত শুধু caller-কে কী কথা দেওয়া হয়েছে তাতে। ভালো নামেই সেটি বোঝা যায়: `findUser` খালি হাতে ফিরতে পারে, `getUser` পারে না।",
          ),
        },
        {
          type: "code",
          language: "typescript",
          title: text("One query, two promises", "Query একটি, কথা দেওয়া দুই রকম"),
          code: `interface User {
  id: number;
  email: string;
}

/** The database client throws this when it cannot reach the server. */
class DatabaseUnavailable extends Error {}

interface Database {
  query(sql: string, values: unknown[]): Promise<User[]>;
}

class UserRepository {
  constructor(private readonly db: Database) {}

  /** Returns null when no user has this id. */
  async findUser(id: number): Promise<User | null> {
    const sql = "SELECT id, email FROM users WHERE id = $1";
    const rows = await this.db.query(sql, [id]);
    return rows[0] ?? null; // no try/catch: a dead database is not "null"
  }

  /** For ids that must exist, such as the customer of a saved order. */
  async getUser(id: number): Promise<User> {
    const user = await this.findUser(id);
    if (user === null) throw new Error("User " + id + " should exist");
    return user;
  }
}`,
        },
        {
          type: "text",
          text: text(
            "With `User | null` in strict TypeScript, the caller cannot read `user.email` before checking. That is the advantage over a plain `null` in older Java or C# code, where forgetting the check compiles and fails later, somewhere else.",
            "Strict TypeScript-এ `User | null` লেখা থাকলে আগে যাচাই না করে `user.email` পড়াই যায় না। পুরোনো Java বা C# code-এর সাধারণ `null`-এর সঙ্গে তফাত এখানেই। সেখানে যাচাই করতে ভুলে গেলেও compile হয়ে যায়, আর ভাঙে পরে, অন্য কোথাও গিয়ে।",
          ),
        },
      ],
    },
    {
      id: "database-unavailable",
      title: text("“Database unavailable” travels to the edge", "“Database unavailable” উঠে যায় সবার উপরে"),
      blocks: [
        {
          type: "visual",
          component: "flow",
          title: text("Who hears about each failure?", "কোন ব্যর্থতার খবর কার কাছে যায়?"),
          nodes: [
            {
              id: "handler",
              label: text("Request handler", "Request handler"),
              detail: text(
                "The edge of the application. It turns any exception that arrives here into one log entry and an HTTP status.",
                "Application-এর একেবারে বাইরের স্তর। এখানে যে exception-ই আসুক, তা থেকে একটি log entry আর একটি HTTP status হয়।",
              ),
              col: 0,
              row: 0,
            },
            {
              id: "page",
              label: text("showProfile", "showProfile"),
              detail: text("Knows what to show when there is no such user.", "এমন user না থাকলে কী দেখাতে হবে, তা জানে।"),
              col: 1,
              row: 0,
            },
            {
              id: "repository",
              label: text("UserRepository", "UserRepository"),
              detail: text("Turns rows into users. It cannot repair a database.", "Row থেকে user বানায়। Database সারানো তার সাধ্যের বাইরে।"),
              col: 2,
              row: 0,
            },
            {
              id: "database",
              label: text("Database", "Database"),
              detail: text("Answers with rows, or does not answer at all.", "হয় row পাঠায়, নয়তো সাড়াই দেয় না।"),
              col: 3,
              row: 0,
            },
          ],
          edges: [
            { from: "handler", to: "page" },
            { from: "page", to: "repository" },
            { from: "repository", to: "database" },
          ],
          scenarios: [
            {
              id: "not-found",
              label: text("User not found", "User নেই"),
              steps: [
                {
                  title: text("Someone asks for user 42", "কেউ user 42-কে চাইলেন"),
                  text: text("The request reaches the repository, which runs its query.", "Request পৌঁছাল repository পর্যন্ত, আর repository query চালাল।"),
                  nodes: ["handler", "page", "repository", "database"],
                  hops: [
                    { from: "handler", to: "page" },
                    { from: "page", to: "repository" },
                    { from: "repository", to: "database" },
                  ],
                  payload: "GET /users/42",
                },
                {
                  title: text("The database answers: zero rows", "Database উত্তর দিল: কোনো row নেই"),
                  text: text(
                    "Everything worked. The repository now knows for certain that there is no such user, and returns `null`.",
                    "সবকিছু ঠিকঠাক চলেছে। Repository এখন নিশ্চিত জানে এমন কেউ নেই, তাই সে `null` ফেরত দিল।",
                  ),
                  nodes: ["database", "repository", "page"],
                  hops: [
                    { from: "database", to: "repository" },
                    { from: "repository", to: "page" },
                  ],
                },
                {
                  title: text("The direct caller handles it", "সামলাল ঠিক উপরের caller"),
                  text: text(
                    "`showProfile` was forced by the type to think about this case. It answers with 404, and nothing goes to the error log.",
                    "Type-ই `showProfile`-কে এই পরিস্থিতির কথা ভাবতে বাধ্য করেছে। সে 404 ফেরত দিল, error log-এ কিছুই উঠল না।",
                  ),
                  nodes: ["page", "handler"],
                  hops: [{ from: "page", to: "handler" }],
                  payload: "404 Not Found",
                  tone: "success",
                },
              ],
            },
            {
              id: "unavailable",
              label: text("Database unavailable", "Database বন্ধ"),
              steps: [
                {
                  title: text("The query gets no answer", "Query-র কোনো উত্তর এলো না"),
                  text: text(
                    "The client gives up and throws `DatabaseUnavailable`. We still know nothing about user 42.",
                    "অপেক্ষা করে client হাল ছাড়ল আর `DatabaseUnavailable` throw করল। User 42 আছে কি নেই, আমরা এখনও কিছুই জানি না।",
                  ),
                  nodes: ["repository", "database"],
                  hops: [{ from: "database", to: "repository" }],
                  payload: "throw DatabaseUnavailable",
                  tone: "error",
                },
                {
                  title: text("The layers in between do nothing", "মাঝের স্তরগুলো চুপ থাকল"),
                  text: text(
                    "Neither `UserRepository` nor `showProfile` can fix a database, so neither catches. The exception passes through them on its own.",
                    "Database সারানোর ক্ষমতা `UserRepository`-রও নেই, `showProfile`-এরও নেই, তাই কেউ catch করল না। Exception নিজে থেকেই তাদের পেরিয়ে উপরে উঠল।",
                  ),
                  nodes: ["repository", "page", "handler"],
                  hops: [
                    { from: "repository", to: "page" },
                    { from: "page", to: "handler" },
                  ],
                  tone: "error",
                },
                {
                  title: text("The edge answers for the application", "শেষে উত্তর দিল বাইরের স্তর"),
                  text: text(
                    "One handler logs the exception with its cause, raises an alert, and tells the browser to try again later.",
                    "একটিমাত্র handler কারণসহ exception-টি log করল, alert পাঠাল, আর browser-কে জানাল একটু পরে আবার চেষ্টা করতে।",
                  ),
                  nodes: ["handler"],
                  payload: "503 Service Unavailable",
                },
              ],
            },
            {
              id: "disguised",
              label: text("The mistake: failure disguised as null", "ভুলটি: ব্যর্থতাকে null বলে চালানো"),
              steps: [
                {
                  title: text("The query gets no answer", "Query-র কোনো উত্তর এলো না"),
                  text: text("The same outage as before, and the same exception.", "আগের মতোই database বন্ধ, exception-ও একই।"),
                  nodes: ["repository", "database"],
                  hops: [{ from: "database", to: "repository" }],
                  payload: "throw DatabaseUnavailable",
                  tone: "error",
                },
                {
                  title: text("The repository catches it and returns null", "Repository সেটি ধরে null ফেরত দিল"),
                  text: text(
                    "“I could not look” has become “there is nobody”. No caller can tell the two apart any more.",
                    "“খুঁজতে পারিনি” হয়ে গেল “কেউ নেই”। এরপর কোনো caller-এর পক্ষেই আর দুটি আলাদা করা সম্ভব নয়।",
                  ),
                  nodes: ["repository", "page"],
                  hops: [{ from: "repository", to: "page" }],
                  payload: "catch { return null; }",
                  tone: "error",
                },
                {
                  title: text("The user reads a confident lie", "User পেলেন নিশ্চিত সুরে বলা ভুল তথ্য"),
                  text: text(
                    "Everyone gets a 404, no alert goes off, and a nightly job that removes data of missing users may delete real data.",
                    "সবাই পাচ্ছে 404, কোনো alert-ও বাজছে না। আর user নেই দেখলে তার data মুছে দেয়, এমন কোনো রাতের job থাকলে আসল data-ই মুছে যেতে পারে।",
                  ),
                  nodes: ["page", "handler"],
                  hops: [{ from: "page", to: "handler" }],
                  payload: "404 Not Found",
                  tone: "error",
                },
              ],
            },
          ],
        },
        {
          type: "code",
          language: "typescript",
          title: text("The result is handled close by, the exception at the edge", "Result সামলানো হয় কাছেই, exception একেবারে বাইরে"),
          code: `interface Reply {
  status: number;
  body: string;
}

async function showProfile(users: UserRepository, id: number): Promise<Reply> {
  const user = await users.findUser(id);
  if (user === null) return { status: 404, body: "No such user" };
  return { status: 200, body: user.email };
}

// Every request goes through this one function.
async function handleRequest(action: () => Promise<Reply>): Promise<Reply> {
  try {
    return await action();
  } catch (error) {
    console.error("Request failed", error);
    if (error instanceof DatabaseUnavailable) {
      return { status: 503, body: "Please try again in a moment" };
    }
    return { status: 500, body: "Something went wrong" };
  }
}`,
        },
        {
          type: "text",
          text: text(
            "A short, limited retry fits here too, because an outage is often brief and reading twice does no harm. Be careful with writes: the first attempt may have succeeded even though the answer never arrived.",
            "এখানে অল্প কয়েকবার retry করাও চলে। এমন সমস্যা অনেক সময় কয়েক মুহূর্তেই কেটে যায়, আর দুবার পড়লে ক্ষতি নেই। তবে লেখার বেলায় সাবধান। প্রথমবারেই হয়তো কাজ হয়ে গেছে, শুধু উত্তরটি এসে পৌঁছায়নি।",
          ),
        },
      ],
    },
    {
      id: "reasons",
      title: text("When the caller needs to know why", "Caller-এর যখন কারণটিও জানা দরকার"),
      blocks: [
        {
          type: "text",
          text: text(
            "An empty result has room for one kind of failure. When there are several expected ones, name them in the return type.",
            "খালি result দিয়ে বোঝানো যায় মাত্র এক রকমের ব্যর্থতা। স্বাভাবিকভাবেই ঘটতে পারে এমন কারণ একাধিক হলে return type-এই সেগুলোর নাম লিখে দিন।",
          ),
        },
        {
          type: "code",
          language: "typescript",
          title: text("Expected failures as part of the type", "প্রত্যাশিত ব্যর্থতাও type-এর অংশ"),
          code: `type RegisterResult =
  | { ok: true; user: User }
  | { ok: false; reason: "email-taken" | "weak-password" };

function messageFor(result: RegisterResult): string {
  if (result.ok) return "Welcome, " + result.user.email;
  switch (result.reason) {
    case "email-taken":
      return "This email already has an account";
    case "weak-password":
      return "Choose a longer password";
  }
}`,
        },
        {
          type: "table",
          caption: text("Languages draw the line in different places", "সব ভাষা সীমারেখা এক জায়গায় টানে না"),
          headers: [text("Language", "ভাষা"), text("No such user", "User নেই"), text("Database unavailable", "Database বন্ধ")],
          rows: [
            [
              text("Java, C#", "Java, C#"),
              text("`Optional<User>` in Java, `User?` or a `Try...` method in C#", "Java-তে `Optional<User>`, C#-এ `User?` বা `Try...` ধরনের method"),
              text("Exception", "Exception"),
            ],
            [
              text("Python", "Python"),
              text("Both are common: `d.get(key)` returns `None`, `d[key]` raises `KeyError`", "দুটিই চলে: `d.get(key)` দেয় `None`, `d[key]` দেয় `KeyError`"),
              text("Exception", "Exception"),
            ],
            [
              text("Go", "Go"),
              text("An `error` value the caller compares, such as `sql.ErrNoRows`", "একটি `error` value, caller মিলিয়ে দেখে, যেমন `sql.ErrNoRows`"),
              text("Another `error` value. `panic` is for bugs.", "আরেকটি `error` value। `panic` শুধু bug-এর জন্য।"),
            ],
            [
              text("Rust", "Rust"),
              text("`Ok(None)`", "`Ok(None)`"),
              text("`Err(e)`, in one type: `Result<Option<User>, DbError>`", "`Err(e)`, সব মিলিয়ে একটিই type: `Result<Option<User>, DbError>`"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "Go and Rust have no exceptions for this, yet they keep the two cases apart just as strictly. Follow the convention of your language and your team, and write the choice in the method's contract.",
            "Go আর Rust-এ এ কাজের জন্য exception নেই, তবু দুটি ঘটনাকে তারাও সমান কড়াভাবে আলাদা রাখে। নিজের ভাষা আর team-এর রীতি মেনে চলুন, আর কোনটি বেছেছেন তা method-এর contract-এ লিখে রাখুন।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "The job was done and the answer is “nothing”: return it. The job could not be done: throw.",
      "কাজ হয়েছে, উত্তর “কিছু নেই”: return করুন। কাজটিই করা যায়নি: throw করুন।",
    ),
    text(
      "`findUser` may return an empty result. `getUser` promises a user, so a missing one is an exception.",
      "`findUser` খালি result দিতে পারে। `getUser` কথা দিয়েছে user দেবে, তাই না পেলে exception।",
    ),
    text(
      "Let an outage pass through the middle layers and handle it once, near the edge, with a 503.",
      "Database বন্ধ থাকার exception মাঝের স্তরে ধরবেন না। একেবারে বাইরে, এক জায়গায় সামলে 503 দিন।",
    ),
    text(
      "Never turn “I could not look” into “there is nobody”.",
      "“খুঁজতে পারিনি” কথাটিকে কখনও “কেউ নেই” বানিয়ে ফেলবেন না।",
    ),
  ],
  references: cite("ms-exception-throwing", "fowler-notification", "cpp-faq-exceptions", "oracle-optional", "ms-retry"),
};
