import { Link } from 'react-router-dom';
import { BatteryLow, Wifi, WifiOff, Package } from 'lucide-react';
import { useApp } from '../context/AppContext';
import KpiCard from '../components/KpiCard';
import { BatteryPill } from '../components/Charts';
import PhoneClipsCard from '../components/PhoneClipsCard';
import LiveClipCard from '../components/LiveClipCard';
import SourceBadge from '../components/SourceBadge';
import { TELEMETRY_VERSION } from '../lib/telemetry';
import { signalDetail } from '../lib/format';
import { useStableOrder } from '../hooks/useStableOrder';
import { Sep, NoData } from '../components/Glyphs';

export default function Devices() {
  const { allWorkers: workers, sim, liveIds } = useApp();
  const isLive = (id) => liveIds.includes(id);
  const online = workers.filter((w) => w.online).length;
  const low = workers.filter((w) => w.battery < 20).length;
  const sorted = useStableOrder([...workers].sort((a, b) => isLive(b.id) - isLive(a.id) || a.battery - b.battery), liveIds.join());

  return (
    <div className="page-layout">
      <div>
        <p className="hg-label">Gestión</p><h1 className="text-3xl font-bold text-ink mt-1">Dispositivos</h1>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard icon={Wifi} label="En línea" value={online} tone="green" hint={`de ${workers.length} asignados`} />
        <KpiCard icon={WifiOff} label="Sin señal" value={workers.length - online} tone="red" />
        <KpiCard icon={BatteryLow} label="Batería < 20%" value={low} tone="heat" />
        <KpiCard icon={Package} label="En bodega" value={sim.spare.length} tone="navy" hint="listos para asignar" />
      </div>

      <PhoneClipsCard />
      <LiveClipCard />

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-line bg-surface-2/50">
            <tr><th className="th">Clip</th><th className="th">Asignado a</th><th className="th">Montaje</th><th className="th">Batería</th><th className="th">Señal</th><th className="th">Firmware</th><th className="th">Datos</th><th className="th">Estado</th></tr>
          </thead>
          <tbody>
            {sorted.map((w) => (
              <tr key={w.id} className={isLive(w.id) ? 'live-row' : 'border-b border-slate-50'}>
                <td className="td font-mono font-semibold">{w.deviceId}</td>
                <td className="td"><Link to={`/cuadrilla/${w.id}`} className="text-ink-2 hover:text-heat-600 no-underline font-medium">{w.name}</Link></td>
                <td className="td capitalize text-slate-600">{w.mount}</td>
                <td className="td"><BatteryPill level={w.battery} /></td>
                <td className="td text-slate-600">{signalDetail(w.signal)}</td>
                <td className="td text-slate-600">{w.source === 'clip' ? <>heatguard_clip<Sep />contrato v{TELEMETRY_VERSION}</> : '1.4.2 (simulado)'}</td>
                <td className="td"><SourceBadge source={w.source} compact /></td>
                <td className="td">{w.online
                  ? <span className="badge bg-green-50 text-green-700 border-green-200">En línea</span>
                  : <span className="badge bg-slate-100 text-slate-600 border-slate-200">Sin señal</span>}</td>
              </tr>
            ))}
            {sim.spare.map((d) => (
              <tr key={d.id} className="border-b border-slate-50 bg-slate-50/50">
                <td className="td font-mono font-semibold">{d.id}</td>
                <td className="td text-slate-400">Sin asignar</td><td className="td text-slate-400"><NoData /></td>
                <td className="td"><BatteryPill level={d.battery} /></td><td className="td text-slate-400"><NoData /></td>
                <td className="td text-slate-600">{d.firmware} (simulado)</td><td className="td text-slate-400"><NoData /></td>
                <td className="td"><span className="badge bg-slate-100 text-slate-600 border-slate-200">Bodega</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
