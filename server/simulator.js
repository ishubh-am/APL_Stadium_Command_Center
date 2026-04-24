import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

console.log("🏟️ Stadium Digital Twin Simulator running on ws://localhost:8080");

// Match states definition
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

// Base zone models
const zones = {
  'gate-1': { type: 'gate', density: 0.1 },
  'gate-2': { type: 'gate', density: 0.1 },
  'gate-3': { type: 'gate', density: 0.1 },
  'gate-4': { type: 'gate', density: 0.1 },
  'concourse-a': { type: 'concourse', density: 0.1 },
  'concourse-b': { type: 'concourse', density: 0.1 },
  'food-court-1': { type: 'food', density: 0.1 },
  'food-court-2': { type: 'food', density: 0.1 },
  'lounge-a': { type: 'concourse', density: 0.1 },
  'upper-tier-n': { type: 'seating', density: 0.1 },
  'upper-tier-s': { type: 'seating', density: 0.1 }
};

const updateSimulation = () => {
  const state = MATCH_STATES[currentStateIndex];
  phaseTimer++;
  
  if (phaseTimer >= state.duration) {
    currentStateIndex = (currentStateIndex + 1) % MATCH_STATES.length;
    phaseTimer = 0;
    
    // Broadcast state change alert
    broadcast({
      type: 'ALERT',
      payload: {
        id: Date.now().toString(),
        type: 'info',
        message: `Match Phase changed to: ${MATCH_STATES[currentStateIndex].desc}`,
        zone: 'Stadium Wide'
      }
    });
  }

  // Calculate physics based on phase
  const p = MATCH_STATES[currentStateIndex].phase;
  
  if (p === 'PRE_MATCH') {
    totalAttendance += Math.floor(Math.random() * 500);
    // Gates busy, concourse medium, seats filling slowly
    Object.keys(zones).forEach(k => {
      if (k.startsWith('gate')) zones[k].density = 0.7 + Math.random() * 0.2;
      if (k.startsWith('conc')) zones[k].density = 0.5 + Math.random() * 0.2;
      if (k.startsWith('upper')) zones[k].density = Math.min(1, zones[k].density + 0.05);
    });
  } else if (p === 'FIRST_INNINGS' || p === 'SECOND_INNINGS') {
    // Gates dead, concourse quiet, seats full
    Object.keys(zones).forEach(k => {
      if (k.startsWith('gate')) zones[k].density = Math.max(0.05, zones[k].density - 0.1);
      if (k.startsWith('conc') || k.startsWith('food')) zones[k].density = Math.max(0.2, zones[k].density - 0.05);
      if (k.startsWith('upper')) zones[k].density = 0.95 + Math.random() * 0.05;
    });
  } else if (p === 'INNINGS_BREAK') {
    // Seats drop, concourses and food spike to critical
    Object.keys(zones).forEach(k => {
      if (k.startsWith('upper')) zones[k].density = Math.max(0.4, zones[k].density - 0.1);
      if (k.startsWith('conc') || k.startsWith('food')) zones[k].density = 0.85 + Math.random() * 0.15;
    });

    if (Math.random() > 0.8) {
      broadcast({
        type: 'ALERT',
        payload: {
          id: Date.now().toString(),
          type: 'critical',
          message: 'Severe bottleneck detected during break!',
          zone: 'Concourse A'
        }
      });
    }
  } else if (p === 'EXODUS') {
    // Everything drops except gates which spike to max
    Object.keys(zones).forEach(k => {
      if (k.startsWith('upper')) zones[k].density = Math.max(0, zones[k].density - 0.2);
      if (k.startsWith('conc')) zones[k].density = 0.6 + Math.random() * 0.3;
      if (k.startsWith('gate')) zones[k].density = 0.9 + Math.random() * 0.1;
    });
    totalAttendance = Math.max(0, totalAttendance - 1000);
  }

  // Calculate Heat Index based on total density
  const heatIndex = 28 + (totalAttendance / 100000) * 8 + Math.random();

  const payload = {
    type: 'TELEMETRY',
    payload: {
      totalAttendance: Math.floor(totalAttendance),
      heatIndex: parseFloat(heatIndex.toFixed(1)),
      matchState: state.desc,
      matchPhase: state.phase,
      phaseProgress: Math.floor((phaseTimer / state.duration) * 100),
      zones
    }
  };

  broadcast(payload);
};

const broadcast = (data) => {
  const msg = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === 1) { // OPEN
      client.send(msg);
    }
  });
};

// Tick every 2 seconds
setInterval(updateSimulation, 2000);

wss.on('connection', (ws) => {
  console.log('Dashboard connected to telemetry stream.');
  ws.send(JSON.stringify({
    type: 'ALERT',
    payload: { id: 'init', type: 'info', message: 'Connected to Live Simulator', zone: 'System' }
  }));
});
