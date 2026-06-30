import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Equipment from './pages/Equipment';
import EquipmentProfile from './pages/EquipmentProfile';
import Projects from './pages/Projects';
import MasterData from './pages/MasterData';
import UserManagement from './pages/UserManagement';
import Finance from './pages/Finance';
import Maintenance from './pages/Maintenance';
import Drivers from './pages/Drivers';
import Transfers from './pages/Transfers';
import MeterReadings from './pages/MeterReadings';
import BreakdownPage from './pages/BreakdownPage';
import Purchasing from './pages/Purchasing';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="equipment" element={<Equipment />} />
          <Route path="equipment/:id" element={<EquipmentProfile />} />
          <Route path="projects" element={<Projects />} />
          <Route path="maintenance" element={<Maintenance />} />
          <Route path="purchasing" element={<Purchasing />} />
          <Route path="transfers" element={<Transfers />} />
          <Route path="meter-readings" element={<MeterReadings />} />
          <Route path="finance" element={<Finance />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="drivers" element={<Drivers />} />
          <Route path="master-data" element={<MasterData />} />
          <Route path="breakdown/:id" element={<BreakdownPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
