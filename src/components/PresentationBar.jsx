import { ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import SimControls from './SimControls';

// Controles de la simulación: solo con el modo presentación encendido, en una barra discreta abajo.
// Se oculta con ⌄ y se vuelve a mostrar desde el menú (⚙ → «Barra de simulación»).
export default function PresentationBar() {
  const { presentation, simBar, setSimBar } = useApp();
  if (!presentation || !simBar) return null;
  return (
    <>
      <div className="h-20" aria-hidden />
      <div className="fixed bottom-3 inset-x-0 z-[1000] flex justify-center px-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-line-2 bg-surface/90 backdrop-blur-md shadow-lg px-4 py-2 max-w-full overflow-x-auto">
          <span className="hg-label shrink-0 text-accent">Presentación</span>
          <SimControls />
          <button onClick={() => setSimBar(false)} title="Ocultar (se vuelve a mostrar desde el menú)" aria-label="Ocultar los controles de la simulación"
            className="shrink-0 p-1.5 -mr-1.5 rounded-full text-muted hover:text-ink hover:bg-surface-2 cursor-pointer">
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );
}
