import type { AnswerInput } from "@/domain/answer";
import { cite } from "../../sources";
import { text } from "../builders";

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "No, I would not extract the business rules, even though the code looks the same today. What matters is whether both copies must change for the same reason, and the question says they may change independently. A shared component would soon collect flags for each caller, and a change for one area could break the other. I would share only the neutral technical checks, such as the format of an email address. The price of two copies is that a fix may reach only one of them, so I would mark the duplication as intentional, test both, and look again if a truly common rule appears.",
    "না, business rule-গুলো আমি এক জায়গায় আনতাম না, আজ code দেখতে একই হলেও না। দেখার বিষয় একটিই: দুটি copy কি একই কারণে বদলায়? প্রশ্নেই বলা আছে, এরা আলাদাভাবে বদলাতে পারে। এক করে ফেললে সেই shared component-এ কিছুদিনের মধ্যেই একেক caller-এর জন্য একেকটি flag জমবে, আর এক দিকের বদল ভাঙবে অন্য দিককে। এক জায়গায় আনতাম শুধু নিরপেক্ষ technical check, যেমন email-এর format ঠিক আছে কি না। দুটি copy রাখারও দাম আছে: bug fix একটিতে গিয়ে অন্যটিতে না-ও পৌঁছাতে পারে। তাই লিখে রাখতাম যে copy দুটি ইচ্ছা করেই রাখা, দুটিরই test রাখতাম, আর সত্যিকারের কোনো সাধারণ নিয়ম দেখা দিলে আবার ভাবতাম।",
  ),
  sections: [
    {
      id: "test",
      title: text("Same code or same rule?", "Code এক, নাকি নিয়মও এক?"),
      blocks: [
        {
          type: "text",
          text: text(
            "Take a marketplace with two services: one signs up sellers, the other signs up couriers. Both check the email address and reject anyone under 18. The lines are identical, but the two 18s come from different places. The seller team follows contract rules. The courier team follows its insurance company. They are equal by coincidence.",
            "ধরুন একটি online marketplace। এক service seller-দের নিবন্ধন করে, আরেকটি courier-দের। দুটিই email যাচাই করে, আর বয়স 18-র কম হলে ফিরিয়ে দেয়। লাইনগুলো হুবহু এক, অথচ দুই জায়গার 18 এসেছে দুই উৎস থেকে। Seller team মানে চুক্তির নিয়ম, courier team মানে insurance কোম্পানির শর্ত। সংখ্যা দুটি মিলে গেছে নেহাত কাকতালীয়ভাবে।",
          ),
        },
        {
          type: "text",
          text: text(
            "“Don't repeat yourself” is often quoted here, but the principle is about **knowledge**: each fact or decision should have one authoritative place. Two teams making two decisions that happen to agree are two pieces of knowledge. So for every duplicated check, ask who would request a change, and whether the other service would need that change on the same day.",
            "এখানে অনেকেই “Don't repeat yourself” মনে করিয়ে দেন। তবে ওই নিয়মের বিষয় code-এর লাইন নয়, **জানা তথ্য বা সিদ্ধান্ত**: প্রতিটি সিদ্ধান্তের একটিই নির্ভরযোগ্য জায়গা থাকবে। দুই team আলাদা দুটি সিদ্ধান্ত নিয়েছে, আর তা আজ মিলে গেছে, তার মানে সিদ্ধান্ত কিন্তু দুটিই। তাই প্রতিটি check ধরে জিজ্ঞেস করুন: এটি বদলাতে বলবেন কে? আর বললে অন্য service-এও কি সেদিনই বদলাতে হবে?",
          ),
        },
        {
          type: "visual",
          component: "flow",
          title: text("Three checks, three decisions", "তিনটি check, তিনটি সিদ্ধান্ত"),
          nodes: [
            {
              id: "check",
              label: text("Duplicated check", "একই রকম check"),
              detail: text("The same lines exist in the seller and the courier service.", "Seller আর courier, দুই service-এই লাইনগুলো আছে।"),
              col: 0,
              row: 0,
            },
            {
              id: "reason",
              label: text("Same reason to change?", "বদলানোর কারণ একই?"),
              detail: text(
                "Imagine the next change request. If one service gets it, must the other get it too?",
                "পরের change request-টি কল্পনা করুন। এক service-এ এলে অন্যটিতেও কি আনতেই হবে?",
              ),
              col: 1,
              row: 0,
            },
            {
              id: "name",
              label: text("Clear name and owner?", "নাম আর মালিক স্পষ্ট?"),
              detail: text(
                "You can name it without mentioning a caller, and someone is responsible for it.",
                "কোনো caller-এর নাম না নিয়েই এর নাম দেওয়া যায়, আর দায়িত্ব কার তা-ও ঠিক করা আছে।",
              ),
              col: 2,
              row: 0,
            },
            {
              id: "share",
              label: text("Share it", "এক জায়গায় আনুন"),
              detail: text("One small function or component, with its own tests.", "ছোট একটি function বা component, নিজের test-সহ।"),
              col: 3,
              row: 0,
            },
            {
              id: "separate",
              label: text("Keep two copies", "দুটি copy-ই থাক"),
              detail: text(
                "Each service owns its rule. A comment says that the duplication is intentional.",
                "যার নিয়ম তার service-এই থাকে। Copy যে ইচ্ছা করে রাখা, comment-এ তা লেখা থাকে।",
              ),
              col: 2,
              row: 1,
            },
          ],
          edges: [
            { from: "check", to: "reason" },
            { from: "reason", to: "name", label: text("yes", "হ্যাঁ") },
            { from: "reason", to: "separate", label: text("no", "না") },
            { from: "name", to: "share", label: text("yes", "হ্যাঁ") },
            { from: "name", to: "separate", label: text("not yet", "এখনও না") },
          ],
          scenarios: [
            {
              id: "email",
              label: text("Email format", "Email-এর format"),
              steps: [
                {
                  title: text("Both services check the email", "দুই service-ই email দেখে"),
                  text: text(
                    "Each has a copy of the same pattern for a valid address.",
                    "ঠিকানা সঠিক কি না, তা দেখার একই pattern দুই জায়গায় copy করা।",
                  ),
                  nodes: ["check"],
                },
                {
                  title: text("The reason is the same", "কারণ একটিই"),
                  text: text(
                    "What a valid address looks like is a technical fact. If the pattern is wrong, it is wrong for sellers and couriers alike.",
                    "সঠিক email দেখতে কেমন, সেটি technical ব্যাপার। Pattern-এ ভুল থাকলে seller আর courier দুজনের জন্যই ভুল।",
                  ),
                  nodes: ["reason", "name"],
                  hops: [{ from: "check", to: "reason" }, { from: "reason", to: "name" }],
                },
                {
                  title: text("Share it", "এক জায়গায় আনুন"),
                  text: text(
                    "`is_email` is a clear name that mentions neither service. One fix now reaches both.",
                    "`is_email` নামটি স্পষ্ট, কোনো service-এর কথাও এতে নেই। এখন একবার ঠিক করলে দুই জায়গাতেই ঠিক।",
                  ),
                  nodes: ["share"],
                  hops: [{ from: "name", to: "share" }],
                  tone: "success",
                },
              ],
            },
            {
              id: "age",
              label: text("Minimum age", "ন্যূনতম বয়স"),
              steps: [
                {
                  title: text("Both services require 18", "দুই service-ই চায় 18"),
                  text: text("The two lines are identical, character by character.", "লাইন দুটি অক্ষরে অক্ষরে এক।"),
                  nodes: ["check"],
                  payload: 'if form["age"] < 18',
                },
                {
                  title: text("The reasons differ", "কারণ কিন্তু আলাদা"),
                  text: text(
                    "The insurance company can ask for 21 tomorrow. That concerns couriers only, and sellers must stay at 18.",
                    "Insurance কোম্পানি কালই 21 চাইতে পারে। সেটি শুধু courier-দের ব্যাপার, seller-দের বেলায় 18-ই থাকতে হবে।",
                  ),
                  nodes: ["reason"],
                  hops: [{ from: "check", to: "reason" }],
                },
                {
                  title: text("Keep two copies", "দুটি copy-ই থাক"),
                  text: text(
                    "Each service keeps its own constant. The courier team changes one number and nobody else has to test anything.",
                    "প্রতিটি service-এ থাকে নিজের constant। Courier team একটি সংখ্যা বদলায়, আর কাউকে নতুন করে কিছু test করতে হয় না।",
                  ),
                  nodes: ["separate"],
                  hops: [{ from: "reason", to: "separate" }],
                  tone: "success",
                },
              ],
            },
            {
              id: "blocked",
              label: text("Blocked persons", "নিষিদ্ধ ব্যক্তির তালিকা"),
              steps: [
                {
                  title: text("A new law arrives", "নতুন একটি আইন এলো"),
                  text: text(
                    "Nobody on an official list may be paid through the platform. Both services add the same lookup.",
                    "সরকারি একটি তালিকায় নাম থাকলে platform থেকে কাউকে টাকা দেওয়া যাবে না। দুই service-ই একই lookup যোগ করল।",
                  ),
                  nodes: ["check"],
                },
                {
                  title: text("One law, one reason", "আইন একটি, কারণও একটি"),
                  text: text(
                    "This is a business rule, yet it binds both areas in the same way. When the law changes, both must follow at once.",
                    "এটি business rule-ই, তবে দুই দিকের জন্য হুবহু এক। আইন বদলালে দুটিকেই একসঙ্গে বদলাতে হবে।",
                  ),
                  nodes: ["reason", "name"],
                  hops: [{ from: "check", to: "reason" }, { from: "reason", to: "name" }],
                },
                {
                  title: text("Share it, with an owner", "এক জায়গায় আনুন, মালিক ঠিক করে"),
                  text: text(
                    "The compliance team owns the component. Here two copies would be the dangerous choice.",
                    "Component-টির দায়িত্ব compliance team-এর। এখানে বরং দুটি copy রাখাই বিপজ্জনক।",
                  ),
                  nodes: ["share"],
                  hops: [{ from: "name", to: "share" }],
                  tone: "success",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "sharing-risks",
      title: text("What can go wrong if you share", "এক করে ফেললে যে ঝুঁকি"),
      blocks: [
        {
          type: "text",
          text: text(
            "The first version of a shared validator is always clean. This is the same function three change requests later:",
            "Shared validator-এর প্রথম version সব সময় পরিষ্কার থাকে। তিনটি change request পরে সেই একই function দেখুন:",
          ),
        },
        {
          type: "code",
          language: "python",
          title: text("One function, two businesses, three flags", "একটি function, দুই ব্যবসা, তিনটি flag"),
          code: `def validate_applicant(form, min_age=18, needs_licence=False,
                       company_may_skip_age=False):
    errors = []
    if "@" not in form["email"]:
        errors.append("email")
    if not (company_may_skip_age and form.get("is_company")):
        if form["age"] < min_age:
            errors.append("age")
    if needs_licence and not form.get("licence"):
        errors.append("licence")
    return errors`,
        },
        {
          type: "list",
          items: [
            text(
              "**It is the wrong abstraction.** The name says “applicant”, but the body is two rule sets woven together. To learn what applies to a courier, you have to run the flags in your head.",
              "**Abstraction-টিই ভুল।** নাম বলছে “applicant”, অথচ ভেতরে দুই দল নিয়ম জট পাকিয়ে আছে। Courier-এর বেলায় কোনটি খাটে জানতে হলে flag-গুলো মাথার ভেতর চালিয়ে দেখতে হয়।",
            ),
            text(
              "**Changes leak.** A new default written for couriers silently applies to sellers. Both teams must test and agree before either can release.",
              "**এক দিকের বদল অন্য দিকে গড়ায়।** Courier-এর কথা ভেবে বদলানো একটি default চুপচাপ seller-দের ওপরেও খাটতে শুরু করে। যেকোনো release-এর আগে দুই team-কেই test করতে হয়, একমত হতে হয়।",
            ),
            text(
              "**It is hard to undo.** The longer it lives, the more people hesitate to split something that took so much work.",
              "**ফেরার পথ কঠিন।** যত দিন যায়, এত পরিশ্রমের জিনিস ভেঙে আলাদা করতে মানুষ তত দ্বিধা করে।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "If you inherit such a function, go backwards first: copy its body into each caller, delete the branches that caller never takes, and only then see what is really common.",
            "এমন function হাতে পড়লে আগে পিছিয়ে আসুন। পুরো body-টি প্রতিটি caller-এ copy করুন, যে branch ওই caller-এ কখনও চলে না তা মুছে দিন। তারপর দেখুন সত্যিই কতটুকু মিল থাকে।",
          ),
        },
      ],
    },
    {
      id: "duplicating-risks",
      title: text("What can go wrong if you duplicate", "আলাদা রাখলে যে ঝুঁকি"),
      blocks: [
        {
          type: "list",
          items: [
            text(
              "**A missed fix.** Someone repairs a hole in the seller check, and the courier copy stays broken for months. This is the most serious risk, above all for security checks.",
              "**Fix এক জায়গায় হয়, অন্য জায়গায় হয় না।** কেউ seller-এর check-এর একটি ফাঁক বন্ধ করলেন, courier-এর copy মাসের পর মাস ভাঙাই থাকল। সবচেয়ে বড় ঝুঁকি এটিই, বিশেষ করে security-র check হলে।",
            ),
            text(
              "**Silent drift.** A year later the copies differ in five places, and nobody knows which differences are intended.",
              "**অজান্তে আলাদা হয়ে যাওয়া।** এক বছর পর দুই copy-তে পাঁচ জায়গায় অমিল। কোনটি ইচ্ছা করে, আর কোনটি ভুলে, কেউ বলতে পারে না।",
            ),
            text(
              "**A bad habit.** “Different business area” can become an excuse for copying things that are the same rule.",
              "**খারাপ অভ্যাস।** “এটা তো অন্য ব্যবসা” বলে শেষে এমন জিনিসও copy হতে থাকে, যা আসলে একই নিয়ম।",
            ),
          ],
        },
        {
          type: "text",
          text: text(
            "These risks can be kept small, because each copy is short and easy to read. Undoing a wrong abstraction usually costs far more. That difference decides the question for me.",
            "তবে এই ঝুঁকিগুলো কম রাখা যায়, কারণ প্রতিটি copy ছোট আর পড়তে সহজ। ভুল abstraction থেকে বেরোনোর খরচ সাধারণত এর চেয়ে অনেক বেশি। আমার সিদ্ধান্তের আসল কারণ এই পার্থক্যই।",
          ),
        },
      ],
    },
    {
      id: "what-i-would-do",
      title: text("What I would write", "আমি যেভাবে লিখতাম"),
      blocks: [
        {
          type: "code",
          language: "python",
          title: text("Share the technical check, keep the rules apart", "Technical check এক জায়গায়, নিয়ম যার যার কাছে"),
          code: `import re

# shared/formats.py: technical facts, no business rules
EMAIL = re.compile(r"[^@\\s]+@[^@\\s]+\\.[^@\\s]+")

def is_email(value):
    return EMAIL.fullmatch(value) is not None

# sellers/validation.py
SELLER_MIN_AGE = 18  # contract rules

def validate_seller(form):
    errors = []
    if not is_email(form["email"]):
        errors.append("email")
    if form["age"] < SELLER_MIN_AGE:
        errors.append("age")
    return errors

# couriers/validation.py
# Similar to the seller rules on purpose. The insurer decides these.
COURIER_MIN_AGE = 21

def validate_courier(form):
    errors = []
    if not is_email(form["email"]):
        errors.append("email")
    if form["age"] < COURIER_MIN_AGE:
        errors.append("age")
    if not form.get("licence"):
        errors.append("licence")
    return errors

applicant = {"email": "rima@example.com", "age": 19}
print(validate_seller(applicant))   # []
print(validate_courier(applicant))  # ['age', 'licence']`,
        },
        {
          type: "text",
          text: text(
            "The insurer raised the age and asked for a licence, and the seller code did not notice. Even the shared part deserves a second look, though. If one area later needs a stricter email rule, that is a business rule, and it belongs in that service.",
            "Insurance কোম্পানি বয়স বাড়াল, licence-ও চাইল, seller-এর code টেরই পেল না। তবে shared অংশটির দিকেও মাঝেমধ্যে তাকাতে হবে। পরে কোনো এক দিকের যদি email নিয়ে আরও কড়া নিয়ম লাগে, সেটি তখন business rule, থাকবেও ওই service-এ।",
          ),
        },
        {
          type: "note",
          tone: "tip",
          title: text("What would change my mind", "কী হলে মত বদলাতাম"),
          text: text(
            "Counting copies is a weak test. Look at the history instead: if the last few changes were made in both services, for the same request, you are looking at one rule and should extract it. If they were made in one service only, leave them apart.",
            "কয়টি copy আছে, তা গুনে তেমন কিছু বোঝা যায় না। বরং commit history দেখুন। শেষ কয়েকটি বদল যদি একই request-এর জন্য দুই service-এই করতে হয়ে থাকে, তাহলে নিয়ম আসলে একটিই, এক জায়গায় আনুন। আর বদল যদি হয়ে থাকে শুধু একটিতে, আলাদাই থাকুক।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "Share code that must change together. Similar text alone is not a reason.",
      "যে code একসঙ্গে বদলাতেই হবে, সেটি এক জায়গায় আনুন। শুধু দেখতে একরকম হওয়া কোনো কারণ নয়।",
    ),
    text(
      "Flags such as `needs_licence` in a shared function show that two rules were forced into one.",
      "Shared function-এ `needs_licence`-এর মতো flag ঢুকছে মানে দুটি নিয়মকে জোর করে এক করা হয়েছে।",
    ),
    text(
      "Duplication risks a missed fix. The wrong abstraction risks breaking a business you were not working on.",
      "Copy রাখলে ভয়, fix এক জায়গায় বাদ পড়বে। ভুল abstraction-এ ভয়, যে ব্যবসায় আপনি হাতই দেননি সেটি ভাঙবে।",
    ),
    text(
      "Two small copies are easy to merge later. A tangled component is hard to split.",
      "ছোট দুটি copy পরে এক করা সহজ। জট পাকানো একটি component ভাঙা কঠিন।",
    ),
  ],
  references: cite("metz-wrong-abstraction", "wiki-dry", "ms-architectural-principles", "martin-srp", "rg-duplicate"),
};
