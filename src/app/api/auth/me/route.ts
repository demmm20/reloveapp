import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BASE_URL_BE;

/**
 * Proxy GET /api/auth/me → backend GET /admin/auth/me
 *
 * Forwards the Authorization header (access token) from the client to the
 * backend server-side. This avoids a direct browser→ngrok cross-origin
 * request which can hang indefinitely without a timeout.
 */
export async function GET(req: NextRequest) {
  const authorization = req.headers.get("authorization");

  const backendRes = await fetch(`${BACKEND_URL}/admin/auth/me`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "1",
      ...(authorization ? { Authorization: authorization } : {}),
      ...(req.headers.get("x-device-id")
        ? { "x-device-id": req.headers.get("x-device-id")! }
        : {}),
      ...(req.headers.get("x-platform")
        ? { "x-platform": req.headers.get("x-platform")! }
        : {}),
    },
  });

  const data = await backendRes.json();
  return NextResponse.json(data, { status: backendRes.status });
}
