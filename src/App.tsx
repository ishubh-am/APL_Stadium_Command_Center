import React, { useEffect } from 'react';
import { MetricsPanel } from './components/MetricsPanel';
import { startTelemetry } from './services/telemetry';
import './App.css';

function App() {
  useEffect(() => {
    startTelemetry();
  }, []);

  return (
    <div className="dashboard-container">
      <div className="map-pane glass-panel">
        <div className="placeholder-map">
          <h2>Stadium Map (Level 1)</h2>
          <p>Interactive SVG mapping goes here.</p>
        </div>
      </div>
      <div className="metrics-pane">
        <MetricsPanel />
      </div>
    </div>
  );
}

export default App;
