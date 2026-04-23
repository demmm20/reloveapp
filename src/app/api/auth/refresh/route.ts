import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BASE_URL_BE;
const REFRESH_TOKEN_COOKIE =
  process.env.NEXT_PUBLIC_REFRESH_TOKEN_COOKIE ?? "refreshToken";

/**
 * Proxy POST /api/auth/refresh → backend POST /admin/auth/refresh
 *
 * Reads the refreshToken cookie from the frontend domain, forwards it to the
 * backend, then re-emits the new Set-Cookie on the frontend domain.
 */
export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

  const backendRes = await fetch(`${BACKEND_URL}/admin/auth/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "1",
      // Forward the refresh token cookie to the backend
      ...(refreshToken
        ? { Cookie: `${REFRESH_TOKEN_COOKIE}=${refreshToken}` }
        : {}),
      ...(req.headers.get("x-device-id")
        ? { "x-device-id": req.headers.get("x-device-id")! }
        : {}),
      ...(req.headers.get("x-platform")
        ? { "x-platform": req.headers.get("x-platform")! }
        : {}),
    },
  });

  const data = await backendRes.json();

  if (!backendRes.ok) {
    return NextResponse.json(data, { status: backendRes.status });
  }

  const res = NextResponse.json(data, { status: backendRes.status });

  // Parse and re-set the rotated refreshToken cookie using the Next.js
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
