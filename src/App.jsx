import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';
import { LayoutDashboard, Truck, Package, Settings, Bell, Search, Map as MapIcon } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import LiveTracking from './pages/LiveTracking';
import Shipments from './pages/Shipments';

const socket = io('http://localhost:5000');

function Sidebar() {
  const location = useLocation();
  const path = location.pathname;

  return (
    <nav className="sidebar">
      <div className="logo-container">
        <MapIcon className="logo-icon" size={28} />
        <span>AeroTrack</span>
      </div>
      <ul className="nav-links">
        <li>
          <Link to="/" className={`nav-item ${path === '/' ? 'active' : ''}`}>
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
        </li>
        <li>
          <Link to="/tracking" className={`nav-item ${path === '/tracking' ? 'active' : ''}`}>
            <Truck size={20} />
            Live Tracking
          </Link>
        </li>
        <li>
          <Link to="/shipments" className={`nav-item ${path === '/shipments' ? 'active' : ''}`}>
            <Package size={20} />
            Shipments
          </Link>
        </li>
      </ul>
      <div style={{ marginTop: 'auto' }}>
        <ul className="nav-links">
          <li>
             <Link to="/settings" className="nav-item">
              <Settings size={20} />
              Settings
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

function Header() {
  const location = useLocation();
  const titleMap = {
    '/': 'Platform Overview',
    '/tracking': 'Live Fleet Tracking',
    '/shipments': 'Shipment Management'
  };

  const title = titleMap[location.pathname] || 'Dashboard';

  return (
    <header className="app-header">
      <h1 className="page-title">{title}</h1>
      <div className="header-actions">
        <Bell size={20} color="var(--text-secondary)" style={{ cursor: 'pointer' }} />
        <div className="user-profile">
          <div className="avatar">JD</div>
          <span style={{ fontSize: '14px', fontWeight: '500' }}>John Doe</span>
        </div>
      </div>
    </header>
  );
}

function App() {
  const [vehicles, setVehicles] = useState([]);

  useEffect(() => {
    socket.on('initialData', (data) => {
      setVehicles(data);
    });

    socket.on('vehicleLocationUpdate', (data) => {
      setVehicles(data);
    });

    return () => {
      socket.off('initialData');
      socket.off('vehicleLocationUpdate');
    };
  }, []);

  return (
    <Router>
      <div className="app-container">
        <Sidebar />
        <main className="main-content">
          <Header />
          <Routes>
            <Route path="/" element={<Dashboard vehicles={vehicles} />} />
            <Route path="/tracking" element={<LiveTracking vehicles={vehicles} />} />
            <Route path="/shipments" element={<Shipments />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
