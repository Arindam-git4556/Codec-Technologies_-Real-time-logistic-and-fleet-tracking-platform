import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PackageSearch } from 'lucide-react';

function Shipments() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch shipments data
    axios.get('http://localhost:5000/api/shipments')
      .then(res => {
        setShipments(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading-container"><div className="spinner"></div><p>Loading Shipments...</p></div>;

  return (
    <div className="dashboard-view">
      <div className="glass-panel" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <PackageSearch size={24} style={{ color: 'var(--accent-color)' }} />
            Active Shipments
          </h2>
          <div style={{ position: 'relative' }}>
            <input 
              type="text" 
              placeholder="Search shipments..." 
              style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--panel-border)', background: 'rgba(0,0,0,0.2)', color: 'white', width: '250px' }} 
            />
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Tracking ID</th>
              <th>Origin</th>
              <th>Destination</th>
              <th>Status</th>
              <th>Est. Delivery</th>
              <th>Vehicle ID</th>
            </tr>
          </thead>
          <tbody>
            {shipments.map(s => (
              <tr key={s.id}>
                <td style={{ fontWeight: '600', color: 'var(--accent-color)' }}>{s.id}</td>
                <td>{s.origin}</td>
                <td>{s.destination}</td>
                <td>
                  <span className={`status-badge ${s.status.toLowerCase().replace(' ', '-')}`}>
                    {s.status}
                  </span>
                </td>
                <td>{new Date(s.estimatedDelivery).toLocaleString()}</td>
                <td>{s.vehicleId || 'Unassigned'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Shipments;
