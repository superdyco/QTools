import type { ApiResult } from "@/server/api-result";

/**
 * Typed fetch for our own API.
 *
 * Always resolves to an ApiResult — network failures are folded into the same
 * envelope so callers have exactly one shape to handle.
 */
async function request<T>(
  input: string,
  init: RequestInit,
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(input, init);
    const body = (await response.json()) as ApiResult<T>;
    if (typeof body === "object" && body !== null && "ok" in body) return body;
    return {
      ok: false,
      error: { code: "server_error", message: "伺服器回應格式不正確" },
    };
  } catch {
    return {
      ok: false,
      error: { code: "server_error", message: "連線失敗，請檢查網路後再試" },
    };
  }
}

export function postJson<T>(url: string, body: unknown): Promise<ApiResult<T>> {
  return request<T>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function postForm<T>(url: string, form: FormData): Promise<ApiResult<T>> {
  return request<T>(url, { method: "POST", body: form });
}
