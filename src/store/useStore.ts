import { create } from 'zustand';

export interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  message: string;
  zone: string;
}

interface StadiumState {
  totalAttendance: number;
  heatIndex: number;
  alerts: Alert[];
  sirenMode: boolean;
  activeLevel: number;
  predictionOffset: number;
  matchState: string;
  matchPhase: string;
  phaseProgress: number;
  zoneDensities: Record<string, number>;
  setSirenMode: (active: boolean) => void;
  setActiveLevel: (level: number) => void;
  setPredictionOffset: (offset: number) => void;
  updateTelemetry: (data: Partial<StadiumState>) => void;
  addAlert: (alert: Alert) => void;
}

export const useStore = create<StadiumState>((set) => ({
  totalAttendance: 0,
  heatIndex: 28,
  alerts: [],
  sirenMode: false,
  activeLevel: 1,
  predictionOffset: 0,
  matchState: 'Connecting...',
  matchPhase: 'INIT',
  phaseProgress: 0,
  zoneDensities: {},
  setSirenMode: (active) => set({ sirenMode: active }),
  setActiveLevel: (level) => set({ activeLevel: level }),
  setPredictionOffset: (offset) => set({ predictionOffset: offset }),
  updateTelemetry: (data) => set((state) => ({ ...state, ...data })),
  addAlert: (alert) => set((state) => {
    if (alert.type === 'critical' && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(`🚨 Critical Alert: ${alert.zone}`, {
        body: alert.message,
      });
    }
    // Keep up to 50 alerts in history
    return { alerts: [alert, ...state.alerts].slice(0, 50) };
  })
}));
