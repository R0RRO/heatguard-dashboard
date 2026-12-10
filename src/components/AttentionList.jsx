import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ZONES } from '../data/seed';
import { STATUS } from '../lib/risk';
import { timeToPause, workerRate, pausePhrase } from '../lib/exposure';
import LevelBadge from './LevelBadge';
import { Sep } from './Glyphs';

const zona = (id) => ZONES.find((z) => z.id === id)?.name || '';

// «Necesitan atención»: toca descanso y cansancio, con la acción que corresponde a cada uno
export default function AttentionList({ items, more, clock, th, onPause, onCancel, liveIds = [] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((w, i) => {
        const st = STATUS[w.status];
        const esperando = w.pauseReq ? Math.max(0, Math.round(clock - w.pauseReq.since)) : null;
        return (
          <li key={w.id} className="hg-enter py-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 items-center" style={{ '--d': `${120 + i * 60}ms` }}>
            <div className="min-w-0">
              <Link to={`/cuadrilla/${w.id}`} className="font-display font-bold text-lg text-ink no-underline hover:text-accent truncate block">
                {w.name}
                {liveIds.includes(w.id) && <span className="ml-2 align-middle hg-pill text-hs-teal">clip real</span>}
              </Link>
              <p className="text-xs text-muted truncate">{w.trade}<Sep />{zona(w.zoneId)}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className={`hg-pill ${w.status === 'cansancio' ? 'text-st-cansancio-text' : ''}`} style={w.status === 'cansancio' ? undefined : { color: st.hex }}>{st.label.toLowerCase()}</span>
                {esperando != null
                  ? <span className="text-[11px] text-muted">pausa pedida por el {w.pauseReq.source === 'supervisor' ? 'supervisor' : 'clip'} hace {esperando} min</span>
                  : th && <span className="text-[11px] text-muted">{pausePhrase(timeToPause({ load: w.load, rate: workerRate(w, th) }))}</span>}
              </p>
            </div>
            <div className="text-right">
              <LevelBadge load={w.load} size="md" />
              <div className="mt-1.5">
                {!w.pauseReq && <button className="btn-primary btn-sm" onClick={() => onPause(w.id)}>Pedir pausa</button>}
                {w.pauseReq?.source === 'supervisor' && <button className="btn-secondary btn-sm" onClick={() => onCancel(w.id)}>Retirar</button>}
              </div>
            </div>
          </li>
        );
      })}
      {more > 0 && (
        <li className="py-3"><Link to="/cuadrilla" className="back-link">Ver {more} más<ArrowRight className="w-4 h-4" /></Link></li>
      )}
    </ul>
  );
}
