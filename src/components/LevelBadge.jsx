import { exposureLevel } from '../lib/exposure';

// Nivel de exposición (0–10) que transmite la urgencia: el color sube de teal a rojo y, desde el 9 (toca pausa),
// el número va en blanco sobre una ficha roja que late.
const TONE_TEXT = { ok: 'text-hs-teal', warn: 'text-st-cansancio-text', high: 'text-hs-orange' };
const SIZE = {
  lg: { num: 'text-6xl', of: 'text-2xl', chip: 'px-3 py-1 rounded-2xl' },
  md: { num: 'text-4xl', of: 'text-xl', chip: 'px-2.5 py-0.5 rounded-xl' },
  sm: { num: 'text-2xl', of: 'text-sm', chip: 'px-2 py-0.5 rounded-lg' },
  xs: { num: 'text-xs font-bold', of: 'text-[10px]', chip: 'px-1.5 py-px rounded-md' },
};

export default function LevelBadge({ load, size = 'md', className = '' }) {
  const lvl = exposureLevel(load);
  const s = SIZE[size];
  const title = `Exposición: nivel ${lvl.level} de 10 · ${lvl.label.toLowerCase()}`;
  if (lvl.tone === 'alert') {
    return (
      <span title={title} className={`inline-flex items-baseline bg-st-descanso text-white ${size === 'md' || size === 'lg' ? 'pulse-crit' : ''} ${s.chip} ${className}`}>
        <span className={`hg-num ${s.num}`}>{lvl.level}</span><span className={`${s.of} opacity-80`}>/10</span>
      </span>
    );
  }
  return (
    <span title={title} className={`inline-flex items-baseline ${TONE_TEXT[lvl.tone]} ${className}`}>
      <span className={`hg-num ${s.num}`}>{lvl.level}</span><span className={`${s.of} text-muted`}>/10</span>
    </span>
  );
}
