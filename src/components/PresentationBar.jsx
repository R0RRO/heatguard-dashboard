import { useState } from 'react';
import { ChevronDown, Play, Pause, RotateCcw, Settings2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fmtClock } from '../lib/format';
import SimControls, { SpeedControl, HeatControl } from './SimControls';
import { WBGT_INFO } from '../lib/wbgtInfo';
import { Txt } from './Glyphs';

const ic = 'shrink-0 w-8 h-8 grid place-items-center rounded-full border border-line-2 bg-surface text-ink cursor-pointer hover:bg-surface-2';

// Controles de la simulación: solo con el modo presentación encendido, en una barra discreta abajo.
// Se oculta con ⌄ y se vuelve a mostrar desde el menú (⚙ → «Barra de simulación»).
// En pantallas angostas la barra es compacta (hora, pausa, ajustes, ocultar) y el resto se abre en un panel.
export default function PresentationBar() {
  const { presentation, simBar, setSimBar } = useApp();
  if (!presentation || !simBar) return null;
  return (
    <>
      <div className="h-16" aria-hidden />
      <div className="fixed bottom-3 inset-x-0 z-[1000] hidden sm:flex justify-center px-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-line-2 bg-surface/90 backdrop-blur-md shadow-lg px-4 py-2 max-w-full overflow-x-auto">
          <span className="hg-label shrink-0 text-accent">Presentación</span>
          <SimControls />
          <button onClick={() => setSimBar(false)} title="Ocultar (se vuelve a mostrar desde el menú)" aria-label="Ocultar los controles de la simulación"
            className="shrink-0 p-1.5 -mr-1.5 rounded-full text-muted hover:text-ink hover:bg-surface-2 cursor-pointer">
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>
      <MobileBar onHide={() => setSimBar(false)} />
    </>
  );
}

function MobileBar({ onHide }) {
  const { running, setRunning, speed, setSpeed, heatOffset, setHeatOffset, clock, resetSim, liveIds, wbgtStatus } = useApp();
  const [open, setOpen] = useState(false);
  const wbgt = WBGT_INFO[wbgtStatus];
  return (
    <div className="sm:hidden fixed bottom-3 inset-x-3 z-[1000] flex flex-col gap-2 text-xs">
      {open && (
        <div className="hg-enter rounded-2xl border border-line-2 bg-surface/95 backdrop-blur-md shadow-lg p-3.5 flex flex-col gap-3" style={{ '--d': '0ms' }}>
          {(liveIds.length > 0 || wbgt) && (
            <div className="flex flex-wrap gap-1.5">
              {liveIds.length > 0 && <span className="badge bg-emerald-50 text-emerald-700 border-emerald-300">+ {liveIds.length} clip{liveIds.length > 1 ? 's' : ''} real{liveIds.length > 1 ? 'es' : ''}</span>}
              {wbgt && <span className={`badge ${wbgt[1]}`}><Txt>{wbgt[0]}</Txt></span>}
            </div>
          )}
          <div>
            <p className="font-bold text-ink mb-1.5">Velocidad</p>
            <SpeedControl speed={speed} setSpeed={setSpeed} />
          </div>
          <HeatControl heatOffset={heatOffset} setHeatOffset={setHeatOffset} />
          <button onClick={resetSim} className="btn-secondary btn-sm self-start"><RotateCcw className="w-3.5 h-3.5" /> Reiniciar</button>
        </div>
      )}
      <div className="flex items-center gap-2 rounded-full border border-line-2 bg-surface/95 backdrop-blur-md shadow-lg pl-4 pr-1.5 py-1.5">
        <span className="hg-label text-accent">Presentación</span>
        <span className="flex-1" />
        <span className="font-mono font-semibold text-ink text-sm">{fmtClock(clock)}</span>
        <button onClick={() => setRunning(!running)} className={ic} title={running ? 'Pausar' : 'Reanudar'} aria-label={running ? 'Pausar la simulación' : 'Reanudar la simulación'}>
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <button onClick={() => setOpen(!open)} className={ic} aria-expanded={open} aria-label="Ajustes de la simulación">
          {open ? <X className="w-3.5 h-3.5" /> : <Settings2 className="w-3.5 h-3.5" />}
        </button>
        <button onClick={onHide} className={ic} title="Ocultar (se vuelve a mostrar desde el menú)" aria-label="Ocultar los controles de la simulación">
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
