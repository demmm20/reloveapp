// src/lib/http.ts
const RAW_API_BASE = import.meta.env.VITE_API_BASE?.replace(/\/+$/, "") ?? ""; // e.g. "/api" for dev proxy
export const API_BASE = RAW_API_BASE;

/** Look for a token across several common keys */
function pickToken(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const keys = ["accessToken", "access_token", "token", "jwt"];
  for (const k of keys) {
    const v = localStorage.getItem(k);
    if (v) return v;
  }
  return undefined;
}

function authHeaders(extra?: HeadersInit): HeadersInit {
  const token = pickToken();
  return {
    "X-Requested-With": "XMLHttpRequest",
    ...(extra || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!res.ok) {
    // Try parse JSON error first, then fall back to statusText or raw text
    try {
      const j = text ? JSON.parse(text) : {};
      throw new Error(
        (j as any)?.message || res.statusText || `HTTP ${res.status}`
      );
    } catch {
      throw new Error(text || res.statusText || `HTTP ${res.status}`);
    }
  }
  const ct = res.headers.get("content-type") || "";
  if (!text) return {} as T;
  if (!ct.includes("application/json")) {
    throw new Error(
      `Expected JSON but got ${ct || "unknown"}.\nBody: ${text.slice(0, 200)}`
    );
  }
  return JSON.parse(text) as T;
}

/** ===== Simple helpers with credentials + auth headers ===== */

export async function httpGet<T>(
  url: string,
  signal?: AbortSignal
): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    method: "GET",
    headers: authHeaders(),
    credentials: "include",
    signal,
  });
  return parseJson<T>(res);
}

export async function httpPost<T>(
  url: string,
  body: unknown,
  signal?: AbortSignal
): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    credentials: "include",
    body: JSON.stringify(body),
    signal,
  });
  return parseJson<T>(res);
}

export async function httpPatch<T>(
  url: string,
  body: unknown,
  signal?: AbortSignal
): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    credentials: "include",
    body: JSON.stringify(body ?? {}),
    signal,
  });
  return parseJson<T>(res);
}

export async function httpPut<T>(
  url: string,
  body: unknown,
  signal?: AbortSignal
): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    method: "PUT",
    headers: authHeaders({ "Content-Type": "application/json" }),
    credentials: "include",
    body: JSON.stringify(body),
    signal,
  });
  return parseJson<T>(res);
}

/**
 * DELETE that supports optional JSON body.
 * Returns parsed JSON if present+JSON, otherwise undefined.
 */
export async function httpDelete<T = unknown>(
  url: string,
  body?: unknown,
  signal?: AbortSignal
): Promise<T | undefined> {
  const hasBody = body !== undefined;
  const res = await fetch(`${API_BASE}${url}`, {
    method: "DELETE",
    headers: authHeaders(
      hasBody ? { "Content-Type": "application/json" } : undefined
    ),
    credentials: "include",
    body: hasBody ? JSON.stringify(body) : undefined,
    signal,
  });

  const text = await res.text();
  if (!res.ok) {
    try {
      const j = text ? JSON.parse(text) : {};
      throw new Error(
        (j as any)?.message || res.statusText || `HTTP ${res.status}`
      );
    } catch {
      throw new Error(text || res.statusText || `HTTP ${res.status}`);
    }
  }

  const ct = res.headers.get("content-type") || "";
  if (text && ct.includes("application/json")) {
    return JSON.parse(text) as T;
  }
  return undefined;
}
