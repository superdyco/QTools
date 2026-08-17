import { describe, expect, it } from "vitest";
import { createQrMatrix } from "./qr";

/**
 * These assert QR *structure*, not just "something was drawn".
 *
 * The prototype's QR was decorative — hashed noise with hand-drawn corners —
 * so it looked right and scanned as nothing. A snapshot would have happily
 * locked that in; checking the spec-mandated patterns would not.
 */

function dark(
  matrix: ReturnType<typeof createQrMatrix>,
  row: number,
  col: number,
): boolean {
  return matrix.cells[row * matrix.size + col];
}

const QUIET_ZONE = 4;

describe("createQrMatrix", () => {
  it("surrounds the symbol with a four-module quiet zone", () => {
    const matrix = createQrMatrix("https://example.com");

    for (let row = 0; row < QUIET_ZONE; row += 1) {
      for (let col = 0; col < matrix.size; col += 1) {
        expect(dark(matrix, row, col), `top row ${row}`).toBe(false);
        expect(dark(matrix, matrix.size - 1 - row, col), `bottom ${row}`).toBe(
          false,
        );
        expect(dark(matrix, col, row), `left col ${row}`).toBe(false);
        expect(dark(matrix, col, matrix.size - 1 - row), `right ${row}`).toBe(
          false,
        );
      }
    }
  });

  // A finder pattern is a 7x7 target: dark 3x3 core, light ring, dark border.
  // In Chebyshev distance from its centre, every ring is dark except d == 2.
  it.each([
    ["top-left", 0, 0],
    ["top-right", 0, 1],
    ["bottom-left", 1, 0],
  ])("places a finder pattern at %s", (_name, rowSide, colSide) => {
    const matrix = createQrMatrix("https://example.com");
    const inner = matrix.size - QUIET_ZONE * 2;
    const originRow = QUIET_ZONE + (rowSide === 0 ? 0 : inner - 7);
    const originCol = QUIET_ZONE + (colSide === 0 ? 0 : inner - 7);

    for (let row = 0; row < 7; row += 1) {
      for (let col = 0; col < 7; col += 1) {
        const distance = Math.max(Math.abs(row - 3), Math.abs(col - 3));
        expect(
          dark(matrix, originRow + row, originCol + col),
          `module ${row},${col}`,
        ).toBe(distance !== 2);
      }
    }
  });

  it("grows to a larger version as content grows", () => {
    const small = createQrMatrix("hi");
    const large = createQrMatrix("x".repeat(400));
    expect(large.size).toBeGreaterThan(small.size);
  });

  it("keeps the matrix square", () => {
    const matrix = createQrMatrix("https://example.com");
    expect(matrix.cells).toHaveLength(matrix.size * matrix.size);
  });

  it("throws once the payload exceeds the largest symbol", () => {
    // Version 40 at error-correction level M tops out well under 8000 chars.
    expect(() => createQrMatrix("x".repeat(8000))).toThrow();
  });
});
