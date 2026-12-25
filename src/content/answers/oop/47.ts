import type { AnswerInput } from "@/domain/answer";
import type { VisualInput } from "@/domain/visual";
import { cite } from "../../sources";
import { text } from "../builders";

const delivery: VisualInput = {
  type: "visual",
  component: "flow",
  title: text("One shipped order, three channels, two failures", "একটি order, তিনটি channel, দুটি failure"),
  nodes: [
    {
      id: "order",
      label: text("OrderService", "OrderService"),
      detail: text(
        "Knows that an order was shipped. Knows nothing about email, SMS or push.",
        "Order যে পাঠানো হয়েছে, এটুকুই জানে। Email, SMS বা push বলে কিছু আছে কি না, সে খবর রাখে না।",
      ),
      col: 0,
      row: 1,
    },
    {
      id: "notifier",
      label: text("Notifier", "Notifier"),
      detail: text(
        "Goes through the registered channels and reacts to the result each one returns. It contains no channel names.",
        "Register করা channel-গুলো ধরে এগোয়, আর কে কী ফল দিল তা দেখে ব্যবস্থা নেয়। এর code-এ কোনো channel-এর নাম লেখা নেই।",
      ),
      col: 1,
      row: 1,
    },
    {
      id: "email",
      label: text("EmailChannel", "EmailChannel"),
      detail: text("Builds a subject and an HTML body.", "Subject আর HTML body বানায়।"),
      col: 2,
      row: 0,
    },
    {
      id: "sms",
      label: text("SmsChannel", "SmsChannel"),
      detail: text("Builds one short text and keeps the link whole.", "ছোট একটি text বানায়, তবে link কখনও কাটে না।"),
      col: 2,
      row: 1,
    },
    {
      id: "push",
      label: text("PushChannel", "PushChannel"),
      detail: text("Builds a title, a body and the link to open on tap.", "Title, body আর tap করলে যে link খুলবে, সেটি বানায়।"),
      col: 2,
      row: 2,
    },
    {
      id: "retry",
      label: text("Retry queue", "Retry queue"),
      detail: text(
        "Holds single deliveries, one channel and one address each, never a whole notification.",
        "এখানে থাকে এক একটি delivery, মানে একটি channel আর একটি address। পুরো notification কখনও থাকে না।",
      ),
      col: 1,
      row: 0,
    },
    {
      id: "contacts",
      label: text("Contacts", "Contacts"),
      detail: text(
        "Stores addresses by channel name: an email address, a phone number, a device token.",
        "Channel-এর নাম ধরে address রাখে: email address, phone number কিংবা device token।",
      ),
      col: 1,
      row: 2,
    },
  ],
  edges: [
    { from: "order", to: "notifier" },
    { from: "notifier", to: "email" },
    { from: "notifier", to: "sms" },
    { from: "notifier", to: "push" },
    { from: "notifier", to: "retry" },
    { from: "notifier", to: "contacts" },
  ],
  scenarios: [
    {
      id: "isolated",
      label: text("Each channel on its own", "প্রতিটি channel আলাদা"),
      steps: [
        {
          title: text("Something happened", "একটি ঘটনা ঘটল"),
          text: text(
            "`OrderService` reports the event once. It does not say how anyone should hear about it.",
            "`OrderService` ঘটনাটি একবারই জানাল। কে কীভাবে খবর পাবে, সে কথা বলল না।",
          ),
          nodes: ["order", "notifier"],
          hops: [{ from: "order", to: "notifier" }],
          payload: "Order 512 has shipped.",
        },
        {
          title: text("Find the addresses", "Address খুঁজে নেওয়া"),
          text: text(
            "For every registered channel, the notifier asks where this customer can be reached. No address simply means nothing to send.",
            "প্রতিটি channel-এর জন্য notifier জেনে নেয় এই customer-কে কোথায় পাওয়া যাবে। Address না থাকলে ওই channel-এ পাঠানোর কিছু নেই।",
          ),
          nodes: ["notifier", "contacts"],
          hops: [{ from: "notifier", to: "contacts" }],
        },
        {
          title: text("Email goes out", "Email চলে গেল"),
          text: text(
            "The channel formats and sends its own message, then returns `sent`.",
            "Channel নিজের মতো করে message সাজিয়ে পাঠাল, তারপর ফেরত দিল `sent`।",
          ),
          nodes: ["notifier", "email"],
          hops: [{ from: "notifier", to: "email" }],
          payload: '{ status: "sent" }',
          tone: "success",
        },
        {
          title: text("The SMS provider is busy", "SMS provider এখন ব্যস্ত"),
          text: text(
            "The provider is overloaded. That may pass in a minute, so the channel returns `temporary`.",
            "Provider-এর ওপর চাপ বেশি, মিনিটখানেক পরে হয়তো ঠিক হয়ে যাবে। Channel তাই ফেরত দিল `temporary`।",
          ),
          nodes: ["notifier", "sms"],
          hops: [{ from: "notifier", to: "sms" }],
          payload: '{ status: "temporary", reason: "busy" }',
          tone: "error",
        },
        {
          title: text("The push token is dead", "Push token আর কাজ করে না"),
          text: text(
            "The customer uninstalled the app. No number of retries will fix that, so the result is `bad-address`.",
            "Customer app-টি মুছে ফেলেছেন। যতবারই পাঠান, লাভ নেই, তাই ফল এলো `bad-address`।",
          ),
          nodes: ["notifier", "push"],
          hops: [{ from: "notifier", to: "push" }],
          payload: '{ status: "bad-address", reason: "UNREGISTERED" }',
          tone: "error",
        },
        {
          title: text("Two failures, two reactions", "দুই failure, দুই রকম ব্যবস্থা"),
          text: text(
            "Only the SMS is queued for another try. The dead token is deleted, so tomorrow nobody sends to it again.",
            "Retry queue-তে গেল শুধু SMS-টি। অচল token মুছে ফেলা হলো, কাল থেকে কেউ আর সেখানে পাঠাবে না।",
          ),
          nodes: ["notifier", "retry", "contacts"],
          hops: [
            { from: "notifier", to: "retry" },
            { from: "notifier", to: "contacts" },
          ],
        },
        {
          title: text("The SMS succeeds later", "পরে SMS-ও পৌঁছাল"),
          text: text(
            "The queue brings back that one delivery. The email is not touched, so nobody gets it twice.",
            "Queue থেকে ফিরল কেবল ওই একটি delivery। Email-এ হাত পড়েনি, তাই কেউ সেটি দুবার পেল না।",
          ),
          nodes: ["retry", "notifier", "sms"],
          hops: [
            { from: "retry", to: "notifier" },
            { from: "notifier", to: "sms" },
          ],
          payload: '{ status: "sent" }',
          tone: "success",
        },
      ],
    },
    {
      id: "naive-loop",
      label: text("One loop, no separation", "এক loop-এ সব"),
      steps: [
        {
          title: text("The first send works", "প্রথমটি ঠিকঠাক গেল"),
          text: text(
            "This version calls the channels one after another and lets any exception escape. The email is delivered.",
            "এই version channel-গুলোকে পরপর call করে, exception হলে কোথাও ধরে না। Email পৌঁছে গেছে।",
          ),
          nodes: ["order", "notifier", "email"],
          hops: [
            { from: "order", to: "notifier" },
            { from: "notifier", to: "email" },
          ],
          tone: "success",
        },
        {
          title: text("The second one throws", "দ্বিতীয়টি exception throw করল"),
          text: text(
            "The SMS provider is busy. The exception leaves the loop, so the push channel is never even tried.",
            "SMS provider ব্যস্ত। Exception সোজা loop থেকে বেরিয়ে গেল, push channel-এর পালা আর এলোই না।",
          ),
          nodes: ["notifier", "sms"],
          hops: [{ from: "notifier", to: "sms" }],
          tone: "error",
        },
        {
          title: text("The whole job is retried", "পুরো কাজটিই আবার চলল"),
          text: text(
            "The retry knows only that “the notification failed”. It starts from the top, and the customer receives the same email again.",
            "Retry শুধু জানে “notification যায়নি”। তাই সে সব আবার শুরু থেকে চালাল, আর customer একই email দ্বিতীয়বার পেলেন।",
          ),
          nodes: ["order", "notifier", "email"],
          hops: [
            { from: "order", to: "notifier" },
            { from: "notifier", to: "email" },
          ],
          tone: "error",
        },
      ],
    },
  ],
};

export const answer: AnswerInput = {
  kind: "concept",
  shortAnswer: text(
    "I would separate what happened from how it is told. The rest of the application hands a small, neutral `Notification` to a `Notifier`. Behind it, every channel implements one `Channel` interface: it formats the message for its own medium, sends it, and reports failure in a shared vocabulary such as temporary, permanent or bad address. The notifier retries only temporary failures, and only on the channel that failed. Adding SMS or push then means one new class and one line where the channels are registered. The order code, the notifier and the existing email channel are not edited.",
    "আমি আগে দুটি জিনিস আলাদা করব: কী ঘটেছে, আর সে কথা কীভাবে জানানো হবে। Application-এর বাকি অংশ ছোট, নিরপেক্ষ একটি `Notification` তুলে দেয় `Notifier`-এর হাতে। তার পেছনে প্রতিটি channel একই `Channel` interface মানে: নিজের মাধ্যমের মতো করে message সাজায়, পাঠায়, আর ব্যর্থ হলে সবার চেনা কয়েকটি শব্দে তা জানায়, যেমন temporary, permanent বা bad address। Notifier আবার চেষ্টা করে শুধু temporary failure-এ, তাও কেবল যে channel ব্যর্থ হয়েছে সেটিতে। SMS বা push আনতে তখন লাগে একটি নতুন class, আর channel register করার জায়গায় একটি লাইন। Order-এর code, notifier কিংবা পুরোনো email channel, কোনোটিই খুলতে হয় না।",
  ),
  sections: [
    {
      id: "split",
      title: text("Separate the event from the message", "ঘটনা এক জিনিস, message আরেক"),
      blocks: [
        {
          type: "text",
          text: text(
            "Email code usually starts as `sendShippedEmail(order)`, with the subject, the HTML and the SMTP call in one method. Adding SMS there leads to `if (channel === \"sms\")` in every such method. The cure is to notice that three things change for different reasons:",
            "Email-এর code সাধারণত শুরু হয় `sendShippedEmail(order)` দিয়ে। Subject, HTML, SMTP call সব এক method-এ। সেখানে SMS ঢোকাতে গেলে এমন প্রতিটি method-এ বসে যায় একটি করে `if (channel === \"sms\")`। খেয়াল করলে দেখবেন, এখানে তিনটি জিনিস বদলায় তিনটি আলাদা কারণে:",
          ),
        },
        {
          type: "table",
          caption: text("Who knows what", "কার কী জানার কথা"),
          headers: [text("Part", "অংশ"), text("Knows", "যা জানে"), text("Must not know", "যা জানবে না")],
          rows: [
            [
              text("`Notification`", "`Notification`"),
              text("What to tell: a title, one sentence, a link", "কী বলতে হবে: একটি title, এক বাক্য, একটি link"),
              text("HTML, message length, device tokens", "HTML, message কত বড় হতে পারে, device token"),
            ],
            [
              text("A `Channel`", "একটি `Channel`"),
              text("Its format, its provider, its error codes", "নিজের format, নিজের provider, তার error code"),
              text("Orders, and the other channels", "Order কী, বাকি channel-গুলো কারা"),
            ],
            [
              text("`Notifier`", "`Notifier`"),
              text("Which channels exist, and how to react to a result", "কোন কোন channel আছে, আর কোন ফলে কী করতে হয়"),
              text("What makes SMS different from email", "SMS আর email-এর তফাত কোথায়"),
            ],
          ],
        },
        {
          type: "code",
          language: "typescript",
          title: text("The contract every channel signs", "প্রতিটি channel যে চুক্তি মানে"),
          code: `interface Notification {
  id: string;      // also protects against sending twice
  title: string;
  summary: string; // one plain sentence, no markup
  link: string;
}

type SendResult =
  | { status: "sent" }
  | { status: "temporary"; reason: string }    // trying later may help
  | { status: "permanent"; reason: string }    // trying again will not
  | { status: "bad-address"; reason: string }; // forget this address

interface Channel {
  readonly name: string;
  readonly retryAfter: number[]; // seconds before each new attempt
  send(notification: Notification, to: string): Promise<SendResult>;
}`,
        },
        {
          type: "text",
          text: text(
            "Keeping the notification neutral pays twice. A new channel can show every existing notification, and a new kind of notification needs no change in any channel. If the invoice email deserves a special layout, let the email channel hold that one template.",
            "Notification নিরপেক্ষ রাখলে লাভ দুই দিকে। নতুন channel পুরোনো সব notification দেখাতে পারে, আবার নতুন ধরনের notification এলে কোনো channel-এ হাত দিতে হয় না। Invoice-এর email-এ যদি বিশেষ সাজ দরকার হয়, সেই একটি template email channel-এর ভেতরেই থাকুক।",
          ),
        },
      ],
    },
    {
      id: "channel",
      title: text("What lives inside a channel", "Channel-এর ভেতরে যা থাকে"),
      blocks: [
        {
          type: "code",
          language: "typescript",
          title: text("SMS: its own formatting and its own error codes", "SMS: নিজের format, নিজের error code"),
          code: `interface SmsProvider {
  post(phone: string, text: string): Promise<{ code: string }>;
}

// A safe part of the basic SMS alphabet.
const BASIC = /^[A-Za-z0-9 .,:;\\/?!'"()+=&%#@-]*$/;

const RESULTS: Record<string, SendResult> = {
  ok: { status: "sent" },
  busy: { status: "temporary", reason: "busy" },
  "unknown-number": { status: "bad-address", reason: "unknown number" },
};

class SmsChannel implements Channel {
  readonly name = "sms";
  readonly retryAfter = [30, 120];
  constructor(private provider: SmsProvider) {}

  async send(notification: Notification, to: string): Promise<SendResult> {
    const { code } = await this.provider.post(to, this.format(notification));
    return RESULTS[code] ?? { status: "permanent", reason: code };
  }

  format({ summary, link }: Notification): string {
    const full = \`\${summary} \${link}\`;
    const limit = BASIC.test(full) ? 160 : 70; // one segment
    if (full.length <= limit) return full;
    return \`\${summary.slice(0, limit - link.length - 4)}... \${link}\`;
  }
}`,
        },
        {
          type: "text",
          text: text(
            "The two limits are real. One SMS segment holds 160 characters of the basic alphabet, but only 70 as soon as a single Bengali letter or emoji appears. Longer texts are split into segments of 153 or 67, and you usually pay for each one. Email has no such worry. Push has different ones: a title and a body that the phone may cut off, and a total payload limit, 4,096 bytes for most Firebase messages.",
            "সীমা দুটি বানানো নয়। সাধারণ অক্ষরে লেখা SMS-এর এক segment-এ ধরে 160 অক্ষর। কিন্তু একটিমাত্র বাংলা অক্ষর বা emoji ঢুকলেই তা নেমে আসে 70-এ। এর চেয়ে লম্বা হলে message ভেঙে যায় 153 বা 67 অক্ষরের টুকরোয়, আর সাধারণত প্রতি টুকরোর আলাদা দাম দিতে হয়। Email-এ এ চিন্তা নেই। Push-এর চিন্তা আবার অন্য: title আর body লম্বা হলে phone নিজেই কেটে দিতে পারে, আর পুরো payload-এরও সীমা আছে, Firebase-এর বেশির ভাগ message-এ 4,096 byte।",
          ),
        },
      ],
    },
    {
      id: "failure",
      title: text("Failure handling per channel", "কোন failure-এ কী করবেন"),
      blocks: [
        {
          type: "text",
          text: text(
            "Each channel translates its provider's errors into the four results. From there on, one piece of code can handle them all. Compare the two scenarios:",
            "Provider-এর error যেমনই হোক, channel সেটিকে চারটি ফলের একটিতে বদলে দেয়। এরপর সব channel একই code দিয়ে সামলানো যায়। দুটি scenario মিলিয়ে দেখুন:",
          ),
        },
        delivery,
        {
          type: "code",
          language: "typescript",
          title: text("The notifier, which never mentions a channel by name", "Notifier, যেখানে কোনো channel-এর নাম নেই"),
          code: `interface Contacts {
  find(userId: string, channel: string): Promise<string[]>;
  remove(channel: string, address: string): Promise<void>;
}
interface Delivery {
  channel: string; to: string; note: Notification; attempt: number;
}
interface RetryQueue {
  add(delivery: Delivery, seconds: number): Promise<void>;
}

class Notifier {
  constructor(
    private channels: Channel[],
    private contacts: Contacts,
    private retries: RetryQueue,
  ) {}

  async notify(userId: string, note: Notification): Promise<void> {
    // allSettled: one broken channel does not cancel the others
    await Promise.allSettled(this.channels.map(async (channel) => {
      const found = await this.contacts.find(userId, channel.name);
      await Promise.all(found.map((to) => this.deliver(channel, to, note)));
    }));
  }

  async deliver(channel: Channel, to: string, note: Notification, attempt = 0) {
    const result = await channel.send(note, to).catch((error): SendResult =>
      ({ status: "temporary", reason: String(error) }));

    if (result.status === "bad-address") {
      await this.contacts.remove(channel.name, to);
    }
    const wait = channel.retryAfter[attempt];
    if (result.status === "temporary" && wait !== undefined) {
      const next = { channel: channel.name, to, note, attempt: attempt + 1 };
      await this.retries.add(next, wait);
    }
  }
}`,
        },
        {
          type: "list",
          items: [
            text(
              "**The mechanism is shared, the policy is not.** `retryAfter` belongs to the channel. An email may arrive an hour late, a login code by SMS may not.",
              "**Retry করার code একটাই, কিন্তু নিয়ম যার যার।** `retryAfter` থাকে channel-এর কাছে। Email এক ঘণ্টা দেরিতে এলেও চলে, SMS-এ আসা login code-এর বেলায় চলে না।",
            ),
            text(
              "**Only the provider's own words decide what is dead.** Firebase tells you to delete a token it reports as `UNREGISTERED`, but to back off and retry when it is `UNAVAILABLE`.",
              "**Address অচল কি না, তা ঠিক করবে provider-এর error।** Firebase কোনো token-কে `UNREGISTERED` বললে সেটি মুছে ফেলতে বলে। আর `UNAVAILABLE` হলে বলে বিরতি বাড়িয়ে বাড়িয়ে আবার চেষ্টা করতে।",
            ),
            text(
              "**A timeout is not proof of failure.** The message may have gone out. Pass `id` to providers that can ignore duplicates, and accept that others may deliver twice.",
              "**Timeout মানেই ব্যর্থ নয়।** Message হয়তো চলে গেছে, শুধু উত্তরটি আসেনি। যে provider duplicate চিনতে পারে তাকে `id` পাঠান। বাকিদের বেলায় মাঝেমধ্যে দুবার যেতে পারে, এটুকু মেনে নিতে হবে।",
            ),
            text(
              "**When retries run out, keep a record.** Log every final failure with its `id`, or support cannot answer “why did I not get it?”",
              "**চেষ্টা শেষ হয়ে গেলে record রাখুন।** শেষ পর্যন্ত যা গেল না, `id`-সহ log করুন। নইলে “আমি message পাইনি কেন?” প্রশ্নের উত্তর support দিতে পারবে না।",
            ),
          ],
        },
      ],
    },
    {
      id: "adding",
      title: text("Adding a channel: what changes and what does not", "নতুন channel এলে কী বদলায়, কী বদলায় না"),
      blocks: [
        {
          type: "code",
          language: "typescript",
          title: text("The one place that knows all channels", "সব channel-কে চেনে শুধু এই জায়গা"),
          code: `function buildNotifier(
  email: Channel, sms: SmsProvider, contacts: Contacts, retries: RetryQueue,
): Notifier {
  return new Notifier([
    email,               // the old email code, wrapped once
    new SmsChannel(sms), // the only line that SMS adds
  ], contacts, retries);
}`,
        },
        {
          type: "text",
          text: text(
            "The first step is a small refactoring: wrap today's email code in an `EmailChannel` without rewriting it, and let callers use the notifier. That change does touch existing code, once. After it, a channel is a new file plus a line in `buildNotifier`.",
            "শুরুতে ছোট একটি refactoring লাগবে: এখনকার email code নতুন করে না লিখে একটি `EmailChannel` দিয়ে মুড়ে দিন, আর caller-দের notifier ব্যবহার করতে দিন। এতে পুরোনো code-এ হাত পড়ে, তবে একবারই। তারপর থেকে নতুন channel মানে একটি নতুন file আর `buildNotifier`-এ একটি লাইন।",
          ),
        },
        {
          type: "text",
          text: text(
            "Be honest about the rest. Someone must collect phone numbers and consent, add credentials, and give users a setting to switch SMS off. A common mistake is a `Recipient` class with the fields `email`, `phone` and `pushToken`, because it has to be edited for every channel. Looking up addresses by channel name avoids that.",
            "বাকিটুকুও খোলাখুলি বলা ভালো। Phone number আর সম্মতি কাউকে জোগাড় করতে হবে, credential বসাতে হবে, SMS বন্ধ রাখার setting-ও দিতে হবে। একটি চেনা ভুল হলো `email`, `phone` আর `pushToken` field দিয়ে একটি `Recipient` class বানানো। তখন প্রতিটি নতুন channel-এ সেটি খুলতে হয়। Channel-এর নাম ধরে address খুঁজলে এই ঝামেলা থাকে না।",
          ),
        },
        {
          type: "note",
          tone: "warning",
          title: text("An interface drawn from email alone will be wrong", "শুধু email দেখে interface বানাবেন না"),
          text: text(
            "If `Channel` has a `subject` parameter or returns nothing, SMS and push will force you to change it. Sketch the second channel on paper before you fix the interface. If no second channel is planned at all, a plain email class is enough for now.",
            "`Channel`-এ যদি `subject` নামে parameter থাকে, কিংবা কোনো ফল ফেরত না আসে, তাহলে SMS বা push এলেই interface ভাঙতে হবে। তাই চূড়ান্ত করার আগে দ্বিতীয় channel-টি অন্তত কাগজে এঁকে দেখুন। আর দ্বিতীয় channel-এর কোনো পরিকল্পনাই না থাকলে আপাতত সাধারণ একটি email class-ই যথেষ্ট।",
          ),
        },
      ],
    },
  ],
  takeaways: [
    text(
      "The application says what happened. Each channel decides how that looks in its own medium.",
      "Application বলে কী ঘটেছে। সেটি কেমন দেখাবে তা ঠিক করে প্রতিটি channel, নিজের মাধ্যম বুঝে।",
    ),
    text(
      "Channels translate provider errors into a few shared results, so one notifier can handle them all.",
      "Provider-এর নানা error channel-এর ভেতরেই অল্প কয়েকটি চেনা ফলে বদলে যায়, তাই একটি notifier-ই সব সামলাতে পারে।",
    ),
    text(
      "Retry one delivery, not the whole notification. Retry temporary failures only, and delete dead addresses.",
      "আবার পাঠাবেন শুধু আটকে যাওয়া delivery-টি, পুরো notification নয়। Retry করুন শুধু temporary failure হলে, আর অচল address মুছে ফেলুন।",
    ),
    text(
      "A new channel costs one class and one registration line, plus the data and consent it needs.",
      "নতুন channel-এর খরচ একটি class আর register করার একটি লাইন। সঙ্গে তার নিজের data আর user-এর সম্মতি।",
    ),
  ],
  references: cite("fcm-errors", "aws-sns-retries", "ms-retry", "martin-ocp", "rg-strategy", "twilio-sms-limit"),
};
