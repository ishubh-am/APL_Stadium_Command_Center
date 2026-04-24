import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import './MetricsPanel.css';

export const MetricsPanel: React.FC = () => {
  const { totalAttendance, heatIndex, alerts, matchState, phaseProgress } = useStore();
  const criticalAlerts = alerts.filter(a => a.type === 'critical');
  const alertsListRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to top whenever a new alert arrives
  useEffect(() => {
    if (alertsListRef.current) {
      alertsListRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [alerts.length]);

  return (
    <div className="metrics-panel glass-panel">
      <h2>Live Match Context</h2>
      <div className="match-state-card" style={{ background: 'var(--bg-dark)', padding: '15px', borderRadius: '8px', marginBottom: '10px' }}>
        <h3 style={{ margin: '0 0 10px 0', color: 'var(--accent-blue)' }}>{matchState}</h3>
        <div style={{ background: '#333', height: '6px', borderRadius: '3px', width: '100%', overflow: 'hidden' }}>
          <div style={{ background: 'var(--safe-green)', height: '100%', width: `${phaseProgress}%`, transition: 'width 1s linear' }}></div>
        </div>
      </div>

      <h2>Live Metrics</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="label">Total Attendance</span>
          <span className="value">{totalAttendance.toLocaleString()}</span>
        </div>
        <div className="stat-card">
          <span className="label">Heat Index</span>
          <span className="value">{heatIndex}°C</span>
        </div>
      </div>
      
      <div className="alerts-section">
        <h3 style={{ marginTop: 0 }}>
          🚨 Critical Alerts
          {criticalAlerts.length > 0 && (
            <span className="alert-badge">{criticalAlerts.length}</span>
          )}
        </h3>
        <div className="alerts-list" ref={alertsListRef}>
          {criticalAlerts.length === 0 && (
            <div style={{ color: 'var(--text-muted)', padding: '10px', fontStyle: 'italic' }}>No critical alerts</div>
          )}
          {criticalAlerts.map((a, idx) => (
            <div key={a.id} className={`alert-item critical ${idx === 0 ? 'alert-new' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>{a.zone}</strong>
              </div>
              <span>{a.message}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-controls">
        <h3 style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '15px' }}>Admin Controls</h3>
        
        <div className="control-group">
          <h4>SOP Playbooks</h4>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="playbook-btn danger" onClick={() => alert('Executing Medical Emergency Protocol...')}>🏥 Medical Emergency</button>
            <button className="playbook-btn warning" onClick={() => alert('Executing Shelter in Place...')}>⛈️ Shelter In Place</button>
          </div>
        </div>

        <div className="control-group" style={{ marginTop: '15px' }}>
          <h4>Signage Override API</h4>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="playbook-btn info" onClick={() => alert('Signage updated: Redirecting to Gate 4')}>➡️ Redirect to Gate 4</button>
            <button className="playbook-btn info" onClick={() => alert('Signage updated: Concourse A Full')}>🛑 Block Concourse A</button>
          </div>
        </div>

        <div className="control-group" style={{ marginTop: '15px', background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px' }}>
          <h4>Weather Radar Intel</h4>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Rain Probability (Next 30m):</span>
            <span style={{ color: 'var(--alert-red)', fontWeight: 'bold' }}>85%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
