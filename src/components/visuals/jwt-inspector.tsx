"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import type { Lang } from "@/domain/localized";
import { Choices } from "./choices";
import { Explanation } from "./explanation";
import type { VisualProps } from "./types";

/** A real HS256 token, signed offline with a throwaway key that is used nowhere else. */
const HEADER = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9";
const PAYLOAD =
  "eyJzdWIiOiJ1XzQ4MiIsInJvbGUiOiJjdXN0b21lciIsImlhdCI6MTgwMDAwMDAwMCwiZXhwIjoxODAwMDAwOTAwfQ";
const EDITED_PAYLOAD =
  "eyJzdWIiOiJ1XzQ4MiIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTgwMDAwMDAwMCwiZXhwIjoxODAwMDAwOTAwfQ";
const SIGNATURE = "fW9wXqZO7zndwWChCvR-X0hA0H1ISqNYSKLe5gQpRfk";

const PARTS = ["header", "payload", "signature"] as const;
const STATES = ["valid", "edited", "expired"] as const;
type Part = (typeof PARTS)[number];
type State = (typeof STATES)[number];

const PART_COLORS: Record<Part, string> = {
  header: "text-brand-text",
  payload: "text-accent",
  signature: "text-warn",
};

interface Copy {
  state: string;
  states: Record<State, string>;
  part: string;
  parts: Record<Part, string>;
  partText: Record<Part, string>;
  checks: string;
  signatureOk: string;
  signatureBad: string;
  timeOk: string;
  timeBad: string;
  timeSkipped: string;
  result: Record<State, string>;
}

const COPY: Record<Lang, Copy> = {
  en: {
    state: "The token that reaches the server",
    states: { valid: "Original", edited: "Role changed to admin", expired: "20 minutes old" },
    part: "Look inside a part",
    parts: { header: "Header", payload: "Payload", signature: "Signature" },
    partText: {
      header: "Names the signing algorithm.",
      payload: "Holds the claims: who the user is and when the token expires. It is encoded, not encrypted, so anyone can read it.",
      signature: "Made from the header, the payload and a secret key that only the server knows.",
    },
    checks: "Server checks",
    signatureOk: "Signature matches",
    signatureBad: "Signature does not match",
    timeOk: "Not expired",
    timeBad: "Expired 5 minutes ago",
    timeSkipped: "Expiry not checked",
    result: {
      valid: "200 OK. Both checks pass, so the server trusts the claims without asking the database.",
      edited: "401 Unauthorized. The payload changed but the signature did not. Without the secret key, an attacker cannot make a matching one.",
      expired: "401 Unauthorized. The signature is fine, but the token only lived for 15 minutes. The client should use its refresh token.",
    },
  },
  bn: {
    state: "যে token সার্ভারে পৌঁছাল",
    states: { valid: "আসল", edited: "role বদলে admin করা", expired: "২০ মিনিট পুরোনো" },
    part: "একটি অংশের ভেতর দেখুন",
    parts: { header: "Header", payload: "Payload", signature: "Signature" },
    partText: {
      header: "কোন algorithm দিয়ে sign করা হয়েছে, তা লেখা থাকে।",
      payload: "এখানে claim থাকে: user কে, আর token-এর মেয়াদ কখন শেষ। এটি encoded, encrypted নয়, তাই যে কেউ পড়তে পারে।",
      signature: "header, payload আর একটি secret key মিলিয়ে তৈরি। key-টি শুধু সার্ভার জানে।",
    },
    checks: "সার্ভার যা যাচাই করে",
    signatureOk: "Signature মিলেছে",
    signatureBad: "Signature মেলেনি",
    timeOk: "মেয়াদ আছে",
    timeBad: "৫ মিনিট আগে মেয়াদ শেষ",
    timeSkipped: "মেয়াদ আর দেখা হয়নি",
    result: {
      valid: "200 OK। দুটি যাচাই-ই ঠিক আছে, তাই database-এ না গিয়েও সার্ভার claim-গুলো বিশ্বাস করতে পারে।",
      edited: "401 Unauthorized। payload বদলেছে, কিন্তু signature বদলায়নি। secret key ছাড়া আক্রমণকারী মিলে যাওয়ার মতো signature বানাতে পারে না।",
      expired: "401 Unauthorized। signature ঠিক আছে, কিন্তু token-এর মেয়াদ ছিল মাত্র ১৫ মিনিট। client-এর এখন refresh token ব্যবহার করা উচিত।",
    },
  },
};

function decoded(part: Part, state: State): string {
  if (part === "header") return `{ "alg": "HS256", "typ": "JWT" }`;
  if (part === "signature") return "HMAC-SHA256(header + \".\" + payload, secret)";
  const role = state === "edited" ? "admin" : "customer";
  return `{ "sub": "u_482", "role": "${role}",\n  "iat": 1800000000, "exp": 1800000900 }`;
}

function CheckLine({ ok, text }: { ok: boolean | null; text: string }) {
  const Icon = ok ? Check : X;
  const color = ok === null ? "text-muted" : ok ? "text-accent" : "text-danger";
  return (
    <li className={`flex items-center gap-2 text-sm font-medium ${color}`}>
      {ok === null ? <span aria-hidden className="w-[18px] text-center">-</span> : <Icon aria-hidden size={18} />}
      {text}
    </li>
  );
}

export function JwtInspectorVisual({ lang }: VisualProps) {
  const copy = COPY[lang];
  const [state, setState] = useState<State>("valid");
  const [part, setPart] = useState<Part>("payload");
  const text: Record<Part, string> = {
    header: HEADER,
    payload: state === "edited" ? EDITED_PAYLOAD : PAYLOAD,
    signature: SIGNATURE,
  };

  return (
    <div className="space-y-5">
      <Choices
        legend={copy.state}
        options={STATES.map((value) => ({ value, label: copy.states[value] }))}
        value={state}
        onChange={setState}
      />
      <p className="rounded-lg bg-soft p-4 font-mono text-sm leading-6 break-all">
        {PARTS.map((name, index) => (
          <span key={name}>
            {index > 0 && <span className="text-ink">.</span>}
            <span className={`${PART_COLORS[name]} ${name === part ? "underline decoration-2 underline-offset-4" : ""}`}>
              {text[name]}
            </span>
          </span>
        ))}
      </p>
      <Choices
        legend={copy.part}
        options={PARTS.map((value) => ({ value, label: copy.parts[value] }))}
        value={part}
        onChange={setPart}
      />
      <div className="grid gap-5 md:grid-cols-[3fr_2fr]">
        <div>
          <pre className={`font-mono text-sm leading-6 whitespace-pre-wrap ${PART_COLORS[part]}`}>{decoded(part, state)}</pre>
          <p className="mt-2 text-sm text-muted">{copy.partText[part]}</p>
        </div>
        <div>
          <p className="mb-2 text-sm text-muted">{copy.checks}</p>
          <ul className="space-y-2">
            <CheckLine ok={state !== "edited"} text={state === "edited" ? copy.signatureBad : copy.signatureOk} />
            {state === "edited" ? (
              <CheckLine ok={null} text={copy.timeSkipped} />
            ) : (
              <CheckLine ok={state === "valid"} text={state === "expired" ? copy.timeBad : copy.timeOk} />
            )}
          </ul>
        </div>
      </div>
      <Explanation tone={state === "valid" ? "success" : "error"} lines="[--lines:4] sm:[--lines:2]">
        {copy.result[state]}
      </Explanation>
    </div>
  );
}
