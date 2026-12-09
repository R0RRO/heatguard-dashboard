import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import HeatGauge from '../components/HeatGauge';
import CrewDots from '../components/CrewDots';
import AttentionList from '../components/AttentionList';
import { needsAttention, crewDots, siteHeat, heatSource } from '../lib/attention';
import { fmtClock } from '../lib/format';

// «Ahora»: lo urgente primero. Calor de la obra y cuadrilla a la izquierda; quién necesita atención a la derecha.
export default function Dashboard() {
  const { workers, siteHistory, clock, thresholds, orderPause, cancelPause, liveIds, presentation } = useApp();
  const heat = siteHeat(heatSource(siteHistory[siteHistory.length - 1], workers, presentation));
  const { items, more } = needsAttention(workers, { max: 3 });
  const porPedir = workers.filter((w) => !w.resting && !w.pauseReq && w.status === 'cansancio');
  const descanso = workers.filter((w) => !w.resting && w.status === 'descanso').length;
  const pedirTodos = () => porPedir.forEach((w) => orderPause(w.id, thresholds.pauseMinutes));

  const titulo = descanso > 0
    ? `${descanso === 1 ? 'Una persona necesita' : `${descanso} personas necesitan`} descanso ahora`
    : items.length > 0 ? `${items.length + more} con cansancio` : workers.length > 0 ? 'Toda la cuadrilla está bien' : 'Sin clips conectados';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 lg:py-8 grid lg:grid-cols-[1fr_1.2fr] gap-10 lg:gap-16">
      <section className="space-y-10">
        <div className="hg-enter" style={{ '--d': '0ms' }}><HeatGauge heat={heat} /></div>
        <div className="hg-enter" style={{ '--d': '80ms' }}>
          {workers.length > 0 ? <CrewDots dots={crewDots(workers)} /> : (
            <div>
              <p className="hg-label">Cuadrilla</p>
              <p className="mt-3 text-sm text-muted max-w-sm">
                No hay clips conectados. {presentation ? '' : 'Enciende el Modo presentación (menú ⚙) para ver la obra simulada.'}
              </p>
            </div>
          )}
        </div>
        {presentation && <p className="hg-enter text-xs text-muted" style={{ '--d': '160ms' }}>Turno simulado {fmtClock(clock)}</p>}
      </section>

      <section className="hg-enter order-first lg:order-none" style={{ '--d': '60ms' }}>
        <p className="hg-label">Necesitan atención</p>
        <h1 className={`mt-2 text-2xl sm:text-3xl font-bold leading-tight ${descanso > 0 ? 'text-accent' : 'text-ink'}`}>{titulo}</h1>
        {items.length > 0 ? (
          <>
            <div className="mt-4">
              <AttentionList items={items} more={0} clock={clock} th={thresholds} liveIds={liveIds}
                onPause={(id) => orderPause(id, thresholds.pauseMinutes)} onCancel={cancelPause} />
            </div>
          </>
        ) : (
          <p className="mt-4 text-sm text-muted max-w-md">
            {workers.length > 0 ? 'Nadie tiene cansancio ni le toca descanso. HeatGuard avisa aquí apenas alguien lo necesite.' : 'Cuando haya trabajadores con clip, aparecerán aquí los que necesiten descanso.'}
          </p>
        )}
        {/* acciones en una sola fila, para que «Ahora» quepa sin scroll en una ventana normal */}
        {workers.length > 0 && (
          <div className="mt-5 flex items-center gap-x-6 gap-y-3 flex-wrap">
            {items.length > 0 && porPedir.length >= 2 && (
              <button className="btn-primary" onClick={pedirTodos}>Pedir pausa a {porPedir.length}<ArrowRight className="w-4 h-4" strokeWidth={2.5} /></button>
            )}
            <Link to="/cuadrilla" className="back-link">{more > 0 ? `Ver ${more} más en la cuadrilla` : 'Ver toda la cuadrilla'}<ArrowRight className="w-4 h-4" /></Link>
          </div>
        )}
      </section>
    </div>
  );
}
