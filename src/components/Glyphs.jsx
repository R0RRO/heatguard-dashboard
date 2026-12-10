// Separadores y signos dibujados en SVG, en vez de caracteres tipográficos (·, —, →).
export function Sep({ className = '' }) {
  return (
    <svg aria-hidden viewBox="0 0 14 6" className={`inline-block w-[0.85em] h-[0.4em] mx-[0.1em] align-middle shrink-0 ${className}`}>
      <circle cx="7" cy="3" r="2" fill="currentColor" opacity=".38" />
    </svg>
  );
}

export function NoData({ className = '' }) {
  return (
    <svg role="img" aria-label="sin dato" viewBox="0 0 18 8" className={`inline-block w-[1em] h-[0.45em] align-middle ${className}`}>
      <rect x="2" y="3" width="14" height="2" rx="1" fill="currentColor" opacity=".4" />
    </svg>
  );
}

export function Arrow({ className = '' }) {
  return (
    <svg aria-hidden viewBox="0 0 22 12" className={`inline-block w-[1.2em] h-[0.65em] mx-[0.2em] align-middle ${className}`}>
      <path d="M2 6h16M13 2l5 4-5 4" stroke="currentColor" strokeOpacity=".6" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Texto que puede traer « · » (separador), « → » (flecha) o ser «—» (sin dato): los dibuja con SVG. */
export function Txt({ children }) {
  if (children == null || children === false) return null;
  const s = String(children);
  if (s.trim() === '—') return <NoData />;
  const out = [];
  s.split(' · ').forEach((part, i) => {
    if (i) out.push(<Sep key={`s${i}`} />);
    part.split(' → ').forEach((p, j) => {
      if (j) out.push(<Arrow key={`a${i}-${j}`} />);
      out.push(p);
    });
  });
  return <>{out}</>;
}
