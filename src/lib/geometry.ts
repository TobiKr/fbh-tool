import type { Point } from '../types';

/** Summed straight-line length of a polyline. */
export function polylineLength(points: Point[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  return len;
}

/** Build an SVG `d` attribute from a polyline (straight segments). */
export function toSvgPath(points: Point[]): string {
  if (points.length === 0) return '';
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(' ');
}

/**
 * SVG path with rounded corners at every interior vertex.
 *
 * Each 90°-style corner is replaced by a tangential arc of the given `radius`.
 * If the adjacent segments are too short to fit the radius, it is reduced to
 * fit (half the shortest adjacent segment). 180° reversals are handled by
 * keeping the original sharp point (a true U-turn needs a different model).
 */
export function roundedPolylineSvg(points: Point[], radius: number): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M${fmt(points[0].x)},${fmt(points[0].y)}`;

  let d = `M${fmt(points[0].x)},${fmt(points[0].y)}`;

  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const cur = points[i];
    const next = points[i + 1];

    const inLen = Math.hypot(cur.x - prev.x, cur.y - prev.y);
    const outLen = Math.hypot(next.x - cur.x, next.y - cur.y);
    if (inLen === 0 || outLen === 0) {
      d += ` L${fmt(cur.x)},${fmt(cur.y)}`;
      continue;
    }

    // Unit vectors
    const inUx = (cur.x - prev.x) / inLen;
    const inUy = (cur.y - prev.y) / inLen;
    const outUx = (next.x - cur.x) / outLen;
    const outUy = (next.y - cur.y) / outLen;

    // Collinear: nothing to round
    const dot = inUx * outUx + inUy * outUy;
    if (dot > 0.9999) {
      // straight through
      continue;
    }
    if (dot < -0.9999) {
      // 180° reversal — no smooth arc fits, draw sharp
      d += ` L${fmt(cur.x)},${fmt(cur.y)}`;
      continue;
    }

    const r = Math.min(radius, inLen / 2, outLen / 2);
    if (r < 0.5) {
      d += ` L${fmt(cur.x)},${fmt(cur.y)}`;
      continue;
    }

    const arcStart = { x: cur.x - r * inUx, y: cur.y - r * inUy };
    const arcEnd = { x: cur.x + r * outUx, y: cur.y + r * outUy };

    // Sweep flag: cross product determines direction
    // In SVG (y-down), cross > 0 means clockwise (right) turn → sweep = 1
    const cross = inUx * outUy - inUy * outUx;
    const sweep = cross > 0 ? 1 : 0;

    d += ` L${fmt(arcStart.x)},${fmt(arcStart.y)}`;
    d += ` A${fmt(r)},${fmt(r)} 0 0 ${sweep} ${fmt(arcEnd.x)},${fmt(arcEnd.y)}`;
  }

  const last = points[points.length - 1];
  d += ` L${fmt(last.x)},${fmt(last.y)}`;
  return d;
}

/**
 * Polyline length when every interior corner is replaced by a tangential arc
 * of `radius` (limited by adjacent segment lengths). This reflects the real
 * pipe length after rounding.
 */
export function roundedPolylineLength(points: Point[], radius: number): number {
  if (points.length < 2) return 0;

  // Per-corner effective radius and arc angle
  const cornerR: number[] = new Array(points.length).fill(0); // index 1..N-2
  const cornerArc: number[] = new Array(points.length).fill(0);

  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const cur = points[i];
    const next = points[i + 1];
    const inLen = Math.hypot(cur.x - prev.x, cur.y - prev.y);
    const outLen = Math.hypot(next.x - cur.x, next.y - cur.y);
    if (inLen === 0 || outLen === 0) continue;

    const inUx = (cur.x - prev.x) / inLen;
    const inUy = (cur.y - prev.y) / inLen;
    const outUx = (next.x - cur.x) / outLen;
    const outUy = (next.y - cur.y) / outLen;
    const dot = Math.max(-1, Math.min(1, inUx * outUx + inUy * outUy));
    const turnAngle = Math.acos(dot); // 0 for straight, π for full reversal

    if (turnAngle < 1e-6 || turnAngle > Math.PI - 1e-6) {
      // straight or U-turn: no rounded arc accounted for
      continue;
    }

    const r = Math.min(radius, inLen / 2, outLen / 2);
    cornerR[i] = r;
    cornerArc[i] = r * turnAngle;
  }

  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const cur = points[i];
    let seg = Math.hypot(cur.x - prev.x, cur.y - prev.y);
    // subtract radius removed at each end
    if (i - 1 > 0) seg -= cornerR[i - 1];
    if (i < points.length - 1) seg -= cornerR[i];
    total += Math.max(0, seg);
    if (i < points.length - 1) total += cornerArc[i];
  }
  return total;
}

function fmt(n: number) {
  return n.toFixed(2);
}
