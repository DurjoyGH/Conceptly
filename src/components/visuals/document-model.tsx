"use client";

import { useState } from "react";
import type { Lang } from "@/domain/localized";
import { fill, formatNumber } from "@/lib/format";
import { Choices } from "./choices";
import { Explanation } from "./explanation";
import type { VisualProps } from "./types";

const MODELS = ["embed", "reference"] as const;
const ACTIONS = ["open", "price", "rename"] as const;
const COLLECTIONS = ["users", "products", "orders"] as const;
type Model = (typeof MODELS)[number];
type Action = (typeof ACTIONS)[number];
type Collection = (typeof COLLECTIONS)[number];

interface Effect {
  reads: number;
  writes: number;
  touches: Collection[];
  good: boolean;
}

const EFFECTS: Record<Model, Record<Action, Effect>> = {
  embed: {
    open: { reads: 1, writes: 0, touches: ["orders"], good: true },
    price: { reads: 0, writes: 1, touches: ["products"], good: true },
    rename: { reads: 0, writes: 4, touches: ["users", "orders"], good: false },
  },
  reference: {
    open: { reads: 3, writes: 0, touches: ["orders", "users", "products"], good: false },
    price: { reads: 0, writes: 1, touches: ["products"], good: false },
    rename: { reads: 0, writes: 1, touches: ["users"], good: true },
  },
};

const DOCUMENTS: Record<Model, Record<Collection, string>> = {
  embed: {
    users: `{ _id: "u1",
  name: "Nadia" }`,
    products: `{ _id: "p7",
  name: "Monitor",
  price: 18500 }`,
    orders: `{ _id: "o90",
  customer: { id: "u1",
    name: "Nadia" },
  items: [{ id: "p7",
    name: "Monitor",
    price: 18500 }] }`,
  },
  reference: {
    users: `{ _id: "u1",
  name: "Nadia" }`,
    products: `{ _id: "p7",
  name: "Monitor",
  price: 18500 }`,
    orders: `{ _id: "o90",
  userId: "u1",
  items: [{
    productId: "p7",
    qty: 1 }] }`,
  },
};

interface Copy {
  model: string;
  action: string;
  models: Record<Model, string>;
  actions: Record<Action, string>;
  cost: string;
  touched: string;
  text: Record<Model, Record<Action, string>>;
}

const COPY: Record<Lang, Copy> = {
  en: {
    model: "How the order stores its customer and products",
    action: "What happens in the shop",
    models: { embed: "Embedded copies", reference: "References only" },
    actions: { open: "Open an order page", price: "A product price changes", rename: "A customer with 3 orders changes name" },
    cost: "{reads} document reads, {writes} document writes",
    touched: "touched",
    text: {
      embed: {
        open: "The order already contains the names and prices it needs, so one read fills the page.",
        price: "Only the product changes. The order keeps 18500, the price the customer really paid. That is what an invoice needs.",
        rename: "The name was copied into every order, so the user document and all three orders need an update. If old orders should show the name at the time of purchase, you can skip the orders.",
      },
      reference: {
        open: "The order only has IDs. The app needs the user and the product as well, either with more queries or with $lookup.",
        price: "One cheap write, but every old order now shows the new price. The history is wrong unless the paid price is also stored in the order.",
        rename: "The name lives in one place, so one write is enough and every order shows the new name.",
      },
    },
  },
  bn: {
    model: "order তার customer আর product যেভাবে রাখে",
    action: "দোকানে যা ঘটল",
    models: { embed: "ভেতরে কপি রাখা", reference: "শুধু reference রাখা" },
    actions: { open: "একটি order-এর পাতা খোলা", price: "একটি product-এর দাম বদলানো", rename: "৩টি order আছে এমন customer নাম বদলালেন" },
    cost: "{reads}টি document পড়া, {writes}টি document লেখা",
    touched: "ব্যবহৃত",
    text: {
      embed: {
        open: "দরকারি নাম আর দাম order-এর ভেতরেই আছে, তাই একবার পড়লেই পুরো পাতা দেখানো যায়।",
        price: "শুধু product বদলায়। order-এ 18500-ই থাকে, অর্থাৎ customer আসলে যে দাম দিয়েছিলেন। invoice-এর জন্য এটিই দরকার।",
        rename: "নামটি প্রতিটি order-এ কপি করা ছিল, তাই user document আর তিনটি order, সবই update করতে হবে। পুরোনো order-এ কেনার সময়ের নাম রাখতে চাইলে order-গুলো না বদলালেও চলে।",
      },
      reference: {
        open: "order-এ শুধু ID আছে। user আর product-ও আনতে হবে, হয় আলাদা query দিয়ে, নয়তো $lookup দিয়ে।",
        price: "একটি মাত্র write, কিন্তু পুরোনো সব order এখন নতুন দাম দেখাবে। কেনার সময়ের দাম order-এ না রাখলে হিসাব ভুল হবে।",
        rename: "নাম এক জায়গায় থাকে, তাই একটি write-ই যথেষ্ট। সব order-এ নতুন নাম দেখা যাবে।",
      },
    },
  },
};

export function DocumentModelVisual({ lang }: VisualProps) {
  const copy = COPY[lang];
  const [model, setModel] = useState<Model>("embed");
  const [action, setAction] = useState<Action>("open");
  const effect = EFFECTS[model][action];

  return (
    <div className="space-y-5">
      <Choices
        legend={copy.model}
        options={MODELS.map((value) => ({ value, label: copy.models[value] }))}
        value={model}
        onChange={setModel}
      />
      <Choices
        legend={copy.action}
        options={ACTIONS.map((value) => ({ value, label: copy.actions[value] }))}
        value={action}
        onChange={setAction}
      />
      <ul className="grid gap-3 md:grid-cols-3">
        {COLLECTIONS.map((collection) => {
          const touched = effect.touches.includes(collection);
          return (
            <li
              key={collection}
              className={`rounded-lg border-2 p-3 transition-colors duration-300 ${touched ? "border-accent bg-accent-soft" : "border-line"}`}
            >
              <p className="flex justify-between font-mono text-sm font-medium">
                {collection}
                {touched && <span className="font-sans text-accent">{copy.touched}</span>}
              </p>
              <pre className="mt-2 font-mono text-xs leading-5 whitespace-pre-wrap text-ink md:min-h-36">
                {DOCUMENTS[model][collection]}
              </pre>
            </li>
          );
        })}
      </ul>
      <Explanation
        tone={effect.good ? "success" : "error"}
        title={fill(copy.cost, {
          reads: formatNumber(effect.reads, lang),
          writes: formatNumber(effect.writes, lang),
        })}
        lines="[--lines:6] sm:[--lines:3]"
      >
        {copy.text[model][action]}
      </Explanation>
    </div>
  );
}
