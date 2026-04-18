import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BASE_URL_BE;

/**
 * Proxy POST /api/auth/login → backend POST /admin/auth/login
 *
 * Why this exists: the backend sets the `refreshToken` HTTP-only cookie on
 * its own domain (ngrok / Cloud Run). The Next.js middleware reads cookies
 * scoped to the frontend domain (Vercel). A cookie from one domain is never
 * sent to another — so we proxy here, extract the backend's Set-Cookie, and
 * re-emit it on the Vercel domain so the middleware can read it.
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

  // Re-emit the refreshToken cookie on the frontend domain so the middleware
  // can read it from requests to Vercel.
  const setCookie = backendRes.headers.get("set-cookie");
  if (setCookie) {
    res.headers.set("set-cookie", setCookie);
  }

  return res;
}
