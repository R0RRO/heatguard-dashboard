import { Link, useLocation } from 'react-router-dom';
import { Settings2, X, LogOut, Sun, Moon, Cpu, Users, SlidersHorizontal, Presentation, ChevronDown, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

// Barra superior: logo y obra, pestañas principales y menú ⚙ con la gestión, el tema y el modo presentación
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const { pathname } = useLocation();
  const { user, logout, alerts, isAdmin, token, theme, toggleTheme, presentation, setPresentation, simBar, setSimBar, site, setSite, sites, crewCount } = useApp();
  const active = alerts.filter((a) => a.status === 'activa' && a.level === 'alerta').length;

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  const tabs = [
    { to: '/', label: 'Ahora' },
    { to: '/cuadrilla', label: 'Cuadrilla' },
    { to: '/bitacora', label: 'Bitácora', badge: active },
    ...(presentation ? [{ to: '/producto', label: 'Producto' }] : []),
  ];
  const gestion = [
    { to: '/gestion/dispositivos', label: 'Dispositivos', icon: Cpu },
    ...(token ? [{ to: '/gestion/usuarios', label: 'Usuarios', icon: Users }] : []),
    ...(isAdmin ? [{ to: '/gestion/pausas', label: 'Ajustes de pausas', icon: SlidersHorizontal }] : []),
  ];
  const isActive = (to) => (to === '/' ? pathname === '/' : pathname.startsWith(to));
  const dark = theme === 'dark';
  const rol = user.demo ? 'sin servidor' : { admin: 'Administrador', supervisor: 'Supervisor' }[user.role] || user.role;

  return (
    <nav className="sticky top-0 z-[1001] backdrop-blur-md bg-page/80 border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-16 py-2 sm:py-0 flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-2">
        <div className="flex items-center gap-2.5 shrink-0">
          <Link to="/" aria-hidden tabIndex={-1} className="shrink-0"><img src="/favicon.svg" alt="" className="h-9 w-auto" /></Link>
          <div className="leading-tight">
            <Link to="/" className="no-underline hg-logo block text-[15px] text-ink">HEATGUARD <span className="text-accent">PANEL</span></Link>
            <SitePicker site={site} setSite={setSite} sites={sites} total={crewCount} />
          </div>
        </div>

        <div className="order-last sm:order-none w-full sm:w-auto sm:flex-1 flex items-center sm:justify-center gap-1 overflow-x-auto">
          {tabs.map((l) => (
            <Link key={l.to} to={l.to} className={isActive(l.to) ? 'nav-link-active' : 'nav-link'}>
              {l.label}
              {l.badge > 0 && <span className="ml-1.5 bg-st-descanso text-white text-[10px] font-bold rounded-full px-1.5 py-0.5">{l.badge}</span>}
            </Link>
          ))}
        </div>

        <div className="relative shrink-0 ml-auto sm:ml-0" ref={menuRef}>
          <button onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} title={`Menú de ${user.name} (${rol})`} aria-label="Menú"
            className={`flex items-center justify-center rounded-full border border-line-2 h-10 w-10 cursor-pointer hover:bg-surface-2 ${gestion.some((g) => isActive(g.to)) ? 'text-accent' : 'text-ink'}`}>
            {open ? <X className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
          </button>
          {open && (
            <div role="menu" className="absolute right-0 mt-2 w-64 hg-card shadow-xl p-2 text-sm hg-enter" style={{ '--d': '0ms' }}>
              <div className="px-3 pt-2 pb-2.5 mb-1 border-b border-line leading-tight">
                <p className="font-bold text-ink">{user.name}</p>
                <p className="text-xs text-muted">{rol}</p>
              </div>
              <p className="hg-label px-3 pt-2 pb-1">Gestión</p>
              {gestion.map((g) => (
                <Link key={g.to} to={g.to} onClick={() => setOpen(false)} role="menuitem"
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl no-underline hover:bg-surface-2 ${isActive(g.to) ? 'text-accent font-bold' : 'text-ink'}`}>
                  <g.icon className="w-4 h-4" /> {g.label}
                </Link>
              ))}
              <div className="my-2 border-t border-line" />
              <button onClick={toggleTheme} role="menuitem" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-surface-2 cursor-pointer text-ink">
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />} Tema {dark ? 'claro' : 'oscuro'}
              </button>
              <label className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-surface-2 cursor-pointer text-ink">
                <Presentation className="w-4 h-4" />
                <span className="flex-1">Modo presentación</span>
                <input type="checkbox" className="sr-only peer" checked={presentation} onChange={(e) => setPresentation(e.target.checked)} />
                <span className="w-9 h-5 rounded-full bg-line-2 peer-checked:bg-accent relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
              </label>
              {presentation && (
                <label className="w-full flex items-center gap-3 pl-10 pr-3 py-2 rounded-xl hover:bg-surface-2 cursor-pointer text-ink text-[13px]">
                  <span className="flex-1">Barra de simulación</span>
                  <input type="checkbox" className="sr-only peer" checked={simBar} onChange={(e) => setSimBar(e.target.checked)} />
                  <span className="w-9 h-5 rounded-full bg-line-2 peer-checked:bg-accent relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
                </label>
              )}
              <div className="my-2 border-t border-line" />
              <button onClick={logout} role="menuitem" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-surface-2 cursor-pointer text-st-descanso">
                <LogOut className="w-4 h-4" /> Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

// Selector de obra, bajo el logo: el prevencionista puede atender más de una obra
function SitePicker({ site, setSite, sites, total }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  const current = sites.find((o) => o.id === site);
  const options = [{ id: 'todas', name: 'Todas las obras', count: total }, ...sites];
  const pick = (id) => { setSite(id); setOpen(false); };
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open} title="Cambiar de obra"
        className="flex items-center gap-1 text-[12px] text-muted hover:text-ink cursor-pointer -ml-0.5 px-0.5 rounded">
        <span className="truncate max-w-[180px]">{current ? current.name : 'Todas las obras'}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul role="listbox" aria-label="Obra" className="absolute left-0 mt-2 w-64 hg-card shadow-xl p-2 text-sm z-[1002] hg-enter" style={{ '--d': '0ms' }}>
          <li className="hg-label px-3 pt-1.5 pb-1">Obra</li>
          {options.map((o) => (
            <li key={o.id}>
              <button role="option" aria-selected={site === o.id} onClick={() => pick(o.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-surface-2 cursor-pointer text-left ${site === o.id ? 'text-accent font-bold' : 'text-ink'}`}>
                <span className="flex-1 truncate">{o.name}</span>
                <span className="text-xs text-muted font-normal">{o.count}</span>
                {site === o.id ? <Check className="w-4 h-4" /> : <span className="w-4" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
