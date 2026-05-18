import type { EntryCorner, Point } from '../../types';

/**
 * Bifilare Schnecke (Tichelmann).
 *
 * Beide Eintrittspunkte (VL und RL) liegen auf der Margin-Innenkante an der
 * gewünschten Wand, in einem Abstand von `pipeSpacing`. Die Anbindeleitung
 * vom HKV kann so an die Eintritte angedockt werden, ohne den Spiralpfad zu
 * kreuzen.
 *
 * `corner` bestimmt, an welchem Eck die Eintritte liegen.
 */
export function bifilarSpiralPath(
  width: number,
  length: number,
  margin: number,
  pipeSpacing: number,
  corner: EntryCorner = 'bl',
): {
  supplyPath: Point[]; // VL: von Eintritt zur Spiralmitte (vor U-Turn)
  returnPath: Point[]; // RL: von Spiralmitte (nach U-Turn) zum Austritt
  supplyEntry: Point;
  returnEntry: Point;
} {
  // Kanonisch: Eintritt unten-links ('bl'), CCW
  const m = margin;
  const s = pipeSpacing;
  const W = width;
  const L = length;

  const supplyRaw = spiralArmCCW(m, m, W - m, L - m, s);
  const returnRaw = spiralArmCCW(m + s, m + s, W - m - s, L - m - s, s);

  // VL: kanonische Supply-Bahn
  const supply: Point[] = [...supplyRaw];

  // RL: reversed return + Verlängerung zur Innenkante (y = L - m)
  const ret = returnRaw.slice().reverse();
  const lastRet = ret[ret.length - 1];
  // lastRet liegt bei (m + s, L - m - s) — wir verlängern senkrecht zur Wand
  ret.push({ x: lastRet.x, y: L - m });

  // U-Turn-Verbindung in der Spiralmitte: ohne diese Verbindung "fehlt" das
  // Stück zwischen Vor- und Rücklauf optisch. Der Mittelpunkt zwischen den
  // beiden Innersten gehört zu beiden Pfaden, sodass VL und RL bündig
  // aneinander anschließen.
  const supplyEnd = supply[supply.length - 1];
  const retStart = ret[0];
  const midpoint: Point = {
    x: (supplyEnd.x + retStart.x) / 2,
    y: (supplyEnd.y + retStart.y) / 2,
  };
  supply.push(midpoint);
  ret.unshift(midpoint);

  // Spiegele auf gewünschtes Eck
  const transform = cornerTransform(corner, W, L);
  const supplyT = supply.map(transform);
  const returnT = ret.map(transform);

  return {
    supplyPath: supplyT,
    returnPath: returnT,
    supplyEntry: supplyT[0],
    returnEntry: returnT[returnT.length - 1],
  };
}

/**
 * Spiralarm CCW nach innen, beginnend an unten-links der gegebenen Bounds.
 * Jede Windung schrumpft um 2·s, sodass der Partner-Arm dazwischen passt.
 */
function spiralArmCCW(
  left0: number,
  top0: number,
  right0: number,
  bottom0: number,
  s: number,
): Point[] {
  const path: Point[] = [];
  let left = left0;
  let top = top0;
  let right = right0;
  let bottom = bottom0;

  path.push({ x: left, y: bottom });

  for (let safety = 0; safety < 10000; safety++) {
    if (bottom - top <= 0) break;
    path.push({ x: left, y: top });
    if (right - left <= 0) break;
    path.push({ x: right, y: top });
    if (bottom - top <= 0) break;
    path.push({ x: right, y: bottom });
    if (right - left - 2 * s <= 0) break;
    path.push({ x: left + 2 * s, y: bottom });

    top += 2 * s;
    left += 2 * s;
    right -= 2 * s;
    bottom -= 2 * s;
  }

  return path;
}

/** Spiegelfunktion, die das kanonische 'bl' in das gewählte Eck überführt. */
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
