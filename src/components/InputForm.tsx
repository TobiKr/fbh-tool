import type { RoomInput, WallSide } from '../types';
import { VA_STUFEN_CM, ZIELKREISLAENGE_M } from '../lib/flow30';

type Props = {
  value: RoomInput;
  onChange: (next: RoomInput) => void;
};

export function InputForm({ value, onChange }: Props) {
  const set = <K extends keyof RoomInput>(k: K, v: RoomInput[K]) =>
    onChange({ ...value, [k]: v });
  const setManifold = (m: Partial<RoomInput['manifold']>) =>
    onChange({ ...value, manifold: { ...value.manifold, ...m } });

  return (
    <div className="space-y-4 text-sm">
      <Group title="Raum">
        <Field label="Bezeichnung">
          <input
            type="text"
            value={value.label ?? ''}
            onChange={(e) => set('label', e.target.value)}
            className={inputCls}
            placeholder="z. B. Büro"
          />
        </Field>
        <Field label="Breite (mm)">
          <input
            type="number"
            value={value.width}
            min={500}
            step={50}
            onChange={(e) => set('width', Number(e.target.value))}
            className={inputCls}
          />
        </Field>
        <Field label="Länge (mm)">
          <input
            type="number"
            value={value.length}
            min={500}
            step={50}
            onChange={(e) => set('length', Number(e.target.value))}
            className={inputCls}
          />
        </Field>
        <Field label="Randabstand (mm)">
          <input
            type="number"
            value={value.edgeMargin}
            min={0}
            step={10}
            onChange={(e) => set('edgeMargin', Number(e.target.value))}
            className={inputCls}
          />
        </Field>
      </Group>

      <Group title="Verlegung">
        <Field label="Verlegeart">
          <select
            value={value.layout}
            onChange={(e) => set('layout', e.target.value as RoomInput['layout'])}
            className={inputCls}
          >
            <option value="spiral">Bifilare Schnecke (flow30)</option>
            <option value="meander">Mäander</option>
          </select>
        </Field>
        <Field label="Verlegeabstand (cm)">
          <select
            value={value.pipeSpacing / 10}
            onChange={(e) => set('pipeSpacing', Number(e.target.value) * 10)}
            className={inputCls}
          >
            {VA_STUFEN_CM.map((cm) => (
              <option key={cm} value={cm}>
                VA{cm} – {cm} cm
              </option>
            ))}
          </select>
        </Field>
        <Field label="Rohr">
          <select
            value={value.pipeSize}
            onChange={(e) => set('pipeSize', e.target.value as RoomInput['pipeSize'])}
            className={inputCls}
          >
            <option value="16x2">16 × 2 (Ziel 90 m)</option>
            <option value="20x2">20 × 2 (Ziel 150 m)</option>
          </select>
        </Field>
        <Field label="Heizlast (W)">
          <input
            type="number"
            value={value.heatLoad ?? 0}
            min={0}
            step={10}
            onChange={(e) => set('heatLoad', Number(e.target.value))}
            className={inputCls}
          />
        </Field>
        <Field label="Zielkreislänge (m)">
          <input
            type="number"
            value={value.targetLengthM ?? ZIELKREISLAENGE_M[value.pipeSize]}
            min={10}
            step={5}
            onChange={(e) => set('targetLengthM', Number(e.target.value))}
            className={inputCls}
          />
        </Field>
      </Group>

      <Group title="HKV-Position">
        <Field label="Wand">
          <select
            value={value.manifold.side}
            onChange={(e) => setManifold({ side: e.target.value as WallSide })}
            className={inputCls}
          >
            <option value="south">Süd (unten)</option>
            <option value="north">Nord (oben)</option>
            <option value="west">West (links)</option>
            <option value="east">Ost (rechts)</option>
          </select>
        </Field>
        <Field label="Offset entlang Wand (mm)">
          <input
            type="number"
            value={value.manifold.offset}
            min={0}
            step={50}
            onChange={(e) => setManifold({ offset: Number(e.target.value) })}
            className={inputCls}
          />
        </Field>
        <Field label="Abstand zur Wand (mm)">
          <input
            type="number"
            value={value.manifold.distance}
            min={0}
            step={50}
            onChange={(e) => setManifold({ distance: Number(e.target.value) })}
            className={inputCls}
          />
        </Field>
      </Group>
    </div>
  );
}

const inputCls =
  'w-full rounded border border-slate-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400';

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border border-slate-200 rounded p-3 bg-white">
      <legend className="px-2 text-xs font-semibold text-slate-600 uppercase tracking-wide">
        {title}
      </legend>
      <div className="space-y-2 mt-1">{children}</div>
    </fieldset>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid grid-cols-[140px_1fr] items-center gap-2">
      <span className="text-slate-600">{label}</span>
      {children}
    </label>
  );
}
