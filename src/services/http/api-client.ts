import { Platform } from "react-native";

import { API_URL, APP_VERSION } from "@/config/env";
import { sessionStore } from "@/services/storage/session-store";

import { ApiError, type ApiErrorCode } from "../api-error";

/**
 * The one HTTP client of the app. Every service goes through `api`.
 *
 * - Adds the Fiskalis headers (client, tax year, bearer token, user agent).
 * - Unwraps `{ data }` on success and throws a typed `ApiError` on failure.
 * - On a 401 for an authenticated request, clears the stored token and calls
 *   the handler registered by the session (which sends the user to login).
 */

const TIMEOUT_MS = 20_000;

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

let onUnauthorized: (() => void) | null = null;

/** Registered once by the SessionProvider. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

/** e.g. "FiskalisApp/1.0.0 (iPhone; iOS 18.2)" so the server labels the session "iPhone · Fiskalis app". */
function userAgent(): string | null {
  if (Platform.OS === "ios") {
    const device = Platform.isPad ? "iPad" : "iPhone";
    return `FiskalisApp/${APP_VERSION} (${device}; iOS ${Platform.Version})`;
  }
  if (Platform.OS === "android") {
    return `FiskalisApp/${APP_VERSION} (Android ${Platform.Version})`;
  }
  return null; // Browsers do not let us set it.
}

const USER_AGENT = userAgent();

async function request<T>(
  method: Method,
  path: string,
  body?: unknown,
  taxYear = sessionStore.getTaxYear(),
): Promise<T> {
  const token = sessionStore.getToken();

  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Fiskalis-Client": "app",
    "X-Fiskalis-Year": String(taxYear),
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (USER_AGENT) headers["User-Agent"] = USER_AGENT;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (cause) {
    throw new ApiError({
      status: 0,
      code: "NETWORK_ERROR",
      message:
        cause instanceof Error ? cause.message : "Network request failed",
    });
  } finally {
    clearTimeout(timeout);
  }

  if (response.status === 204) return undefined as T;

  const json = (await response.json().catch(() => null)) as {
    data?: T;
    error?: { code?: ApiErrorCode; message?: string; details?: unknown };
  } | null;

  if (response.ok) return json?.data as T;

  if (response.status === 401 && token && token === sessionStore.getToken()) {
    await sessionStore.clearToken();
    onUnauthorized?.();
  }

  throw new ApiError({
    status: response.status,
    code:
      json?.error?.code ??
      (response.status >= 500 ? "INTERNAL_ERROR" : "VALIDATION_ERROR"),
    message: json?.error?.message ?? `HTTP ${response.status}`,
    details: json?.error?.details,
  });
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  getForTaxYear: <T>(path: string, year: number) => request<T>("GET", path, undefined, year),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};
