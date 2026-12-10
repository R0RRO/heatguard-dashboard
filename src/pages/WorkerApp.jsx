import { useEffect, useMemo, useRef, useState } from 'react';
import { Bluetooth, BluetoothOff, RefreshCw, LogOut, Vibrate, Server } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createClipLink, bluetoothSupported } from '../lib/clipLink';
import { COMMAND } from '../lib/telemetry';
import { request, openStream } from '../lib/api';
import { STATE_CODES } from '../lib/simulation';
import { STATUS, DEFAULT_THRESHOLDS, personalFactor } from '../lib/risk';
import { heatIndexC, hiCategory } from '../lib/heatIndex';
import { WORKER_SEEDS } from '../data/seed';
import ThemeToggle from '../components/ThemeToggle';
import { movLevel } from '../lib/format';
import { workerHeadline, pauseAction, pendingAfter } from '../lib/workerView';
import { native, parseClipState } from '../lib/nativeBridge';
import { exposureLevel, timeToPause, trendRate, LEVEL_COLOR } from '../lib/exposure';
import { Sep, NoData, Txt } from '../components/Glyphs';

const LINK_TEXT = { off: 'Clip sin vincular', connecting: 'Conectando con el clip', connected: 'Clip vinculado', reconnecting: 'Se perdió el clip, reconectando' };

function sendConfig(link, th) {
  link.send(COMMAND.setLoadLimit, Math.min(250, th.loadLimit));
  link.send(COMMAND.setTiredPct, th.tiredPct);
  link.send(COMMAND.setPauseMinutes, th.pauseMinutes);
  link.send(COMMAND.setAutoPause, th.autoPause ? 1 : 0);
}
const sendPersonal = (link, p) => p && link.send(COMMAND.setPersonalFactor, Math.round(personalFactor(p.heightCm, p.weightKg) * 100));

// App del trabajador (Android, Chrome): vincula su clip por Bluetooth y reenvía las lecturas al supervisor
export default function WorkerApp() {
  const { user, token, logout } = useApp();
  const app = native();   // dentro de la app Android: el servicio nativo maneja el clip, la subida y los comandos
  const workerId = user.workerId;
  const seed = WORKER_SEEDS.find((w) => w.id === workerId);
  const [link, setLink] = useState({ status: 'off', deviceName: null, error: null });
  const [last, setLast] = useState(null);
  const [lastAt, setLastAt] = useState(0);
  const [stream, setStream] = useState('off');
  const [sent, setSent] = useState({ ok: 0, fail: 0 });
  const [notice, setNotice] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const linkRef = useRef(null);
  const thRef = useRef(DEFAULT_THRESHOLDS);
  const profRef = useRef(seed ? { heightCm: seed.heightCm, weightKg: seed.weightKg } : null);
  const [th, setTh] = useState(DEFAULT_THRESHOLDS);
  const [heat, setHeat] = useState(null);   // nivel de calor del WBGT estimado (servidor)
  const [pending, setPending] = useState(null);
  // lecturas recientes de exposición, para estimar el ritmo (y con él, el tiempo hasta la pausa)
  const [samples, setSamples] = useState([]);
  const addSample = (t, load) => setSamples((prev) => (prev.length && prev[prev.length - 1].t === t ? prev
    : [...prev.filter((x) => t - x.t < 180000 && x.load <= load), { t, load }]));   // pausa enviada desde la app, esperando que el clip cambie de estado

  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);

  const post = useMemo(() => (path, body) => request(path, { token, method: 'POST', body }).catch((e) => {
    if (e.status === 401) logout();
    throw e;
  }), [token, logout]);

  // Dentro de la app: se lee el estado del servicio nativo cada segundo
  useEffect(() => {
    if (!app) return undefined;
    const read = () => {
      const c = parseClipState(app.clipState());
      setLink(c.link); setLast(c.last); setLastAt(c.lastAt); if (c.last) addSample(c.lastAt, c.last.load); setSent(c.sent); setStream(c.stream); setHeat(c.heat);
      setNotice(c.notice && Date.now() - c.notice.at < 8000 ? c.notice.text : null);
      if (c.expired) logout();   // el servidor rechazó la sesión del servicio: volver a entrar
    };
    read();
    const id = setInterval(read, 1000);
    return () => clearInterval(id);
  }, [app, logout]);

  // Enlace Bluetooth con el clip (navegador)
  useEffect(() => {
    if (app) return undefined;
    const l = createClipLink({
      onMessage: (msg) => {
        setLast(msg); setLastAt(Date.now()); addSample(Date.now(), msg.load);
        post('/api/telemetry', { workerId, msg })
          .then(() => setSent((s) => ({ ...s, ok: s.ok + 1 })))
          .catch(() => setSent((s) => ({ ...s, fail: s.fail + 1 })));
      },
      onStatus: (st) => {
        setLink({ status: st.status, deviceName: st.deviceName, error: st.error });
        if (st.status === 'off') setLast(null);
        post('/api/link', { workerId, link: st.status, device: st.deviceName || '' }).catch(() => {});
      },
    });
    linkRef.current = l;
    return () => l.disconnect();
  }, [workerId, post, app]);

  // Tiempo real desde el servidor: comandos del supervisor, umbrales y datos personales
  // (dentro de la app los recibe el servicio nativo, para que una pausa pedida no se pierda)
  useEffect(() => {
    if (app) return undefined;
    const es = openStream(token, {
      state: (d) => {
        thRef.current = { ...DEFAULT_THRESHOLDS, ...d.config }; setTh(thRef.current);
        if (d.profiles?.[workerId]) profRef.current = d.profiles[workerId];
        if (linkRef.current?.connected) { sendConfig(linkRef.current, thRef.current); sendPersonal(linkRef.current, profRef.current); }
      },
      config: (c) => { thRef.current = { ...thRef.current, ...c }; setTh(thRef.current); if (linkRef.current?.connected) sendConfig(linkRef.current, thRef.current); },
      profile: (p) => { profRef.current = p; if (linkRef.current?.connected) sendPersonal(linkRef.current, p); },
      heat: (h) => setHeat(h.source === 'wbgt' ? h : null),
      command: (c) => {
        if (linkRef.current?.connected) linkRef.current.send(c.cmd, c.arg);
        const txt = { [COMMAND.pauseRequest]: 'El supervisor pidió una pausa de hidratación y descanso.', [COMMAND.cancelPauseRequest]: 'El supervisor retiró la solicitud de pausa.', [COMMAND.identify]: 'El supervisor está ubicando tu clip.' }[c.cmd];
        if (txt) { setNotice(txt); setTimeout(() => setNotice(null), 8000); }
        navigator.vibrate?.(200);
      },
    }, { workerId, onOpen: () => setStream('connected'), onError: () => setStream('reconnecting') });
    return () => es.close();
  }, [token, workerId, app]);

  // Mantener la pantalla encendida mientras el clip está vinculado (Android puede cortar el Bluetooth web en segundo plano)
  useEffect(() => {
    if (app || link.status === 'off' || !('wakeLock' in navigator)) return undefined;
    let lock = null;
    const get = () => navigator.wakeLock.request('screen').then((l) => { lock = l; }).catch(() => {});
    const onVis = () => { if (document.visibilityState === 'visible') get(); };
    get();
    document.addEventListener('visibilitychange', onVis);
    return () => { document.removeEventListener('visibilitychange', onVis); lock?.release().catch(() => {}); };
  }, [link.status, app]);

  const connect = async () => {
    try {
      await linkRef.current.connect();
      sendConfig(linkRef.current, thRef.current);
      sendPersonal(linkRef.current, profRef.current);
    } catch { /* el error queda en link.error */ }
  };

  const m = last;
  const fresh = m && now - lastAt < 8000;
  const code = m ? STATE_CODES[m.state] ?? 'normal' : null;
  const st = code && fresh ? STATUS[code] : STATUS.offline;
  const hi = m?.env.ok ? (m.env.heatIndexC ?? heatIndexC(m.env.tempC, m.env.rhPct)) : null;
  const cat = hi != null ? hiCategory(hi) : null;
  const pauseLeft = Math.max(0, Math.ceil(th.pauseMinutes - (m?.stateS || 0) / 60));
  const head = m && fresh ? workerHeadline(code, { reqBySupervisor: m.requestBySupervisor, pauseLeftMin: pauseLeft }) : null;
  const action = m && fresh && link.status === 'connected' ? pauseAction(code) : null;
  // el botón queda «enviando» hasta que el clip cambia de estado; a los 3 s sin cambio se indica usar el botón del clip
  // cuando el clip cambia de estado, la pausa enviada deja de esperar (no vuelve a «Enviando» si regresa al mismo estado)
  if (pending && !pendingAfter(pending, code)) setPending(null);
  const waiting = !!pendingAfter(pending, code);
  const slow = waiting && now - pending.at > 3000;
  const sendPause = (arg) => {
    setPending({ from: code, at: Date.now() });
    if (app) app.sendPause(arg);
    else linkRef.current?.send(COMMAND.pause, arg);
  };
  const lvl = exposureLevel(m?.load);
  const resting = code === 'pausa' || code === 'finPausa';
  const eta = timeToPause({ load: m?.load ?? 0, rate: trendRate(samples), resting, pauseLeftMin: pauseLeft });
  const ringColor = code && fresh ? (resting ? st.hex : LEVEL_COLOR[lvl.tone]) : 'var(--color-line-2)';
  const titleColor = head?.tone === 'alert' ? 'var(--color-accent)' : 'var(--color-ink)';
  const chip = (label, value) => (
    <div className="rounded-2xl border border-line-2 px-3 py-2.5 min-w-0">
      <p className="text-[10px] text-muted truncate"><Txt>{label}</Txt></p>
      <p className="font-display font-bold text-[15px] text-ink truncate mt-0.5"><Txt>{value}</Txt></p>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-1.5 hg-heat-scale" />
      <header className="px-5 pt-4 flex items-center gap-3 text-xs text-muted">
        <span className="flex-1 truncate">{user.name}</span>
        <span className="inline-flex items-center gap-1.5">
          {link.status === 'connected' ? <Bluetooth className="w-3.5 h-3.5 text-hs-teal" /> : link.status === 'off' ? <BluetoothOff className="w-3.5 h-3.5" /> : <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
          {link.status === 'connected' ? <>clip{m ? <><Sep />{m.battery.pct} %</> : ''}</> : LINK_TEXT[link.status].toLowerCase()}
        </span>
        <ThemeToggle />
        <button onClick={logout} className="p-2 -mr-2 rounded-full hover:bg-surface-2 cursor-pointer" title="Cerrar sesión" aria-label="Cerrar sesión"><LogOut className="w-4 h-4" /></button>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto px-5 pb-6 flex flex-col">
        <p className="hg-logo text-[13px] text-ink mt-3">HEATGUARD <span className="text-accent">CLIP</span></p>
        {notice && <div className="mt-4 rounded-2xl bg-accent text-white px-4 py-3 text-sm font-semibold hg-enter">{notice}</div>}

        <h1 className="mt-6 text-[2rem] leading-[1.05] font-bold hg-enter" style={{ color: titleColor }}>{head ? head.title : LINK_TEXT[link.status]}</h1>
        <p className="mt-2 text-xs text-muted leading-relaxed hg-enter" style={{ '--d': '60ms' }}>
          {head ? head.hint : link.status === 'off' ? 'Vincula tu clip para ver tu exposición al calor.' : 'Esperando lecturas del clip'}
        </p>

        <div className="relative mx-auto mt-7 w-44 h-44 rounded-full grid place-items-center hg-enter" style={{ '--d': '120ms', background: `conic-gradient(${ringColor} 0 ${m && fresh ? lvl.level * 10 : 0}%, var(--color-line) 0)` }}>
          <div className="absolute inset-3 rounded-full bg-page" />
          <div className="relative text-center">
            <p className="hg-num text-4xl text-ink">{m && fresh ? eta.text : <NoData />}</p>
            <p className="text-[10px] tracking-[0.14em] text-muted mt-1.5 uppercase">{m && fresh ? eta.hint : 'exposición'}</p>
          </div>
        </div>
        {m && fresh && (
          <p className="text-center mt-3 text-sm hg-enter" style={{ '--d': '150ms' }}>
            <span className={`font-display font-bold ${lvl.tone === 'alert' ? 'bg-st-descanso text-white px-2.5 py-0.5 rounded-lg pulse-crit' : ''}`} >Nivel {lvl.level} de 10</span>
            <span className="text-muted"><Sep />{lvl.label.toLowerCase()}</span>
          </p>
        )}

        {m && (
          <div className="grid grid-cols-2 gap-2 mt-7 hg-enter" style={{ '--d': '180ms' }}>
            {heat ? chip('calor obra · WBGT', heat.label) : chip(`sensación térmica${cat ? ` · ${cat.label.toLowerCase()}` : ''}`, hi != null ? `${hi.toFixed(1)}°` : '—')}
            {chip('temp · humedad', m.env.ok ? `${m.env.tempC.toFixed(1)}° · ${Math.round(m.env.rhPct)}%` : 'sin sensor')}
            {chip('movimiento', m.motion.ok ? movLevel(m.motion.index).toLowerCase() : 'sin sensor')}
            {chip('pausas hoy', m.pauses)}
          </div>
        )}

        <div className="mt-auto pt-8 space-y-2">
          {link.status === 'off' ? (
            <button className="btn-primary w-full py-4 text-base" disabled={!bluetoothSupported() && !app} onClick={() => (app ? app.link() : connect())}>
              <Bluetooth className="w-5 h-5" />Vincular clip
            </button>
          ) : action ? (
            <button className={`${head?.tone === 'alert' ? 'btn-primary' : 'btn-secondary'} w-full py-4 text-base font-display font-bold`} disabled={waiting} onClick={() => sendPause(action.arg)}>
              {waiting ? 'Enviando' : action.label}
            </button>
          ) : null}
          {slow && <p className="text-xs text-center text-muted">Si no cambia, mantén el botón del clip 2 s.</p>}
          {link.status !== 'off' && (
            <div className="flex gap-2">
              <button className="btn-secondary flex-1" onClick={() => (app ? app.identify() : linkRef.current.send(COMMAND.identify))}><Vibrate className="w-4 h-4" />Ubicar clip</button>
              <button className="btn-secondary flex-1" onClick={() => (app ? app.unlink() : linkRef.current.disconnect())}>Desvincular</button>
            </div>
          )}
          {!bluetoothSupported() && !app && <p className="text-xs text-st-cansancio-text">Este navegador no tiene Bluetooth web.</p>}
          {link.error && <p className="text-xs text-st-descanso">{link.error}</p>}
          <p className="text-[11px] text-muted flex items-center gap-1.5 justify-center pt-1">
            <Server className="w-3 h-3" />
            servidor {stream === 'connected' ? 'en línea' : 'reconectando'}
            {link.status !== 'off' && <><Sep />{sent.ok} lecturas enviadas{sent.fail ? `, ${sent.fail} fallidas` : ''}</>}
          </p>
        </div>
      </main>
    </div>
  );
}
