import type { QuestionInput } from "@/domain/question";

export const sqlJoins: QuestionInput = {
  slug: "sql-joins",
  order: 6,
  category: "database-design",
  kind: "concept",
  difficulty: "junior",
  readingMinutes: 8,
  title: { en: "SQL joins", bn: "SQL Joins" },
  prompt: {
    en: "What are INNER JOIN, LEFT JOIN, RIGHT JOIN, and FULL OUTER JOIN in SQL? How do they differ, and how would you retrieve customer information along with their orders using these joins?",
    bn: "SQL-এ INNER JOIN, LEFT JOIN, RIGHT JOIN আর FULL OUTER JOIN কী? এদের পার্থক্য কোথায়? এগুলো ব্যবহার করে customer-এর তথ্য তাদের order-সহ কীভাবে আনবেন?",
  },
  shortAnswer: {
    en: "A join puts rows from two tables side by side when a condition is true, such as `orders.customer_id = customers.id`. The four types differ only in what happens to rows **without** a match. INNER drops them, LEFT keeps those from the left table, RIGHT keeps those from the right, and FULL OUTER keeps both. Missing values become `NULL`.",
    bn: "join দুটি টেবিলের row পাশাপাশি বসায়, যখন একটি শর্ত সত্য হয়, যেমন `orders.customer_id = customers.id`। চার ধরনের join-এর পার্থক্য শুধু **মিল না থাকা** row নিয়ে। INNER সেগুলো বাদ দেয়, LEFT বাঁ টেবিলেরগুলো রাখে, RIGHT ডান টেবিলেরগুলো রাখে, আর FULL OUTER দুই পাশেরগুলোই রাখে। যে মান নেই, সেখানে `NULL` বসে।",
  },
  sections: [
    {
      id: "why-join",
      title: { en: "Why we need joins", bn: "Join কেন লাগে" },
      blocks: [
        {
          type: "text",
          text: {
            en: "Good table design stores each fact once. A customer's name lives in `customers`, and each order only keeps the customer's ID. That avoids copies that disagree. The price is that a useful screen, such as “orders with customer names”, needs both tables.",
            bn: "ভালো design-এ প্রতিটি তথ্য একবারই রাখা হয়। customer-এর নাম থাকে `customers` টেবিলে, আর প্রতিটি order-এ থাকে শুধু customer-এর ID। এতে একই তথ্যের একাধিক কপি নিয়ে গরমিল হয় না। তবে “নামসহ order-এর তালিকা”-র মতো কাজের পাতা দেখাতে দুটি টেবিলই লাগে।",
          },
        },
        {
          type: "code",
          language: "sql",
          title: { en: "Our two tables", bn: "আমাদের দুটি টেবিল" },
          code: `CREATE TABLE customers (
  id   INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);

CREATE TABLE orders (
  id          INT PRIMARY KEY,
  customer_id INT REFERENCES customers(id),  -- NULL for a guest checkout
  item        VARCHAR(100) NOT NULL
);

CREATE INDEX idx_orders_customer ON orders(customer_id);
`,
        },
      ],
    },
    {
      id: "four-joins",
      title: { en: "The four joins, side by side", bn: "চারটি join পাশাপাশি" },
      blocks: [
        {
          type: "text",
          text: {
            en: "Look for two special rows. Tanvir has never ordered anything, and order 104 came from a guest. Only these two rows behave differently as you change the join.",
            bn: "দুটি বিশেষ row খেয়াল করুন। Tanvir কখনো কিছু order করেননি, আর 104 নম্বর order-টি একজন guest-এর। join বদলালে শুধু এই দুটি row-র আচরণই বদলায়।",
          },
        },
        {
          type: "visual",
          id: "sql-joins",
          caption: {
            en: "Rows with a line through them are not in the result.",
            bn: "যেসব row কাটা দাগ দেওয়া, সেগুলো ফলাফলে নেই।",
          },
        },
        {
          type: "table",
          caption: { en: "What each join keeps", bn: "কোন join কী রাখে" },
          headers: [
            { en: "Join", bn: "Join" },
            { en: "Matched rows", bn: "মিল থাকা row" },
            { en: "Customers without orders", bn: "order নেই এমন customer" },
            { en: "Orders without a customer", bn: "customer নেই এমন order" },
          ],
          rows: [
            [{ en: "INNER", bn: "INNER" }, { en: "Yes", bn: "থাকে" }, { en: "No", bn: "থাকে না" }, { en: "No", bn: "থাকে না" }],
            [{ en: "LEFT", bn: "LEFT" }, { en: "Yes", bn: "থাকে" }, { en: "Yes", bn: "থাকে" }, { en: "No", bn: "থাকে না" }],
            [{ en: "RIGHT", bn: "RIGHT" }, { en: "Yes", bn: "থাকে" }, { en: "No", bn: "থাকে না" }, { en: "Yes", bn: "থাকে" }],
            [{ en: "FULL OUTER", bn: "FULL OUTER" }, { en: "Yes", bn: "থাকে" }, { en: "Yes", bn: "থাকে" }, { en: "Yes", bn: "থাকে" }],
          ],
        },
        {
          type: "analogy",
          scene: "guest-list",
          title: { en: "Wedding guests and gifts", bn: "বিয়ের অতিথি আর উপহার" },
          text: {
            en: "After a wedding you have a guest list and a table of gifts with name tags. You want to know who gave what.",
            bn: "বিয়ের পর আপনার কাছে আছে অতিথিদের তালিকা আর এক টেবিল উপহার, যাতে নাম লেখা। জানতে চান, কে কী দিয়েছেন।",
          },
          pairs: [
            {
              real: { en: "The guest list", bn: "অতিথির তালিকা" },
              concept: { en: "`customers`, left table", bn: "`customers`, বাঁ টেবিল" },
              why: {
                en: "LEFT JOIN reads the whole list and leaves a blank next to guests who brought nothing.",
                bn: "LEFT JOIN পুরো তালিকা রাখে, আর যিনি কিছু আনেননি তার পাশের ঘর খালি থাকে।",
              },
            },
            {
              real: { en: "The gifts", bn: "উপহারগুলো" },
              concept: { en: "`orders`, right table", bn: "`orders`, ডান টেবিল" },
              why: {
                en: "RIGHT JOIN keeps every gift, including the one that has no name tag.",
                bn: "RIGHT JOIN প্রতিটি উপহার রাখে, যেটিতে নাম লেখা নেই সেটিও।",
              },
            },
            {
              real: { en: "Matching name tags", bn: "নাম মিলিয়ে দেখা" },
              concept: { en: "The `ON` condition", bn: "`ON` শর্ত" },
              why: {
                en: "INNER JOIN writes down only the pairs where a tag and a guest match. One guest with two gifts appears on two lines.",
                bn: "INNER JOIN শুধু সেই জোড়াগুলো লেখে, যেখানে নাম মেলে। একজন দুটি উপহার আনলে তার নাম দুই লাইনে আসে।",
              },
            },
          ],
          limit: {
            en: "Two guests can share a name. Databases avoid this by matching on a unique ID and not on a name.",
            bn: "দুজন অতিথির নাম একই হতে পারে। database-এ তাই নাম নয়, unique ID দিয়ে মেলানো হয়।",
          },
        },
      ],
    },
    {
      id: "queries",
      title: { en: "Queries for real tasks", bn: "বাস্তব কাজের query" },
      blocks: [
        {
          type: "code",
          language: "sql",
          title: { en: "Orders with the customer's name", bn: "customer-এর নামসহ order" },
          code: `SELECT c.name, o.id AS order_id, o.item
FROM customers c
INNER JOIN orders o ON o.customer_id = c.id;
`,
        },
        {
          type: "code",
          language: "sql",
          title: { en: "All customers, with orders if they have any", bn: "সব customer, order থাকলে সেটিসহ" },
          code: `SELECT c.name, o.id AS order_id, o.item
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id;
`,
        },
        {
          type: "code",
          language: "sql",
          title: { en: "Customers who have never ordered", bn: "যারা কখনো order করেননি" },
          code: `SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
`,
        },
        {
          type: "code",
          language: "sql",
          title: { en: "Number of orders per customer, including zero", bn: "প্রতি customer-এর order সংখ্যা, শূন্যসহ" },
          code: `SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name;
`,
        },
        {
          type: "text",
          text: {
            en: "Notice `COUNT(o.id)` and not `COUNT(*)`. A customer without orders still produces one row, so `COUNT(*)` would say 1. `COUNT(o.id)` ignores `NULL` and gives 0.",
            bn: "এখানে `COUNT(*)` নয়, `COUNT(o.id)` লেখা হয়েছে। order না থাকলেও customer-এর জন্য একটি row আসে, তাই `COUNT(*)` দেখাত 1। `COUNT(o.id)` `NULL` গোনে না, তাই 0 দেয়।",
          },
        },
        {
          type: "code",
          language: "sql",
          title: { en: "RIGHT and FULL OUTER", bn: "RIGHT ও FULL OUTER" },
          code: `-- Every order, even from guests
SELECT c.name, o.id AS order_id
FROM customers c
RIGHT JOIN orders o ON o.customer_id = c.id;

-- Everything from both sides
SELECT c.name, o.id AS order_id
FROM customers c
FULL OUTER JOIN orders o ON o.customer_id = c.id;
`,
        },
        {
          type: "note",
          tone: "tip",
          title: { en: "In daily work", bn: "প্রতিদিনের কাজে" },
          text: {
            en: "Most teams write a RIGHT JOIN as a LEFT JOIN with the tables swapped, because it reads more easily. MySQL has no FULL OUTER JOIN. There you combine a LEFT JOIN with the unmatched rows of a RIGHT JOIN using `UNION ALL`.",
            bn: "বেশির ভাগ team RIGHT JOIN না লিখে টেবিল দুটি অদলবদল করে LEFT JOIN লেখে, কারণ পড়তে সহজ। MySQL-এ FULL OUTER JOIN নেই। সেখানে `UNION ALL` দিয়ে LEFT JOIN-এর সঙ্গে RIGHT JOIN-এর মিল না থাকা row জুড়তে হয়।",
          },
        },
      ],
    },
    {
      id: "mistakes",
      title: { en: "Mistakes interviewers look for", bn: "যেসব ভুল ইন্টারভিউয়ার খেয়াল করেন" },
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: { en: "Filtering the right table in WHERE", bn: "ডান টেবিলের শর্ত WHERE-এ লেখা" },
              text: {
                en: "`LEFT JOIN ... WHERE o.item = 'Mouse'` removes the `NULL` rows, so it quietly becomes an INNER JOIN. To keep all customers, put the condition in `ON`.",
                bn: "`LEFT JOIN ... WHERE o.item = 'Mouse'` লিখলে `NULL` row-গুলো বাদ পড়ে, ফলে এটি চুপচাপ INNER JOIN হয়ে যায়। সব customer রাখতে চাইলে শর্তটি `ON`-এ লিখুন।",
              },
            },
            {
              title: { en: "Being surprised by repeated rows", bn: "একই নাম বারবার দেখে অবাক হওয়া" },
              text: {
                en: "Rafi has two orders, so he appears twice. This is correct for a one-to-many relationship. Reaching for `DISTINCT` usually hides the real issue.",
                bn: "Rafi-র দুটি order, তাই নামও দুবার আসে। one-to-many সম্পর্কে এটিই ঠিক। `DISTINCT` বসালে সাধারণত আসল সমস্যাটি ঢাকা পড়ে।",
              },
            },
            {
              title: { en: "Forgetting the index", bn: "Index-এর কথা ভুলে যাওয়া" },
              text: {
                en: "Primary keys are indexed for you. Foreign key columns often are not: PostgreSQL does not create that index, while MySQL's InnoDB does. Without it, the database may scan the whole `orders` table.",
                bn: "primary key-তে index নিজে থেকেই থাকে। foreign key-তে অনেক সময় থাকে না: PostgreSQL এই index বানায় না, MySQL-এর InnoDB বানায়। index না থাকলে database-কে পুরো `orders` টেবিল পড়তে হতে পারে।",
              },
            },
          ],
        },
      ],
    },
  ],
  takeaways: [
    {
      en: "The join type only decides what happens to rows without a match.",
      bn: "মিল না থাকা row-র কী হবে, join-এর ধরন শুধু সেটিই ঠিক করে।",
    },
    {
      en: "Use INNER for matches only, and LEFT when the first table must stay complete.",
      bn: "শুধু মিল থাকা row চাইলে INNER, প্রথম টেবিল পুরোটা রাখতে চাইলে LEFT।",
    },
    {
      en: "`LEFT JOIN` with `IS NULL` finds rows that have no partner.",
      bn: "`LEFT JOIN`-এর সঙ্গে `IS NULL` লিখলে জোড়া নেই এমন row পাওয়া যায়।",
    },
    {
      en: "A condition on the right table in `WHERE` can turn a LEFT JOIN into an INNER JOIN.",
      bn: "ডান টেবিলের শর্ত `WHERE`-এ লিখলে LEFT JOIN বদলে INNER JOIN হয়ে যেতে পারে।",
    },
  ],
};
