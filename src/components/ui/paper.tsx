import type { ReactNode } from "react";

/** A ruled sheet with a folded corner. Children sit on the lines, so they keep its line height. */
export function Paper({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`paper ${className ?? ""}`}>
      <span aria-hidden="true" className="paper-sheet" />
      {children}
    </div>
  );
}
