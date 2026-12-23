"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/i18n";

export function CopyButton({ text, t }: { text: string; t: Dictionary["code"] }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard access can be denied. The code can still be selected by hand.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="flex h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted transition-colors hover:bg-soft hover:text-ink"
    >
      {copied ? <Check aria-hidden size={16} /> : <Copy aria-hidden size={16} />}
      <span aria-live="polite">{copied ? t.copied : t.copy}</span>
    </button>
  );
}
