import type { Category } from "@/domain/category";

export const CATEGORIES: readonly Category[] = [
  {
    slug: "dsa",
    order: 1,
    name: { en: "Data structures, algorithms & problem solving", bn: "Data Structure, Algorithm ও Problem Solving" },
    description: {
      en: "Break a problem down, choose the right structure, and justify its complexity.",
      bn: "সমস্যাকে ছোট ভাগে ভাঙা, সঠিক structure বেছে নেওয়া এবং complexity ব্যাখ্যা করা।",
    },
  },
  {
    slug: "oop",
    order: 2,
    name: { en: "Object-oriented programming", bn: "Object-Oriented Programming" },
    description: {
      en: "Model behavior with objects that stay easy to change.",
      bn: "এমনভাবে object সাজানো, যাতে পরে code বদলানো সহজ থাকে।",
    },
  },
  {
    slug: "system-design",
    order: 3,
    name: { en: "System design", bn: "System Design" },
    description: {
      en: "Trace a request through services, caches, queues and databases.",
      bn: "একটি request কীভাবে service, cache, queue আর database পার হয়, তা বোঝা।",
    },
  },
  {
    slug: "database-design",
    order: 4,
    name: { en: "Database design, SQL & NoSQL", bn: "Database Design, SQL ও NoSQL" },
    description: {
      en: "Shape data around relationships, queries and growth.",
      bn: "সম্পর্ক, query আর বৃদ্ধির কথা মাথায় রেখে data সাজানো।",
    },
  },
  {
    slug: "web-security",
    order: 5,
    name: { en: "Web application security", bn: "Web Application Security" },
    description: {
      en: "Know how attacks work and which defense stops each one.",
      bn: "আক্রমণ কীভাবে হয় এবং কোন প্রতিরোধ কোনটিকে ঠেকায়, তা জানা।",
    },
  },
  {
    slug: "api-devops",
    order: 6,
    name: {
      en: "API design, testing, DevOps & monitoring",
      bn: "API Design, Testing, DevOps ও Monitoring",
    },
    description: {
      en: "Design dependable APIs, ship them safely, and notice when they break.",
      bn: "নির্ভরযোগ্য API বানানো, নিরাপদে deploy করা এবং সমস্যা হলে দ্রুত টের পাওয়া।",
    },
  },
];

export function findCategory(slug: string): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}
