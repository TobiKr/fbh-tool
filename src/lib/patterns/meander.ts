import type { EntryCorner, Point } from '../../types';

/**
 * Mäander mit Bahnen senkrecht zur HKV-Wand, sodass beide Eintritte (VL und RL)
 * auf der Margin-Innenkante der HKV-Wand liegen. Die Bahnenanzahl wird auf gerade
 * abgerundet, damit Anfang und Ende auf derselben Wand austreten.
 *
 * `corner` gibt das Eintritts-Eck an (Ecke der HKV-Wand, von der aus mäandert wird).
 */
export function meanderPath(
  width: number,
  length: number,
  margin: number,
  pipeSpacing: number,
  corner: EntryCorner = 'bl',
): {
  supplyPath: Point[];
  returnPath: Point[];
  supplyEntry: Point;
  returnEntry: Point;
} {
  const m = margin;
  const s = pipeSpacing;
  const W = width;
  const L = length;

  // Kanonisch: HKV unten ('bl' oder 'br'), Bahnen vertikal
  // Eintritt am 'bl' Eck (m, L-m), mäandert nach rechts
  const isBottom = corner === 'bl' || corner === 'br';

  // Bahnenanzahl entlang der Achse parallel zur HKV-Wand
  const availableSpan = isBottom ? W - 2 * m : L - 2 * m;
  let nBahnen = Math.floor(availableSpan / s) + 1;
  if (nBahnen % 2 === 1) nBahnen -= 1; // auf gerade abrunden
  if (nBahnen < 2) nBahnen = 2;

  const path: Point[] = [];

  if (isBottom) {
    // Bahnen vertikal, Eintritt am 'bl' Eck
    const xL = m;
    const yT = m;
    const yB = L - m;
    for (let k = 0; k < nBahnen; k++) {
      const x = xL + k * s;
      if (x > W - m) break;
      // k gerade: hoch (von yB zu yT). k ungerade: runter (von yT zu yB).
      if (k % 2 === 0) {
        path.push({ x, y: yB });
        path.push({ x, y: yT });
      } else {
        path.push({ x, y: yT });
        path.push({ x, y: yB });
      }
    }
  } else {
    // Bahnen horizontal, Eintritt am oberen Eck
    const xL = m;
    const xR = W - m;
    const yT = m;
    for (let k = 0; k < nBahnen; k++) {
      const y = yT + k * s;
      if (y > L - m) break;
      if (k % 2 === 0) {
        path.push({ x: xL, y });
        path.push({ x: xR, y });
      } else {
        path.push({ x: xR, y });
        path.push({ x: xL, y });
      }
    }
  }

  // Splitte in supply und return (Mitte des Mäanders)
  const mid = Math.floor(path.length / 2);
  const supplyRaw = path.slice(0, mid + 1);
  const returnRaw = path.slice(mid);

  // Spiegele für anderes Eck (rechts oder oben)
  const transform = cornerTransform(corner, W, L);
  const supplyT = supplyRaw.map(transform);
  const returnT = returnRaw.map(transform);

  return {
    supplyPath: supplyT,
    returnPath: returnT,
    supplyEntry: supplyT[0],
    returnEntry: returnT[returnT.length - 1],
  };
}

function cornerTransform(corner: EntryCorner, W: number, L: number): (p: Point) => Point {
  switch (corner) {
    case 'bl':
      return (p) => p;
    case 'br':
      return (p) => ({ x: W - p.x, y: p.y });
    case 'tl':
      return (p) => ({ x: p.x, y: L - p.y });
    case 'tr':
      return (p) => ({ x: W - p.x, y: L - p.y });
  }
}
