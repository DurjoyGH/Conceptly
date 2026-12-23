import { NextResponse, type NextRequest } from "next/server";
import { isLang } from "@/domain/localized";
import { LANG_COOKIE, negotiateLang } from "@/i18n/negotiate";

/** Sends addresses without a language prefix to the reader's language. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLang(pathname.split("/")[1])) return NextResponse.next();

  const lang = negotiateLang(
    request.cookies.get(LANG_COOKIE)?.value,
    request.headers.get("accept-language"),
  );
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${lang}` : `/${lang}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip the API, Next.js internals and files with an extension.
  matcher: ["/((?!api/|_next/|.*\\.[a-z0-9]+$).*)"],
};
