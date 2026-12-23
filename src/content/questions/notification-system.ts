import type { QuestionInput } from "@/domain/question";

export const notificationSystem: QuestionInput = {
  slug: "design-a-notification-system",
  order: 5,
  category: "system-design",
  kind: "concept",
  difficulty: "mid",
  readingMinutes: 10,
  title: { en: "Design a notification system", bn: "একটি Notification System ডিজাইন করুন" },
  prompt: {
    en: "How would you design a notification system that delivers notifications through email, SMS, and push notifications? Explain its architecture, request flow, message queues, retry mechanisms, and failure handling.",
    bn: "Email, SMS আর Push Notification-এর মাধ্যমে বার্তা পাঠানোর একটি system কীভাবে ডিজাইন করবেন? এর architecture, request-এর পথ, message queue, retry এবং ব্যর্থতা সামলানোর উপায় ব্যাখ্যা করুন।",
  },
  shortAnswer: {
    en: "Accept the request quickly, save it, and put one job per channel into a queue. Separate workers read the queues and call the email, SMS and push providers. If a provider fails, retry with growing delays, and move jobs that keep failing to a dead-letter queue. Because a job can run twice, every notification carries a unique ID that prevents duplicates.",
    bn: "request দ্রুত গ্রহণ করে সংরক্ষণ করুন, তারপর প্রতিটি channel-এর জন্য queue-তে একটি করে job রাখুন। আলাদা worker queue থেকে job নিয়ে email, SMS আর push provider-কে call করে। provider ব্যর্থ হলে সময় বাড়িয়ে বাড়িয়ে retry করুন, আর বারবার ব্যর্থ job dead-letter queue-তে সরান। একই job দুবার চলতে পারে, তাই প্রতিটি notification-এর একটি unique ID থাকে, যা একই বার্তা দুবার যাওয়া ঠেকায়।",
  },
  sections: [
    {
      id: "why-queue",
      title: { en: "Why not send it directly?", bn: "সরাসরি পাঠালে সমস্যা কী?" },
      blocks: [
        {
          type: "text",
          text: {
            en: "Suppose the order service calls the SMS provider itself. If the provider takes 10 seconds, the customer waits 10 seconds to place an order. If the provider is down, the order may fail. A notification should never be able to break a sale.",
            bn: "ধরুন, order service নিজেই SMS provider-কে call করে। provider ১০ সেকেন্ড নিলে গ্রাহককেও order দিতে ১০ সেকেন্ড অপেক্ষা করতে হবে। provider বন্ধ থাকলে order-ই ব্যর্থ হতে পারে। একটি notification-এর কারণে বিক্রি আটকে যাওয়া কখনোই উচিত নয়।",
          },
        },
        {
          type: "text",
          text: {
            en: "A **message queue** solves this. It is a waiting line between two services. One side adds jobs and moves on. The other side works through them at its own speed.",
            bn: "এর সমাধান **message queue**। এটি দুটি service-এর মাঝখানে একটি অপেক্ষার সারি। এক পাশ job রেখে নিজের কাজে চলে যায়, অন্য পাশ নিজের গতিতে সেগুলো শেষ করে।",
          },
        },
        {
          type: "analogy",
          scene: "sorting-office",
          title: { en: "A post office", bn: "একটি ডাকঘর" },
          text: {
            en: "You drop a letter in the box and go home. You do not wait for the postman to reach the address. Inside, letters are sorted into bins, and riders take them out.",
            bn: "আপনি ডাকবাক্সে চিঠি ফেলে বাড়ি চলে যান। ডাকপিয়ন ঠিকানায় পৌঁছানো পর্যন্ত দাঁড়িয়ে থাকেন না। ভেতরে চিঠিগুলো আলাদা খোপে সাজানো হয়, আর ডাকপিয়নরা সেগুলো পৌঁছে দেন।",
          },
          pairs: [
            {
              real: { en: "The letter box", bn: "ডাকবাক্স" },
              concept: { en: "Notification API", bn: "Notification API" },
              why: {
                en: "It accepts quickly and promises that the letter will be handled. It does not promise that it has already arrived.",
                bn: "এটি দ্রুত গ্রহণ করে এবং আশ্বাস দেয় যে চিঠিটির ব্যবস্থা হবে। চিঠি পৌঁছে গেছে, এমন কথা বলে না।",
              },
            },
            {
              real: { en: "Sorting bins", bn: "বাছাইয়ের খোপ" },
              concept: { en: "One queue per channel", bn: "প্রতি channel-এ একটি queue" },
              why: {
                en: "If one road is closed, only its bin fills up. The other bins keep moving.",
                bn: "একটি রাস্তা বন্ধ হলে শুধু তার খোপটি ভরে ওঠে। অন্য খোপের কাজ চলতে থাকে।",
              },
            },
            {
              real: { en: "Delivery riders", bn: "ডাকপিয়ন" },
              concept: { en: "Workers", bn: "Worker" },
              why: {
                en: "On a busy day you add more riders. You do not rebuild the post office.",
                bn: "ব্যস্ত দিনে বেশি ডাকপিয়ন লাগালেই হয়, ডাকঘর নতুন করে বানাতে হয় না।",
              },
            },
          ],
          limit: {
            en: "There is only one copy of a letter. A queue may hand the same job to a worker twice, so we must handle duplicates.",
            bn: "চিঠির একটিই কপি থাকে। কিন্তু queue একই job দুবার দিতে পারে, তাই duplicate সামলানোর ব্যবস্থা রাখতে হয়।",
          },
        },
      ],
    },
    {
      id: "architecture",
      title: { en: "Architecture and request flow", bn: "Architecture ও request-এর পথ" },
      blocks: [
        {
          type: "flow",
          title: { en: "From “order placed” to a message on the phone", bn: "“অর্ডার হয়েছে” থেকে ফোনে বার্তা পর্যন্ত" },
          nodes: [
            {
              id: "service",
              label: { en: "Order service", bn: "Order service" },
              detail: { en: "Any service that wants to tell a user something.", bn: "যে service user-কে কিছু জানাতে চায়।" },
              col: 0,
              row: 1,
            },
            {
              id: "api",
              label: { en: "Notify API", bn: "Notify API" },
              detail: {
                en: "Validates the request, checks preferences, saves it and creates the jobs. It never calls a provider.",
                bn: "request যাচাই করে, user-এর পছন্দ দেখে, সংরক্ষণ করে এবং job বানায়। provider-কে কখনো নিজে call করে না।",
              },
              col: 1,
              row: 1,
            },
            {
              id: "database",
              label: { en: "Database", bn: "Database" },
              detail: {
                en: "Stores user preferences, templates and the status of every notification.",
                bn: "user-এর পছন্দ, template আর প্রতিটি notification-এর অবস্থা রাখে।",
              },
              col: 1,
              row: 0,
            },
            {
              id: "email-queue",
              label: { en: "Email queue", bn: "Email queue" },
              detail: { en: "Holds email jobs only.", bn: "শুধু email-এর job রাখে।" },
              col: 2,
              row: 0,
            },
            {
              id: "sms-queue",
              label: { en: "SMS queue", bn: "SMS queue" },
              detail: {
                en: "Holds SMS jobs only. A slow SMS provider cannot delay email or push.",
                bn: "শুধু SMS-এর job রাখে। SMS provider ধীর হলেও email বা push দেরি হয় না।",
              },
              col: 2,
              row: 1,
            },
            {
              id: "push-queue",
              label: { en: "Push queue", bn: "Push queue" },
              detail: { en: "Holds push jobs only.", bn: "শুধু push-এর job রাখে।" },
              col: 2,
              row: 2,
            },
            {
              id: "workers",
              label: { en: "Workers", bn: "Worker" },
              detail: {
                en: "Each channel has its own group of workers. They render the template, call the provider and update the status.",
                bn: "প্রতিটি channel-এর আলাদা worker দল আছে। তারা template সাজায়, provider-কে call করে এবং অবস্থা update করে।",
              },
              col: 3,
              row: 1,
            },
            {
              id: "providers",
              label: { en: "Providers", bn: "Provider" },
              detail: {
                en: "Outside services: an email service, an SMS gateway, and FCM or APNs for push.",
                bn: "বাইরের service: email service, SMS gateway, আর push-এর জন্য FCM বা APNs।",
              },
              col: 4,
              row: 1,
            },
            {
              id: "dead-letters",
              label: { en: "Dead-letter queue", bn: "Dead-letter queue" },
              detail: {
                en: "Keeps jobs that failed every attempt, so nothing disappears silently. An alert watches its size.",
                bn: "সব চেষ্টায় ব্যর্থ job এখানে থাকে, তাই কিছুই চুপচাপ হারায় না। এর আকার বাড়লে alert আসে।",
              },
              col: 3,
              row: 2,
            },
          ],
          edges: [
            { from: "service", to: "api" },
            { from: "api", to: "database" },
            { from: "api", to: "email-queue" },
            { from: "api", to: "sms-queue" },
            { from: "api", to: "push-queue" },
            { from: "email-queue", to: "workers" },
            { from: "sms-queue", to: "workers" },
            { from: "push-queue", to: "workers" },
            { from: "workers", to: "providers" },
            { from: "workers", to: "dead-letters" },
          ],
          scenarios: [
            {
              id: "delivered",
              label: { en: "Everything works", bn: "সব ঠিক আছে" },
              steps: [
                {
                  title: { en: "An order is placed", bn: "একটি order হলো" },
                  text: {
                    en: "The order service sends one small request with an event ID.",
                    bn: "order service একটি event ID-সহ ছোট একটি request পাঠায়।",
                  },
                  nodes: ["service", "api"],
                  hops: [{ from: "service", to: "api" }],
                  payload: 'POST /notifications { "eventId": "order-90", "type": "order_placed", "userId": 7 }',
                },
                {
                  title: { en: "Check preferences and save", bn: "পছন্দ দেখা ও সংরক্ষণ" },
                  text: {
                    en: "This user turned off email but allows SMS and push. The API saves the notification as `pending`.",
                    bn: "এই user email বন্ধ রেখেছেন, তবে SMS আর push চালু। API notification-টি `pending` হিসেবে সংরক্ষণ করে।",
                  },
                  nodes: ["api", "database"],
                  hops: [{ from: "api", to: "database" }],
                },
                {
                  title: { en: "One job per channel", bn: "প্রতি channel-এ একটি job" },
                  text: {
                    en: "The API adds two jobs and answers at once. The order service is free again after a few milliseconds.",
                    bn: "API দুটি job যোগ করে সঙ্গে সঙ্গে উত্তর দেয়। কয়েক মিলিসেকেন্ড পরেই order service মুক্ত।",
                  },
                  nodes: ["api", "sms-queue", "push-queue"],
                  hops: [{ from: "api", to: "sms-queue" }, { from: "api", to: "push-queue" }],
                  payload: "202 Accepted",
                },
                {
                  title: { en: "Workers deliver", bn: "Worker পাঠিয়ে দেয়" },
                  text: {
                    en: "Workers take the jobs, call the providers and mark the notification as `sent`.",
                    bn: "worker job নিয়ে provider-কে call করে, তারপর notification-টি `sent` হিসেবে চিহ্নিত করে।",
                  },
                  nodes: ["sms-queue", "push-queue", "workers", "providers"],
                  hops: [
                    { from: "sms-queue", to: "workers" },
                    { from: "push-queue", to: "workers" },
                    { from: "workers", to: "providers" },
                  ],
                  tone: "success",
                },
              ],
            },
            {
              id: "outage",
              label: { en: "The SMS provider is down", bn: "SMS provider বন্ধ" },
              steps: [
                {
                  title: { en: "The provider does not answer", bn: "Provider সাড়া দেয় না" },
                  text: {
                    en: "The worker waits for a short timeout, such as 5 seconds, and then treats the call as failed.",
                    bn: "worker অল্প সময়, যেমন ৫ সেকেন্ড, অপেক্ষা করে। তারপর call-টিকে ব্যর্থ ধরে নেয়।",
                  },
                  nodes: ["workers", "providers"],
                  hops: [{ from: "workers", to: "providers" }],
                  tone: "error",
                },
                {
                  title: { en: "The job goes back with a delay", bn: "দেরি দিয়ে job ফেরত যায়" },
                  text: {
                    en: "It becomes visible again after 1 second, then 2, 4 and 8. The worker is free to do other jobs meanwhile.",
                    bn: "job-টি আবার দেখা যাবে ১ সেকেন্ড পর, তারপর ২, ৪ ও ৮ সেকেন্ড পর। এর মধ্যে worker অন্য job করতে পারে।",
                  },
                  nodes: ["workers", "sms-queue"],
                  hops: [{ from: "workers", to: "sms-queue" }],
                },
                {
                  title: { en: "Push is not affected", bn: "Push-এ কোনো প্রভাব নেই" },
                  text: {
                    en: "Push has its own queue and workers, so those messages keep going out.",
                    bn: "push-এর queue আর worker আলাদা, তাই ওই বার্তাগুলো আগের মতোই যেতে থাকে।",
                  },
                  nodes: ["push-queue", "workers", "providers"],
                  hops: [{ from: "push-queue", to: "workers" }, { from: "workers", to: "providers" }],
                  tone: "success",
                },
                {
                  title: { en: "After the last attempt", bn: "শেষ চেষ্টার পর" },
                  text: {
                    en: "The SMS job moves to the dead-letter queue and an alert goes out. When the provider is back, the team can send these jobs again.",
                    bn: "SMS-এর job-টি dead-letter queue-তে যায় এবং একটি alert আসে। provider ঠিক হলে team এই job-গুলো আবার পাঠাতে পারে।",
                  },
                  nodes: ["workers", "dead-letters"],
                  hops: [{ from: "workers", to: "dead-letters" }],
                  tone: "error",
                },
              ],
            },
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: { en: "Save and enqueue safely", bn: "সংরক্ষণ আর queue, দুটিই নিশ্চিত করা" },
          text: {
            en: "If the API saves the row and crashes before adding the job, the notification is lost. A common fix is the outbox pattern: write the job into a database table in the same transaction, and let a small process move it to the queue.",
            bn: "API row সংরক্ষণ করার পর job যোগ করার আগেই বন্ধ হয়ে গেলে notification হারিয়ে যায়। এর পরিচিত সমাধান outbox pattern: একই transaction-এ job-টিও database-এর একটি table-এ লিখুন, পরে একটি ছোট process সেটি queue-তে পাঠাবে।",
          },
        },
      ],
    },
    {
      id: "retries",
      title: { en: "Retries and failure handling", bn: "Retry ও ব্যর্থতা সামলানো" },
      blocks: [
        {
          type: "text",
          text: {
            en: "First ask whether a retry can help. A timeout or a `503` is temporary, so try again. An invalid phone number will never work, so mark it as failed and stop.",
            bn: "প্রথমে ভাবুন, retry করে লাভ হবে কি না। timeout বা `503` সাময়িক, তাই আবার চেষ্টা করুন। ভুল ফোন নম্বর কখনোই কাজ করবে না, তাই failed হিসেবে চিহ্নিত করে থামুন।",
          },
        },
        {
          type: "visual",
          id: "retry-timeline",
          caption: {
            en: "Exponential backoff with five attempts. Real systems also add a small random delay, called jitter, so that thousands of jobs do not retry at the same moment.",
            bn: "পাঁচবার চেষ্টাসহ exponential backoff। বাস্তবে এর সঙ্গে সামান্য এলোমেলো দেরি (jitter) যোগ করা হয়, যাতে হাজারো job একই মুহূর্তে retry না করে।",
          },
        },
        {
          type: "table",
          caption: { en: "What can go wrong", bn: "যা যা ভুল হতে পারে" },
          headers: [
            { en: "Failure", bn: "সমস্যা" },
            { en: "What we do", bn: "যা করি" },
          ],
          rows: [
            [
              { en: "Provider is slow or down", bn: "Provider ধীর বা বন্ধ" },
              {
                en: "Short timeout, retries with backoff, and a circuit breaker that stops calling for a while",
                bn: "ছোট timeout, backoff-সহ retry, আর circuit breaker, যা কিছু সময়ের জন্য call বন্ধ রাখে",
              },
            ],
            [
              { en: "Worker crashes during a job", bn: "কাজের মাঝখানে worker বন্ধ" },
              {
                en: "The job was not acknowledged, so the queue gives it to another worker",
                bn: "job শেষ হওয়ার স্বীকৃতি আসেনি, তাই queue সেটি অন্য worker-কে দেয়",
              },
            ],
            [
              { en: "The same job runs twice", bn: "একই job দুবার চলে" },
              {
                en: "Skip it if `eventId + channel` is already marked as sent",
                bn: "`eventId + channel` আগেই sent থাকলে বাদ দেওয়া হয়",
              },
            ],
            [
              { en: "All attempts fail", bn: "সব চেষ্টা ব্যর্থ" },
              { en: "Move it to the dead-letter queue and raise an alert", bn: "Dead-letter queue-তে সরিয়ে alert পাঠানো" },
            ],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: { en: "Exactly once is not realistic", bn: "ঠিক একবার পৌঁছানো নিশ্চিত করা যায় না" },
          text: {
            en: "Most queues deliver **at least once**. A worker can also crash after the provider accepted a message but before saving that fact. The duplicate check makes repeats rare. If the provider accepts an idempotency key, pass your event ID to close most of that gap.",
            bn: "বেশির ভাগ queue **অন্তত একবার** (at least once) পৌঁছানোর নিশ্চয়তা দেয়। আবার provider বার্তা নেওয়ার পর, তা সংরক্ষণের আগেই worker বন্ধ হয়ে যেতে পারে। duplicate যাচাই থাকলে একই বার্তা দুবার যাওয়া বিরল হয়। provider idempotency key নিলে event ID-টি পাঠান, তাতে এই ফাঁকের বেশির ভাগই বন্ধ হয়।",
          },
        },
      ],
    },
    {
      id: "scaling",
      title: { en: "Scaling and priorities", bn: "বড় পরিসরে চালানো ও অগ্রাধিকার" },
      blocks: [
        {
          type: "list",
          items: [
            {
              en: "**Add workers per channel.** Watch how long the oldest job has been waiting. It is a better signal than CPU.",
              bn: "**Channel অনুযায়ী worker বাড়ান।** সবচেয়ে পুরোনো job কতক্ষণ অপেক্ষায় আছে, তা দেখুন। CPU-র চেয়ে এটি ভালো সংকেত।",
            },
            {
              en: "**Separate urgent from bulk.** A login code must not wait behind one million marketing emails, so give it its own queue.",
              bn: "**জরুরি আর সাধারণ বার্তা আলাদা রাখুন।** login code-কে দশ লাখ marketing email-এর পেছনে দাঁড় করানো যাবে না, তাই তার আলাদা queue দিন।",
            },
            {
              en: "**Respect provider limits.** Slow the workers down before the provider starts refusing requests.",
              bn: "**Provider-এর সীমা মানুন।** provider request ফেরানো শুরু করার আগেই worker-এর গতি কমান।",
            },
            {
              en: "**Respect the user.** Check preferences, quiet hours and a daily limit before creating jobs.",
              bn: "**User-এর কথা ভাবুন।** job বানানোর আগে পছন্দ, রাতের বিরতি আর দৈনিক সীমা দেখে নিন।",
            },
          ],
        },
        {
          type: "tradeoffs",
          prosTitle: { en: "What the queue gives you", bn: "Queue থেকে যা পাওয়া যায়" },
          pros: [
            { en: "The order flow stays fast, even during an outage", bn: "Provider বন্ধ থাকলেও order দেওয়া দ্রুত থাকে" },
            { en: "Traffic spikes wait in line and do not overload workers", bn: "হঠাৎ চাপ এলে job সারিতে থাকে, worker ভেঙে পড়ে না" },
            { en: "Each channel fails and scales on its own", bn: "প্রতিটি channel আলাদাভাবে ব্যর্থ হয় ও বাড়ে" },
          ],
          consTitle: { en: "What it costs", bn: "এর মূল্য" },
          cons: [
            { en: "Delivery is not instant, so the status must be tracked", bn: "সঙ্গে সঙ্গে পৌঁছায় না, তাই অবস্থা অনুসরণ করতে হয়" },
            { en: "Duplicates are possible and need handling", bn: "duplicate হতে পারে, তা সামলাতে হয়" },
            { en: "There are more parts to run and monitor", bn: "চালানো ও নজরে রাখার মতো অংশ বাড়ে" },
          ],
        },
      ],
    },
  ],
  takeaways: [
    {
      en: "A queue separates the service that asks from the provider that may fail.",
      bn: "যে service অনুরোধ করে আর যে provider ব্যর্থ হতে পারে, queue এই দুজনকে আলাদা রাখে।",
    },
    {
      en: "One queue per channel keeps one outage from spreading.",
      bn: "প্রতি channel-এ আলাদা queue থাকলে এক জায়গার সমস্যা অন্য জায়গায় ছড়ায় না।",
    },
    {
      en: "Retry only temporary errors, with growing delays, a limit and a dead-letter queue.",
      bn: "শুধু সাময়িক error-এ retry করুন: দেরি বাড়িয়ে, সীমা রেখে, আর শেষে dead-letter queue-সহ।",
    },
    {
      en: "Expect duplicates and use a unique ID to ignore them.",
      bn: "duplicate আসবেই ধরে নিন, আর unique ID দিয়ে সেগুলো বাদ দিন।",
    },
  ],
};
