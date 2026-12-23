import { notFound } from "next/navigation";

export const ensureStatic = "navigation";

/** One concrete path is required for prerendering. Every other path renders the same 404. */
export function generateStaticParams() {
  return [{ rest: ["404"] }];
}

/** Catches unknown addresses so they get the localized 404 inside the site layout. */
export default function UnknownPage() {
  notFound();
}
