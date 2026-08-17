import { beforeEach, describe, expect, it } from "vitest";
import { createLink, resolveLink } from "./service";
import {
  checkAlias,
  expiryToDate,
  generateSlug,
  normaliseTargetUrl,
  SLUG_LENGTH,
} from "./slug";
import type { LinkRecord, LinkStore } from "./store";

/** In-memory LinkStore, so the rules can be tested without touching disk. */
function fakeStore(): LinkStore & { rows: Map<string, LinkRecord> } {
  const rows = new Map<string, LinkRecord>();
  return {
    rows,
    async insert(record) {
      rows.set(record.slug, record);
    },
    async findBySlug(slug) {
      return rows.get(slug) ?? null;
    },
    async exists(slug) {
      return rows.has(slug);
    },
    async deleteExpired(now) {
      let removed = 0;
      for (const [slug, record] of rows) {
        if (record.expiresAt && new Date(record.expiresAt) < now) {
          rows.delete(slug);
          removed += 1;
        }
      }
      return removed;
    },
  };
}

const NOW = new Date("2026-01-01T00:00:00.000Z");

describe("normaliseTargetUrl", () => {
  it("accepts http and https", () => {
    expect(normaliseTargetUrl("https://example.com")).toBe(
      "https://example.com/",
    );
    expect(normaliseTargetUrl("  http://example.com/a  ")).toBe(
      "http://example.com/a",
    );
  });

  // A shortener that accepts these becomes a delivery vehicle for the payload.
  it.each(["javascript:alert(1)", "data:text/html,<script>", "file:///etc/passwd"])(
    "rejects %s",
    (input) => {
      expect(normaliseTargetUrl(input)).toBeNull();
    },
  );

  it("rejects input that is not a URL at all", () => {
    expect(normaliseTargetUrl("not a url")).toBeNull();
    expect(normaliseTargetUrl("")).toBeNull();
    expect(normaliseTargetUrl("example.com")).toBeNull();
  });
});

describe("checkAlias", () => {
  it("accepts 3–32 word characters, dashes and underscores", () => {
    expect(checkAlias("my-link")).toBeNull();
    expect(checkAlias("a_1")).toBeNull();
    expect(checkAlias("x".repeat(32))).toBeNull();
  });

  it("rejects the wrong shape", () => {
    expect(checkAlias("ab")).toBe("format");
    expect(checkAlias("x".repeat(33))).toBe("format");
    expect(checkAlias("has space")).toBe("format");
    expect(checkAlias("slash/es")).toBe("format");
  });

  // Otherwise a link could shadow the app's own routes.
  it.each(["api", "tools", "API", "_next"])("reserves %s", (alias) => {
    expect(checkAlias(alias)).toBe("reserved");
  });
});

describe("generateSlug", () => {
  it("has the configured length", () => {
    expect(generateSlug()).toHaveLength(SLUG_LENGTH);
  });

  // Short links get read aloud and retyped, so 0/O and 1/l/I are excluded.
  it("avoids visually ambiguous characters", () => {
    const sample = Array.from({ length: 400 }, () => generateSlug()).join("");
    expect(sample).not.toMatch(/[0O1lI]/);
  });
});

describe("expiryToDate", () => {
  it("returns null for never", () => {
    expect(expiryToDate("never", NOW)).toBeNull();
  });

  it("adds the right number of days", () => {
    expect(expiryToDate("7d", NOW)?.toISOString()).toBe(
      "2026-01-08T00:00:00.000Z",
    );
    expect(expiryToDate("30d", NOW)?.toISOString()).toBe(
      "2026-01-31T00:00:00.000Z",
    );
  });
});

describe("createLink", () => {
  let store: ReturnType<typeof fakeStore>;

  beforeEach(() => {
    store = fakeStore();
  });

  it("stores a generated slug", async () => {
    const outcome = await createLink(
      store,
      { url: "https://example.com/x", expiry: "never" },
      NOW,
    );
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.record.slug).toHaveLength(SLUG_LENGTH);
    expect(outcome.record.targetUrl).toBe("https://example.com/x");
    expect(outcome.record.expiresAt).toBeNull();
    expect(store.rows.size).toBe(1);
  });

  it("honours a custom alias", async () => {
    const outcome = await createLink(
      store,
      { url: "https://example.com/", alias: "my-link", expiry: "30d" },
      NOW,
    );
    expect(outcome.ok && outcome.record.slug).toBe("my-link");
    expect(outcome.ok && outcome.record.expiresAt).toBe(
      "2026-01-31T00:00:00.000Z",
    );
  });

  it("refuses a taken alias instead of overwriting it", async () => {
    await createLink(
      store,
      { url: "https://first.test/", alias: "dup", expiry: "never" },
      NOW,
    );
    const second = await createLink(
      store,
      { url: "https://second.test/", alias: "dup", expiry: "never" },
      NOW,
    );
    expect(second).toEqual({ ok: false, reason: "alias_taken" });
    expect(store.rows.get("dup")?.targetUrl).toBe("https://first.test/");
  });

  it("reports a bad alias without writing anything", async () => {
    const outcome = await createLink(
      store,
      { url: "https://example.com/", alias: "api", expiry: "never" },
      NOW,
    );
    expect(outcome).toEqual({
      ok: false,
      reason: "invalid_alias",
      problem: "reserved",
    });
    expect(store.rows.size).toBe(0);
  });

  it("rejects a non-http target", async () => {
    const outcome = await createLink(
      store,
      { url: "javascript:alert(1)", expiry: "never" },
      NOW,
    );
    expect(outcome).toEqual({ ok: false, reason: "invalid_url" });
  });

  it("retries past a slug collision", async () => {
    // Pre-fill so the first few random slugs are guaranteed to clash.
    let calls = 0;
    const colliding: LinkStore = {
      ...store,
      async exists() {
        calls += 1;
        return calls <= 3;
      },
    };
    const outcome = await createLink(
      colliding,
      { url: "https://example.com/", expiry: "never" },
      NOW,
    );
    expect(outcome.ok).toBe(true);
    expect(calls).toBe(4);
  });

  it("gives up rather than looping forever", async () => {
    const alwaysTaken: LinkStore = { ...store, async exists() { return true; } };
    const outcome = await createLink(
      alwaysTaken,
      { url: "https://example.com/", expiry: "never" },
      NOW,
    );
    expect(outcome).toEqual({ ok: false, reason: "exhausted" });
  });
});

describe("resolveLink", () => {
  it("returns a live link", async () => {
    const store = fakeStore();
    const created = await createLink(
      store,
      { url: "https://example.com/", alias: "live", expiry: "7d" },
      NOW,
    );
    expect(created.ok).toBe(true);
    const found = await resolveLink(store, "live", NOW);
    expect(found?.targetUrl).toBe("https://example.com/");
  });

  it("treats an expired link as missing", async () => {
    const store = fakeStore();
    await createLink(
      store,
      { url: "https://example.com/", alias: "stale", expiry: "7d" },
      NOW,
    );
    const later = new Date("2026-01-08T00:00:01.000Z");
    expect(await resolveLink(store, "stale", later)).toBeNull();
  });

  it("expires exactly at the boundary, not after", async () => {
    const store = fakeStore();
    await createLink(
      store,
      { url: "https://example.com/", alias: "edge", expiry: "7d" },
      NOW,
    );
    const exactly = new Date("2026-01-08T00:00:00.000Z");
    expect(await resolveLink(store, "edge", exactly)).toBeNull();
  });

  it("never expires a never link", async () => {
    const store = fakeStore();
    await createLink(
      store,
      { url: "https://example.com/", alias: "forever", expiry: "never" },
      NOW,
    );
    const far = new Date("2099-01-01T00:00:00.000Z");
    expect(await resolveLink(store, "forever", far)).not.toBeNull();
  });

  it("returns null for an unknown slug", async () => {
    expect(await resolveLink(fakeStore(), "nope", NOW)).toBeNull();
  });
});
