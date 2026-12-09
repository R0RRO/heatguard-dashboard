import { Link, useLocation } from 'react-router-dom';
import { Settings2, X, LogOut, Sun, Moon, Cpu, Users, SlidersHorizontal, Presentation } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { SITE } from '../data/seed';

// Barra superior: logo y obra, pestañas principales y menú ⚙ con la gestión, el tema y el modo presentación
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const { pathname } = useLocation();
  const { user, logout, alerts, isAdmin, token, theme, toggleTheme, presentation, setPresentation } = useApp();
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
        <Link to="/" className="no-underline leading-tight shrink-0">
          <span className="hg-logo block text-[15px] text-ink">HEATGUARD <span className="text-accent">CLIP</span></span>
          <span className="block text-[11px] text-muted">{SITE.name}</span>
        </Link>

        <div className="order-last sm:order-none w-full sm:w-auto sm:flex-1 flex items-center sm:justify-center gap-1 overflow-x-auto">
          {tabs.map((l) => (
            <Link key={l.to} to={l.to} className={isActive(l.to) ? 'nav-link-active' : 'nav-link'}>
              {l.label}
              {l.badge > 0 && <span className="ml-1.5 bg-st-descanso text-white text-[10px] font-bold rounded-full px-1.5 py-0.5">{l.badge}</span>}
            </Link>
          ))}
        </div>

        <div className="relative shrink-0 ml-auto sm:ml-0" ref={menuRef}>
          <button onClick={() => setOpen(!open)} aria-haspopup="menu" aria-expanded={open} title="Menú"
            className={`flex items-center gap-2 rounded-full border border-line-2 pl-3 pr-2 h-10 cursor-pointer hover:bg-surface-2 ${gestion.some((g) => isActive(g.to)) ? 'text-accent' : 'text-ink'}`}>
            <span className="hidden sm:block text-right leading-tight">
              <span className="block text-xs font-bold">{user.name}</span>
              <span className="block text-[10px] text-muted">{rol}</span>
            </span>
            {open ? <X className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
          </button>
          {open && (
            <div role="menu" className="absolute right-0 mt-2 w-64 hg-card shadow-xl p-2 text-sm hg-enter" style={{ '--d': '0ms' }}>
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
