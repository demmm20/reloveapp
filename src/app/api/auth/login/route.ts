import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BASE_URL_BE;
const REFRESH_TOKEN_COOKIE =
  process.env.NEXT_PUBLIC_REFRESH_TOKEN_COOKIE ?? "refreshToken";

/**
 * Proxy POST /api/auth/login → backend POST /admin/auth/login
 *
 * Why this exists: the backend sets the `refreshToken` HTTP-only cookie on
 * its own domain (ngrok / Cloud Run). The Next.js middleware reads cookies
 * scoped to the frontend domain (Vercel). A cookie from one domain is never
 * sent to another — so we proxy here, extract the backend's Set-Cookie, and
 * re-emit it on the Vercel domain so the middleware can read it.
 *
 * NOTE: We use res.cookies.set() instead of res.headers.set("set-cookie", ...)
 * because Vercel's edge silently drops manually-set Set-Cookie headers.
 */
export async function POST(req: NextRequest) {
  const body = await req.text();

  const backendRes = await fetch(`${BACKEND_URL}/admin/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "1",
      ...(req.headers.get("x-device-id")
        ? { "x-device-id": req.headers.get("x-device-id")! }
        : {}),
      ...(req.headers.get("x-platform")
        ? { "x-platform": req.headers.get("x-platform")! }
        : {}),
    },
    body,
  });

  const data = await backendRes.json();

  if (!backendRes.ok) {
    return NextResponse.json(data, { status: backendRes.status });
  }

  const res = NextResponse.json(data, { status: backendRes.status });

  // Parse the refreshToken value and Max-Age from the backend's Set-Cookie
  // header, then re-set the cookie on the frontend domain using the Next.js
  // cookies API — the only reliable way to set cookies on Vercel edge.
  const setCookieHeader = backendRes.headers.get("set-cookie");
  if (setCookieHeader) {
    const parts = setCookieHeader.split("; ");
    const eqIdx = parts[0].indexOf("=");
    const cookieValue = eqIdx !== -1 ? parts[0].slice(eqIdx + 1) : "";
    const maxAgePart = parts.find((p) =>
      p.toLowerCase().startsWith("max-age="),
    );
    const maxAge = maxAgePart ? parseInt(maxAgePart.split("=")[1]) : undefined;

    if (cookieValue) {
      res.cookies.set({
        name: REFRESH_TOKEN_COOKIE,
        value: cookieValue,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/",
        ...(maxAge !== undefined ? { maxAge } : {}),
      });
    }
  }

  return res;
}
