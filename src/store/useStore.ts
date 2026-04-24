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
  setSirenMode: (active: boolean) => void;
  updateTelemetry: (data: Partial<StadiumState>) => void;
  addAlert: (alert: Alert) => void;
}

export const useStore = create<StadiumState>((set) => ({
  totalAttendance: 85400,
  heatIndex: 32,
  alerts: [],
  sirenMode: false,
  setSirenMode: (active) => set({ sirenMode: active }),
  updateTelemetry: (data) => set((state) => ({ ...state, ...data })),
  addAlert: (alert) => set((state) => ({ alerts: [alert, ...state.alerts].slice(0, 5) }))
}));
