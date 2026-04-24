import React from 'react';
import { useStore } from '../store/useStore';
import './StadiumMap.css';

export const StadiumMap: React.FC = () => {
  const { sirenMode } = useStore();
  
  // Simulated zones for the stadium
  const zones = [
    { id: 'gate-1', name: 'Gate 1 (North)', type: 'gate', density: 0.8 },
    { id: 'gate-2', name: 'Gate 2 (East)', type: 'gate', density: 0.4 },
    { id: 'gate-3', name: 'Gate 3 (South)', type: 'gate', density: 0.9 },
    { id: 'gate-4', name: 'Gate 4 (West)', type: 'gate', density: 0.2 },
    { id: 'concourse-a', name: 'Concourse A', type: 'concourse', density: 0.6 },
    { id: 'concourse-b', name: 'Concourse B', type: 'concourse', density: 0.5 },
  ];

  const getDensityClass = (density: number) => {
    if (sirenMode) return 'siren-active';
    if (density > 0.8) return 'critical';
    if (density > 0.5) return 'warning';
    return 'safe';
  };

  return (
    <div className="stadium-map">
      <div className="map-controls">
        <button className="active">Level 1</button>
        <button>Level 2</button>
        <button>Level 3</button>
      </div>
      
      <div className="map-visual">
        {/* Abstract representation of the stadium */}
        <div className="field">
          <span>Pitch</span>
        </div>
        
        {zones.map((zone) => (
          <div 
            key={zone.id} 
            className={`zone ${zone.type} ${getDensityClass(zone.density)}`}
            id={zone.id}
          >
            {zone.name}
          </div>
        ))}
      </div>
    </div>
  );
};
