import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Package, Truck, Activity, Map as MapIcon, Route } from 'lucide-react';

function Dashboard({ vehicles }) {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    // Fetch analytics data
    axios.get('http://localhost:5000/api/analytics')
      .then(res => setAnalytics(res.data))
      .catch(err => console.error(err));
  }, []);

  if (!analytics) return <div className="loading-container"><div className="spinner"></div><p>Loading Dashboard...</p></div>;

  return (
    <div className="dashboard-view">
      
      <div className="metric-cards">
        <div className="metric-card glass-panel">
          <div className="metric-header">
            <span>Total Deliveries</span>
            <Package size={24} className="metric-icon blue" />
          </div>
          <div className="metric-value">{analytics.totalDeliveries}</div>
          <div style={{ color: 'var(--success-color)', fontSize: '14px', marginTop: '8px' }}>+12% from last week</div>
        </div>
        
        <div className="metric-card glass-panel">
          <div className="metric-header">
            <span>Active Vehicles</span>
            <Truck size={24} className="metric-icon green" />
          </div>
          <div className="metric-value">{vehicles.length}</div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>
            {vehicles.filter(v => v.status === 'In Transit').length} in transit
          </div>
        </div>

        <div className="metric-card glass-panel">
          <div className="metric-header">
            <span>On-Time Delivery</span>
            <Activity size={24} className="metric-icon purple" />
          </div>
          <div className="metric-value">{analytics.onTimeRate}</div>
          <div style={{ color: 'var(--success-color)', fontSize: '14px', marginTop: '8px' }}>Consistently high</div>
        </div>

        <div className="metric-card glass-panel">
          <div className="metric-header">
            <span>Total Route Distance</span>
            <Route size={24} className="metric-icon orange" />
          </div>
          <div className="metric-value">{analytics.totalDistance}</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '8px' }}>Current month</div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '24px' }}>
        <h2 style={{ marginBottom: '24px', fontSize: '20px', fontWeight: '600' }}>Recent Fleet Activity</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Vehicle Name</th>
              <th>Status</th>
              <th>Speed (mph)</th>
              <th>Battery / Fuel</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map(v => (
              <tr key={v.id}>
                <td style={{ fontWeight: 500 }}>{v.name}</td>
                <td>
                  <span className={`status-badge ${v.status.toLowerCase().replace(' ', '-')}`}>
                    {v.status}
                  </span>
                </td>
                <td>{v.speed}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px'}}>
                    <div style={{ width: '100px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${v.battery}%`, height: '100%', background: v.battery > 50 ? 'var(--success-color)' : 'var(--warning-color)' }}></div>
                    </div>
                    <span style={{ fontSize: '13px' }}>{v.battery}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
    </div>
  );
}

export default Dashboard;
