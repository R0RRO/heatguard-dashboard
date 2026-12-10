import { Link } from 'react-router-dom';
import { Sep } from './Glyphs';

const ORDEN = ['descanso', 'cansancio', 'pausa', 'normal'];
// colores por tema con contraste suficiente sobre el fondo (ver index.css)
const PERSON = { descanso: 'var(--color-person-descanso)', cansancio: 'var(--color-person-cansancio)', pausa: 'var(--color-person-pausa)', normal: 'var(--color-person-normal)' };
const NOMBRE = { descanso: 'toca descanso', cansancio: 'cansancio', pausa: 'en pausa', normal: 'bien' };

// Una persona (cabeza y hombros) del color de su estado. En pausa lleva además un pequeño ícono ‖, para no
// depender solo del color (el azul y el teal se parecen).
function Persona({ color, size, paused = false }) {
  return (
    <svg width={size} height={size * 1.18} viewBox="0 0 22 26" aria-hidden className="block transition-colors duration-500 overflow-visible">
      <circle cx="11" cy="7" r="5" fill={color} />
      <path d="M2 26c0-6 4-10 9-10s9 4 9 10z" fill={color} />
      {paused && (
        <g>
          <circle cx="17.5" cy="4.5" r="4.5" fill={color} stroke="var(--color-page)" strokeWidth="1.2" />
          <rect x="15.6" y="2.3" width="1.4" height="4.4" rx="0.3" fill="#fff" />
          <rect x="18" y="2.3" width="1.4" height="4.4" rx="0.3" fill="#fff" />
        </g>
      )}
    </svg>
  );
}

// La cuadrilla: una persona por trabajador, de la más grave a la más tranquila. Al pasar o tocar, su nombre y su detalle.
export default function CrewDots({ dots, size = 22 }) {
  const count = Object.fromEntries(ORDEN.map((k) => [k, dots.filter((d) => d.status === k).length]));
  return (
    <div>
      <p className="hg-label">Cuadrilla<Sep />{dots.length} en obra</p>
      <div className="flex flex-wrap gap-x-1.5 gap-y-2 mt-3" role="list" aria-label={ORDEN.map((k) => `${count[k]} ${NOMBRE[k]}`).join(', ')}>
        {dots.map((d) => (
          <Link key={d.id} to={`/cuadrilla/${d.id}`} role="listitem" title={`${d.name || ''}, ${NOMBRE[d.status] || ''}`}
            className="rounded-md hover:scale-110 focus-visible:outline-2 focus-visible:outline-accent transition-transform">
            <Persona color={PERSON[d.status] || 'var(--color-muted)'} size={size} paused={d.status === 'pausa'} />
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-muted">
        {ORDEN.map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: PERSON[k] }} />
            <b className="text-ink font-semibold">{count[k]}</b> {NOMBRE[k]}
          </span>
        ))}
      </div>
    </div>
  );
}
