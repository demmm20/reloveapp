import { NextRequest, NextResponse } from "next/server";
import { devConsole } from "./utils/devConsole";

const REFRESH_TOKEN_COOKIE =
  process.env.NEXT_PUBLIC_REFRESH_TOKEN_COOKIE ?? "refreshToken";

export const proxy = async (req: NextRequest) => {
  const refreshToken = req.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  devConsole.log("[MIDDLEWARE]", {
    pathname: req.nextUrl.pathname,
    hasRefreshToken: !!refreshToken,
  });

  if (!refreshToken) {
    return NextResponse.redirect(new URL("/signin", req.url));
  }

  return NextResponse.next();
};

export const config = {
  matcher: [
    /*
     * Protect semua route kecuali:
     * - /signin, /signup, /reset-password (auth pages)
     * - /_next, /api, /images, favicon (static assets)
     */
    "/((?!signin|signup|reset-password|_next|api|images|favicon.ico).*)",
  ],
};

// kayaknya pake JWT RS256 bair bisa share public key
// Example (pseudo-code):
// const token = req.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
// if (token) {
//   const payload = verifyJwt(token, PUBLIC_KEY)
//   const role = payload.role
//   const perms = ROLE_PERMISSIONS[role]
//   const pathname = req.nextUrl.pathname
//   const allowed = perms.includes("*") || perms.some(p => pathname === p || pathname.startsWith(p + "/"))
//   if (!allowed) return NextResponse.redirect(new URL("/error-403", req.url))
// }
