import { Link } from 'react-router-dom';

const ORDEN = ['descanso', 'cansancio', 'pausa', 'normal'];
// colores por tema con contraste suficiente sobre el fondo (ver index.css)
const PERSON = { descanso: 'var(--color-person-descanso)', cansancio: 'var(--color-person-cansancio)', pausa: 'var(--color-person-pausa)', normal: 'var(--color-person-normal)' };
const NOMBRE = { descanso: 'toca descanso', cansancio: 'cansancio', pausa: 'en pausa', normal: 'bien' };

// Una persona (cabeza y hombros) del color de su estado. En pausa va hueca, para no depender solo del color.
function Persona({ color, size, hollow = false }) {
  const paint = hollow ? { fill: 'none', stroke: color, strokeWidth: 2 } : { fill: color };
  return (
    <svg width={size} height={size * 1.18} viewBox="0 0 22 26" aria-hidden className="block transition-colors duration-500">
      <circle cx="11" cy="7" r={hollow ? 4 : 5} {...paint} />
      <path d={hollow ? 'M3 25c0-5.5 3.6-9 8-9s8 3.5 8 9z' : 'M2 26c0-6 4-10 9-10s9 4 9 10z'} {...paint} />
    </svg>
  );
}

// La cuadrilla: una persona por trabajador, de la más grave a la más tranquila. Al pasar o tocar, su nombre y su detalle.
export default function CrewDots({ dots, size = 22 }) {
  const count = Object.fromEntries(ORDEN.map((k) => [k, dots.filter((d) => d.status === k).length]));
  return (
    <div>
      <p className="hg-label">Cuadrilla · {dots.length} en obra</p>
      <div className="flex flex-wrap gap-x-1.5 gap-y-2 mt-3" role="list" aria-label={ORDEN.map((k) => `${count[k]} ${NOMBRE[k]}`).join(', ')}>
        {dots.map((d) => (
          <Link key={d.id} to={`/cuadrilla/${d.id}`} role="listitem" title={`${d.name || ''} · ${NOMBRE[d.status] || ''}`}
            className="rounded-md hover:scale-110 focus-visible:outline-2 focus-visible:outline-accent transition-transform">
            <Persona color={PERSON[d.status] || 'var(--color-muted)'} size={size} hollow={d.status === 'pausa'} />
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-muted">
        {ORDEN.map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={k === 'pausa' ? { boxShadow: `inset 0 0 0 1.5px ${PERSON[k]}` } : { background: PERSON[k] }} />
            <b className="text-ink font-semibold">{count[k]}</b> {NOMBRE[k]}
          </span>
        ))}
      </div>
    </div>
  );
}
