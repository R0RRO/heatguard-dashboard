import { STATUS } from '../lib/risk';

const ORDEN = ['descanso', 'cansancio', 'pausa', 'normal'];
const NOMBRE = { descanso: 'toca descanso', cansancio: 'cansancio', pausa: 'en pausa', normal: 'bien' };

// La cuadrilla en puntos: uno por trabajador, del más grave al más tranquilo
export default function CrewDots({ dots, size = 18 }) {
  const count = Object.fromEntries(ORDEN.map((k) => [k, dots.filter((d) => d.status === k).length]));
  return (
    <div>
      <p className="hg-label">Cuadrilla · {dots.length} en obra</p>
      <div className="flex flex-wrap gap-1.5 mt-3" role="img" aria-label={ORDEN.map((k) => `${count[k]} ${NOMBRE[k]}`).join(', ')}>
        {dots.map((d) => (
          <span key={d.id} className="rounded-full transition-colors duration-500" style={{ width: size, height: size, background: STATUS[d.status]?.hex || '#8b8f96' }} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-muted">
        {ORDEN.map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: STATUS[k].hex }} />
            <b className="text-ink font-semibold">{count[k]}</b> {NOMBRE[k]}
          </span>
        ))}
      </div>
    </div>
  );
}
