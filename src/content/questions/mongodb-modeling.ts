import type { QuestionInput } from "@/domain/question";

export const mongodbModeling: QuestionInput = {
  slug: "mongodb-embedding-vs-referencing",
  order: 7,
  category: "database-design",
  kind: "concept",
  difficulty: "mid",
  readingMinutes: 9,
  title: { en: "MongoDB: embedding or referencing", bn: "MongoDB: Embedding নাকি Referencing" },
  prompt: {
    en: "When designing an e-commerce database in MongoDB, when should you use embedding versus referencing? How would you model users, products, and orders, and what are the trade-offs of each approach?",
    bn: "MongoDB-তে একটি e-commerce database ডিজাইন করার সময় কখন Embedding আর কখন Referencing ব্যবহার করবেন? User, Product আর Order কীভাবে model করবেন, এবং প্রতিটি পদ্ধতির সুবিধা-অসুবিধা কী?",
  },
  shortAnswer: {
    en: "Embed data that is read together, belongs to one parent and stays small. Reference data that is shared, changes on its own or can grow without limit. For a shop, embed addresses in the user, and store in each order a snapshot of the items with the price paid plus the product ID. Keep users, products and orders in separate collections.",
    bn: "যে data একসঙ্গে পড়া হয়, একটি parent-এর অংশ এবং আকারে ছোট থাকে, সেটি embed করুন। যে data অনেকে ব্যবহার করে, আলাদাভাবে বদলায় বা সীমাহীন বাড়তে পারে, সেটি reference করুন। একটি দোকানে address থাকবে user-এর ভেতরে। প্রতিটি order-এ থাকবে product ID আর কেনার সময়ের দামসহ item-এর একটি snapshot। user, product আর order থাকবে আলাদা collection-এ।",
  },
  sections: [
    {
      id: "two-ways",
      title: { en: "Two ways to connect data", bn: "Data জোড়া দেওয়ার দুটি উপায়" },
      blocks: [
        {
          type: "text",
          text: {
            en: "**Embedding** puts related data inside the same document. **Referencing** stores only an ID, and the related document lives somewhere else. In SQL you usually begin with the entities. In MongoDB you begin with a question: which screens will read this data, and how often?",
            bn: "**Embedding** মানে সম্পর্কিত data একই document-এর ভেতরে রাখা। **Referencing** মানে শুধু ID রাখা, আসল document থাকে অন্য জায়গায়। SQL-এ আমরা সাধারণত entity দিয়ে শুরু করি। MongoDB-তে শুরু হয় একটি প্রশ্ন দিয়ে: কোন কোন পাতা এই data পড়বে, আর কতবার?",
          },
        },
        {
          type: "analogy",
          scene: "receipt",
          title: { en: "A printed receipt and a phone contact", bn: "ছাপা রসিদ আর ফোনের contact" },
          text: {
            en: "A shop receipt prints the product name and price on paper. A contact in your phone is only a pointer to a person. Both are useful, for different reasons.",
            bn: "দোকানের রসিদে পণ্যের নাম আর দাম ছাপা থাকে। ফোনের contact শুধু একজন মানুষের কাছে পৌঁছানোর উপায়। দুটিই কাজের, তবে আলাদা কারণে।",
          },
          pairs: [
            {
              real: { en: "Printed receipt", bn: "ছাপা রসিদ" },
              concept: { en: "Embedded copy", bn: "ভেতরে রাখা কপি" },
              why: {
                en: "Everything is on one page, and it never changes. That is right for a purchase that is already finished.",
                bn: "সব তথ্য এক কাগজে, আর তা কখনো বদলায় না। যে কেনাকাটা শেষ, তার জন্য এটিই ঠিক।",
              },
            },
            {
              real: { en: "Phone contact", bn: "ফোনের contact" },
              concept: { en: "Reference", bn: "Reference" },
              why: {
                en: "You need one more step to reach the person, but you always get who they are today.",
                bn: "মানুষটির কাছে পৌঁছাতে একটি বাড়তি ধাপ লাগে, তবে সবসময় তার বর্তমান খবরই পাওয়া যায়।",
              },
            },
            {
              real: { en: "Price board in the shop", bn: "দোকানের দামের বোর্ড" },
              concept: { en: "`products` collection", bn: "`products` collection" },
              why: {
                en: "The board shows today's price. Changing it must not change old receipts.",
                bn: "বোর্ডে আজকের দাম থাকে। বোর্ড বদলালে পুরোনো রসিদ বদলানো চলবে না।",
              },
            },
          ],
          limit: {
            en: "A receipt cannot be corrected later. An embedded copy can be, but you must find and update every copy yourself.",
            bn: "রসিদ পরে ঠিক করা যায় না। embedded কপি ঠিক করা যায়, তবে প্রতিটি কপি খুঁজে নিজেকেই update করতে হয়।",
          },
        },
      ],
    },
    {
      id: "try-it",
      title: { en: "See what each choice costs", bn: "কোন পছন্দের কী মূল্য, দেখুন" },
      blocks: [
        {
          type: "visual",
          id: "document-model",
          caption: {
            en: "No model wins every row. The right one depends on what happens most often.",
            bn: "কোনো model সব ক্ষেত্রে সেরা নয়। কোন ঘটনা বেশি ঘটে, তার ওপর নির্ভর করে সঠিক পছন্দ।",
          },
        },
        {
          type: "table",
          caption: { en: "Questions that lead to a decision", bn: "যে প্রশ্নগুলো সিদ্ধান্তে পৌঁছে দেয়" },
          headers: [
            { en: "Ask", bn: "প্রশ্ন" },
            { en: "Embed if", bn: "Embed, যদি" },
            { en: "Reference if", bn: "Reference, যদি" },
          ],
          rows: [
            [
              { en: "Is it read together?", bn: "একসঙ্গে পড়া হয়?" },
              { en: "Almost always", bn: "প্রায় সবসময়" },
              { en: "Often read alone", bn: "প্রায়ই আলাদা পড়া হয়" },
            ],
            [
              { en: "How many are there?", bn: "সংখ্যায় কত?" },
              { en: "A few, with a clear limit", bn: "অল্প, এবং সীমা আছে" },
              { en: "Many, or growing forever", bn: "অনেক, বা বাড়তেই থাকে" },
            ],
            [
              { en: "Who uses it?", bn: "কে ব্যবহার করে?" },
              { en: "Only this parent", bn: "শুধু এই parent" },
              { en: "Many documents share it", bn: "অনেক document ব্যবহার করে" },
            ],
            [
              { en: "What if it changes?", bn: "বদলালে কী হবে?" },
              { en: "It rarely changes, or the old value should stay", bn: "কম বদলায়, বা পুরোনো মানই থাকা উচিত" },
              { en: "Everyone must see the new value", bn: "সবাইকে নতুন মান দেখাতে হবে" },
            ],
          ],
        },
      ],
    },
    {
      id: "shop-model",
      title: { en: "Modeling the shop", bn: "দোকানের model" },
      blocks: [
        {
          type: "code",
          language: "javascript",
          title: { en: "users: addresses are embedded", bn: "users: address ভেতরে রাখা" },
          code: `{
  _id: ObjectId("66a1..."),
  name: "Nadia Rahman",
  email: "nadia@example.com",
  addresses: [                       // a few, only used with this user
    { label: "home", city: "Dhaka", area: "Mirpur" }
  ]
}
`,
        },
        {
          type: "code",
          language: "javascript",
          title: { en: "products: one document for each product", bn: "products: প্রতিটি পণ্যের একটি document" },
          code: `{
  _id: ObjectId("66b7..."),
  name: "24-inch monitor",
  price: 18500,                      // today's price
  stock: 12,
  specs: { size: "24 in", refreshRate: "100 Hz" },
  rating: { average: 4.6, count: 1280 }  // reviews live in their own collection
}
`,
        },
        {
          type: "code",
          language: "javascript",
          title: { en: "orders: a reference plus a snapshot", bn: "orders: reference আর snapshot একসঙ্গে" },
          code: `{
  _id: ObjectId("66c9..."),
  userId: ObjectId("66a1..."),       // reference
  status: "shipped",
  items: [
    {
      productId: ObjectId("66b7..."), // reference, to open the product page
      name: "24-inch monitor",        // snapshot
      price: 18500,                   // snapshot: what was really paid
      quantity: 1
    }
  ],
  shippingAddress: { city: "Dhaka", area: "Mirpur" },  // snapshot
  total: 18500,
  createdAt: ISODate("2026-05-04T09:12:00Z")
}
`,
        },
        {
          type: "text",
          text: {
            en: "The order uses both techniques. The ID connects it to the live product, and the copied fields preserve history. This mix is called the **extended reference** pattern: keep the ID, and copy only the few fields you need to show.",
            bn: "order-এ দুটি কৌশলই আছে। ID তাকে বর্তমান product-এর সঙ্গে জুড়ে রাখে, আর কপি করা field ইতিহাস ধরে রাখে। একে বলে **extended reference** pattern: ID রাখুন, আর দেখানোর জন্য দরকারি অল্প কয়েকটি field কপি করুন।",
          },
        },
        {
          type: "code",
          language: "javascript",
          title: { en: "Indexes and queries", bn: "Index ও query" },
          code: `// "My orders", newest first
db.orders.createIndex({ userId: 1, createdAt: -1 });
db.orders.find({ userId }).sort({ createdAt: -1 }).limit(20);

// A reference can be followed on the server with $lookup
db.orders.aggregate([
  { $match: { _id: orderId } },
  { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } }
]);
`,
        },
        {
          type: "note",
          tone: "warning",
          title: { en: "Never embed a list that keeps growing", bn: "বাড়তেই থাকে এমন list কখনো embed করবেন না" },
          text: {
            en: "Putting all orders inside the user document looks convenient at first. But a document has a limit of 16 MB, and it gets slower to read and update long before that. The same applies to product reviews.",
            bn: "সব order user document-এর ভেতরে রাখা শুরুতে সুবিধাজনক মনে হয়। কিন্তু একটি document-এর সীমা 16 MB, আর তার অনেক আগেই পড়া ও update করা ধীর হয়ে যায়। product review-এর ক্ষেত্রেও একই কথা।",
          },
        },
      ],
    },
    {
      id: "tradeoffs",
      title: { en: "Trade-offs", bn: "সুবিধা ও অসুবিধা" },
      blocks: [
        {
          type: "tradeoffs",
          prosTitle: { en: "Embedding is good at", bn: "Embedding যেখানে ভালো" },
          pros: [
            { en: "Loading a whole screen with one read", bn: "একবার পড়েই পুরো পাতা দেখানো" },
            { en: "Changing related fields atomically, since one document is always updated as a unit", bn: "সম্পর্কিত field একসঙ্গে বদলানো, কারণ একটি document সবসময় একক হিসেবে update হয়" },
            { en: "Keeping history as it was", bn: "ইতিহাস যেমন ছিল তেমন রাখা" },
          ],
          consTitle: { en: "Embedding struggles with", bn: "Embedding যেখানে দুর্বল" },
          cons: [
            { en: "Copies that must all be updated", bn: "একই তথ্যের অনেক কপি, সবগুলো update করতে হয়" },
            { en: "Lists that grow without limit", bn: "সীমাহীন বাড়তে থাকা list" },
            { en: "Data that you want to query on its own", bn: "যে data আলাদাভাবে query করতে হয়" },
          ],
        },
        {
          type: "text",
          text: {
            en: "References have the opposite profile. Each fact lives in one place, but you pay with extra reads. A change that touches several documents, such as creating an order and reducing stock, may need a transaction. MongoDB supports transactions on replica sets, but if you need them everywhere, reconsider the model.",
            bn: "Reference-এর বেলায় ঠিক উল্টো। প্রতিটি তথ্য এক জায়গায় থাকে, তবে বেশি read লাগে। কয়েকটি document একসঙ্গে বদলাতে হলে, যেমন order তৈরি আর stock কমানো, transaction লাগতে পারে। MongoDB-তে replica set থাকলে transaction চলে। তবে সব জায়গায় transaction লাগলে model নিয়ে আবার ভাবুন।",
          },
        },
      ],
    },
  ],
  takeaways: [
    {
      en: "Start from how the data is read, and only then draw the documents.",
      bn: "আগে ভাবুন data কীভাবে পড়া হবে, তারপর document সাজান।",
    },
    {
      en: "Embed what is small, owned and read together. Reference what is shared or unbounded.",
      bn: "ছোট, নিজস্ব আর একসঙ্গে পড়া data embed করুন। ভাগাভাগি করা বা সীমাহীন data reference করুন।",
    },
    {
      en: "Orders need a price snapshot, because history must not change with the catalog.",
      bn: "order-এ দামের snapshot রাখুন, কারণ পণ্যের দাম বদলালেও ইতিহাস বদলানো চলবে না।",
    },
    {
      en: "Mixing both is normal: an ID plus a few copied fields.",
      bn: "দুটি একসঙ্গে ব্যবহার করা স্বাভাবিক: একটি ID আর কপি করা কয়েকটি field।",
    },
  ],
};
