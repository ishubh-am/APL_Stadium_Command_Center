import { useStore } from '../store/useStore';
import './StadiumMap.css';

export const StadiumMap: React.FC = () => {
  const { sirenMode, activeLevel, setActiveLevel, predictionOffset, setPredictionOffset, zoneDensities, alerts } = useStore();
  
  // Simulated zones for the stadium based on levels
  const getZonesForLevel = (level: number) => {
    if (level === 1) {
      return [
        { id: 'gate-1', name: 'Gate 1 (North)', type: 'gate' },
        { id: 'gate-2', name: 'Gate 2 (East)', type: 'gate' },
        { id: 'gate-3', name: 'Gate 3 (South)', type: 'gate' },
        { id: 'gate-4', name: 'Gate 4 (West)', type: 'gate' },
        { id: 'concourse-a', name: 'Concourse A', type: 'concourse' },
        { id: 'concourse-b', name: 'Concourse B', type: 'concourse' },
      ];
    } else if (level === 2) {
      return [
        { id: 'food-court-1', name: 'F&B North', type: 'food' },
        { id: 'food-court-2', name: 'F&B South', type: 'food' },
        { id: 'lounge-a', name: 'VIP Lounge', type: 'concourse' },
      ];
    } else {
      return [
        { id: 'upper-tier-n', name: 'Upper North', type: 'seating' },
        { id: 'upper-tier-s', name: 'Upper South', type: 'seating' },
      ];
    }
  };

  const getDensityClass = (density: number) => {
    if (sirenMode) return 'siren-active';
    if (density > 0.85) return 'critical';
    if (density > 0.55) return 'warning';
    return 'safe';
  };

  const zones = getZonesForLevel(activeLevel);

  return (
    <div className="stadium-map">
      <div className="map-controls">
        <button className={activeLevel === 1 ? 'active' : ''} onClick={() => setActiveLevel(1)}>Level 1 (Gates)</button>
        <button className={activeLevel === 2 ? 'active' : ''} onClick={() => setActiveLevel(2)}>Level 2 (Concourse)</button>
        <button className={activeLevel === 3 ? 'active' : ''} onClick={() => setActiveLevel(3)}>Level 3 (Upper)</button>
      </div>

      <div className="predictive-control glass-panel">
        <label>
          ⏱️ Predictive Flow Overlay: +{predictionOffset} min
          <input 
            type="range" 
            min="0" max="15" 
            value={predictionOffset} 
            onChange={(e) => setPredictionOffset(parseInt(e.target.value))}
          />
        </label>
      </div>
      
      <div className="map-visual">
        <div className="field">
          <span>Pitch</span>
        </div>
        
        {zones.map((zone) => {
          // Read actual density from WebSockets, fallback to 0.1
          const baseDensity = zoneDensities[zone.id] || 0.1;
          // Simulate predictive growth
          const predictedDensity = Math.min(1.0, baseDensity + (predictionOffset * 0.02 * baseDensity));
          
          // Check if this zone has an active alert
          const hasAlert = alerts.some(a => a.zone === zone.name || a.zone === zone.id);
          const alertClass = hasAlert ? 'has-active-alert' : '';

          return (
            <div 
              key={zone.id} 
              className={`zone ${zone.type} ${getDensityClass(predictedDensity)} ${alertClass}`}
              id={zone.id}
            >
              {hasAlert && <span className="zone-alert-icon">⚠️</span>}
              <span className="zone-name">{zone.name}</span>
              {predictionOffset > 0 && <div className="prediction-indicator">{(predictedDensity * 100).toFixed(0)}%</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
};
