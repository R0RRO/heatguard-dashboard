import { useState } from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import SimControls from './SimControls';

const KEY = 'hg_sim_bar';
const leer = () => { try { return localStorage.getItem(KEY) !== 'oculta'; } catch { return true; } };

// Controles de la simulación: solo con el modo presentación encendido, en una barra discreta abajo.
// Se puede ocultar (queda un botón chico en la esquina para volver a abrirla); se recuerda en el navegador.
export default function PresentationBar() {
  const { presentation } = useApp();
  const [visible, setVisible] = useState(leer);
  if (!presentation) return null;
  const cambiar = (v) => { setVisible(v); try { localStorage.setItem(KEY, v ? 'visible' : 'oculta'); } catch { /* sin storage */ } };

  if (!visible) {
    return (
      <button onClick={() => cambiar(true)} title="Mostrar los controles de la simulación"
        className="fixed bottom-3 right-3 z-[1000] flex items-center gap-2 rounded-full border border-line-2 bg-surface/90 backdrop-blur-md shadow-lg px-3.5 py-2 text-xs text-accent cursor-pointer hover:bg-surface-2">
        <SlidersHorizontal className="w-3.5 h-3.5" /> Simulación
      </button>
    );
  }
  return (
    <>
      <div className="h-20" aria-hidden />
      <div className="fixed bottom-3 inset-x-0 z-[1000] flex justify-center px-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-line-2 bg-surface/90 backdrop-blur-md shadow-lg px-4 py-2 max-w-full overflow-x-auto">
          <span className="hg-label shrink-0 text-accent">Presentación</span>
          <SimControls />
          <button onClick={() => cambiar(false)} title="Ocultar los controles" aria-label="Ocultar los controles de la simulación"
            className="shrink-0 p-1.5 -mr-1.5 rounded-full text-muted hover:text-ink hover:bg-surface-2 cursor-pointer">
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );
}
