import { NextRequest, NextResponse } from "next/server";
import { importSPKI, jwtVerify } from "jose";
import { ROLE_PERMISSIONS } from "@/config/roles";
import { devConsole } from "./utils/devConsole";

type Role = keyof typeof ROLE_PERMISSIONS;

const routePermissions: { path: string; roles: Role[] }[] = [
  { path: "/analytics", roles: ["OWNER", "MARKETING"] },
  { path: "/users", roles: ["OWNER", "IT", "CS"] },
  { path: "/catalog", roles: ["OWNER", "IT"] },
  { path: "/orders", roles: ["OWNER", "IT", "CS"] },
  { path: "/marketing", roles: ["OWNER", "MARKETING"] },
  { path: "/safety", roles: ["OWNER", "IT"] },
  { path: "/settings", roles: ["OWNER"] },
];

export const proxy = async (req: NextRequest) => {
  const { pathname } = req.nextUrl;

  const accessToken = req.cookies.get("accessToken")?.value;

  if (!accessToken) {
    return NextResponse.redirect(new URL("/signin", req.url));
  }

  let role: Role | undefined;

  try {
    const rawPublicKey = process.env.JWT_PUBLIC_KEY!.replace(/\\n/g, "\n");
    const publicKey = await importSPKI(rawPublicKey, "RS256");
    const { payload } = await jwtVerify(accessToken, publicKey, {
      algorithms: ["RS256"],
    });
    role = payload.role as Role | undefined;
  } catch (err: unknown) {
    const isExpired = err instanceof Error && err.message.includes("expired");

    if (isExpired) {
      try {
        const refreshRes = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL_BE}/auth/refresh`,
          {
            method: "GET",
            headers: { Cookie: req.headers.get("cookie") ?? "" },
          },
        );

        if (!refreshRes.ok) {
          return NextResponse.redirect(new URL("/signin", req.url));
        }

        const response = NextResponse.next();
        const setCookie = refreshRes.headers.get("set-cookie");
        if (setCookie) {
          response.headers.set("set-cookie", setCookie);
        }
        return response;
      } catch {
        return NextResponse.redirect(new URL("/signin", req.url));
      }
    }
    return NextResponse.redirect(new URL("/signin", req.url));
  }

  const matched = routePermissions.find(({ path }) =>
    pathname.startsWith(path),
  );

  // if (matched) {
  //   const isOwner = role === "OWNER";
  //   const isAllowed = role && (isOwner || matched.roles.includes(role));

  //   if (!isAllowed) {
  //     return NextResponse.redirect(new URL("/unauthorized", req.url));
  //   }
  // }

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
