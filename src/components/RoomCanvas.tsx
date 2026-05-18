import { useRef } from 'react';
import type { LayoutResult, RoomInput, WallSide } from '../types';
import { manifoldPoint } from '../lib/layout';
import { minBendRadiusMm } from '../lib/flow30';
import { roundedPolylineSvg } from '../lib/geometry';

type Props = {
  room: RoomInput;
  result: LayoutResult;
  onManifoldChange?: (next: RoomInput['manifold']) => void;
};

const GRID_MM = 100;
const PADDING_MM = 800;

export function RoomCanvas({ room, result, onManifoldChange }: Props) {
  const W = room.width;
  const L = room.length;

  const viewMinX = -PADDING_MM;
  const viewMinY = -PADDING_MM;
  const viewW = W + 2 * PADDING_MM;
  const viewH = L + 2 * PADDING_MM;

  const mp = manifoldPoint(room);
  const pipeStroke = 16;

  const bendR = minBendRadiusMm(room.pipeSize);
  const supplyD = roundedPolylineSvg(result.supplyPath, bendR);
  const returnD = roundedPolylineSvg(result.returnPath, bendR);

  const ax = room.edgeMargin;
  const ay = room.edgeMargin;
  const aw = W - 2 * room.edgeMargin;
  const ah = L - 2 * room.edgeMargin;

  const svgRef = useRef<SVGSVGElement | null>(null);

  // Drag handler for manifold
  const dragging = useRef(false);

  function svgPointFromEvent(e: React.PointerEvent): { x: number; y: number } | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const inv = ctm.inverse();
    const p = pt.matrixTransform(inv);
    return { x: p.x, y: p.y };
  }

  function handlePointerDown(e: React.PointerEvent) {
    if (!onManifoldChange) return;
    dragging.current = true;
    (e.target as Element).setPointerCapture(e.pointerId);
    e.stopPropagation();
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!dragging.current || !onManifoldChange) return;
    const p = svgPointFromEvent(e);
    if (!p) return;
    const updated = snapManifoldToWall(p, W, L);
    onManifoldChange(updated);
  }

  function handlePointerUp(e: React.PointerEvent) {
    if (!dragging.current) return;
    dragging.current = false;
    (e.target as Element).releasePointerCapture(e.pointerId);
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`${viewMinX} ${viewMinY} ${viewW} ${viewH}`}
      className="w-full h-full bg-white touch-none"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern id="grid" width={GRID_MM} height={GRID_MM} patternUnits="userSpaceOnUse">
          <path d={`M ${GRID_MM} 0 L 0 0 0 ${GRID_MM}`} fill="none" stroke="#e5e7eb" strokeWidth={2} />
        </pattern>
        <pattern id="grid-major" width={GRID_MM * 10} height={GRID_MM * 10} patternUnits="userSpaceOnUse">
          <path d={`M ${GRID_MM * 10} 0 L 0 0 0 ${GRID_MM * 10}`} fill="none" stroke="#cbd5e1" strokeWidth={4} />
        </pattern>
      </defs>

      <rect x={viewMinX} y={viewMinY} width={viewW} height={viewH} fill="url(#grid)" />
      <rect x={viewMinX} y={viewMinY} width={viewW} height={viewH} fill="url(#grid-major)" />

      {/* Room outline */}
      <rect x={0} y={0} width={W} height={L} fill="#fefce8" stroke="#78716c" strokeWidth={20} />

      {/* Active area (inside margin) */}
      <rect
        x={ax}
        y={ay}
        width={aw}
        height={ah}
        fill="none"
        stroke="#fbbf24"
        strokeWidth={4}
        strokeDasharray="40 40"
      />

      {/* Return (RL) blue */}
      {returnD && (
        <path
          d={returnD}
          fill="none"
          stroke="#2563eb"
          strokeOpacity={0.95}
          strokeWidth={pipeStroke}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {/* Supply (VL) red */}
      {supplyD && (
        <path
          d={supplyD}
          fill="none"
          stroke="#dc2626"
          strokeOpacity={0.95}
          strokeWidth={pipeStroke}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}

      {/* Dimension labels */}
      <DimensionsLabels W={W} L={L} />

      {/* Manifold (interactive) */}
      <ManifoldSymbol
        x={mp.x}
        y={mp.y}
        side={room.manifold.side}
        draggable={!!onManifoldChange}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      />
    </svg>
  );
}

function ManifoldSymbol({
  x,
  y,
  side,
  draggable,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: {
  x: number;
  y: number;
  side: WallSide;
  draggable: boolean;
  onPointerDown: (e: React.PointerEvent) => void;
  onPointerMove: (e: React.PointerEvent) => void;
  onPointerUp: (e: React.PointerEvent) => void;
}) {
  // Orient the manifold rectangle along the wall
  const horizontal = side === 'north' || side === 'south';
  const long = 480;
  const short = 240;
  const w = horizontal ? long : short;
  const h = horizontal ? short : long;
  return (
    <g
      style={{ cursor: draggable ? 'grab' : 'default' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        fill="#1e293b"
        stroke="#0f172a"
        strokeWidth={6}
        rx={20}
      />
      <text
        x={x}
        y={y + 60}
        textAnchor="middle"
        fontSize={180}
        fill="white"
        fontWeight="bold"
        pointerEvents="none"
      >
        HKV
      </text>
    </g>
  );
}

function DimensionsLabels({ W, L }: { W: number; L: number }) {
  return (
    <g pointerEvents="none">
      <text x={W / 2} y={L + 400} textAnchor="middle" fontSize={180} fill="#475569" fontWeight="500">
        {(W / 1000).toFixed(2)} m
      </text>
      <text
        x={W + 400}
        y={L / 2}
        textAnchor="middle"
        fontSize={180}
        fill="#475569"
        fontWeight="500"
        transform={`rotate(90 ${W + 400} ${L / 2})`}
      >
        {(L / 1000).toFixed(2)} m
      </text>
    </g>
  );
}

/** Given a point in SVG coords, snap it to the nearest wall and return manifold params. */
function snapManifoldToWall(
  p: { x: number; y: number },
  W: number,
  L: number,
): { side: WallSide; offset: number; distance: number } {
  // Distance to each wall (in mm, signed for outside positive)
  const candidates: Array<{ side: WallSide; offset: number; distance: number; rank: number }> = [
    { side: 'north', offset: clamp(p.x, 0, W), distance: Math.max(50, -p.y), rank: Math.abs(p.y) + Math.abs(clamp(p.x, 0, W) - p.x) },
    { side: 'south', offset: clamp(p.x, 0, W), distance: Math.max(50, p.y - L), rank: Math.abs(p.y - L) + Math.abs(clamp(p.x, 0, W) - p.x) },
    { side: 'west', offset: clamp(p.y, 0, L), distance: Math.max(50, -p.x), rank: Math.abs(p.x) + Math.abs(clamp(p.y, 0, L) - p.y) },
    { side: 'east', offset: clamp(p.y, 0, L), distance: Math.max(50, p.x - W), rank: Math.abs(p.x - W) + Math.abs(clamp(p.y, 0, L) - p.y) },
  ];
  candidates.sort((a, b) => a.rank - b.rank);
  const best = candidates[0];
  return { side: best.side, offset: best.offset, distance: Math.min(best.distance, 600) };
}

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}
