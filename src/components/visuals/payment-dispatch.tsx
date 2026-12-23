"use client";

import { useState } from "react";
import type { Lang } from "@/domain/localized";
import { Choices } from "./choices";
import { Explanation } from "./explanation";
import type { VisualProps } from "./types";

const METHODS = ["card", "wallet", "cash"] as const;
type Method = (typeof METHODS)[number];

const CLASS_NAMES: Record<Method, string> = {
  card: "CardPayment",
  wallet: "MobileWalletPayment",
  cash: "CashOnDelivery",
};

interface Copy {
  legend: string;
  caller: string;
  callerNote: string;
  contract: string;
  implementations: string;
  runs: string;
  labels: Record<Method, string>;
  actions: Record<Method, string[]>;
  result: (className: string) => string;
}

const COPY: Record<Lang, Copy> = {
  en: {
    legend: "The customer pays with",
    caller: "Checkout calls",
    callerNote: "This line never changes",
    contract: "It only knows this contract",
    implementations: "The object decides what runs",
    runs: "runs",
    labels: { card: "Card", wallet: "Mobile wallet", cash: "Cash on delivery" },
    actions: {
      card: ["Send the card token to the bank", "Wait for approval", "Capture 1200 BDT"],
      wallet: ["Open the wallet page", "Customer confirms with a PIN", "Receive 1200 BDT"],
      cash: ["Mark the order as unpaid", "Tell the rider to collect 1200 BDT"],
    },
    result: (name) => `Same call, different behavior. The object is a ${name}, so its own version of pay runs. Checkout has no if-else for payment types.`,
  },
  bn: {
    legend: "গ্রাহক টাকা দিচ্ছেন",
    caller: "Checkout যা call করে",
    callerNote: "এই লাইন কখনো বদলায় না",
    contract: "সে শুধু এই চুক্তিটুকু জানে",
    implementations: "কোন code চলবে, তা object ঠিক করে",
    runs: "চলছে",
    labels: { card: "কার্ডে", wallet: "মোবাইল ওয়ালেটে", cash: "ক্যাশ অন ডেলিভারি" },
    actions: {
      card: ["Card token ব্যাংকে পাঠানো", "অনুমোদনের অপেক্ষা", "1200 টাকা কেটে নেওয়া"],
      wallet: ["ওয়ালেটের পাতা খোলা", "গ্রাহক PIN দিয়ে নিশ্চিত করেন", "1200 টাকা পাওয়া"],
      cash: ["অর্ডারটি unpaid হিসেবে রাখা", "রাইডারকে 1200 টাকা নিতে বলা"],
    },
    result: (name) => `call একই, আচরণ আলাদা। object-টি ${name}, তাই তার নিজের pay চলছে। Checkout-এর ভেতরে payment type নিয়ে কোনো if-else নেই।`,
  },
};

export function PaymentDispatchVisual({ lang }: VisualProps) {
  const copy = COPY[lang];
  const [method, setMethod] = useState<Method>("card");

  return (
    <div className="space-y-5">
      <Choices
        legend={copy.legend}
        options={METHODS.map((value) => ({ value, label: copy.labels[value] }))}
        value={method}
        onChange={setMethod}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg bg-soft p-4">
          <p className="text-sm text-muted">{copy.caller}</p>
          <code className="mt-1 block font-mono text-[0.9375rem]">payment.pay(1200);</code>
          <p className="mt-1 text-sm font-medium text-accent">{copy.callerNote}</p>
        </div>
        <div className="rounded-lg bg-soft p-4">
          <p className="text-sm text-muted">{copy.contract}</p>
          <code className="mt-1 block font-mono text-[0.9375rem]">virtual void pay(int) = 0;</code>
          <p className="mt-1 font-mono text-sm text-muted">class PaymentMethod</p>
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm text-muted">{copy.implementations}</p>
        <ul className="grid gap-3 md:grid-cols-3">
          {METHODS.map((option) => {
            const active = option === method;
            return (
              <li
                key={option}
                className={`rounded-lg border-2 p-4 transition-colors duration-300 ${
                  active ? "border-accent bg-accent-soft" : "border-line text-muted"
                }`}
              >
                <p className="flex flex-wrap items-baseline justify-between gap-x-2 font-mono text-sm font-medium">
                  {CLASS_NAMES[option]}
                  {active && <span className="font-sans text-accent">{copy.runs}</span>}
                </p>
                <ol className="mt-2 list-decimal space-y-1 ps-5 text-sm">
                  {copy.actions[option].map((action) => (
                    <li key={action}>{action}</li>
                  ))}
                </ol>
              </li>
            );
          })}
        </ul>
      </div>
      <Explanation lines="[--lines:4] sm:[--lines:2]">{copy.result(CLASS_NAMES[method])}</Explanation>
    </div>
  );
}
