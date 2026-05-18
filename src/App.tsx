import { useMemo, useState } from 'react';
import type { RoomInput } from './types';
import { InputForm } from './components/InputForm';
import { RoomCanvas } from './components/RoomCanvas';
import { ResultsPanel } from './components/ResultsPanel';
import { computeLayout } from './lib/layout';

const DEFAULT_ROOM: RoomInput = {
  width: 4000,
  length: 5000,
  edgeMargin: 100,
  pipeSpacing: 150,
  pipeSize: '16x2',
  layout: 'spiral',
  manifold: { side: 'south', offset: 2000, distance: 200 },
  heatLoad: 350,
  label: 'Beispielraum',
};

export default function App() {
  const [room, setRoom] = useState<RoomInput>(DEFAULT_ROOM);
  const result = useMemo(() => computeLayout(room), [room]);

  return (
    <div className="h-full flex flex-col">
      <header className="border-b border-slate-200 bg-white px-4 py-2 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-800">FBH-Tool · flow30</h1>
          <p className="text-xs text-slate-500">Flächenheizung nach Tichelmann</p>
        </div>
        <div className="text-xs text-slate-400">v0.1</div>
      </header>

      <main className="flex-1 flex min-h-0">
        <aside className="w-[320px] shrink-0 overflow-y-auto border-r border-slate-200 bg-slate-50 p-3">
          <InputForm value={room} onChange={setRoom} />
        </aside>

        <section className="flex-1 min-w-0 bg-slate-100 p-3 flex">
          <div className="flex-1 bg-white rounded shadow-sm border border-slate-200 overflow-hidden">
            <RoomCanvas
              room={room}
              result={result}
              onManifoldChange={(m) => setRoom({ ...room, manifold: m })}
            />
          </div>
        </section>

        <aside className="w-[300px] shrink-0 overflow-y-auto border-l border-slate-200 bg-slate-50 p-3">
          <ResultsPanel room={room} result={result} />
        </aside>
      </main>
    </div>
  );
}
