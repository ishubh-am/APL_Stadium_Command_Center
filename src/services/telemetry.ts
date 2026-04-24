import { useStore } from '../store/useStore';

export const startTelemetry = () => {
  setInterval(() => {
    const current = useStore.getState();
    const newAttendance = current.totalAttendance + Math.floor(Math.random() * 10 - 2);
    
    // Simulate random alert
    if (Math.random() > 0.9) {
      current.addAlert({
        id: Date.now().toString(),
        type: Math.random() > 0.5 ? 'warning' : 'critical',
        message: 'Crowd density increasing',
        zone: `Gate ${Math.floor(Math.random() * 4) + 1}`
      });
    }

    current.updateTelemetry({ totalAttendance: newAttendance });
  }, 2000);
};
