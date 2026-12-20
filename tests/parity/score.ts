export type Score = { meanAbs: number; badFraction: number; pass: boolean };

const MEAN_LIMIT = 0.5;
const BAD_DELTA = 8;
const BAD_FRACTION_LIMIT = 0.005;

/** Scores two RGBA pixel buffers of the same size. */
export function scorePixels(a: Uint8Array, b: Uint8Array, width: number, height: number): Score {
  const pixels = width * height;
  if (pixels === 0) return { meanAbs: 0, badFraction: 0, pass: true };
  const length = pixels * 4;
  if (a.length < length || b.length < length) {
    throw new RangeError(`pixel buffers need ${length} bytes for ${width}x${height}`);
  }
  let sum = 0;
  let bad = 0;
  for (let i = 0; i < length; i += 4) {
    const dr = Math.abs(a[i]! - b[i]!);
    const dg = Math.abs(a[i + 1]! - b[i + 1]!);
    const db = Math.abs(a[i + 2]! - b[i + 2]!);
    sum += dr + dg + db;
    if (dr > BAD_DELTA || dg > BAD_DELTA || db > BAD_DELTA) bad++;
  }
  const meanAbs = sum / (pixels * 3);
  const badFraction = bad / pixels;
  return { meanAbs, badFraction, pass: meanAbs <= MEAN_LIMIT && badFraction <= BAD_FRACTION_LIMIT };
}
