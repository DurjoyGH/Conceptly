import type { Dictionary } from "@/i18n";
import { Logo } from "./logo";

export function SiteFooter({ t }: { t: Dictionary["footer"] }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-8 gap-y-4 px-4 py-8 text-sm text-muted sm:px-6">
        <div className="space-y-2">
          <Logo />
          <p>{t.tagline}</p>
        </div>
        <p>{t.note}</p>
      </div>
    </footer>
  );
}
