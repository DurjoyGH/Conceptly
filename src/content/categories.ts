import type { Category } from "@/domain/category";

/** English category and section names are copied from the source document. */
export const CATEGORIES: readonly Category[] = [
  {
    slug: "dsa",
    order: 1,
    name: {
      en: "Data Structures, Algorithms & Problem Solving",
      bn: "Data Structure, Algorithm ও Problem Solving",
    },
    description: {
      en: "Break a problem down, choose the right structure, and justify its complexity.",
      bn: "সমস্যাকে ছোট ভাগে ভাঙা, সঠিক structure বেছে নেওয়া এবং complexity ব্যাখ্যা করা।",
    },
    sections: [
      { id: "A", name: { en: "Coding & Algorithmic Problem Solving", bn: "Coding ও Algorithm দিয়ে সমস্যা সমাধান" } },
      { id: "B", name: { en: "Concepts, Analysis & Complexity", bn: "ধারণা, বিশ্লেষণ ও Complexity" } },
    ],
  },
  {
    slug: "oop",
    order: 2,
    name: { en: "Object-Oriented Programming", bn: "Object-Oriented Programming" },
    description: {
      en: "Model behavior with objects that stay easy to change.",
      bn: "এমনভাবে object সাজানো, যাতে পরে code বদলানো সহজ থাকে।",
    },
    sections: [
      { id: "A", name: { en: "Core Concepts & Class Mechanics", bn: "মূল ধারণা ও Class-এর কাজের ধরন" } },
      { id: "B", name: { en: "Relationships, SOLID & Design Quality", bn: "Relationship, SOLID ও Design-এর মান" } },
      {
        id: "C",
        name: {
          en: "Design Patterns, Object Lifecycle & Exceptions",
          bn: "Design Pattern, Object Lifecycle ও Exception",
        },
      },
      { id: "D", name: { en: "Practical Object-Oriented Design", bn: "হাতে-কলমে Object-Oriented Design" } },
    ],
  },
  {
    slug: "system-design",
    order: 3,
    name: { en: "System Design", bn: "System Design" },
    description: {
      en: "Trace a request through services, caches, queues and databases.",
      bn: "একটি request কীভাবে service, cache, queue আর database পার হয়, তা বোঝা।",
    },
    sections: [
      { id: "A", name: { en: "System Design Fundamentals", bn: "System Design-এর ভিত্তি" } },
      { id: "B", name: { en: "Practical System Design", bn: "হাতে-কলমে System Design" } },
    ],
  },
  {
    slug: "database-design",
    order: 4,
    name: { en: "Database Design (SQL & NoSQL)", bn: "Database Design (SQL ও NoSQL)" },
    description: {
      en: "Shape data around relationships, queries and growth.",
      bn: "সম্পর্ক, query আর বৃদ্ধির কথা মাথায় রেখে data সাজানো।",
    },
    sections: [
      { id: "A", name: { en: "SQL & Relational Database Design", bn: "SQL ও Relational Database Design" } },
      { id: "B", name: { en: "NoSQL Database Design", bn: "NoSQL Database Design" } },
    ],
  },
  {
    slug: "web-security",
    order: 5,
    name: { en: "Web Application Security", bn: "Web Application Security" },
    description: {
      en: "Know how attacks work and which defense stops each one.",
      bn: "আক্রমণ কীভাবে হয় এবং কোন প্রতিরোধ কোনটিকে ঠেকায়, তা জানা।",
    },
    sections: [
      {
        id: "A",
        name: { en: "Security Fundamentals & Password Protection", bn: "নিরাপত্তার ভিত্তি ও Password সুরক্ষা" },
      },
      { id: "B", name: { en: "Authentication, Sessions & Tokens", bn: "Authentication, Session ও Token" } },
      { id: "C", name: { en: "Browser Security", bn: "Browser-এর নিরাপত্তা" } },
      {
        id: "D",
        name: {
          en: "Injection, Input Handling & Server-Side Attacks",
          bn: "Injection, Input Handling ও Server-Side আক্রমণ",
        },
      },
      { id: "E", name: { en: "Access Control & Secure API Design", bn: "Access Control ও নিরাপদ API Design" } },
      {
        id: "F",
        name: {
          en: "Configuration, Secrets, Dependencies & Logging",
          bn: "Configuration, Secret, Dependency ও Logging",
        },
      },
    ],
  },
  {
    slug: "api-devops",
    order: 6,
    name: {
      en: "API Design, Optimization, DevOps, Testing, Deployment & Monitoring",
      bn: "API Design, Optimization, DevOps, Testing, Deployment ও Monitoring",
    },
    description: {
      en: "Design dependable APIs, ship them safely, and notice when they break.",
      bn: "নির্ভরযোগ্য API বানানো, নিরাপদে deploy করা এবং সমস্যা হলে দ্রুত টের পাওয়া।",
    },
    sections: [
      { id: "A", name: { en: "API Design & HTTP Fundamentals", bn: "API Design ও HTTP-র ভিত্তি" } },
      { id: "B", name: { en: "Performance & Optimization", bn: "Performance ও Optimization" } },
      { id: "C", name: { en: "Software Testing", bn: "Software Testing" } },
      { id: "D", name: { en: "DevOps & CI/CD", bn: "DevOps ও CI/CD" } },
      { id: "E", name: { en: "Deployment & Release Management", bn: "Deployment ও Release ব্যবস্থাপনা" } },
      {
        id: "F",
        name: { en: "Monitoring & Production Maintenance", bn: "Monitoring ও Production রক্ষণাবেক্ষণ" },
      },
    ],
  },
];

export function findCategory(slug: string): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}
