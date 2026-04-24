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
  predictionOffset: number; // minutes into the future (0-15)
  setSirenMode: (active: boolean) => void;
  setActiveLevel: (level: number) => void;
  setPredictionOffset: (offset: number) => void;
  updateTelemetry: (data: Partial<StadiumState>) => void;
  addAlert: (alert: Alert) => void;
}

export const useStore = create<StadiumState>((set) => ({
  totalAttendance: 85400,
  heatIndex: 32,
  alerts: [],
  sirenMode: false,
  activeLevel: 1,
  predictionOffset: 0,
  setSirenMode: (active) => set({ sirenMode: active }),
  setActiveLevel: (level) => set({ activeLevel: level }),
  setPredictionOffset: (offset) => set({ predictionOffset: offset }),
  updateTelemetry: (data) => set((state) => ({ ...state, ...data })),
  addAlert: (alert) => set((state) => {
    // Trigger OS Notification for critical alerts if permitted
    if (alert.type === 'critical' && Notification.permission === 'granted') {
      new Notification(`🚨 Critical Alert: ${alert.zone}`, {
        body: alert.message,
        icon: '/vite.svg'
      });
    }
    return { alerts: [alert, ...state.alerts].slice(0, 5) };
  })
}));
