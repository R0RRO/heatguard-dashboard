import { useState } from 'react';
import { LogIn } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SITE } from '../data/seed';
import ClipLogo from './ClipLogo';
import ThemeToggle from './ThemeToggle';
import { Sep } from './Glyphs';

// Inicio de sesión contra el servidor (server/index.js). El supervisor ve el panel; el trabajador, la app del clip.
export default function AuthScreen() {
  const { login, loginDemo } = useApp();
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try { await login(usuario.trim(), clave); } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <div className="fixed top-0 inset-x-0 h-1.5 hg-heat-scale" />
      <ThemeToggle className="absolute top-5 right-4 text-ink" />
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 hg-enter">
        <div className="space-y-3 pb-4">
          <p className="hg-logo text-xl text-ink">HEATGUARD <span className="text-accent">CLIP</span></p>
          <h1 className="text-3xl font-bold text-ink leading-tight">Calor bajo control en la obra.</h1>
          <p className="text-sm text-muted">Prevención del estrés térmico<Sep />{SITE.name}</p>
          <ClipLogo active="normal" className="w-28" />
        </div>

        <div>
          <label className="hg-label" htmlFor="usuario">Usuario</label>
          <input id="usuario" className="form-input mt-1" autoComplete="username" autoCapitalize="none" value={usuario} onChange={(e) => setUsuario(e.target.value)} required />
        </div>
        <div>
          <label className="hg-label" htmlFor="clave">Contraseña</label>
          <input id="clave" type="password" className="form-input mt-1" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} required />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={busy} className="btn-primary w-full py-2.5"><LogIn className="w-4 h-4" />{busy ? 'Entrando' : 'Entrar'}</button>
        <p className="text-[11px] text-center text-muted">
          <button type="button" onClick={loginDemo} className="underline cursor-pointer">Modo demo sin servidor</button>
        </p>
      </form>
    </div>
  );
}
