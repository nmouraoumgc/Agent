import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import Events from './pages/Events';
import DesertStorm from './pages/DesertStorm';
import AllianceDuel from './pages/AllianceDuel';
import WarReadiness from './pages/WarReadiness';
import ShieldRisk from './pages/ShieldRisk';
import Relocation from './pages/Relocation';
import Incidents from './pages/Incidents';
import Diplomacy from './pages/Diplomacy';
import Recruitment from './pages/Recruitment';
import R4Tasks from './pages/R4Tasks';
import Announcements from './pages/Announcements';
import Screenshots from './pages/Screenshots';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import { AppProvider } from './store/appStore';

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="members" element={<Members />} />
          <Route path="events" element={<Events />} />
          <Route path="desert-storm" element={<DesertStorm />} />
          <Route path="alliance-duel" element={<AllianceDuel />} />
          <Route path="war-readiness" element={<WarReadiness />} />
          <Route path="shield-risk" element={<ShieldRisk />} />
          <Route path="relocation" element={<Relocation />} />
          <Route path="incidents" element={<Incidents />} />
          <Route path="diplomacy" element={<Diplomacy />} />
          <Route path="recruitment" element={<Recruitment />} />
          <Route path="r4-tasks" element={<R4Tasks />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="screenshots" element={<Screenshots />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </AppProvider>
  );
}
