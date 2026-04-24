import { useEffect } from 'react';
import { MetricsPanel } from './components/MetricsPanel';
import { StadiumMap } from './components/StadiumMap';
import { useStore } from './store/useStore';
import { startTelemetry } from './services/telemetry';
import './App.css';

function App() {
  const { sirenMode, setSirenMode } = useStore();

  useEffect(() => {
    // Request Notification permission for Admin alerts
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        Notification.requestPermission();
      }
    }
    startTelemetry();
  }, []);

  return (
    <div className={`dashboard-container ${sirenMode ? 'siren-active-global' : ''}`}>
      <div className="global-header" style={{ position: 'absolute', top: 15, right: 15, zIndex: 100 }}>
        <button 
          onClick={() => setSirenMode(!sirenMode)}
          style={{
            background: sirenMode ? '#000' : 'var(--alert-red)',
            color: sirenMode ? 'var(--alert-red)' : '#fff',
            border: `2px solid ${sirenMode ? 'var(--alert-red)' : 'transparent'}`,
            padding: '10px 20px',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer',
            animation: sirenMode ? 'pulse 1s infinite' : 'none'
          }}
        >
          {sirenMode ? '🚨 DISABLE SIREN' : '🚨 ACTIVATE SIREN'}
        </button>
      </div>
      <div className="map-pane glass-panel">
        <StadiumMap />
      </div>
      <div className="metrics-pane">
        <MetricsPanel />
      </div>
    </div>
  );
}

export default App;
