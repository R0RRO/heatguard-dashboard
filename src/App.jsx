import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import AuthScreen from './components/AuthScreen';
import Toasts from './components/Toasts';
import LiveStrip from './components/LiveStrip';
import PresentationBar from './components/PresentationBar';
import Dashboard from './pages/Dashboard';
import Workers from './pages/Workers';
import WorkerDetail from './pages/WorkerDetail';
import Alerts from './pages/Alerts';
import Devices from './pages/Devices';
import Settings from './pages/Settings';
import WorkerApp from './pages/WorkerApp';
import Users from './pages/Users';
// El visor 3D (three.js) se carga solo al abrir la vista Producto (modo presentación)
const Product = lazy(() => import('./pages/Product'));

// Las rutas antiguas siguen funcionando
function RedirectWorker() {
  const { workerId } = useParams();
  return <Navigate to={`/cuadrilla/${workerId}`} replace />;
}

function AppShell() {
  const { user, isAdmin, token, presentation } = useApp();
  if (!user) return <AuthScreen />;
  if (user.role === 'trabajador') return <WorkerApp />;
  return (
    <div className="min-h-screen">
      <Navbar />
      <LiveStrip />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/cuadrilla" element={<Workers />} />
        <Route path="/cuadrilla/:workerId" element={<WorkerDetail />} />
        <Route path="/bitacora" element={<Alerts />} />
        <Route path="/gestion/dispositivos" element={<Devices />} />
        <Route path="/gestion/usuarios" element={token ? <Users /> : <Navigate to="/" replace />} />
        <Route path="/gestion/pausas" element={isAdmin ? <Settings /> : <Navigate to="/" replace />} />
        <Route path="/producto" element={presentation
          ? <Suspense fallback={<div className="page-layout text-sm text-muted">Cargando…</div>}><Product /></Suspense>
          : <Navigate to="/" replace />} />
        <Route path="/workers" element={<Navigate to="/cuadrilla" replace />} />
        <Route path="/workers/:workerId" element={<RedirectWorker />} />
        <Route path="/alerts" element={<Navigate to="/bitacora" replace />} />
        <Route path="/devices" element={<Navigate to="/gestion/dispositivos" replace />} />
        <Route path="/usuarios" element={<Navigate to="/gestion/usuarios" replace />} />
        <Route path="/settings" element={<Navigate to="/gestion/pausas" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <PresentationBar />
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </BrowserRouter>
  );
}
