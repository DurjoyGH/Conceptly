import type { ReactNode } from "react";
import type { CategorySlug } from "@/domain/category";

/** Outlined shapes are the parts of a system. Filled shapes are the one thing to follow. */
const lit = { fill: "currentColor" } as const;
const faint = { fill: "currentColor", fillOpacity: 0.14 } as const;

const ART: Record<CategorySlug, ReactNode> = {
  // A search that goes right, then left.
  dsa: (
    <>
      <path d="M109.5 47.3 76.5 76.7M59.1 98.2 45.9 121.8M72.9 98.2 86.1 121.8M180.9 98.2 194.1 121.8" strokeOpacity={0.55} />
      <path d="M120 38 174 86 147 134" strokeWidth={5} />
      <circle cx={66} cy={86} r={14} {...faint} />
      <circle cx={39} cy={134} r={14} {...faint} />
      <circle cx={93} cy={134} r={14} {...faint} />
      <circle cx={201} cy={134} r={14} {...faint} />
      <circle cx={120} cy={38} r={14} {...lit} />
      <circle cx={174} cy={86} r={14} {...lit} />
      <circle cx={147} cy={134} r={14} {...lit} />
    </>
  ),
  // One contract, two classes that keep it.
  oop: (
    <>
      <rect x={80} y={18} width={80} height={52} rx={6} strokeDasharray="6 5" />
      <path d="M80 36h80M92 50h40M92 60h26" />
      <path d="M120 70l-8 13h16zM120 83v15M64 114V98h112v16" />
      <rect x={24} y={114} width={80} height={48} rx={6} {...faint} />
      <path d="M24 131h80M36 146h44" />
      <rect x={136} y={114} width={80} height={48} rx={6} {...lit} />
    </>
  ),
  // One request, one balancer, three servers.
  "system-design": (
    <>
      <rect x={16} y={72} width={40} height={36} rx={6} {...faint} />
      <path d="M56 90h38" strokeWidth={5} />
      <path d="M118 66l24 24-24 24-24-24z" {...lit} />
      <path d="M134 76 172 38M142 90h30" strokeOpacity={0.55} />
      <path d="M134 104l38 38" strokeWidth={5} />
      <rect x={172} y={18} width={52} height={38} rx={6} {...faint} />
      <rect x={172} y={71} width={52} height={38} rx={6} {...faint} />
      <rect x={172} y={124} width={52} height={38} rx={6} {...lit} />
      <path d="M184 37h14M184 90h14" />
    </>
  ),
  // A row in one table points at a row in the other.
  "database-design": (
    <>
      <rect x={18} y={24} width={84} height={100} rx={6} />
      <path d="M18 49h84M18 74h84M18 99h84M46 24v100" />
      <rect x={18} y={74} width={84} height={25} {...faint} />
      <rect x={138} y={56} width={84} height={100} rx={6} />
      <path d="M138 81h84M138 106h84M138 131h84M166 56v100" />
      <rect x={138} y={131} width={28} height={25} {...lit} />
      <path d="M102 86.5h18v57h18" strokeWidth={5} />
      <circle cx={102} cy={86.5} r={5} {...lit} />
    </>
  ),
  // Three requests reach a wall. One has the key.
  "web-security": (
    <>
      <path d="M124 14v46M148 14v46M124 14h24M124 60h24M124 120v46M148 120v46M124 120h24M124 166h24" />
      <rect x={124} y={14} width={24} height={46} stroke="none" {...faint} />
      <rect x={124} y={120} width={24} height={46} stroke="none" {...faint} />
      <path d="M40 38h66M106 28v20M40 142h66M106 132v20" strokeOpacity={0.55} />
      <path d="M44 90h146" strokeWidth={5} />
      <path d="M182 78l14 12-14 12" strokeWidth={5} />
      <circle cx={30} cy={38} r={10} {...faint} />
      <circle cx={30} cy={142} r={10} {...faint} />
      <circle cx={34} cy={90} r={12} {...lit} />
      <path d="M72 90v12M86 90v9" strokeWidth={5} />
    </>
  ),
  // Build, test and release, then watch it run.
  "api-devops": (
    <>
      <path d="M52 56h52M136 56h52" strokeWidth={5} />
      <circle cx={36} cy={56} r={18} {...lit} />
      <circle cx={120} cy={56} r={18} {...lit} />
      <circle cx={204} cy={56} r={18} {...faint} />
      <path d="M196 56l6 6 11-12" />
      <path d="M18 158h204" strokeOpacity={0.55} />
      <path d="M18 138h54l12-24 16 40 14-28 8 12h100" />
    </>
  ),
};

/** A small drawing of what a category is about. Decorative: the name is always printed next to it. */
export function CategoryArt({ category, className }: { category: CategorySlug; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 180"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {ART[category]}
    </svg>
  );
}
