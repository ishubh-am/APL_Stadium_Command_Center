import { useStore } from '../store/useStore';
import './MetricsPanel.css';

export const MetricsPanel: React.FC = () => {
  const { totalAttendance, heatIndex, alerts, matchState, phaseProgress } = useStore();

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
