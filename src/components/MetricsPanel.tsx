import React from 'react';
import { useStore } from '../store/useStore';
import './MetricsPanel.css';

export const MetricsPanel: React.FC = () => {
  const { totalAttendance, heatIndex, alerts } = useStore();

  return (
    <div className="metrics-panel glass-panel">
      <h2>Live Metrics</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="label">Attendance</span>
          <span className="value">{totalAttendance.toLocaleString()}</span>
        </div>
        <div className="stat-card">
          <span className="label">Heat Index</span>
          <span className="value">{heatIndex}°C</span>
        </div>
      </div>
      
      <div className="alerts-section">
        <h3>Active Alerts</h3>
        <div className="alerts-list">
          {alerts.map(a => (
            <div key={a.id} className={`alert-item ${a.type}`}>
              <strong>{a.zone}:</strong> {a.message}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
