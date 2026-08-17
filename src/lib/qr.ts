import QRCode from "qrcode";

export interface QrMatrix {
  /** Modules per side, including the quiet zone we add ourselves. */
  size: number;
  /** Row-major, true = dark module. */
  cells: boolean[];
}

/** Blank margin around the symbol, in modules. Four is the spec minimum. */
const QUIET_ZONE = 4;

/**
 * Encodes text into a QR matrix.
 *
 * The prototype drew a decorative 25x25 grid of hashed noise with hand-placed
 * finder patterns — it was never scannable. This produces a real symbol; we
 * still draw it ourselves so the rendering matches the prototype's look.
 */
export function createQrMatrix(text: string): QrMatrix {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const inner = qr.modules.size;
  const size = inner + QUIET_ZONE * 2;
  const cells: boolean[] = new Array(size * size).fill(false);

  for (let row = 0; row < inner; row += 1) {
    for (let col = 0; col < inner; col += 1) {
      if (qr.modules.get(row, col)) {
        cells[(row + QUIET_ZONE) * size + (col + QUIET_ZONE)] = true;
      }
    }
  }

  return { size, cells };
}

/** Renders the matrix to a PNG blob at roughly `pixels` per side. */
export async function qrToPngBlob(
  matrix: QrMatrix,
  pixels = 1024,
): Promise<Blob> {
  const scale = Math.max(1, Math.floor(pixels / matrix.size));
  const side = matrix.size * scale;

  const canvas = document.createElement("canvas");
  canvas.width = side;
  canvas.height = side;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("無法建立畫布");

  // Always black on white: a QR code must stay high-contrast regardless of
  // the app's theme.
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, side, side);
  ctx.fillStyle = "#000000";
  for (let row = 0; row < matrix.size; row += 1) {
    for (let col = 0; col < matrix.size; col += 1) {
      if (matrix.cells[row * matrix.size + col]) {
        ctx.fillRect(col * scale, row * scale, scale, scale);
      }
    }
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("無法產生 PNG"))),
      "image/png",
    );
  });
}
