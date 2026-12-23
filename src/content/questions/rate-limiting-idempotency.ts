import type { QuestionInput } from "@/domain/question";

export const rateLimitingIdempotency: QuestionInput = {
  slug: "api-rate-limiting-and-idempotency",
  order: 9,
  category: "api-devops",
  kind: "concept",
  difficulty: "mid",
  readingMinutes: 10,
  title: { en: "API rate limiting and idempotency", bn: "API Rate Limiting ও Idempotency" },
  prompt: {
    en: "What is API rate limiting, and how does the token bucket algorithm work? What is idempotency, and how would you implement it in a payment API to prevent duplicate transactions?",
    bn: "API Rate Limiting কী, আর Token Bucket algorithm কীভাবে কাজ করে? Idempotency কী? একটি payment API-তে একই লেনদেন দুবার হওয়া ঠেকাতে এটি কীভাবে তৈরি করবেন?",
  },
  shortAnswer: {
    en: "Rate limiting caps how many requests a client can make in a period. In a token bucket, each request spends a token, tokens refill at a fixed rate, and an empty bucket means `429`. Idempotency means that repeating a request has the same effect as sending it once. For payments, the client sends a unique key, and the server saves the first result and returns it for every retry.",
    bn: "Rate limiting ঠিক করে দেয় একটি client নির্দিষ্ট সময়ে কতগুলো request পাঠাতে পারবে। token bucket-এ প্রতিটি request একটি token খরচ করে, নির্দিষ্ট গতিতে নতুন token আসে, আর bucket খালি হলে উত্তর `429`। Idempotency মানে একই request বারবার পাঠালেও ফল একবার পাঠানোর মতোই। payment-এ client একটি unique key পাঠায়, server প্রথম ফলটি রেখে দেয় এবং প্রতিটি retry-তে সেটিই ফেরত দেয়।",
  },
  sections: [
    {
      id: "rate-limiting",
      title: { en: "Rate limiting and the token bucket", bn: "Rate Limiting ও Token Bucket" },
      blocks: [
        {
          type: "text",
          text: {
            en: "One client with a bug in a loop can send thousands of requests per second and slow the API down for everyone. Rate limiting keeps the service fair and slows down password guessing and scraping. It also protects paid services behind your API.",
            bn: "একটি client-এর loop-এ bug থাকলে সে সেকেন্ডে হাজার হাজার request পাঠিয়ে সবার জন্য API ধীর করে দিতে পারে। Rate limiting সবার জন্য সমান সুযোগ রাখে, আর password অনুমান ও scraping-এর গতি কমায়। আপনার API-র পেছনের খরচসাপেক্ষ service-ও এতে সুরক্ষিত থাকে।",
          },
        },
        {
          type: "visual",
          id: "token-bucket",
          caption: {
            en: "Send 7 at once: 5 pass and 2 are refused. Then wait and watch the bucket refill.",
            bn: "একসঙ্গে ৭টি পাঠান: ৫টি যাবে, ২টি ফিরে আসবে। এরপর অপেক্ষা করে bucket ভরা দেখুন।",
          },
        },
        {
          type: "text",
          text: {
            en: "Two numbers describe a bucket. **Capacity** is the largest burst you allow. **Refill rate** is the average speed over time. This suits real users, who open a page, cause ten requests at once and then read quietly.",
            bn: "একটি bucket-কে দুটি সংখ্যা দিয়ে বোঝানো যায়। **Capacity** হলো একবারে সর্বোচ্চ কতগুলো request যেতে পারবে। **Refill rate** হলো সময়ের সঙ্গে গড় গতি। বাস্তবের user-দের সঙ্গে এটি ভালো মেলে: তারা একটি পাতা খোলেন, একসঙ্গে দশটি request যায়, তারপর চুপচাপ পড়েন।",
          },
        },
        {
          type: "analogy",
          scene: "turnstile",
          title: { en: "Tokens at a ride in a fair", bn: "মেলায় রাইডের টোকেন" },
          text: {
            en: "A machine gives you one free token every few minutes, and your cup holds only five. Each ride costs one token. With a full cup you can take five rides in a row. After that you ride at the machine's pace.",
            bn: "একটি মেশিন কয়েক মিনিট পরপর আপনাকে একটি ফ্রি টোকেন দেয়, আর আপনার কাপে ধরে মাত্র পাঁচটি। প্রতি রাইডে একটি টোকেন লাগে। কাপ ভরা থাকলে পরপর পাঁচবার চড়া যায়। এরপর চড়তে হয় মেশিনের গতিতে।",
          },
          pairs: [
            {
              real: { en: "The cup of tokens", bn: "টোকেনের কাপ" },
              concept: { en: "Bucket and its capacity", bn: "Bucket ও তার capacity" },
              why: {
                en: "The cup has a limit. Staying away for a week does not earn you a hundred rides.",
                bn: "কাপের একটি সীমা আছে। এক সপ্তাহ না এলেও একশ রাইড জমা হয় না।",
              },
            },
            {
              real: { en: "The token machine", bn: "টোকেনের মেশিন" },
              concept: { en: "Refill rate", bn: "Refill rate" },
              why: {
                en: "It works at the same speed no matter how impatient you are.",
                bn: "আপনি যতই তাড়াহুড়ো করুন, মেশিন একই গতিতে চলে।",
              },
            },
            {
              real: { en: "The gate", bn: "গেট" },
              concept: { en: "`200` or `429`", bn: "`200` অথবা `429`" },
              why: {
                en: "With a token you go in. Without one you are told to come back later.",
                bn: "টোকেন থাকলে ঢুকতে পারবেন, না থাকলে পরে আসতে বলা হবে।",
              },
            },
          ],
          limit: {
            en: "At a fair, you hold the cup. In an API, the server keeps a separate bucket for each client, because clients cannot be trusted to count.",
            bn: "মেলায় কাপ থাকে আপনার হাতে। API-তে প্রতিটি client-এর bucket রাখে server, কারণ গোনার ভার client-এর ওপর ছাড়া যায় না।",
          },
        },
        {
          type: "code",
          language: "typescript",
          title: { en: "The algorithm", bn: "Algorithm-টি" },
          code: `interface Bucket {
  tokens: number;
  updatedAt: number; // milliseconds
}

const CAPACITY = 5;
const REFILL_PER_SECOND = 0.5;

function allowRequest(bucket: Bucket, now: number): boolean {
  // No timer needed: add the tokens earned since the last request.
  const seconds = (now - bucket.updatedAt) / 1000;
  bucket.tokens = Math.min(CAPACITY, bucket.tokens + seconds * REFILL_PER_SECOND);
  bucket.updatedAt = now;

  if (bucket.tokens < 1) return false;
  bucket.tokens -= 1;
  return true;
}
`,
        },
        {
          type: "code",
          language: "http",
          title: { en: "A helpful refusal", bn: "সহায়ক প্রত্যাখ্যান" },
          code: `HTTP/1.1 429 Too Many Requests
Retry-After: 2
Content-Type: application/json

{ "error": "rate_limited", "message": "Try again in 2 seconds" }
`,
        },
        {
          type: "note",
          tone: "warning",
          title: { en: "More than one server", bn: "একাধিক server থাকলে" },
          text: {
            en: "If each server counts in its own memory, three servers allow three times the limit. Keep the bucket in Redis, and do the read, refill and write in one Lua script. Otherwise two requests can spend the same token.",
            bn: "প্রতিটি server নিজের memory-তে গুনলে তিনটি server মিলে সীমার তিন গুণ request যেতে দেবে। bucket রাখুন Redis-এ, আর পড়া, ভরা ও লেখা একটি Lua script-এ করুন। না হলে দুটি request একই token খরচ করে ফেলতে পারে।",
          },
        },
        {
          type: "table",
          caption: { en: "Other algorithms", bn: "অন্যান্য algorithm" },
          headers: [
            { en: "Algorithm", bn: "Algorithm" },
            { en: "Idea", bn: "ধারণা" },
            { en: "Weak point", bn: "দুর্বলতা" },
          ],
          rows: [
            [
              { en: "Fixed window", bn: "Fixed window" },
              { en: "Count requests per minute", bn: "প্রতি মিনিটে request গোনা" },
              { en: "Up to twice the limit can pass around the change of minute", bn: "মিনিট বদলের সময় সীমার দ্বিগুণ পর্যন্ত যেতে পারে" },
            ],
            [
              { en: "Sliding window", bn: "Sliding window" },
              { en: "Count over the last 60 seconds", bn: "শেষ ৬০ সেকেন্ডের হিসাব" },
              { en: "Exact versions store more data", bn: "নিখুঁত হিসাবে বেশি data রাখতে হয়" },
            ],
            [
              { en: "Leaky bucket", bn: "Leaky bucket" },
              { en: "Process at a constant speed", bn: "একই গতিতে কাজ করা" },
              { en: "Does not let short bursts through quickly", bn: "হঠাৎ আসা request দ্রুত যেতে দেয় না" },
            ],
          ],
        },
      ],
    },
    {
      id: "idempotency",
      title: { en: "Idempotency: safe to repeat", bn: "Idempotency: বারবার করলেও নিরাপদ" },
      blocks: [
        {
          type: "text",
          text: {
            en: "Pressing the call button of a lift five times still brings one lift. That is idempotent. In HTTP, `GET`, `PUT` and `DELETE` are defined to be idempotent. `POST` is not, so sending “create a payment” twice may create two payments.",
            bn: "লিফটের বোতাম পাঁচবার চাপলেও লিফট একবারই আসে। এটিই idempotent। HTTP-তে `GET`, `PUT` আর `DELETE` সংজ্ঞা অনুযায়ী idempotent। `POST` নয়, তাই “payment তৈরি করো” দুবার পাঠালে দুটি payment হতে পারে।",
          },
        },
        {
          type: "visual",
          id: "idempotency-lab",
          caption: {
            en: "Pay, retry twice, then repeat the experiment with a key.",
            bn: "একবার পরিশোধ করুন, দুবার retry করুন, তারপর key দিয়ে আবার চেষ্টা করুন।",
          },
        },
        {
          type: "note",
          tone: "tip",
          title: { en: "The core problem", bn: "মূল সমস্যাটি" },
          text: {
            en: "After a timeout, the client cannot know whether the request was lost on the way there or the answer was lost on the way back. The only safe plan is to make retries harmless.",
            bn: "timeout হলে client জানতে পারে না request যাওয়ার পথে হারিয়েছে, নাকি উত্তর ফেরার পথে। একমাত্র নিরাপদ উপায় হলো retry-কে ক্ষতিহীন করে তোলা।",
          },
        },
      ],
    },
    {
      id: "implementation",
      title: { en: "Implementing it in a payment API", bn: "Payment API-তে যেভাবে বানাবেন" },
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: { en: "The client creates the key", bn: "Client key বানায়" },
              text: {
                en: "It makes one UUID when the customer presses Pay and sends it as `Idempotency-Key`. Every retry of that payment uses the same key. A new purchase gets a new key.",
                bn: "গ্রাহক Pay চাপলে client একটি UUID বানিয়ে `Idempotency-Key` হিসেবে পাঠায়। ওই payment-এর প্রতিটি retry-তে একই key যায়। নতুন কেনাকাটায় নতুন key।",
              },
            },
            {
              title: { en: "The server claims the key first", bn: "Server আগে key-টি দখল করে" },
              text: {
                en: "Insert the key **before** charging. A unique constraint lets only one request win, even if two arrive in the same millisecond.",
                bn: "টাকা কাটার **আগে** key-টি insert করুন। দুটি request একই মুহূর্তে এলেও unique constraint শুধু একটিকে সফল হতে দেয়।",
              },
            },
            {
              title: { en: "The winner charges and saves the result", bn: "যে সফল, সে টাকা কেটে ফল রাখে" },
              text: {
                en: "It calls the payment provider with the same key and stores the status code and response body.",
                bn: "সে একই key দিয়ে payment provider-কে call করে, তারপর status code আর response body সংরক্ষণ করে।",
              },
            },
            {
              title: { en: "Everyone else gets the saved result", bn: "বাকিরা রাখা ফলটি পায়" },
              text: {
                en: "If the first request is finished, return the stored response. If it is still running, answer `409` and let the client try again shortly.",
                bn: "প্রথম request শেষ হলে রাখা response ফেরত দিন। এখনো চলতে থাকলে `409` দিন, client একটু পরে আবার চেষ্টা করবে।",
              },
            },
          ],
        },
        {
          type: "code",
          language: "sql",
          title: { en: "The table that makes it safe", bn: "যে table এটিকে নিরাপদ করে" },
          code: `CREATE TABLE idempotency_keys (
  user_id         BIGINT       NOT NULL,
  key             VARCHAR(64)  NOT NULL,
  request_hash    CHAR(64)     NOT NULL,  -- SHA-256 of the request body
  state           VARCHAR(16)  NOT NULL,  -- 'running' or 'done'
  response_status INT,
  response_body   JSONB,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, key)
);
`,
        },
        {
          type: "code",
          language: "typescript",
          title: { en: "The request handler, simplified", bn: "Request handler, সংক্ষেপে" },
          code: `async function createPayment(userId: string, key: string, body: PaymentBody) {
  const requestHash = sha256(JSON.stringify(body));

  // INSERT ... ON CONFLICT DO NOTHING. True only for the first request.
  const isFirst = await keys.claim(userId, key, requestHash);

  if (!isFirst) {
    const saved = await keys.find(userId, key);
    if (saved.requestHash !== requestHash) {
      return reply(422, { error: "key_reused_with_different_body" });
    }
    if (saved.state === "running") {
      return reply(409, { error: "payment_in_progress" });
    }
    return reply(saved.responseStatus, saved.responseBody);
  }

  // The provider also receives the key, so its side is protected too.
  const payment = await provider.charge(body, { idempotencyKey: key });
  await keys.finish(userId, key, 201, payment);
  return reply(201, payment);
}
`,
        },
        {
          type: "table",
          caption: { en: "Details that matter", bn: "যেসব খুঁটিনাটি জরুরি" },
          headers: [
            { en: "Situation", bn: "পরিস্থিতি" },
            { en: "What to do", bn: "যা করবেন" },
          ],
          rows: [
            [
              { en: "Same key, different amount", bn: "একই key, আলাদা টাকার পরিমাণ" },
              { en: "Reject with `422`. It is a client bug, and guessing would be dangerous", bn: "`422` দিয়ে ফিরিয়ে দিন। এটি client-এর bug, অনুমান করা বিপজ্জনক" },
            ],
            [
              { en: "Server crashes after charging", bn: "টাকা কাটার পর server বন্ধ" },
              {
                en: "The key stays `running`. A recovery job asks the provider, using the same key, what really happened",
                bn: "key `running` অবস্থায় থাকে। একটি recovery job একই key দিয়ে provider-এর কাছে জেনে নেয় আসলে কী হয়েছে",
              },
            ],
            [
              { en: "Old keys pile up", bn: "পুরোনো key জমতে থাকে" },
              { en: "Delete them after a time you document, such as 24 hours", bn: "নির্দিষ্ট সময় পর মুছুন, যেমন ২৪ ঘণ্টা, এবং তা documentation-এ লিখে রাখুন" },
            ],
          ],
        },
      ],
    },
    {
      id: "together",
      title: { en: "How the two work together", bn: "দুটি একসঙ্গে যেভাবে কাজ করে" },
      blocks: [
        {
          type: "text",
          text: {
            en: "Rate limiting tells clients to come back later, so it causes retries. Idempotency makes those retries safe. A good client waits for `Retry-After`, adds a little random delay and sends the **same** key again.",
            bn: "Rate limiting client-কে পরে আসতে বলে, অর্থাৎ retry তৈরি করে। Idempotency সেই retry-গুলোকে নিরাপদ করে। একটি ভালো client `Retry-After` অনুযায়ী অপেক্ষা করে, সামান্য random দেরি যোগ করে এবং **একই** key আবার পাঠায়।",
          },
        },
      ],
    },
  ],
  takeaways: [
    {
      en: "A token bucket allows short bursts and still controls the average rate.",
      bn: "token bucket অল্প সময়ের বাড়তি চাপ মেনে নেয়, তবু গড় গতি নিয়ন্ত্রণে রাখে।",
    },
    {
      en: "Answer with `429` and `Retry-After`, and share the bucket between servers.",
      bn: "`429` আর `Retry-After` দিয়ে উত্তর দিন, আর সব server-এর জন্য একই bucket রাখুন।",
    },
    {
      en: "Claim the idempotency key before charging, with a unique constraint.",
      bn: "টাকা কাটার আগেই unique constraint দিয়ে idempotency key দখল করুন।",
    },
    {
      en: "Return the saved result for a repeat, and refuse a key that arrives with a different body.",
      bn: "একই request আবার এলে রাখা ফল দিন, আর একই key-তে আলাদা body এলে ফিরিয়ে দিন।",
    },
  ],
};
