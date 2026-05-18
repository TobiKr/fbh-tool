import type { LayoutResult, RoomInput } from '../types';
import { lengthStatus } from '../lib/flow30';
import { effectiveTargetM } from '../lib/layout';

type Props = {
  room: RoomInput;
  result: LayoutResult;
};

export function ResultsPanel({ room, result }: Props) {
  const targetM = effectiveTargetM(room);
  const isCustomTarget = room.targetLengthM != null;
  const totalM = result.totalLengthMm / 1000;
  const activeM = result.activeLengthMm / 1000;
  const leaderM = result.leaderLengthMm / 1000;
  const areaM2 = (room.width * room.length) / 1_000_000;
  const status = lengthStatus(totalM, targetM);

  return (
    <div className="space-y-3 text-sm">
      <div className="rounded border border-slate-200 bg-white">
        <Header>Stückliste</Header>
        <Body>
          <Row label="Heizfläche">{areaM2.toFixed(2)} m²</Row>
          <Row label="Aktives Rohr">{activeM.toFixed(1)} m</Row>
          <Row label="Anbindeleitung">{leaderM.toFixed(1)} m</Row>
          <Row label="Gesamtrohr">
            <span className="font-semibold">{totalM.toFixed(1)} m</span>
          </Row>
          <Row label="Wasserinhalt">{result.waterVolumeL.toFixed(2)} l</Row>
          {room.heatLoad != null && room.heatLoad > 0 && (
            <Row label="Heizlast">{room.heatLoad} W</Row>
          )}
        </Body>
      </div>

      <div className="rounded border border-slate-200 bg-white">
        <Header>Kreislänge vs. Ziel</Header>
        <Body>
          <Row label="Zielkreislänge">
            {targetM} m {isCustomTarget ? '(eigene Vorgabe)' : `(${room.pipeSize})`}
          </Row>
          <Row label="Differenz">
            <span className={statusTextClass(status)}>
              {(totalM - targetM >= 0 ? '+' : '') + (totalM - targetM).toFixed(1)} m
            </span>
          </Row>
          <div className="flex items-center gap-2 pt-2">
            <Dot status={status} />
            <span className="text-slate-600">{statusLabel(status)}</span>
          </div>
        </Body>
      </div>

      {result.notes.length > 0 && (
        <div className="rounded border border-amber-300 bg-amber-50 p-3">
          <div className="font-semibold text-amber-800 mb-1">Hinweise</div>
          <ul className="list-disc list-inside text-amber-900 space-y-1">
            {result.notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Header({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-3 py-2 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wide">
      {children}
    </div>
  );
}

function Body({ children }: { children: React.ReactNode }) {
  return <div className="p-3 space-y-1.5">{children}</div>;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-slate-600">{label}</span>
      <span className="text-slate-900 tabular-nums">{children}</span>
    </div>
  );
}

function Dot({ status }: { status: 'green' | 'yellow' | 'red' }) {
  const cls =
    status === 'green'
      ? 'bg-emerald-500'
      : status === 'yellow'
        ? 'bg-amber-400'
        : 'bg-rose-500';
  return <span className={`inline-block w-3 h-3 rounded-full ${cls}`} />;
}

function statusTextClass(s: 'green' | 'yellow' | 'red') {
  return s === 'green' ? 'text-emerald-700' : s === 'yellow' ? 'text-amber-700' : 'text-rose-700';
}

function statusLabel(s: 'green' | 'yellow' | 'red') {
  return s === 'green'
    ? 'Im Zielbereich (±5 m)'
    : s === 'yellow'
      ? 'Knapp am Ziel (±10 m)'
      : 'Außerhalb Zielbereich';
}
