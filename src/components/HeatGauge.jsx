import { HEAT_FACTOR } from '../lib/risk';
import { Txt } from './Glyphs';

const LEVEL_COLOR = ['var(--color-hs-teal)', 'var(--color-st-cansancio-text)', 'var(--color-hs-orange)', 'var(--color-hs-red)', 'var(--color-hs-red)'];
// marcas de la escala: WBGT de 18 a 34 °C, sensación térmica de 20 a 54 °C
const TICKS = { wbgt: { min: 18, max: 34, at: [21, 25, 28, 31] }, hi: { min: 20, max: 54, at: [27, 32, 39, 51] } };
const fmt = (v) => v.toFixed(1).replace('.', ',');

// Medidor del calor de la obra: número protagonista, escala de calor con aguja y nivel en palabras
export default function HeatGauge({ heat, compact = false }) {
  const t = TICKS[heat.source] || TICKS.wbgt;
  const factor = HEAT_FACTOR[heat.level] ?? 1;
  return (
    <div>
      <p className="hg-label"><Txt>{{ hi: 'Sensación térmica de la obra', wbgt: 'Calor de la obra · WBGT estimado' }[heat.source] || 'Calor de la obra'}</Txt></p>
      {heat.valueC == null ? (
        <p className="mt-3 text-sm text-muted max-w-xs">Sin lecturas de calor: aparecen con el WBGT estimado del servidor o con un clip conectado.</p>
      ) : (
        <div className="flex items-start gap-2 mt-2">
          <span className={`hg-num text-ink ${compact ? 'text-5xl' : 'text-6xl xl:text-7xl'}`}>{fmt(heat.valueC)}</span>
          <span className="font-display text-muted text-base mt-1">°C</span>
        </div>
      )}
      <div className="relative mt-5">
        <div className="hg-heat-scale h-2.5 rounded-full" />
        {heat.valueC != null && (
          <span className="absolute -top-1.5 w-[3px] h-[22px] rounded bg-ink transition-[left] duration-700 ease-out"
            style={{ left: `calc(${(heat.pos * 100).toFixed(2)}% - 1.5px)` }} aria-hidden />
        )}
        <div className="relative h-5 mt-1.5 text-[10px] text-muted">
          {t.at.map((v) => (
            <span key={v} className="absolute -translate-x-1/2" style={{ left: `${((v - t.min) / (t.max - t.min)) * 100}%` }}>{v}</span>
          ))}
        </div>
      </div>
      <p className="font-display font-bold mt-2 text-[15px]" style={{ color: LEVEL_COLOR[heat.level] }}>
        {heat.source ? `Nivel ${heat.label.toLowerCase()}` : 'Sin datos de calor'}
        {heat.source && factor > 1 && <span className="font-sans font-normal text-muted text-xs ml-2">la exposición sube ×{String(factor).replace('.', ',')}</span>}
      </p>
    </div>
  );
}
