import { useState } from 'react';
import { BellOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import AlertItem from '../components/AlertItem';
import { LineChart, StackedArea } from '../components/Charts';
import { STATUS, WBGT_REF_LINES } from '../lib/risk';
import { HI_REF_LINES } from '../lib/heatIndex';
import { BUTTON_EVENT } from '../lib/buttonEvents';
import { fmtClock } from '../lib/format';

const FILTROS = [['all', 'Todo'], ['activa', 'Alertas activas'], ['alertas', 'Todas las alertas'], ['pausas', 'Pausas']];

// Bitácora: cómo va el turno (gráficos) y la línea de tiempo de alertas y eventos de pausa
export default function Bitacora() {
  const { alerts, events, workers, siteHistory, presentation, liveIds } = useApp();
  const [filtro, setFiltro] = useState('all');
  const visibles = new Set(workers.map((w) => w.id));
  const last = siteHistory[siteHistory.length - 1];
  const conWbgt = Number.isFinite(last?.wbgt);

  const items = [
    ...(filtro === 'pausas' ? [] : alerts.filter((a) => filtro !== 'activa' || a.status === 'activa').map((a) => ({ kind: 'alerta', at: a.createdAt, key: `a${a.id}`, a }))),
    ...(filtro === 'activa' || filtro === 'alertas' ? [] : events.filter((e) => BUTTON_EVENT[e.type] && visibles.has(e.workerId)).map((e, i) => ({ kind: 'evento', at: e.clock, key: `e${i}-${e.clock}`, e }))),
  ].sort((x, y) => y.at - x.at);

  return (
    <div className="page-layout">
      <div className="hg-enter">
        <p className="hg-label">Bitácora</p>
        <h1 className="text-3xl font-bold text-ink mt-1">Cómo va el turno</h1>
      </div>

      <div className={`grid gap-6 hg-enter ${presentation || liveIds.length ? 'lg:grid-cols-2' : ''}`} style={{ '--d': '60ms' }}>
        {(presentation || liveIds.length > 0) && (
          <div className="hg-card p-5">
            <h2 className="section-heading mb-3">Estado de la cuadrilla</h2>
            <StackedArea data={siteHistory} series={['normal', 'cansancio', 'descanso', 'pausa'].map((k) => ({ key: k, label: STATUS[k].label, color: STATUS[k].hex }))} />
          </div>
        )}
        {(presentation || conWbgt) && (
          <div className="hg-card p-5">
            <h2 className="section-heading mb-3">Calor de la obra</h2>
            {/* sin el modo presentación, la temperatura y la sensación térmica de la obra serían simuladas: solo el WBGT del pronóstico */}
            <LineChart data={siteHistory} yDomain={[15, 55]}
              lines={[
                ...(presentation ? [{ key: 'temp', label: 'Temp. del aire', color: '#ff6a2b', unit: ' °C' }, { key: 'hi', label: 'Sensación térmica (HI)', color: '#c9a227', unit: ' °C' }] : []),
                { key: 'wbgt', label: 'WBGT estimado', color: '#e0283a', unit: ' °C', dashed: true },
              ]}
              refLines={conWbgt ? WBGT_REF_LINES : HI_REF_LINES} />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap hg-enter" style={{ '--d': '120ms' }}>
        <h2 className="section-heading">Línea de tiempo</h2>
        <div className="flex gap-1.5 flex-wrap">
          {FILTROS.map(([k, label]) => (
            <button key={k} onClick={() => setFiltro(k)} className={filtro === k ? 'btn-filter-active' : 'btn-filter'}>{label}</button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-12 text-center text-muted"><BellOff className="w-7 h-7 mx-auto mb-2 opacity-40" />Nada que mostrar en esta vista.</div>
      ) : (
        <ol className="relative border-l border-line-2 ml-2 space-y-3 hg-enter" style={{ '--d': '160ms' }}>
          {items.slice(0, 80).map((it) => (
            <li key={it.key} className="pl-5 relative">
              <span className="absolute -left-[5px] top-4 w-2.5 h-2.5 rounded-full" style={{ background: it.kind === 'alerta' ? STATUS.descanso.hex : STATUS.pausa.hex }} />
              {it.kind === 'alerta' ? <AlertItem alert={it.a} /> : (
                <div className="flex items-center gap-3 text-sm py-2.5">
                  <span className="font-mono text-xs text-muted w-12">{fmtClock(it.e.clock)}</span>
                  <span className={`badge ${BUTTON_EVENT[it.e.type].tone}`}>{BUTTON_EVENT[it.e.type].label}</span>
                  <span className="font-semibold text-ink">{it.e.workerName}</span>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
