import type { EntryCorner, LayoutResult, Point, RoomInput, WallSide } from '../types';
import { bifilarSpiralPath } from './patterns/spiral';
import { meanderPath } from './patterns/meander';
import { roundedPolylineLength } from './geometry';
import { minBendRadiusMm, waterVolumeL, ZIELKREISLAENGE_M } from './flow30';

/** Default target circuit length from pipe size; user can override. */
export function effectiveTargetM(room: RoomInput): number {
  return room.targetLengthM ?? ZIELKREISLAENGE_M[room.pipeSize];
}

/** Convert manifold (side + offset along wall + distance from wall) to absolute (x,y) in mm. */
export function manifoldPoint(room: RoomInput): Point {
  const { width: W, length: L } = room;
  const { side, offset, distance } = room.manifold;
  switch (side) {
    case 'north':
      return { x: clamp(offset, 0, W), y: -distance };
    case 'south':
      return { x: clamp(offset, 0, W), y: L + distance };
    case 'west':
      return { x: -distance, y: clamp(offset, 0, L) };
    case 'east':
      return { x: W + distance, y: clamp(offset, 0, L) };
  }
}

/** Pick the spiral/meander entry corner closest to the manifold. */
export function pickEntryCorner(room: RoomInput): EntryCorner {
  const { side, offset } = room.manifold;
  const { width: W, length: L } = room;
  switch (side) {
    case 'south':
      return offset < W / 2 ? 'bl' : 'br';
    case 'north':
      return offset < W / 2 ? 'tl' : 'tr';
    case 'west':
      return offset < L / 2 ? 'tl' : 'bl';
    case 'east':
      return offset < L / 2 ? 'tr' : 'br';
  }
}

/** Compute the full layout including leaders, length, and warnings. */
export function computeLayout(room: RoomInput): LayoutResult {
  const notes: string[] = [];

  const corner = pickEntryCorner(room);
  const wall = room.manifold.side;

  const pattern =
    room.layout === 'spiral'
      ? bifilarSpiralPath(room.width, room.length, room.edgeMargin, room.pipeSpacing, corner)
      : meanderPath(room.width, room.length, room.edgeMargin, room.pipeSpacing, corner);

  if (pattern.supplyPath.length < 2) {
    notes.push(
      'Verlegung nicht möglich: Verlegeabstand zu groß für den Raum oder Randabstand zu groß.',
    );
    return {
      supplyPath: [],
      returnPath: [],
      activeLengthMm: 0,
      leaderLengthMm: 0,
      totalLengthMm: 0,
      waterVolumeL: 0,
      notes,
    };
  }

  const manifold = manifoldPoint(room);

  // Build leaders that route through the wall's margin band, avoiding
  // crossing the spiral/meander pipes.
  const supplyLeader = buildLeaderToEntry(
    manifold,
    pattern.supplyEntry,
    wall,
    room.edgeMargin,
    'vl',
    room.width,
    room.length,
  );
  const returnLeader = buildLeaderFromEntry(
    pattern.returnEntry,
    manifold,
    wall,
    room.edgeMargin,
    'rl',
    room.width,
    room.length,
  );

  // VL = supplyLeader + supplyPath (skip duplicated entry point)
  const fullSupply = [...supplyLeader, ...pattern.supplyPath.slice(1)];
  // RL = returnPath + returnLeader (skip duplicated entry point)
  const fullReturn = [...pattern.returnPath, ...returnLeader.slice(1)];

  const r = minBendRadiusMm(room.pipeSize);
  const activeLengthMm =
    roundedPolylineLength(pattern.supplyPath, r) +
    roundedPolylineLength(pattern.returnPath, r);
  const leaderLengthMm =
    roundedPolylineLength(supplyLeader, r) + roundedPolylineLength(returnLeader, r);
  const totalLengthMm = activeLengthMm + leaderLengthMm;
  const totalLengthM = totalLengthMm / 1000;
  const volL = waterVolumeL(totalLengthM, room.pipeSize);

  return {
    supplyPath: fullSupply,
    returnPath: fullReturn,
    activeLengthMm,
    leaderLengthMm,
    totalLengthMm,
    waterVolumeL: volL,
    notes,
  };
}

/** Build a leader from manifold pin to spiral entry, routed through the margin band. */
function buildLeaderToEntry(
  manifold: Point,
  entry: Point,
  wall: WallSide,
  m: number,
  arm: 'vl' | 'rl',
  W: number,
  L: number,
): Point[] {
  // VL routed at 3/4 of margin (nearer to inner edge), RL at 1/4 (nearer to wall),
  // so the two leaders run visually parallel in the margin band.
  const frac = arm === 'vl' ? 0.75 : 0.25;
  switch (wall) {
    case 'south': {
      const yLine = L - m + (1 - frac) * m; // VL: L-3m/4, RL: L-m/4
      return [manifold, { x: manifold.x, y: yLine }, { x: entry.x, y: yLine }, entry];
    }
    case 'north': {
      const yLine = m - (1 - frac) * m; // VL: 3m/4, RL: m/4
      return [manifold, { x: manifold.x, y: yLine }, { x: entry.x, y: yLine }, entry];
    }
    case 'west': {
      const xLine = m - (1 - frac) * m;
      return [manifold, { x: xLine, y: manifold.y }, { x: xLine, y: entry.y }, entry];
    }
    case 'east': {
      const xLine = W - m + (1 - frac) * m;
      return [manifold, { x: xLine, y: manifold.y }, { x: xLine, y: entry.y }, entry];
    }
  }
}

function buildLeaderFromEntry(
  entry: Point,
  manifold: Point,
  wall: WallSide,
  m: number,
  arm: 'vl' | 'rl',
  W: number,
  L: number,
): Point[] {
  return buildLeaderToEntry(manifold, entry, wall, m, arm, W, L).slice().reverse();
}

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

export function wallLabel(side: WallSide): string {
  return { north: 'Nord', south: 'Süd', east: 'Ost', west: 'West' }[side];
}
