import { useStore } from '../store/useStore';

export const startTelemetry = () => {
  const connect = () => {
    // In production (Cloud Run), use the same host over wss://
    // In local dev, use ws://localhost:8080
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const host = window.location.hostname === 'localhost'
      ? 'localhost:8080'
      : window.location.host;
    const ws = new WebSocket(`${protocol}://${host}`);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const store = useStore.getState();

      if (data.type === 'ALERT') {
        store.addAlert(data.payload);
      } else if (data.type === 'TELEMETRY') {
        const payload = data.payload;
        // Transform zone densities from { 'gate-1': { density: 0.5 } } to { 'gate-1': 0.5 }
        const mappedDensities: Record<string, number> = {};
        for (const [key, val] of Object.entries(payload.zones)) {
          mappedDensities[key] = (val as any).density;
        }

        store.updateTelemetry({
          totalAttendance: payload.totalAttendance,
          heatIndex: payload.heatIndex,
          matchState: payload.matchState,
          matchPhase: payload.matchPhase,
          phaseProgress: payload.phaseProgress,
          zoneDensities: mappedDensities
        });
      }
    };

    ws.onclose = () => {
      setTimeout(connect, 3000); // Reconnect on disconnect
    };
  };

  connect();
};
