import { fail, ok } from "@/server/api-result";
import { shortLinkBase } from "@/server/config";
import { createLink } from "@/server/links/service";
import { isLinkExpiry } from "@/server/links/slug";
import { sqliteLinkStore } from "@/server/links/sqlite-store";
import { clientKey, rateLimit } from "@/server/rate-limit";

// node:sqlite and the filesystem stores need the Node runtime.
export const runtime = "nodejs";

export interface CreateLinkResponse {
  slug: string;
  shortUrl: string;
  targetUrl: string;
  expiresAt: string | null;
  createdAt: string;
}

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "links"), 20)) {
    return fail("rate_limited", "太多次了，請稍後再試");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("invalid_url", "請輸入要縮短的網址", "url");
  }

  const { url, alias, expiry } = (body ?? {}) as Record<string, unknown>;
  if (typeof url !== "string") {
    return fail("invalid_url", "請輸入要縮短的網址", "url");
  }

  const outcome = await createLink(sqliteLinkStore, {
    url,
    alias: typeof alias === "string" && alias.trim() ? alias.trim() : undefined,
    expiry: isLinkExpiry(expiry) ? expiry : "never",
  });

  if (!outcome.ok) {
    switch (outcome.reason) {
      case "invalid_url":
        return fail("invalid_url", "請輸入有效的 http 或 https 網址", "url");
      case "invalid_alias":
        return fail(
          "invalid_alias",
          outcome.problem === "reserved"
            ? "這個別名被系統保留了，請換一個"
            : "別名只能使用 3–32 個英數字、底線或連字號",
          "alias",
        );
      case "alias_taken":
        return fail("alias_taken", "這個別名已經有人用了", "alias");
      default:
        return fail("server_error", "產生短網址失敗，請再試一次");
    }
  }

  const { record } = outcome;
  return ok<CreateLinkResponse>(
    {
      slug: record.slug,
      shortUrl: `${shortLinkBase(request.url)}/${record.slug}`,
      targetUrl: record.targetUrl,
      expiresAt: record.expiresAt,
      createdAt: record.createdAt,
    },
    201,
  );
}
