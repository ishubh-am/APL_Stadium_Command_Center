import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

console.log("🏟️ Stadium Digital Twin Simulator running on ws://localhost:8080");

const MATCH_STATES = [
  { phase: 'PRE_MATCH', duration: 30, desc: "Fans arriving" },
  { phase: 'FIRST_INNINGS', duration: 45, desc: "Play in progress" },
  { phase: 'INNINGS_BREAK', duration: 20, desc: "Mass movement to concourse" },
  { phase: 'SECOND_INNINGS', duration: 45, desc: "Play in progress" },
  { phase: 'EXODUS', duration: 30, desc: "Match ended, mass exit" }
];

let currentStateIndex = 0;
let phaseTimer = 0;
let totalAttendance = 12000;

const CRITICAL_THRESHOLD = 0.85;

const zones = {
  'gate-1': { type: 'gate', density: 0.1, name: 'Gate 1 (North)' },
  'gate-2': { type: 'gate', density: 0.1, name: 'Gate 2 (East)' },
  'gate-3': { type: 'gate', density: 0.1, name: 'Gate 3 (South)' },
  'gate-4': { type: 'gate', density: 0.1, name: 'Gate 4 (West)' },
  'concourse-a': { type: 'concourse', density: 0.1, name: 'Concourse A' },
  'concourse-b': { type: 'concourse', density: 0.1, name: 'Concourse B' },
  'food-court-1': { type: 'food', density: 0.1, name: 'F&B North' },
  'food-court-2': { type: 'food', density: 0.1, name: 'F&B South' },
  'lounge-a': { type: 'concourse', density: 0.1, name: 'VIP Lounge' },
  'upper-tier-n': { type: 'seating', density: 0.1, name: 'Upper North' },
  'upper-tier-s': { type: 'seating', density: 0.1, name: 'Upper South' }
};

// Track which zones were already critical so we don't spam alerts
const wasCritical = {};
Object.keys(zones).forEach(k => wasCritical[k] = false);
let lastPhase = '';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const rand = (spread = 0.05) => (Math.random() - 0.5) * spread;

const updateSimulation = () => {
  const state = MATCH_STATES[currentStateIndex];
  phaseTimer++;

  // Detect phase change — fire critical alert if it's a dangerous phase
  if (state.phase !== lastPhase) {
    lastPhase = state.phase;
    if (state.phase === 'INNINGS_BREAK' || state.phase === 'EXODUS') {
      broadcast({
        type: 'ALERT',
        payload: {
          id: `phase-${Date.now()}`,
          type: 'critical',
          message: `⚠️ Phase change: ${state.desc}. Expect severe crowd movement.`,
          zone: 'Stadium Wide'
        }
      });
    }
  }

  if (phaseTimer >= state.duration) {
    currentStateIndex = (currentStateIndex + 1) % MATCH_STATES.length;
    phaseTimer = 0;
  }

  const p = MATCH_STATES[currentStateIndex].phase;

  // Update densities based on match phase physics
  if (p === 'PRE_MATCH') {
    totalAttendance = clamp(totalAttendance + Math.floor(Math.random() * 500), 0, 100000);
    Object.keys(zones).forEach(k => {
      if (k.startsWith('gate')) zones[k].density = clamp(0.65 + rand(0.3), 0, 1);
      if (k.startsWith('concourse')) zones[k].density = clamp(0.4 + rand(0.2), 0, 1);
      if (k.startsWith('food')) zones[k].density = clamp(0.3 + rand(0.2), 0, 1);
      if (k.startsWith('upper')) zones[k].density = clamp(zones[k].density + 0.05, 0, 1);
      if (k.startsWith('lounge')) zones[k].density = clamp(0.2 + rand(0.1), 0, 1);
    });
  } else if (p === 'FIRST_INNINGS' || p === 'SECOND_INNINGS') {
    Object.keys(zones).forEach(k => {
      if (k.startsWith('gate')) zones[k].density = clamp(zones[k].density - 0.12, 0.02, 0.2);
      if (k.startsWith('concourse')) zones[k].density = clamp(0.15 + rand(0.1), 0, 1);
      if (k.startsWith('food')) zones[k].density = clamp(0.2 + rand(0.1), 0, 1);
      if (k.startsWith('upper')) zones[k].density = clamp(0.9 + rand(0.05), 0.85, 1);
      if (k.startsWith('lounge')) zones[k].density = clamp(0.1 + rand(0.1), 0, 1);
    });
  } else if (p === 'INNINGS_BREAK') {
    Object.keys(zones).forEach(k => {
      if (k.startsWith('upper')) zones[k].density = clamp(zones[k].density - 0.1, 0.3, 1);
      if (k.startsWith('concourse')) zones[k].density = clamp(0.8 + rand(0.2), 0, 1);
      if (k.startsWith('food')) zones[k].density = clamp(0.85 + rand(0.15), 0, 1);
      if (k.startsWith('gate')) zones[k].density = clamp(0.3 + rand(0.2), 0, 1);
      if (k.startsWith('lounge')) zones[k].density = clamp(0.5 + rand(0.2), 0, 1);
    });
  } else if (p === 'EXODUS') {
    totalAttendance = clamp(totalAttendance - 1000, 0, 100000);
    Object.keys(zones).forEach(k => {
      if (k.startsWith('upper')) zones[k].density = clamp(zones[k].density - 0.2, 0, 1);
      if (k.startsWith('concourse')) zones[k].density = clamp(0.5 + rand(0.3), 0, 1);
      if (k.startsWith('gate')) zones[k].density = clamp(0.88 + rand(0.12), 0, 1);
      if (k.startsWith('food')) zones[k].density = clamp(zones[k].density - 0.1, 0, 1);
    });
  }

  // Emit critical alert when a zone CROSSES the critical threshold (edge-trigger, not level-trigger)
  Object.entries(zones).forEach(([id, zone]) => {
    const isCriticalNow = zone.density >= CRITICAL_THRESHOLD;
    if (isCriticalNow && !wasCritical[id]) {
      broadcast({
        type: 'ALERT',
        payload: {
          id: `zone-${id}-${Date.now()}`,
          type: 'critical',
          message: `Density critical at ${zone.density * 100 | 0}% — immediate action required.`,
          zone: zone.name
        }
      });
    }
    wasCritical[id] = isCriticalNow;
  });

  const heatIndex = 28 + (totalAttendance / 100000) * 8 + Math.random() * 0.5;

  broadcast({
    type: 'TELEMETRY',
    payload: {
      totalAttendance: Math.floor(totalAttendance),
      heatIndex: parseFloat(heatIndex.toFixed(1)),
      matchState: state.desc,
      matchPhase: state.phase,
      phaseProgress: Math.floor((phaseTimer / state.duration) * 100),
      zones
    }
  });
};

const broadcast = (data) => {
  const msg = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === 1) client.send(msg);
  });
};

setInterval(updateSimulation, 2000);

wss.on('connection', (ws) => {
  console.log('Dashboard connected.');
  ws.send(JSON.stringify({
    type: 'ALERT',
    payload: { id: 'init', type: 'info', message: 'Connected to Live Simulator', zone: 'System' }
  }));
});
