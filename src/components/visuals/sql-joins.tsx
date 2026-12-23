"use client";

import { useState } from "react";
import type { Lang } from "@/domain/localized";
import { JOIN_TYPES, joinRows, type Customer, type JoinType, type Order } from "@/lib/algorithms/sql-join";
import { Choices } from "./choices";
import { Explanation } from "./explanation";
import type { VisualProps } from "./types";

const CUSTOMERS: Customer[] = [
  { id: 1, name: "Rafi" },
  { id: 2, name: "Nadia" },
  { id: 3, name: "Tanvir" },
];
const ORDERS: Order[] = [
  { id: 101, customerId: 1, item: "Keyboard" },
  { id: 102, customerId: 1, item: "Mouse" },
  { id: 103, customerId: 2, item: "Monitor" },
  { id: 104, customerId: null, item: "Webcam" },
];
const KEYWORDS: Record<JoinType, string> = {
  inner: "INNER JOIN",
  left: "LEFT JOIN",
  right: "RIGHT JOIN",
  full: "FULL OUTER JOIN",
};

const COPY: Record<
  Lang,
  { legend: string; result: string; left: string; right: string; dropped: string; text: Record<JoinType, string> }
> = {
  en: {
    legend: "Join type",
    result: "Result",
    left: "customers (left)",
    right: "orders (right)",
    dropped: "not in the result",
    text: {
      inner: "Only pairs that match. Tanvir has no order and order 104 has no customer, so both are left out. Rafi appears twice because he has two orders.",
      left: "Every customer stays. Tanvir has no order, so the order columns are NULL.",
      right: "Every order stays. Order 104 was placed by a guest, so the customer column is NULL.",
      full: "Nothing is left out. Rows without a partner on either side are filled with NULL.",
    },
  },
  bn: {
    legend: "Join-এর ধরন",
    result: "ফলাফল",
    left: "customers (বাঁ টেবিল)",
    right: "orders (ডান টেবিল)",
    dropped: "ফলাফলে নেই",
    text: {
      inner: "শুধু যেগুলোর মিল আছে। Tanvir-এর কোনো order নেই, আর 104 নম্বর order-এর কোনো customer নেই, তাই দুটিই বাদ। Rafi দুবার এসেছে, কারণ তার order দুটি।",
      left: "সব customer থাকবে। Tanvir-এর order নেই, তাই তার order-এর column-গুলো NULL।",
      right: "সব order থাকবে। 104 নম্বর order-টি একজন guest দিয়েছেন, তাই customer-এর column NULL।",
      full: "কিছুই বাদ যায় না। যে row-র জোড়া নেই, তার অন্য পাশ NULL দিয়ে ভরা হয়।",
    },
  },
};

function SourceTable(props: {
  title: string;
  headers: string[];
  dropped: string;
  rows: { key: number; cells: string[]; used: boolean }[];
}) {
  return (
    <table className="w-full text-sm">
      <caption className="pb-2 text-start font-mono text-muted">{props.title}</caption>
      <thead>
        <tr className="border-b border-line-strong">
          {props.headers.map((header) => (
            <th key={header} scope="col" className="py-1.5 pe-2 text-start font-mono font-medium">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="font-mono">
        {props.rows.map((row) => (
          <tr
            key={row.key}
            className={`border-b border-line transition-colors duration-300 ${row.used ? "bg-accent-soft" : "text-muted line-through"}`}
          >
            {row.cells.map((cell, index) => (
              <td key={index} className="px-1 py-1.5">
                {cell}
                {index === 0 && !row.used && <span className="sr-only"> {props.dropped}</span>}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const cell = (value: string | number | null | undefined) =>
  value ?? <span className="rounded bg-warn-soft px-1 text-warn">NULL</span>;

export function SqlJoinsVisual({ lang }: VisualProps) {
  const copy = COPY[lang];
  const [type, setType] = useState<JoinType>("inner");
  const rows = joinRows(CUSTOMERS, ORDERS, type);

  return (
    <div className="space-y-5">
      <Choices
        legend={copy.legend}
        options={JOIN_TYPES.map((value) => ({ value, label: KEYWORDS[value] }))}
        value={type}
        onChange={setType}
        mono
      />
      <div className="grid items-start gap-6 sm:grid-cols-2">
        <SourceTable
          title={copy.left}
          headers={["id", "name"]}
          dropped={copy.dropped}
          rows={CUSTOMERS.map((customer) => ({
            key: customer.id,
            cells: [String(customer.id), customer.name],
            used: rows.some((row) => row.customer?.id === customer.id),
          }))}
        />
        <SourceTable
          title={copy.right}
          headers={["id", "customer_id", "item"]}
          dropped={copy.dropped}
          rows={ORDERS.map((order) => ({
            key: order.id,
            cells: [String(order.id), order.customerId === null ? "NULL" : String(order.customerId), order.item],
            used: rows.some((row) => row.order?.id === order.id),
          }))}
        />
      </div>
      <div className="min-h-64">
        <table className="w-full text-sm">
          <caption className="pb-2 text-start">
            <span className="font-semibold">{copy.result}</span>
            <code className="mt-1 block font-mono text-xs text-muted wrap-anywhere">
              customers c {KEYWORDS[type]} orders o ON o.customer_id = c.id
            </code>
          </caption>
          <thead>
            <tr className="border-b border-line-strong font-mono">
              {["c.name", "o.id", "o.item"].map((header) => (
                <th key={header} scope="col" className="py-1.5 text-start font-medium">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="font-mono">
            {rows.map(({ customer, order }) => (
              <tr key={`${type}-${customer?.id}-${order?.id}`} className="animate-settle border-b border-line">
                <td className="py-1.5">{cell(customer?.name)}</td>
                <td className="py-1.5">{cell(order?.id)}</td>
                <td className="py-1.5">{cell(order?.item)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Explanation lines="[--lines:4] sm:[--lines:2]">{copy.text[type]}</Explanation>
    </div>
  );
}
