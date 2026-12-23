import type { QuestionInput } from "@/domain/question";

export const urlShortener: QuestionInput = {
  slug: "design-a-url-shortener",
  order: 4,
  category: "system-design",
  kind: "concept",
  difficulty: "mid",
  readingMinutes: 11,
  title: { en: "Design a URL shortener", bn: "একটি URL Shortener ডিজাইন করুন" },
  prompt: {
    en: "How would you design a URL shortener like Bitly? Explain the complete process, including URL generation, redirection, database storage, caching, and how the system handles multiple concurrent requests.",
    bn: "Bitly-এর মতো একটি URL Shortener কীভাবে ডিজাইন করবেন? URL তৈরি, redirect, database-এ রাখা, caching এবং একসঙ্গে অনেক request সামলানো, পুরো প্রক্রিয়াটি ব্যাখ্যা করুন।",
  },
  shortAnswer: {
    en: "Give every long URL a unique number, write that number in base 62 to get a short code, and store the pair in a database. To redirect, look up the code in a cache first and in the database only on a miss, then answer with a redirect. Reads far outnumber writes, so the cache and stateless app servers behind a load balancer carry most of the traffic.",
    bn: "প্রতিটি long URL-কে একটি unique সংখ্যা দিন, সংখ্যাটিকে base 62-তে লিখে short code বানান, আর জোড়াটি database-এ রাখুন। redirect করার সময় আগে cache-এ খুঁজুন, না পেলে database-এ, তারপর redirect পাঠান। লেখার চেয়ে পড়া অনেক বেশি হয়, তাই বেশির ভাগ চাপ সামলায় cache আর load balancer-এর পেছনের stateless app server।",
  },
  sections: [
    {
      id: "requirements",
      title: { en: "Start with requirements", bn: "আগে requirement পরিষ্কার করুন" },
      blocks: [
        {
          type: "text",
          text: {
            en: "Do not start by drawing boxes. Agree on what the system must do and how big it is. These numbers will justify every later choice.",
            bn: "শুরুতেই বক্স আঁকতে বসবেন না। system-কে কী করতে হবে আর কত বড় হবে, আগে তা ঠিক করুন। পরের প্রতিটি সিদ্ধান্তের যুক্তি আসবে এই সংখ্যাগুলো থেকে।",
          },
        },
        {
          type: "list",
          items: [
            {
              en: "**Must do:** create a short link, redirect to the long URL, and let links expire if the user asks for it.",
              bn: "**যা করতেই হবে:** short link তৈরি, long URL-এ redirect, আর user চাইলে link-এর মেয়াদ শেষ করা।",
            },
            {
              en: "**Qualities:** redirects must be fast and almost always available. A link must never point to the wrong page.",
              bn: "**গুণগত চাহিদা:** redirect দ্রুত হবে এবং প্রায় সবসময় চালু থাকবে। কোনো link কখনো ভুল পাতায় নিয়ে যাবে না।",
            },
            {
              en: "**Scale, as an example:** 100 million new links a month is about 40 writes per second. With 100 reads per write, that is about 4,000 redirects per second.",
              bn: "**পরিমাণ (উদাহরণ):** মাসে ১০ কোটি নতুন link মানে সেকেন্ডে প্রায় ৪০টি write। প্রতি write-এ ১০০টি read ধরলে সেকেন্ডে প্রায় ৪,০০০ redirect।",
            },
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: { en: "What the numbers tell us", bn: "সংখ্যাগুলো থেকে যা বোঝা যায়" },
          text: {
            en: "The system is read-heavy. So we spend our effort on making redirects cheap, not on making creation fast.",
            bn: "এই system-এ পড়ার কাজ অনেক বেশি। তাই আমরা link তৈরি দ্রুত করার চেয়ে redirect সস্তা করার দিকে বেশি মন দেব।",
          },
        },
      ],
    },
    {
      id: "architecture",
      title: { en: "The architecture, step by step", bn: "Architecture, ধাপে ধাপে" },
      blocks: [
        {
          type: "flow",
          title: { en: "Follow one request through the system", bn: "একটি request-এর পুরো পথ দেখুন" },
          nodes: [
            {
              id: "client",
              label: { en: "Browser", bn: "Browser" },
              detail: { en: "Creates links and follows them.", bn: "link তৈরি করে এবং link-এ ঢোকে।" },
              col: 0,
              row: 1,
            },
            {
              id: "balancer",
              label: { en: "Load balancer", bn: "Load balancer" },
              detail: {
                en: "Spreads requests over healthy app servers and stops sending traffic to broken ones.",
                bn: "সচল app server-গুলোর মধ্যে request ভাগ করে দেয়, আর নষ্ট server-এ traffic পাঠানো বন্ধ করে।",
              },
              col: 1,
              row: 1,
            },
            {
              id: "app",
              label: { en: "App servers", bn: "App server" },
              detail: {
                en: "Stateless, so any server can handle any request and we can add more when traffic grows.",
                bn: "Stateless, তাই যেকোনো server যেকোনো request সামলাতে পারে। চাপ বাড়লে আরও server যোগ করা যায়।",
              },
              col: 2,
              row: 1,
            },
            {
              id: "ids",
              label: { en: "ID generator", bn: "ID generator" },
              detail: {
                en: "Hands each app server its own range of numbers, such as 1 to 1,000, so two servers never use the same ID.",
                bn: "প্রতিটি app server-কে আলাদা সংখ্যার পরিসর দেয়, যেমন 1 থেকে 1,000। তাই দুটি server কখনো একই ID ব্যবহার করে না।",
              },
              col: 2,
              row: 0,
            },
            {
              id: "cache",
              label: { en: "Redis cache", bn: "Redis cache" },
              detail: {
                en: "Keeps popular codes in memory. A lookup usually takes about a millisecond.",
                bn: "জনপ্রিয় code-গুলো memory-তে রাখে। খুঁজতে সাধারণত এক মিলিসেকেন্ডের মতো লাগে।",
              },
              col: 3,
              row: 0,
            },
            {
              id: "database",
              label: { en: "Database", bn: "Database" },
              detail: {
                en: "The source of truth. `code` has a unique index, so lookups are fast and duplicates are impossible.",
                bn: "আসল তথ্য এখানেই থাকে। `code`-এ unique index আছে, তাই খোঁজা দ্রুত হয় আর একই code দুবার বসতে পারে না।",
              },
              col: 3,
              row: 1,
            },
            {
              id: "clicks",
              label: { en: "Click queue", bn: "Click queue" },
              detail: {
                en: "Collects click events, so that counting never slows down a redirect.",
                bn: "click-এর তথ্য জমা রাখে, যাতে গণনার কাজে redirect ধীর না হয়।",
              },
              col: 3,
              row: 2,
            },
          ],
          edges: [
            { from: "client", to: "balancer" },
            { from: "balancer", to: "app" },
            { from: "app", to: "ids" },
            { from: "app", to: "cache" },
            { from: "app", to: "database" },
            { from: "app", to: "clicks" },
          ],
          scenarios: [
            {
              id: "create",
              label: { en: "Create a link", bn: "Link তৈরি" },
              steps: [
                {
                  title: { en: "The user sends a long URL", bn: "User একটি long URL পাঠান" },
                  text: {
                    en: "The load balancer passes the request to any healthy app server.",
                    bn: "load balancer request-টি যেকোনো সচল app server-এ পাঠায়।",
                  },
                  nodes: ["client", "balancer", "app"],
                  hops: [{ from: "client", to: "balancer" }, { from: "balancer", to: "app" }],
                  payload: 'POST /links { "url": "https://example.com/a/very/long/path" }',
                },
                {
                  title: { en: "Validate the URL", bn: "URL যাচাই" },
                  text: {
                    en: "Accept only `http` and `https`. Links such as `javascript:` must be refused, and known phishing sites should be blocked.",
                    bn: "শুধু `http` আর `https` গ্রহণ করুন। `javascript:`-এর মতো link ফিরিয়ে দিন, আর পরিচিত phishing site আটকে দিন।",
                  },
                  nodes: ["app"],
                },
                {
                  title: { en: "Take a unique ID", bn: "একটি unique ID নেওয়া" },
                  text: {
                    en: "The server uses the next number from its own range. It only talks to the generator when the range runs out.",
                    bn: "server তার নিজের পরিসর থেকে পরের সংখ্যাটি নেয়। পরিসর শেষ হলেই কেবল generator-এর কাছে যায়।",
                  },
                  nodes: ["app", "ids"],
                  hops: [{ from: "ids", to: "app" }],
                  payload: "id = 11157  ->  base62 = 2TX",
                },
                {
                  title: { en: "Save and answer", bn: "সংরক্ষণ ও উত্তর" },
                  text: {
                    en: "Store the code with the long URL, then return the short link.",
                    bn: "code আর long URL একসঙ্গে সংরক্ষণ করে short link ফেরত দেওয়া হয়।",
                  },
                  nodes: ["app", "database"],
                  hops: [{ from: "app", to: "database" }],
                  payload: '201 Created { "shortUrl": "https://sho.rt/2TX" }',
                  tone: "success",
                },
              ],
            },
            {
              id: "hit",
              label: { en: "Open a popular link", bn: "জনপ্রিয় link খোলা" },
              steps: [
                {
                  title: { en: "Someone opens the short link", bn: "কেউ short link খুললেন" },
                  text: {
                    en: "The browser asks our server for the code.",
                    bn: "browser আমাদের server-এর কাছে code-টি চায়।",
                  },
                  nodes: ["client", "balancer", "app"],
                  hops: [{ from: "client", to: "balancer" }, { from: "balancer", to: "app" }],
                  payload: "GET /2TX",
                },
                {
                  title: { en: "The cache has it", bn: "Cache-এ পাওয়া গেল" },
                  text: {
                    en: "This is a cache hit. The database is not touched at all, and most redirects should end here.",
                    bn: "একে বলে cache hit। database-এ যেতেই হলো না। বেশির ভাগ redirect এখানেই শেষ হওয়ার কথা।",
                  },
                  nodes: ["app", "cache"],
                  hops: [{ from: "cache", to: "app" }],
                },
                {
                  title: { en: "Redirect, then record the click", bn: "Redirect, তারপর click-এর হিসাব" },
                  text: {
                    en: "The user gets the redirect. The click goes to a queue and is counted later.",
                    bn: "user সঙ্গে সঙ্গে redirect পান। click-এর তথ্য queue-তে যায়, পরে গোনা হয়।",
                  },
                  nodes: ["app", "client", "clicks"],
                  hops: [{ from: "app", to: "balancer" }, { from: "balancer", to: "client" }, { from: "app", to: "clicks" }],
                  payload: "302 Found, Location: https://example.com/a/very/long/path",
                  tone: "success",
                },
              ],
            },
            {
              id: "miss",
              label: { en: "Open a rarely used link", bn: "কম ব্যবহৃত link খোলা" },
              steps: [
                {
                  title: { en: "The cache does not have it", bn: "Cache-এ পাওয়া গেল না" },
                  text: {
                    en: "This is a cache miss. The link is old or rarely opened.",
                    bn: "একে বলে cache miss। link-টি পুরোনো বা কম খোলা হয়।",
                  },
                  nodes: ["app", "cache"],
                  hops: [{ from: "app", to: "cache" }],
                },
                {
                  title: { en: "Read from the database", bn: "Database থেকে পড়া" },
                  text: {
                    en: "The unique index on `code` finds the row quickly, even among billions.",
                    bn: "`code`-এর unique index থাকায় শত কোটি row-র মধ্যেও দ্রুত পাওয়া যায়।",
                  },
                  nodes: ["app", "database"],
                  hops: [{ from: "database", to: "app" }],
                  payload: "SELECT long_url FROM links WHERE code = '2TX'",
                },
                {
                  title: { en: "Fill the cache and redirect", bn: "Cache-এ রাখা ও redirect" },
                  text: {
                    en: "Save the result in the cache with an expiry time, so the next visitor gets a hit. This is the cache-aside pattern.",
                    bn: "ফলটি একটি মেয়াদসহ cache-এ রাখা হয়, যাতে পরের জন cache থেকেই পান। এর নাম cache-aside pattern।",
                  },
                  nodes: ["app", "cache", "client"],
                  hops: [{ from: "app", to: "cache" }, { from: "app", to: "balancer" }, { from: "balancer", to: "client" }],
                  tone: "success",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "short-codes",
      title: { en: "Generating the short code", bn: "Short code তৈরি" },
      blocks: [
        {
          type: "text",
          text: {
            en: "Base 62 uses the characters 0-9, a-z and A-Z, which are all safe in a URL. Seven characters give 62⁷, about 3.5 trillion codes. At 100 million links a month, that lasts for more than 2,900 years.",
            bn: "Base 62-তে 0-9, a-z আর A-Z ব্যবহার হয়, যার সবগুলোই URL-এ নিরাপদ। সাত অক্ষরে 62⁷, অর্থাৎ প্রায় সাড়ে তিন লাখ কোটি code পাওয়া যায়। মাসে ১০ কোটি link হলেও তাতে ২,৯০০ বছরের বেশি চলবে।",
          },
        },
        {
          type: "visual",
          id: "base62-encoder",
          caption: {
            en: "The same ID always gives the same code, so no collision check is needed.",
            bn: "একই ID থেকে সবসময় একই code আসে, তাই আলাদা করে collision দেখতে হয় না।",
          },
        },
        {
          type: "table",
          caption: { en: "Three ways to make a code", bn: "code বানানোর তিনটি উপায়" },
          headers: [
            { en: "Method", bn: "পদ্ধতি" },
            { en: "Good", bn: "সুবিধা" },
            { en: "Watch out", bn: "সতর্কতা" },
          ],
          rows: [
            [
              { en: "Counter + base 62", bn: "Counter + base 62" },
              { en: "Unique by design, short codes", bn: "নিজে থেকেই unique, code ছোট" },
              {
                en: "Codes are guessable. People can walk through them one by one",
                bn: "code অনুমান করা যায়। কেউ চাইলে একটির পর একটি খুলে দেখতে পারে",
              },
            ],
            [
              { en: "Random code", bn: "Random code" },
              { en: "Hard to guess", bn: "অনুমান করা কঠিন" },
              {
                en: "May collide, so insert with a unique index and try again on conflict",
                bn: "মিলে যেতে পারে, তাই unique index রাখুন আর মিলে গেলে আবার চেষ্টা করুন",
              },
            ],
            [
              { en: "Hash of the URL, shortened", bn: "URL-এর hash, ছোট করে" },
              { en: "Same URL gives the same code", bn: "একই URL-এ একই code" },
              {
                en: "Cutting a hash causes collisions, which you must detect and resolve",
                bn: "hash ছোট করলে collision হয়, তা ধরা ও সমাধান করতে হয়",
              },
            ],
          ],
        },
        {
          type: "note",
          tone: "warning",
          title: { en: "Private links", bn: "ব্যক্তিগত link" },
          text: {
            en: "A short link is not a password. If the target page is private, that page must check permissions itself. Random codes only make guessing slower.",
            bn: "short link কোনো password নয়। গন্তব্য পাতাটি ব্যক্তিগত হলে অনুমতি যাচাই সেই পাতাকেই করতে হবে। random code শুধু অনুমান করা কঠিন করে।",
          },
        },
      ],
    },
    {
      id: "storage",
      title: { en: "Storage and redirection", bn: "Storage ও redirect" },
      blocks: [
        {
          type: "code",
          language: "sql",
          title: { en: "The main table", bn: "মূল table" },
          code: `CREATE TABLE links (
  id         BIGINT PRIMARY KEY,
  code       VARCHAR(10) NOT NULL UNIQUE,
  long_url   TEXT        NOT NULL,
  user_id    BIGINT,
  created_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP
);
`,
        },
        {
          type: "text",
          text: {
            en: "Every redirect is one lookup by key, with no joins. Both a relational database and a key-value store such as DynamoDB fit well. Say which one you pick and why. A single relational database with read replicas is a sensible start.",
            bn: "প্রতিটি redirect মানে key দিয়ে একবার খোঁজা, কোনো join নেই। তাই relational database আর DynamoDB-র মতো key-value store, দুটিই মানায়। কোনটি নিচ্ছেন এবং কেন, তা বলুন। শুরুতে একটি relational database আর কয়েকটি read replica যথেষ্ট।",
          },
        },
        {
          type: "table",
          caption: { en: "301 or 302?", bn: "301 নাকি 302?" },
          headers: [
            { en: "Status", bn: "Status" },
            { en: "Browser behavior", bn: "Browser যা করে" },
            { en: "Choose it when", bn: "কখন নেবেন" },
          ],
          rows: [
            [
              { en: "301 permanent", bn: "301 স্থায়ী" },
              { en: "May cache the redirect and skip our server next time", bn: "redirect মনে রাখতে পারে, পরে আর আমাদের server-এ না-ও আসতে পারে" },
              { en: "You want less load and do not need click counts", bn: "চাপ কমাতে চান, click গোনার দরকার নেই" },
            ],
            [
              { en: "302 temporary", bn: "302 অস্থায়ী" },
              { en: "Normally asks our server every time", bn: "সাধারণত প্রতিবার আমাদের server-এ আসে" },
              { en: "You need analytics, expiry or editable links", bn: "analytics, মেয়াদ বা link বদলানোর সুবিধা চান" },
            ],
          ],
        },
        {
          type: "analogy",
          scene: "cloakroom",
          title: { en: "The bag counter at a supermarket", bn: "সুপারশপের ব্যাগ রাখার কাউন্টার" },
          text: {
            en: "You hand over your bag or coat and get a small numbered token. The token is easy to carry. When you show it, the staff go straight to that shelf.",
            bn: "আপনি ব্যাগ বা কোট জমা দিয়ে নম্বর লেখা একটি ছোট টোকেন নেন। টোকেনটি বহন করা সহজ। সেটি দেখালে কর্মী সোজা ওই নম্বরের তাকে চলে যান।",
          },
          pairs: [
            {
              real: { en: "Your coat", bn: "আপনার কোট" },
              concept: { en: "Long URL", bn: "Long URL" },
              why: {
                en: "It is big and awkward to carry, so you leave it in one safe place.",
                bn: "এটি বড় আর বয়ে বেড়ানো ঝামেলা, তাই এক জায়গায় রেখে দেন।",
              },
            },
            {
              real: { en: "The numbered token", bn: "নম্বর লেখা টোকেন" },
              concept: { en: "Short code", bn: "Short code" },
              why: {
                en: "Small, unique and meaningless on its own. It only works because the counter keeps the match.",
                bn: "ছোট, unique, আর একা এর কোনো অর্থ নেই। কাউন্টারে হিসাব রাখা আছে বলেই এটি কাজ করে।",
              },
            },
            {
              real: { en: "Numbered shelves", bn: "নম্বর দেওয়া তাক" },
              concept: { en: "Database with an index", bn: "Index-সহ database" },
              why: {
                en: "Staff do not search every shelf. The number leads them to the right one, as an index does.",
                bn: "কর্মী সব তাক খোঁজেন না। নম্বর দেখেই ঠিক তাকে পৌঁছান, index-ও ঠিক তা-ই করে।",
              },
            },
          ],
          limit: {
            en: "A coat is taken once. A link can be opened by millions of people at the same time, so we also need a cache.",
            bn: "কোট একবারই ফেরত নেওয়া হয়। একটি link একসঙ্গে লাখো মানুষ খুলতে পারেন, তাই আমাদের cache-ও লাগে।",
          },
        },
      ],
    },
    {
      id: "concurrency",
      title: { en: "Handling many requests at once", bn: "একসঙ্গে অনেক request সামলানো" },
      blocks: [
        {
          type: "list",
          items: [
            {
              en: "**Many servers creating links:** each server owns a separate ID range, so they never wait for each other. If a server crashes, its unused numbers are simply lost, and that is fine.",
              bn: "**অনেক server একসঙ্গে link বানালে:** প্রতিটি server-এর আলাদা ID পরিসর আছে, তাই কেউ কারও জন্য অপেক্ষা করে না। কোনো server বন্ধ হয়ে গেলে তার বাকি সংখ্যাগুলো নষ্ট হয়, তাতে ক্ষতি নেই।",
            },
            {
              en: "**Two people wanting the same custom name:** do not check first and insert later, because both checks can pass. Insert directly and let the unique index reject the second one.",
              bn: "**দুজন একই custom নাম চাইলে:** আগে দেখে পরে insert করবেন না, কারণ দুজনের যাচাই-ই পাস হতে পারে। সরাসরি insert করুন, unique index দ্বিতীয়টিকে আটকে দেবে।",
            },
            {
              en: "**A link goes viral:** when its cache entry expires, thousands of requests may hit the database together. Let one request refill the cache while the others wait briefly or use the old value.",
              bn: "**একটি link ভাইরাল হলে:** cache-এর মেয়াদ শেষ হওয়ার মুহূর্তে হাজারো request একসঙ্গে database-এ যেতে পারে। একটি request-কে cache ভরতে দিন, বাকিরা একটু অপেক্ষা করবে বা পুরোনো মান ব্যবহার করবে।",
            },
            {
              en: "**The cache goes down:** redirects still work from the database, only slower. Read replicas give it room for this case.",
              bn: "**Cache বন্ধ হয়ে গেলে:** database থেকে redirect চলতে থাকবে, শুধু ধীরে। এই অবস্থার জন্য read replica কাজে লাগে।",
            },
          ],
        },
        {
          type: "tradeoffs",
          prosTitle: { en: "What this design does well", bn: "এই design-এর ভালো দিক" },
          pros: [
            { en: "Most redirects never reach the database", bn: "বেশির ভাগ redirect database পর্যন্ত যায় না" },
            { en: "App servers can be added or removed freely", bn: "app server সহজেই বাড়ানো বা কমানো যায়" },
            { en: "Codes are unique without checking", bn: "আলাদা যাচাই ছাড়াই code unique হয়" },
          ],
          consTitle: { en: "What you accept", bn: "যা মেনে নিতে হয়" },
          cons: [
            { en: "Counter codes can be guessed unless you scramble them", bn: "এলোমেলো না করলে counter-এর code অনুমান করা যায়" },
            { en: "After an edit, the cache can serve the old URL until you delete the entry", bn: "link বদলালে, entry না মোছা পর্যন্ত cache পুরোনো URL দিতে পারে" },
            { en: "Click counts arrive a little late", bn: "click-এর হিসাব একটু দেরিতে আসে" },
          ],
        },
      ],
    },
  ],
  takeaways: [
    {
      en: "Estimate first. The read-heavy traffic is what justifies the cache.",
      bn: "আগে হিসাব করুন। পড়ার চাপ বেশি বলেই cache-এর যুক্তি দাঁড়ায়।",
    },
    {
      en: "A unique number in base 62 gives a short code with no collisions.",
      bn: "unique সংখ্যাকে base 62-তে লিখলে collision ছাড়া short code পাওয়া যায়।",
    },
    {
      en: "Use 302 when you need analytics or editable links, and 301 when you do not.",
      bn: "analytics বা link বদলানোর সুবিধা লাগলে 302, না লাগলে 301।",
    },
    {
      en: "Let the database's unique index settle races between requests.",
      bn: "একসঙ্গে আসা request-এর দ্বন্দ্ব database-এর unique index-কে মেটাতে দিন।",
    },
  ],
};
