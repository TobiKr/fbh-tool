export type Point = { x: number; y: number };

export type PipeSize = '16x2' | '20x2';

export type LayoutMode = 'spiral' | 'meander';

export type WallSide = 'north' | 'south' | 'east' | 'west';

export type RoomInput = {
  /** mm */
  width: number;
  /** mm */
  length: number;
  /** mm - distance from wall */
  edgeMargin: number;
  /** mm - center-to-center pipe spacing */
  pipeSpacing: number;
  pipeSize: PipeSize;
  layout: LayoutMode;
  /** Manifold (HKV) position */
  manifold: {
    side: WallSide;
    /** mm - offset along the wall from its start (CCW: N=W-to-E, E=N-to-S, S=E-to-W, W=S-to-N) */
    offset: number;
    /** mm - distance from wall outward (i.e., outside the room) */
    distance: number;
  };
  /** W - informational only in v1 */
  heatLoad?: number;
  label?: string;
  /** m - target circuit length; if undefined, defaults from pipe size (90/150) */
  targetLengthM?: number;
};

export type LayoutResult = {
  /** Supply path (VL), from manifold pin to U-turn midpoint, in mm */
  supplyPath: Point[];
  /** Return path (RL), from U-turn midpoint to manifold pin, in mm */
  returnPath: Point[];
  /** Length of the active pipe inside the room (without leaders), in mm */
  activeLengthMm: number;
  /** Length of leaders (manifold to spiral entries), in mm */
  leaderLengthMm: number;
  /** Total = active + leader, in mm */
  totalLengthMm: number;
  /** Water volume in liters */
  waterVolumeL: number;
  /** Warnings/notes generated during layout */
  notes: string[];
};

export type EntryCorner = 'tl' | 'tr' | 'bl' | 'br';
