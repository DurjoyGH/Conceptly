import type { QuestionInput } from "@/domain/question";

export const jwtAuthentication: QuestionInput = {
  slug: "jwt-authentication",
  order: 8,
  category: "web-security",
  kind: "concept",
  difficulty: "mid",
  readingMinutes: 11,
  title: { en: "JWT authentication", bn: "JWT Authentication" },
  prompt: {
    en: "How does JWT-based authentication work in a web application? Explain the complete lifecycle, including login, token generation, access tokens, refresh tokens, request authorization, expiration, and secure token storage.",
    bn: "একটি web application-এ JWT-ভিত্তিক authentication কীভাবে কাজ করে? login, token তৈরি, access token, refresh token, request-এর অনুমতি যাচাই, মেয়াদ শেষ হওয়া এবং নিরাপদে token রাখা, পুরো প্রক্রিয়াটি ব্যাখ্যা করুন।",
  },
  shortAnswer: {
    en: "After login, the server signs a small token that says who the user is and when it expires. The client sends it with each request, and the server only checks the signature and the expiry. Access tokens live for minutes. A longer-lived refresh token, kept in an `HttpOnly` cookie and tracked in the database, is used to get new ones. A JWT is signed, not encrypted, so never put secrets in it.",
    bn: "login-এর পর server একটি ছোট token sign করে, যাতে লেখা থাকে user কে এবং মেয়াদ কখন শেষ। client প্রতিটি request-এর সঙ্গে সেটি পাঠায়, আর server শুধু signature ও মেয়াদ দেখে। access token-এর মেয়াদ কয়েক মিনিট। নতুন access token আনতে লাগে বেশি মেয়াদের refresh token, যা `HttpOnly` cookie-তে থাকে এবং database-এ তার হিসাব রাখা হয়। JWT sign করা, encrypt করা নয়, তাই এতে গোপন তথ্য রাখবেন না।",
  },
  sections: [
    {
      id: "what-is-jwt",
      title: { en: "What is inside a JWT", bn: "JWT-এর ভেতরে কী থাকে" },
      blocks: [
        {
          type: "text",
          text: {
            en: "HTTP does not remember who you are between requests. A session solves this by storing your login on the server. A **JSON Web Token** takes another path: the server hands you a signed note, and you show it each time.",
            bn: "HTTP এক request থেকে আরেক request-এ আপনাকে মনে রাখে না। session-এ server নিজেই আপনার login-এর তথ্য রেখে দেয়। **JSON Web Token** অন্য পথে চলে: server আপনাকে একটি sign করা চিরকুট দেয়, আর আপনি প্রতিবার সেটি দেখান।",
          },
        },
        {
          type: "visual",
          id: "jwt-inspector",
          caption: {
            en: "This is a real token. Change the role to admin and watch the signature check fail.",
            bn: "এটি একটি সত্যিকারের token। role বদলে admin করুন, দেখবেন signature আর মিলছে না।",
          },
        },
        {
          type: "note",
          tone: "warning",
          title: { en: "Signed does not mean secret", bn: "Sign করা মানেই গোপন নয়" },
          text: {
            en: "Anyone who holds the token can decode the payload in a second. Put in a user ID and a role. Leave out passwords, card numbers and phone numbers.",
            bn: "token যার হাতে আছে, সে এক মুহূর্তেই payload পড়ে ফেলতে পারে। user ID আর role রাখুন। password, card number বা phone number রাখবেন না।",
          },
        },
        {
          type: "analogy",
          scene: "wristband",
          title: { en: "A wristband at a concert", bn: "কনসার্টের রিস্টব্যান্ড" },
          text: {
            en: "At the entrance, you show your ID once and get a wristband. Inside, guards only look at the wristband. They do not call the ticket office for every person.",
            bn: "ঢোকার সময় আপনি একবার পরিচয়পত্র দেখিয়ে একটি রিস্টব্যান্ড নেন। ভেতরে গার্ডরা শুধু রিস্টব্যান্ড দেখেন। প্রত্যেকের জন্য টিকিট কাউন্টারে ফোন করেন না।",
          },
          pairs: [
            {
              real: { en: "The ticket counter", bn: "টিকিট কাউন্টার" },
              concept: { en: "Login", bn: "Login" },
              why: {
                en: "The full identity check happens once, in one place.",
                bn: "পরিচয়ের পুরো যাচাই একবারই হয়, এক জায়গায়।",
              },
            },
            {
              real: { en: "The wristband", bn: "রিস্টব্যান্ড" },
              concept: { en: "Access token", bn: "Access token" },
              why: {
                en: "It is hard to fake, easy to check, and only valid tonight. Whoever wears it gets in, so do not lose it.",
                bn: "এটি নকল করা কঠিন, যাচাই করা সহজ, আর শুধু আজ রাতের জন্য। যার হাতে থাকে সে-ই ঢুকতে পারে, তাই হারানো চলবে না।",
              },
            },
            {
              real: { en: "The guard at the gate", bn: "গেটের গার্ড" },
              concept: { en: "API middleware", bn: "API middleware" },
              why: {
                en: "Each gate checks on its own, so there is no queue at one central desk.",
                bn: "প্রতিটি গেট নিজেই যাচাই করে, তাই এক জায়গায় লম্বা লাইন হয় না।",
              },
            },
          ],
          limit: {
            en: "A guard can cut off a wristband. An access token stays valid until it expires, and that is why we keep its life short.",
            bn: "গার্ড চাইলে রিস্টব্যান্ড কেটে নিতে পারেন। কিন্তু access token মেয়াদ শেষ না হওয়া পর্যন্ত চলে, তাই তার মেয়াদ কম রাখা হয়।",
          },
        },
      ],
    },
    {
      id: "lifecycle",
      title: { en: "The complete lifecycle", bn: "শুরু থেকে শেষ পর্যন্ত" },
      blocks: [
        {
          type: "flow",
          title: { en: "Follow the tokens", bn: "Token-গুলোর পথ দেখুন" },
          nodes: [
            {
              id: "browser",
              label: { en: "Browser", bn: "Browser" },
              detail: {
                en: "Keeps the access token in memory. It cannot read the refresh cookie from JavaScript.",
                bn: "access token memory-তে রাখে। JavaScript দিয়ে refresh cookie পড়তে পারে না।",
              },
              col: 0,
              row: 1,
            },
            {
              id: "auth",
              label: { en: "Auth server", bn: "Auth server" },
              detail: {
                en: "Checks passwords, signs tokens, and renews or cancels them.",
                bn: "password যাচাই করে, token sign করে, এবং তা নবায়ন বা বাতিল করে।",
              },
              col: 1,
              row: 0,
            },
            {
              id: "database",
              label: { en: "Database", bn: "Database" },
              detail: {
                en: "Stores password hashes and a hash of each active refresh token.",
                bn: "password-এর hash আর প্রতিটি সচল refresh token-এর hash রাখে।",
              },
              col: 2,
              row: 0,
            },
            {
              id: "orders",
              label: { en: "Orders API", bn: "Orders API" },
              detail: {
                en: "Verifies the access token by itself, without asking the auth server.",
                bn: "auth server-কে না জিজ্ঞেস করেই নিজে access token যাচাই করে।",
              },
              col: 1,
              row: 2,
            },
          ],
          edges: [
            { from: "browser", to: "auth" },
            { from: "auth", to: "database" },
            { from: "browser", to: "orders" },
          ],
          scenarios: [
            {
              id: "login",
              label: { en: "Login", bn: "Login" },
              steps: [
                {
                  title: { en: "Send the password once", bn: "একবার password পাঠানো" },
                  text: {
                    en: "The password travels over HTTPS. This endpoint should be rate limited to slow down guessing.",
                    bn: "password যায় HTTPS দিয়ে। বারবার অনুমান ঠেকাতে এই endpoint-এ rate limit থাকা উচিত।",
                  },
                  nodes: ["browser", "auth"],
                  hops: [{ from: "browser", to: "auth" }],
                  payload: "POST /login { email, password }",
                },
                {
                  title: { en: "Compare with the stored hash", bn: "রাখা hash-এর সঙ্গে মেলানো" },
                  text: {
                    en: "The database holds a slow hash such as Argon2id or bcrypt, never the password itself.",
                    bn: "database-এ আসল password থাকে না, থাকে Argon2id বা bcrypt-এর মতো ধীর hash।",
                  },
                  nodes: ["auth", "database"],
                  hops: [{ from: "database", to: "auth" }],
                },
                {
                  title: { en: "Create two tokens", bn: "দুটি token তৈরি" },
                  text: {
                    en: "The server signs an access token for 15 minutes. It also creates a random refresh token for 7 days and saves its hash.",
                    bn: "server ১৫ মিনিটের একটি access token sign করে। সঙ্গে ৭ দিনের একটি random refresh token বানিয়ে তার hash সংরক্ষণ করে।",
                  },
                  nodes: ["auth", "database"],
                  hops: [{ from: "auth", to: "database" }],
                },
                {
                  title: { en: "Return them separately", bn: "আলাদাভাবে ফেরত পাঠানো" },
                  text: {
                    en: "The access token comes in the response body. The refresh token comes in a protected cookie.",
                    bn: "access token আসে response body-তে, আর refresh token আসে সুরক্ষিত cookie-তে।",
                  },
                  nodes: ["auth", "browser"],
                  hops: [{ from: "auth", to: "browser" }],
                  payload: "Set-Cookie: refresh=...; HttpOnly; Secure; SameSite=Strict; Path=/auth",
                  tone: "success",
                },
              ],
            },
            {
              id: "request",
              label: { en: "Call an API", bn: "API call" },
              steps: [
                {
                  title: { en: "Attach the access token", bn: "Access token জুড়ে দেওয়া" },
                  text: {
                    en: "The browser app sends the token in the `Authorization` header.",
                    bn: "browser-এর app token-টি `Authorization` header-এ পাঠায়।",
                  },
                  nodes: ["browser", "orders"],
                  hops: [{ from: "browser", to: "orders" }],
                  payload: "GET /orders, Authorization: Bearer eyJhbGci...",
                },
                {
                  title: { en: "Authenticate: who is this?", bn: "Authentication: ইনি কে?" },
                  text: {
                    en: "The API checks the signature, the algorithm, the expiry, the issuer and the audience. If one fails, it answers `401`.",
                    bn: "API signature, algorithm, মেয়াদ, issuer আর audience যাচাই করে। একটিও না মিললে উত্তর `401`।",
                  },
                  nodes: ["orders"],
                },
                {
                  title: { en: "Authorize: is this allowed?", bn: "Authorization: অনুমতি আছে কি?" },
                  text: {
                    en: "A valid token does not mean full access. The API checks that this user may see this order. If not, it answers `403`.",
                    bn: "token ঠিক থাকা মানেই সব দেখার অনুমতি নয়। এই user এই order দেখতে পারেন কি না, API তা যাচাই করে। না পারলে উত্তর `403`।",
                  },
                  nodes: ["orders", "browser"],
                  hops: [{ from: "orders", to: "browser" }],
                  payload: "200 OK",
                  tone: "success",
                },
              ],
            },
            {
              id: "refresh",
              label: { en: "Token expired", bn: "Token-এর মেয়াদ শেষ" },
              steps: [
                {
                  title: { en: "The API refuses the old token", bn: "API পুরোনো token নেয় না" },
                  text: {
                    en: "15 minutes have passed. The user does not notice anything yet.",
                    bn: "১৫ মিনিট পেরিয়ে গেছে। user অবশ্য এখনো কিছু টের পাননি।",
                  },
                  nodes: ["browser", "orders"],
                  hops: [{ from: "orders", to: "browser" }],
                  payload: "401 Unauthorized",
                  tone: "error",
                },
                {
                  title: { en: "Ask for a new one", bn: "নতুন token চাওয়া" },
                  text: {
                    en: "The browser calls the refresh endpoint and adds the cookie automatically.",
                    bn: "browser refresh endpoint-এ call করে, cookie নিজে থেকেই সঙ্গে যায়।",
                  },
                  nodes: ["browser", "auth"],
                  hops: [{ from: "browser", to: "auth" }],
                  payload: "POST /auth/refresh",
                },
                {
                  title: { en: "Rotate the refresh token", bn: "Refresh token বদলে ফেলা" },
                  text: {
                    en: "The server finds the hash, cancels this refresh token and issues a new pair. If a cancelled token ever comes back, someone may have stolen it, so every token from that login is cancelled.",
                    bn: "server hash খুঁজে পায়, পুরোনো refresh token বাতিল করে এবং নতুন এক জোড়া দেয়। বাতিল token আবার এলে ধরে নেওয়া হয় সেটি চুরি হয়েছে, তখন ওই login-এর সব token বাতিল হয়।",
                  },
                  nodes: ["auth", "database"],
                  hops: [{ from: "auth", to: "database" }],
                },
                {
                  title: { en: "Repeat the first request", bn: "আগের request আবার পাঠানো" },
                  text: {
                    en: "The app retries with the new access token and the user keeps working.",
                    bn: "app নতুন access token দিয়ে আবার চেষ্টা করে, user-এর কাজে কোনো বাধা পড়ে না।",
                  },
                  nodes: ["browser", "orders"],
                  hops: [{ from: "browser", to: "orders" }],
                  tone: "success",
                },
              ],
            },
            {
              id: "logout",
              label: { en: "Logout", bn: "Logout" },
              steps: [
                {
                  title: { en: "Cancel the refresh token", bn: "Refresh token বাতিল" },
                  text: {
                    en: "The server deletes the stored hash, so no new access tokens can be created from it.",
                    bn: "server রাখা hash মুছে দেয়, ফলে এটি দিয়ে আর নতুন access token বানানো যায় না।",
                  },
                  nodes: ["browser", "auth", "database"],
                  hops: [{ from: "browser", to: "auth" }, { from: "auth", to: "database" }],
                  payload: "POST /auth/logout",
                },
                {
                  title: { en: "Clear the browser", bn: "Browser পরিষ্কার" },
                  text: {
                    en: "The cookie is removed and the access token is dropped from memory. A copied access token would still work until it expires, at most 15 minutes.",
                    bn: "cookie মুছে যায়, memory থেকে access token-ও ফেলে দেওয়া হয়। কেউ access token কপি করে রাখলে তা মেয়াদ শেষ হওয়া পর্যন্ত, অর্থাৎ সর্বোচ্চ ১৫ মিনিট, কাজ করবে।",
                  },
                  nodes: ["browser", "auth"],
                  hops: [{ from: "auth", to: "browser" }],
                  tone: "success",
                },
              ],
            },
          ],
        },
        {
          type: "table",
          caption: { en: "Why there are two tokens", bn: "দুটি token কেন লাগে" },
          headers: [
            { en: "Property", bn: "বৈশিষ্ট্য" },
            { en: "Access token", bn: "Access token" },
            { en: "Refresh token", bn: "Refresh token" },
          ],
          rows: [
            [
              { en: "Typical life", bn: "সাধারণ মেয়াদ" },
              { en: "5 to 15 minutes", bn: "৫ থেকে ১৫ মিনিট" },
              { en: "Days or weeks", bn: "কয়েক দিন বা সপ্তাহ" },
            ],
            [
              { en: "Sent to", bn: "যেখানে পাঠানো হয়" },
              { en: "Every API", bn: "প্রতিটি API-তে" },
              { en: "Only the refresh endpoint", bn: "শুধু refresh endpoint-এ" },
            ],
            [
              { en: "Database lookup", bn: "Database-এ খোঁজা" },
              { en: "Not needed", bn: "লাগে না" },
              { en: "Needed, so it can be cancelled", bn: "লাগে, তাই বাতিল করা যায়" },
            ],
            [
              { en: "If stolen", bn: "চুরি হলে" },
              { en: "Works for a few minutes", bn: "কয়েক মিনিট কাজ করবে" },
              { en: "Serious, but rotation can detect it", bn: "গুরুতর, তবে rotation থাকলে ধরা পড়তে পারে" },
            ],
          ],
        },
      ],
    },
    {
      id: "code",
      title: { en: "Signing and verifying in code", bn: "Code-এ sign ও যাচাই" },
      blocks: [
        {
          type: "code",
          language: "typescript",
          title: { en: "Access tokens with the jose library", bn: "jose library দিয়ে access token" },
          code: `import { SignJWT, jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);
const issuer = "https://auth.example.com";
const audience = "orders-api";

export function signAccessToken(userId: string, role: string) {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(secret);
}

export async function verifyAccessToken(token: string) {
  // Throws if the signature, algorithm, expiry, issuer or audience is wrong.
  const { payload } = await jwtVerify(token, secret, {
    algorithms: ["HS256"],
    issuer,
    audience,
  });
  return payload;
}
`,
        },
        {
          type: "text",
          text: {
            en: "`HS256` uses one shared secret, so every service that can verify a token can also create one. With several services, prefer an asymmetric algorithm such as `RS256` or `EdDSA`. Only the auth server holds the private key, and the others verify with the public key.",
            bn: "`HS256`-এ একটিই secret সবাই ব্যবহার করে। তাই যে service token যাচাই করতে পারে, সে token বানাতেও পারে। একাধিক service থাকলে `RS256` বা `EdDSA`-র মতো asymmetric algorithm নিন। তখন private key থাকে শুধু auth server-এর কাছে, বাকিরা public key দিয়ে যাচাই করে।",
          },
        },
      ],
    },
    {
      id: "storage",
      title: { en: "Storing tokens safely", bn: "নিরাপদে token রাখা" },
      blocks: [
        {
          type: "table",
          caption: { en: "Where to keep a token in the browser", bn: "Browser-এ token কোথায় রাখবেন" },
          headers: [
            { en: "Place", bn: "জায়গা" },
            { en: "Risk", bn: "ঝুঁকি" },
            { en: "Advice", bn: "পরামর্শ" },
          ],
          rows: [
            [
              { en: "`localStorage`", bn: "`localStorage`" },
              { en: "Any injected script (XSS) can read and send it away", bn: "কোনো ক্ষতিকর script (XSS) ঢুকলে পড়ে নিয়ে যেতে পারে" },
              { en: "Avoid for tokens", bn: "token রাখবেন না" },
            ],
            [
              { en: "Memory (a variable)", bn: "Memory (একটি variable)" },
              { en: "Lost on page reload, and XSS can still use it while the page is open", bn: "পাতা reload করলে মুছে যায়, আর পাতা খোলা থাকলে XSS তখনো কাজে লাগাতে পারে" },
              { en: "Good for the access token", bn: "access token-এর জন্য ভালো" },
            ],
            [
              { en: "`HttpOnly` cookie", bn: "`HttpOnly` cookie" },
              { en: "Sent automatically, so forged requests (CSRF) are possible", bn: "নিজে থেকেই পাঠানো হয়, তাই ভুয়া request (CSRF) সম্ভব" },
              { en: "Good for the refresh token, with `Secure` and `SameSite`", bn: "`Secure` ও `SameSite`-সহ refresh token-এর জন্য ভালো" },
            ],
          ],
        },
        {
          type: "list",
          items: [
            {
              en: "**Fix the allowed algorithm** in the server code. Never trust the `alg` value that comes with the token.",
              bn: "**কোন algorithm চলবে, তা server-এর code-এ ঠিক করে দিন।** token-এর সঙ্গে আসা `alg` মানটি বিশ্বাস করবেন না।",
            },
            {
              en: "**Use a long random secret** from an environment variable or a secret manager, and plan how you will change it.",
              bn: "**লম্বা random secret নিন,** রাখুন environment variable বা secret manager-এ, আর সেটি বদলানোর পরিকল্পনা রাখুন।",
            },
            {
              en: "**Prevent XSS first.** `HttpOnly` stops token theft, but a script on your page can still send requests as the user.",
              bn: "**আগে XSS ঠেকান।** `HttpOnly` token চুরি আটকায়, কিন্তু পাতায় ক্ষতিকর script থাকলে সে user-এর হয়ে request পাঠাতে পারে।",
            },
          ],
        },
        {
          type: "note",
          tone: "tip",
          title: { en: "Do you even need JWT?", bn: "JWT কি আসলেই লাগবে?" },
          text: {
            en: "For one website with one backend, a normal server session in an `HttpOnly` cookie is simpler and can be cancelled immediately. JWT helps when several services must check identity without a shared session store. Saying this in an interview shows judgment.",
            bn: "একটি website আর একটি backend হলে `HttpOnly` cookie-সহ সাধারণ session-ই সহজ, আর সঙ্গে সঙ্গে বাতিলও করা যায়। একাধিক service-কে যখন আলাদা session store ছাড়াই পরিচয় যাচাই করতে হয়, তখন JWT কাজে লাগে। ইন্টারভিউতে এটি বললে আপনার বিচারবুদ্ধি বোঝা যায়।",
          },
        },
      ],
    },
  ],
  takeaways: [
    {
      en: "The signature proves that the token was not changed. It does not hide the content.",
      bn: "signature প্রমাণ করে token বদলানো হয়নি। এটি ভেতরের তথ্য লুকায় না।",
    },
    {
      en: "Short access tokens limit damage. Tracked refresh tokens make logout possible.",
      bn: "access token-এর মেয়াদ কম বলে ক্ষতি সীমিত থাকে। refresh token-এর হিসাব রাখা হয় বলে logout সম্ভব হয়।",
    },
    {
      en: "`401` means we do not know who you are. `403` means we know, but you may not do this.",
      bn: "`401` মানে আপনি কে, তা জানা নেই। `403` মানে আপনাকে চিনি, কিন্তু এই কাজের অনুমতি নেই।",
    },
    {
      en: "Keep refresh tokens in `HttpOnly`, `Secure`, `SameSite` cookies and rotate them.",
      bn: "refresh token রাখুন `HttpOnly`, `Secure`, `SameSite` cookie-তে, আর প্রতিবার ব্যবহারে বদলে দিন।",
    },
  ],
};
