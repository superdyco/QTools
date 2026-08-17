import { describe, expect, it } from "vitest";
import { detectImage, detectText } from "./detect";
import { formatBytes } from "./format";
import { getToolBySlug } from "@/config/tools";

describe("detectText", () => {
  it("returns null for empty or whitespace-only input", () => {
    expect(detectText("")).toBeNull();
    expect(detectText("   \n\t ")).toBeNull();
  });

  describe("URL", () => {
    it.each([
      "https://example.com",
      "http://example.com/very/long/path?a=1&b=2",
      "HTTPS://EXAMPLE.COM",
      "https://example.com/#anchor",
    ])("detects %s", (input) => {
      expect(detectText(input)?.kind).toBe("url");
    });

    it("ignores surrounding whitespace", () => {
      expect(detectText("  https://example.com \n")?.kind).toBe("url");
    });

    it("does not match a URL with trailing prose, since \S+ forbids spaces", () => {
      expect(detectText("https://example.com and more")?.kind).toBe("text");
    });

    it("does not match a bare domain", () => {
      expect(detectText("example.com")?.kind).toBe("text");
    });

    it("leads with the short-url suggestion", () => {
      expect(detectText("https://example.com")?.actions[0]).toEqual({
        label: "縮短網址",
        toolSlug: "shorturl",
      });
    });
  });

  describe("JWT", () => {
    const jwt =
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

    it("detects a three-segment token", () => {
      expect(detectText(jwt)?.kind).toBe("jwt");
    });

    it("wins over the generic text branch", () => {
      expect(detectText("a.b.c")?.kind).toBe("jwt");
    });

    it("needs all three segments", () => {
      expect(detectText("a.b")?.kind).toBe("text");
    });

    it("says the work happens locally", () => {
      expect(detectText(jwt)?.hint).toBe("在瀏覽器本地解碼");
    });
  });

  describe("JSON", () => {
    it("detects an object", () => {
      expect(detectText('{"a":1}')?.kind).toBe("json");
    });

    it("detects an array", () => {
      expect(detectText("[1, 2, 3]")?.kind).toBe("json");
    });

    it("detects malformed JSON too, so the formatter can report why", () => {
      expect(detectText('{"a":')?.kind).toBe("json");
    });

    it("counts characters after trimming", () => {
      expect(detectText('  {"a":1}  ')?.hint).toBe("7 個字元");
    });
  });

  describe("Text", () => {
    it("is the fallback", () => {
      expect(detectText("你好，世界")?.kind).toBe("text");
    });

    it("counts characters after trimming", () => {
      expect(detectText("  hello  ")?.hint).toBe("5 個字元");
    });

    it("leads with Base64 encoding", () => {
      expect(detectText("hello")?.actions[0].label).toBe("Base64 編碼");
    });
  });
});

describe("detectImage", () => {
  it("reports the file name and a readable size", () => {
    const detection = detectImage({ name: "product-shot.jpg", size: 3355443 });
    expect(detection.kind).toBe("image");
    expect(detection.hint).toBe("product-shot.jpg · 3.2 MB");
  });

  it("leads with compression", () => {
    expect(detectImage({ name: "a.png", size: 1 }).actions[0]).toEqual({
      label: "壓縮",
      toolSlug: "compress",
    });
  });
});

describe("registry integrity", () => {
  const everyDetection = [
    detectText("https://example.com"),
    detectText("a.b.c"),
    detectText("{}"),
    detectText("hello"),
    detectImage({ name: "a.png", size: 1 }),
  ];

  it("only suggests tools that exist in the registry", () => {
    for (const detection of everyDetection) {
      for (const { label, toolSlug } of detection!.actions) {
        expect(getToolBySlug(toolSlug), `${label} -> ${toolSlug}`).toBeDefined();
      }
    }
  });
});

describe("formatBytes", () => {
  it.each([
    [512, "512 B"],
    [1024, "1 KB"],
    [430080, "420 KB"],
    [3355443, "3.2 MB"],
    [1073741824, "1.0 GB"],
  ])("formats %i as %s", (bytes, expected) => {
    expect(formatBytes(bytes)).toBe(expected);
  });

  it("guards against nonsense input", () => {
    expect(formatBytes(Number.NaN)).toBe("—");
    expect(formatBytes(-1)).toBe("—");
  });
});
