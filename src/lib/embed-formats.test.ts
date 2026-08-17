import { describe, expect, it } from "vitest";
import { buildEmbedFormats } from "./embed-formats";

const URL = "https://cdn.example.com/i/abc.webp";

describe("buildEmbedFormats", () => {
  it("offers the four formats in the prototype's order", () => {
    expect(buildEmbedFormats(URL).map((entry) => entry.label)).toEqual([
      "Direct URL",
      "Markdown",
      "HTML",
      "BBCode",
    ]);
  });

  it("builds each wrapper around the URL", () => {
    const formats = buildEmbedFormats(URL);
    expect(formats[0].value).toBe(URL);
    expect(formats[1].value).toBe(`![](${URL})`);
    expect(formats[2].value).toBe(`<img src="${URL}" alt="" />`);
    expect(formats[3].value).toBe(`[img]${URL}[/img]`);
  });

  it("escapes a double quote so it cannot break out of the img tag", () => {
    const hostile = 'https://x.test/a".webp';
    const html = buildEmbedFormats(hostile).find(
      (entry) => entry.label === "HTML",
    );
    expect(html?.value).toBe('<img src="https://x.test/a&quot;.webp" alt="" />');
  });

  it("uses the alt text when given one", () => {
    const formats = buildEmbedFormats(URL, "封面");
    expect(formats[1].value).toBe(`![封面](${URL})`);
    expect(formats[2].value).toContain('alt="封面"');
  });
});
