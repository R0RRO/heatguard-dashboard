import { useCallback, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import WorkerDrawer from '../components/WorkerDrawer';
import { Search, Pause } from 'lucide-react';
import { useApp } from '../context/AppContext';
import StatusBadge from '../components/StatusBadge';
import { LoadBar } from '../components/Charts';
import { ZONES } from '../data/seed';
import PauseBadge from '../components/PauseBadge';
import { useStableOrder } from '../hooks/useStableOrder';
import { heatLevel } from '../lib/risk';
import { exposureLevel } from '../lib/exposure';

const FILTERS = [
  ['all', 'Todos'], ['descanso', 'Toca descanso'], ['cansancio', 'Cansancio'], ['normal', 'Óptimo'], ['pausa', 'En pausa'], ['offline', 'Sin señal'],
];

export default function Workers() {
  const { workers, workerStatus, orderPause, clock, thresholds, liveIds } = useApp();
  const navigate = useNavigate();
  const { workerId } = useParams();
  const closeDrawer = useCallback(() => navigate('/cuadrilla'), [navigate]);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [zone, setZone] = useState('all');
  const [sort, setSort] = useState('load');

  const list = useMemo(() => {
    let l = workers.filter((w) => {
      if (q && !`${w.name} ${w.trade} ${w.crew} ${w.deviceId}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (zone !== 'all' && w.zoneId !== zone) return false;
      if (filter === 'pausa') { if (!w.resting) return false; }
      else if (filter !== 'all' && workerStatus(w) !== filter) return false;
      return true;
    });
    const by = { load: (a, b) => b.load - a.load, hi: (a, b) => heatLevel(b).valueC - heatLevel(a).valueC, name: (a, b) => a.name.localeCompare(b.name) };
    l = l.sort(by[sort]);
    // El trabajador con el clip real va siempre primero, aunque no calce con los filtros
    const pinned = workers.filter((w) => liveIds.includes(w.id));
    return [...pinned, ...l.filter((w) => !liveIds.includes(w.id))];
  }, [workers, q, filter, zone, sort, workerStatus, liveIds]);
  // los valores se actualizan en vivo, pero el orden de las filas solo cada 10 s (o al cambiar filtros)
  const shown = useStableOrder(list, [q, filter, zone, sort, liveIds.join()].join('|'));

  return (
    <div className="page-layout">
      <div className="flex items-end justify-between gap-4 flex-wrap hg-enter">
        <div>
          <p className="hg-label">Cuadrilla</p>
          <h1 className="text-3xl font-bold text-ink mt-1">{workers.length} en obra</h1>
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input className="form-input pl-9" placeholder="Buscar nombre, oficio o clip…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="form-select" value={zone} onChange={(e) => setZone(e.target.value)} aria-label="Zona">
            <option value="all">Todas las zonas</option>
            {ZONES.filter((z) => z.kind === 'trabajo').map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
          </select>
          <select className="form-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar por">
            <option value="load">Más exposición</option>
            <option value="hi">Más calor</option>
            <option value="name">Nombre</option>
          </select>
        </div>
      </div>

      <div className="flex gap-1.5 flex-wrap items-center hg-enter" style={{ '--d': '60ms' }}>
        {FILTERS.map(([k, label]) => (
          <button key={k} onClick={() => setFilter(k)} className={filter === k ? 'btn-filter-active' : 'btn-filter'}>{label}</button>
        ))}
        <span className="ml-auto text-xs text-muted">{list.length} de {workers.length}</span>
      </div>

      <ul className="divide-y divide-line border-y border-line hg-enter" style={{ '--d': '120ms' }}>
        {shown.map((w) => {
          const st = workerStatus(w);
          const zoneName = ZONES.find((z) => z.id === w.zoneId).name;
          const live = liveIds.includes(w.id);
          return (
            <li key={w.id} onClick={() => navigate(`/cuadrilla/${w.id}`)}
              className={`grid grid-cols-[1fr_auto] md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(140px,1fr)_auto] gap-x-6 gap-y-2 items-center py-3.5 px-2 cursor-pointer hover:bg-surface-2/60 ${live ? 'live-row' : ''}`}>
              <div className="min-w-0">
                <p className="font-display font-bold text-ink truncate">{w.name}{live && <span className="ml-2 align-middle hg-pill text-hs-teal">clip real</span>}</p>
                <p className="text-xs text-muted truncate">{w.trade} · {zoneName}</p>
              </div>
              <div className="hidden md:block">
                {(w.resting || w.pauseReq) && st !== 'offline' ? <PauseBadge w={w} clock={clock} /> : <StatusBadge status={st} pulse />}
              </div>
              <div className="hidden md:block"><LoadBar load={w.load} status={st} /></div>
              <div className="flex items-center justify-end gap-3">
                <span className="md:hidden hg-num text-2xl text-ink">{exposureLevel(w.load).level}<span className="text-sm text-muted">/10</span></span>
                {!w.resting && !w.pauseReq && w.status === 'cansancio' ? (
                  <button className="btn-primary btn-sm" title="Pedir pausa" onClick={(e) => { e.stopPropagation(); orderPause(w.id, thresholds.pauseMinutes); }}><Pause className="w-3.5 h-3.5" />Pausa</button>
                ) : <span className="w-[84px] hidden md:block" />}
              </div>
            </li>
          );
        })}
      </ul>
      {list.length === 0 && <p className="text-center text-sm text-muted py-10">{workers.length === 0 ? 'No hay clips conectados. El Modo presentación (menú ⚙) muestra la obra simulada.' : 'Sin resultados con esos filtros.'}</p>}
      {workerId && <WorkerDrawer workerId={workerId} onClose={closeDrawer} />}
    </div>
  );
}
