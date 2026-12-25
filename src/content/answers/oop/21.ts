import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { text } from "../builders";

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "DRY, “don't repeat yourself”, says that every piece of knowledge should have one authoritative place in the system. KISS, “keep it simple, stupid”, says to choose the simplest design that does the job. YAGNI, “you aren't gonna need it”, says not to build something until it is needed. They often agree, but DRY and KISS collide when you merge two pieces of code that only look alike. The duplication is gone, and in its place you have a helper full of flags that is harder to read than both originals. In that case I share the fact that really is common and leave the rest separate.",
    "DRY মানে “don't repeat yourself”: একটি জ্ঞান বা নিয়ম পুরো system-এ থাকবে একটিই নির্ভরযোগ্য জায়গায়। KISS মানে “keep it simple, stupid”: কাজ চলে এমন design-গুলোর মধ্যে সবচেয়ে সরলটি নিন। YAGNI মানে “you aren't gonna need it”: দরকার হওয়ার আগে কিছু বানাবেন না। তিনটি বেশির ভাগ সময় একই দিকে টানে। কিন্তু দুই জায়গার code শুধু দেখতে এক বলে জোড়া দিতে গেলে DRY আর KISS মুখোমুখি হয়। Duplication যায় ঠিকই, তার বদলে আসে flag-এ ভরা একটি helper, যা পড়া আগের দুটির চেয়েও কঠিন। এমন সময় আমি যে তথ্যটি দুই জায়গাতেই সত্যিই এক, শুধু সেটি এক জায়গায় রাখি, বাকিটা আলাদাই থাকে।",
  ),
  sections: [
    {
      id: "meaning",
      title: text("What each one asks of you", "কোনটি আপনার কাছে কী চায়"),
      blocks: [
        {
          type: "table",
          caption: text("Three principles and how they are misread", "তিনটি নীতি, আর যেভাবে ভুল বোঝা হয়"),
          headers: [text("Principle", "নীতি"), text("The question it asks", "যে প্রশ্ন করে"), text("Common misreading", "যে ভুল বেশি হয়")],
          rows: [
            [
              text("**DRY**", "**DRY**"),
              text("If this rule changes, how many places must I edit?", "এই নিয়ম বদলালে কত জায়গায় হাত দিতে হবে?"),
              text("“No two pieces of code may look alike.”", "“একরকম দেখতে দুটি code থাকা চলবে না।”"),
            ],
            [
              text("**KISS**", "**KISS**"),
              text("Will the next person understand this quickly?", "পরে যে পড়বে, সে কি চট করে বুঝবে?"),
              text("“The shortest code is the simplest.”", "“যে code সবচেয়ে ছোট, সেটিই সবচেয়ে সরল।”"),
            ],
            [
              text("**YAGNI**", "**YAGNI**"),
              text("Does anybody need this today?", "জিনিসটি আজ কারও লাগছে কি?"),
              text("“No tests or refactoring until someone asks.”", "“কেউ না চাইলে test বা refactoring-এরও দরকার নেই।”"),
            ],
          ],
        },
        {
          type: "text",
          text: text(
            "**DRY is about knowledge, not about lines.** Suppose delivery is free above 1,000 taka. That limit appears in a function, in an SQL query and in the text of a banner. The three look nothing alike, yet they repeat one fact, and one of them will be forgotten when the limit changes. On the other hand, a maximum of 5 login attempts and a maximum of 5 photos per review are the same number and two separate facts. Sharing one constant would tie them together for no reason.",
            "**DRY-র বিষয় জ্ঞান, code-এর লাইন নয়।** ধরুন, ১,০০০ টাকার বেশি কিনলে delivery ফ্রি। সীমাটি লেখা আছে একটি function-এ, একটি SQL query-তে, আর banner-এর লেখায়। তিনটি দেখতে একেবারে আলাদা, কিন্তু বলছে একই কথা। সীমা বদলালে একটি না একটি বাদ পড়বেই। উল্টো উদাহরণও আছে: login-এ সর্বোচ্চ ৫ বার চেষ্টা, আর review-তে সর্বোচ্চ ৫টি ছবি। সংখ্যা এক, তথ্য দুটি। এদের একই constant-এ বাঁধলে অকারণে একটির সঙ্গে আরেকটি জড়িয়ে যাবে।",
          ),
        },
        {
          type: "text",
          text: text(
            "YAGNI is stricter than it sounds, because an unused feature costs you even if you guessed right. You built it instead of something useful today, and everyone has to read and maintain it until the day it is needed. It does not cover work that keeps the code easy to change. Without tests and refactoring, “we will add it later” stops being cheap.",
            "YAGNI শুনতে যত নরম, আসলে তত নয়। অনুমান ঠিক হলেও আগেভাগে বানানো feature-এর খরচ আছে। আজ যা কাজে লাগত তার বদলে এটি বানিয়েছেন, আর দরকার হওয়ার দিন পর্যন্ত সবাইকে সেই code পড়তে আর সামলাতে হবে। তবে code সহজে বদলানো যায় এমন অবস্থায় রাখার কাজ YAGNI-র আওতায় পড়ে না। Test আর refactoring না থাকলে “পরে যোগ করব” কথাটি আর সস্তা থাকে না।",
          ),
        },
      ],
    },
    {
      id: "conflict",
      title: text("When DRY and KISS pull apart", "DRY আর KISS যখন দুই দিকে টানে"),
      blocks: [
        {
          type: "text",
          text: text(
            "A shop sends two text messages: one when an order ships, one when a payment is late.",
            "একটি দোকান দুই রকম SMS পাঠায়। একটি order রওনা দিলে, আরেকটি টাকা বাকি থাকলে।",
          ),
        },
        {
          type: "code",
          language: "python",
          title: text("Two functions that look alike", "দেখতে প্রায় একই দুটি function"),
          code: `def shipped_sms(order):
    return (f"Hi {order['name']}, order {order['id']} is on its way. "
            "Help: 555-0100")

def reminder_sms(order):
    return (f"Hi {order['name']}, order {order['id']} is not paid yet. "
            "Help: 555-0100")`,
        },
        {
          type: "text",
          text: text(
            "DRY says: merge them. So somebody writes one `build_sms`. Then the reminder has to show the amount due, and another message must go out without a greeting. Each request adds a parameter.",
            "DRY বলছে, জোড়া দিন। কেউ একজন তাই `build_sms` নামে একটিই function লিখলেন। কদিন পরে reminder-এ বাকি টাকার অঙ্ক দেখাতে হলো, আরেকটি message থেকে সম্ভাষণ বাদ দিতে হলো। প্রতিটি অনুরোধে বাড়ল একটি করে parameter।",
          ),
        },
        {
          type: "code",
          language: "python",
          title: text("No duplication left, and no simplicity either", "Duplication নেই, সরলতাও নেই"),
          code: `def build_sms(order, kind, greet=True, show_due=False, sign=True):
    text = f"Hi {order['name']}, " if greet else ""
    if kind == "shipped":
        text += f"order {order['id']} is on its way. "
    elif kind == "reminder":
        text += f"order {order['id']} is not paid yet. "
    if show_due:
        text += f"{order['due']} taka is due. "
    return text + "Help: 555-0100" if sign else text

order = {"name": "Rina", "id": 7, "due": 450}
print(build_sms(order, "reminder", True, True))
# Hi Rina, order 7 is not paid yet. 450 taka is due. Help: 555-0100`,
        },
        {
          type: "text",
          text: text(
            "Now try to answer “what does the reminder say?” You have to run five parameters through five conditions in your head. A change for one message can break the other. The parameters are the warning sign: when shared code keeps asking its caller which case this is, it is really several functions in one body.",
            "এবার বলুন তো, reminder-এ ঠিক কী লেখা যায়? উত্তর পেতে পাঁচটি parameter আর পাঁচটি শর্ত মাথার ভেতর চালিয়ে দেখতে হবে। একটি message-এর জন্য কিছু বদলালে অন্যটি ভাঙতে পারে। ইঙ্গিত দেয় parameter-গুলোই। Shared code যখন বারবার caller-কে জিজ্ঞেস করে “এবার কোন case?”, তখন আসলে কয়েকটি function-কে জোর করে একটির ভেতরে ঢোকানো হয়েছে।",
          ),
        },
        {
          type: "code",
          language: "python",
          title: text("Share the fact, keep the messages apart", "তথ্যটি এক জায়গায়, message দুটি আলাদা"),
          code: `HELPLINE = "Help: 555-0100"

def shipped_sms(order):
    return (f"Hi {order['name']}, order {order['id']} is on its way. "
            f"{HELPLINE}")

def reminder_sms(order):
    return (f"Hi {order['name']}, {order['due']} taka is due "
            f"for order {order['id']}. {HELPLINE}")`,
        },
        {
          type: "text",
          text: text(
            "The helpline number was the only real knowledge that was repeated. If it changes and one message keeps the old number, that is a bug, so it gets one home. The sentences merely had the same shape. DRY is satisfied, and each message can be read at a glance.",
            "বারবার লেখা হচ্ছিল এমন আসল তথ্য ছিল একটিই, helpline-এর নম্বর। নম্বর বদলানোর পর কোনো message-এ পুরোনোটি থেকে গেলে সেটি bug, তাই তার জায়গা হলো একটি। বাক্য দুটির মিল ছিল শুধু গড়নে। এখন DRY-ও মানা হলো, আবার প্রতিটি message এক নজরে পড়াও যায়।",
          ),
        },
      ],
    },
    {
      id: "decide",
      title: text("How to decide", "সিদ্ধান্ত নেবেন যেভাবে"),
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: text("Imagine one copy changing", "একটি copy বদলে গেছে ভাবুন"),
              text: text(
                "Would leaving the other one unchanged be a bug? If yes, it is one piece of knowledge. Share it now, even if there are only two copies.",
                "অন্যটি না বদলালে কি bug হবে? হ্যাঁ হলে জ্ঞানটি একই। Copy মাত্র দুটি হলেও এখনই এক জায়গায় আনুন।",
              ),
            },
            {
              title: text("Try to name the shared part", "Shared অংশটির নাম দিন"),
              text: text(
                "`HELPLINE` says what it is. If the best name you find is `build_sms` with a `kind`, you have collected cases, not found an idea.",
                "`HELPLINE` নামেই সব বলা আছে। কিন্তু সবচেয়ে ভালো নামটিও যদি হয় `build_sms`, সঙ্গে একটি `kind`, তাহলে আপনি কোনো ধারণা খুঁজে পাননি, কেবল কয়েকটি case জড়ো করেছেন।",
              ),
            },
            {
              title: text("If you are unsure, wait", "নিশ্চিত না হলে অপেক্ষা করুন"),
              text: text(
                "Keep the copies until a third case shows what is really common. Merging small copies later is usually easier than untangling a helper that many callers use.",
                "Copy থাকুক, তৃতীয় একটি case এলে বোঝা যাবে কোনটুকু সত্যিই এক। ছোট ছোট copy পরে জোড়া দেওয়া সাধারণত সহজ। অনেকে ব্যবহার করছে এমন helper-এর জট খোলা তার চেয়ে কঠিন।",
              ),
            },
          ],
        },
        {
          type: "text",
          text: text(
            "If you already have the wrong helper, go backwards first. Copy its body into each caller, delete the branches that caller never uses, and look again at what remains the same.",
            "ভুল helper যদি আগেই তৈরি হয়ে থাকে, তাহলে প্রথমে পিছিয়ে আসুন। তার code প্রতিটি caller-এ বসিয়ে দিন, যে caller-এ যে শর্ত কখনও চলে না সেটি মুছুন। তারপর দেখুন, মিল আসলে কতটুকু থাকে।",
          ),
        },
        {
          type: "note",
          tone: "warning",
          title: text("YAGNI has an exception worth knowing", "YAGNI যেখানে খাটে না"),
          text: text(
            "Waiting is right when adding something later costs about the same. It is wrong for what cannot be recovered. If you do not record when a price changed, no later version of the software can tell you. Ask what waiting would cost, and skip only what you can still add.",
            "পরে যোগ করলেও খরচ যদি প্রায় একই থাকে, তাহলে অপেক্ষাই ঠিক। কিন্তু যা পরে আর ফিরে পাওয়া যাবে না, সেখানে অপেক্ষা করা ভুল। কোন দাম কবে বদলেছে তা আজ না লিখে রাখলে পরের কোনো version-ই আর বলতে পারবে না। তাই আগে ভাবুন অপেক্ষার খরচ কত, আর বাদ দিন কেবল সেটুকু যা পরেও যোগ করা যায়।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "DRY: one fact, one place. Code that merely looks alike is not a violation.",
      "DRY মানে এক তথ্য, এক জায়গা। Code শুধু দেখতে এক হলেই নিয়ম ভাঙে না।",
    ),
    text(
      "KISS: simple for the reader, which is not always the shortest version.",
      "KISS মানে পাঠকের জন্য সরল। সবচেয়ে ছোট code সব সময় তা নয়।",
    ),
    text(
      "YAGNI: build it when it is needed, and keep the code easy to change until then.",
      "YAGNI মানে দরকার হলে বানান, আর তত দিন code সহজে বদলানোর মতো রাখুন।",
    ),
    text(
      "When DRY fights KISS, share the knowledge and leave the look-alikes apart. A growing list of flags tells you the merge was wrong.",
      "DRY আর KISS-এর টানাটানিতে জ্ঞানটুকু এক জায়গায় রাখুন, শুধু চেহারায় মিল থাকলে আলাদা থাকতে দিন। Flag বাড়তে থাকা মানে জোড়া দেওয়াটাই ভুল ছিল।",
    ),
  ],
  references: cite("wiki-dry", "metz-wrong-abstraction", "fowler-yagni", "ms-architectural-principles", "wiki-kiss"),
};
