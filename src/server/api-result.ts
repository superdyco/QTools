import { NextResponse } from "next/server";

/**
 * Every API route answers with this envelope, so the client has one shape to
 * narrow on instead of guessing from HTTP status alone.
 */
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

export interface ApiError {
  code: ApiErrorCode;
  /** Already in Traditional Chinese — routes own the wording, not the UI. */
  message: string;
  /** Which form field to blame, when it is one field's fault. */
  field?: string;
}

export type ApiErrorCode =
  | "invalid_url"
  | "invalid_alias"
  | "alias_taken"
  | "no_file"
  | "too_large"
  | "unsupported_type"
  | "rate_limited"
  | "server_error";

const STATUS: Record<ApiErrorCode, number> = {
  invalid_url: 400,
  invalid_alias: 400,
  alias_taken: 409,
  no_file: 400,
  too_large: 413,
  unsupported_type: 415,
  rate_limited: 429,
  server_error: 500,
};

export function ok<T>(data: T, status = 200) {
  return NextResponse.json<ApiResult<T>>({ ok: true, data }, { status });
}

export function fail(code: ApiErrorCode, message: string, field?: string) {
  return NextResponse.json<ApiResult<never>>(
    { ok: false, error: { code, message, field } },
    { status: STATUS[code] },
  );
}
