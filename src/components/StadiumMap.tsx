import { useStore } from '../store/useStore';
import './StadiumMap.css';

export const StadiumMap: React.FC = () => {
  const { sirenMode, activeLevel, setActiveLevel, predictionOffset, setPredictionOffset } = useStore();
  
  // Simulated zones for the stadium based on levels
  const getZonesForLevel = (level: number) => {
    if (level === 1) {
      return [
        { id: 'gate-1', name: 'Gate 1 (North)', type: 'gate', baseDensity: 0.8 },
        { id: 'gate-2', name: 'Gate 2 (East)', type: 'gate', baseDensity: 0.4 },
        { id: 'gate-3', name: 'Gate 3 (South)', type: 'gate', baseDensity: 0.9 },
        { id: 'gate-4', name: 'Gate 4 (West)', type: 'gate', baseDensity: 0.2 },
        { id: 'concourse-a', name: 'Concourse A', type: 'concourse', baseDensity: 0.6 },
        { id: 'concourse-b', name: 'Concourse B', type: 'concourse', baseDensity: 0.5 },
      ];
    } else if (level === 2) {
      return [
        { id: 'food-court-1', name: 'F&B North', type: 'food', baseDensity: 0.95 },
        { id: 'food-court-2', name: 'F&B South', type: 'food', baseDensity: 0.3 },
        { id: 'lounge-a', name: 'VIP Lounge', type: 'concourse', baseDensity: 0.2 },
      ];
    } else {
      return [
        { id: 'upper-tier-n', name: 'Upper North', type: 'seating', baseDensity: 0.7 },
        { id: 'upper-tier-s', name: 'Upper South', type: 'seating', baseDensity: 0.8 },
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
          // Simulate predictive growth: density increases over time based on current value
          const predictedDensity = Math.min(1.0, zone.baseDensity + (predictionOffset * 0.02 * zone.baseDensity));
          
          return (
            <div 
              key={zone.id} 
              className={`zone ${zone.type} ${getDensityClass(predictedDensity)}`}
              id={zone.id}
            >
              {zone.name}
              {predictionOffset > 0 && <div className="prediction-indicator">{(predictedDensity * 100).toFixed(0)}%</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
};
