import type { ReactNode } from "react";

/** The peer with the most text, which is the one that wraps onto the most lines. */
export function longest<T>(peers: readonly T[], textOf: (peer: T) => readonly string[]): T {
  const room = (peer: T) => textOf(peer).reduce((sum, value) => sum + value.length + 4, 0);
  return peers.reduce((best, peer) => (room(peer) > room(best) ? peer : best));
}

/** Keeps room for the tallest version of some content, so the page does not jump between steps. */
export function Reserve({ tallest, className = "", children }: { tallest: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid *:col-start-1 *:row-start-1 *:min-w-0 ${className}`}>
      {children}
      <div aria-hidden="true" className="invisible">
        {tallest}
      </div>
    </div>
  );
}
