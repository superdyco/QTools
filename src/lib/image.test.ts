import { describe, expect, it } from "vitest";
import { outputFilename } from "./image";

describe("outputFilename", () => {
  it("swaps the extension for the chosen format", () => {
    expect(outputFilename("photo.jpg", "WebP")).toBe("photo.webp");
    expect(outputFilename("photo.jpeg", "JPEG")).toBe("photo.jpg");
    expect(outputFilename("shot.PNG", "AVIF")).toBe("shot.avif");
  });

  it("only strips the final extension", () => {
    expect(outputFilename("my.photo.v2.png", "WebP")).toBe("my.photo.v2.webp");
  });

  it("copes with a name that has no extension", () => {
    expect(outputFilename("screenshot", "PNG")).toBe("screenshot.png");
  });

  it("falls back to a generic name for a dotfile", () => {
    expect(outputFilename(".jpg", "WebP")).toBe("image.webp");
  });
});
