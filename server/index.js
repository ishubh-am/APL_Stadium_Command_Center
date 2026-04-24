import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, '..'); // /app/server/../ = /app/

const app = express();
const server = createServer(app);

// ── WebSocket Simulator ──────────────────────────────────────────────────────

const wss = new WebSocketServer({ server });

const MATCH_STATES = [
  { phase: 'PRE_MATCH',       duration: 30, desc: 'Fans arriving' },
  { phase: 'FIRST_INNINGS',   duration: 45, desc: 'Play in progress' },
  { phase: 'INNINGS_BREAK',   duration: 20, desc: 'Mass movement to concourse' },
  { phase: 'SECOND_INNINGS',  duration: 45, desc: 'Play in progress' },
  { phase: 'EXODUS',          duration: 30, desc: 'Match ended, mass exit' }
];

let currentStateIndex = 0;
let phaseTimer = 0;
let totalAttendance = 12000;
const CRITICAL_THRESHOLD = 0.85;

const zones = {
  'gate-1':      { density: 0.1, name: 'Gate 1 (North)' },
  'gate-2':      { density: 0.1, name: 'Gate 2 (East)' },
  'gate-3':      { density: 0.1, name: 'Gate 3 (South)' },
  'gate-4':      { density: 0.1, name: 'Gate 4 (West)' },
  'concourse-a': { density: 0.1, name: 'Concourse A' },
  'concourse-b': { density: 0.1, name: 'Concourse B' },
  'food-court-1':{ density: 0.1, name: 'F&B North' },
  'food-court-2':{ density: 0.1, name: 'F&B South' },
  'lounge-a':    { density: 0.1, name: 'VIP Lounge' },
  'upper-tier-n':{ density: 0.1, name: 'Upper North' },
  'upper-tier-s':{ density: 0.1, name: 'Upper South' }
};

const wasCritical = {};
Object.keys(zones).forEach(k => wasCritical[k] = false);
let lastPhase = '';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const rand  = (s = 0.05)   => (Math.random() - 0.5) * s;

const broadcast = (data) => {
  const msg = JSON.stringify(data);
  wss.clients.forEach(c => { if (c.readyState === 1) c.send(msg); });
};

const tick = () => {
  const state = MATCH_STATES[currentStateIndex];
  phaseTimer++;

  if (state.phase !== lastPhase) {
    lastPhase = state.phase;
    if (state.phase === 'INNINGS_BREAK' || state.phase === 'EXODUS') {
      broadcast({ type: 'ALERT', payload: {
        id: `phase-${Date.now()}`, type: 'critical',
        message: `⚠️ Phase change: ${state.desc}. Expect severe crowd movement.`,
        zone: 'Stadium Wide'
      }});
    }
  }

  if (phaseTimer >= state.duration) {
    currentStateIndex = (currentStateIndex + 1) % MATCH_STATES.length;
    phaseTimer = 0;
  }

  const p = MATCH_STATES[currentStateIndex].phase;
  if (p === 'PRE_MATCH') {
    totalAttendance = clamp(totalAttendance + Math.floor(Math.random() * 500), 0, 100000);
    Object.keys(zones).forEach(k => {
      if (k.startsWith('gate'))      zones[k].density = clamp(0.65 + rand(0.3), 0, 1);
      if (k.startsWith('concourse')) zones[k].density = clamp(0.40 + rand(0.2), 0, 1);
      if (k.startsWith('food'))      zones[k].density = clamp(0.30 + rand(0.2), 0, 1);
      if (k.startsWith('upper'))     zones[k].density = clamp(zones[k].density + 0.05, 0, 1);
      if (k.startsWith('lounge'))    zones[k].density = clamp(0.20 + rand(0.1), 0, 1);
    });
  } else if (p === 'FIRST_INNINGS' || p === 'SECOND_INNINGS') {
    Object.keys(zones).forEach(k => {
      if (k.startsWith('gate'))      zones[k].density = clamp(zones[k].density - 0.12, 0.02, 0.2);
      if (k.startsWith('concourse')) zones[k].density = clamp(0.15 + rand(0.1), 0, 1);
      if (k.startsWith('food'))      zones[k].density = clamp(0.20 + rand(0.1), 0, 1);
      if (k.startsWith('upper'))     zones[k].density = clamp(0.90 + rand(0.05), 0.85, 1);
      if (k.startsWith('lounge'))    zones[k].density = clamp(0.10 + rand(0.1), 0, 1);
    });
  } else if (p === 'INNINGS_BREAK') {
    Object.keys(zones).forEach(k => {
      if (k.startsWith('upper'))     zones[k].density = clamp(zones[k].density - 0.1, 0.3, 1);
      if (k.startsWith('concourse')) zones[k].density = clamp(0.80 + rand(0.2), 0, 1);
      if (k.startsWith('food'))      zones[k].density = clamp(0.85 + rand(0.15), 0, 1);
      if (k.startsWith('gate'))      zones[k].density = clamp(0.30 + rand(0.2), 0, 1);
      if (k.startsWith('lounge'))    zones[k].density = clamp(0.50 + rand(0.2), 0, 1);
    });
  } else if (p === 'EXODUS') {
    totalAttendance = clamp(totalAttendance - 1000, 0, 100000);
    Object.keys(zones).forEach(k => {
      if (k.startsWith('upper'))     zones[k].density = clamp(zones[k].density - 0.2, 0, 1);
      if (k.startsWith('concourse')) zones[k].density = clamp(0.50 + rand(0.3), 0, 1);
      if (k.startsWith('gate'))      zones[k].density = clamp(0.88 + rand(0.12), 0, 1);
      if (k.startsWith('food'))      zones[k].density = clamp(zones[k].density - 0.1, 0, 1);
    });
  }

  Object.entries(zones).forEach(([id, zone]) => {
    const isNowCritical = zone.density >= CRITICAL_THRESHOLD;
    if (isNowCritical && !wasCritical[id]) {
      broadcast({ type: 'ALERT', payload: {
        id: `zone-${id}-${Date.now()}`, type: 'critical',
        message: `Density critical at ${zone.density * 100 | 0}% — immediate action required.`,
        zone: zone.name
      }});
    }
    wasCritical[id] = isNowCritical;
  });

  const heatIndex = 28 + (totalAttendance / 100000) * 8 + Math.random() * 0.5;
  broadcast({ type: 'TELEMETRY', payload: {
    totalAttendance: Math.floor(totalAttendance),
    heatIndex: parseFloat(heatIndex.toFixed(1)),
    matchState: state.desc,
    matchPhase: state.phase,
    phaseProgress: Math.floor((phaseTimer / state.duration) * 100),
    zones
  }});
};

setInterval(tick, 2000);
wss.on('connection', ws => {
  console.log('Client connected');
  ws.send(JSON.stringify({ type: 'ALERT', payload: { id: 'init', type: 'info', message: 'Connected to Live Simulator', zone: 'System' } }));
});

// ── Static Frontend ──────────────────────────────────────────────────────────

app.use(express.static(join(ROOT, 'dist')));
app.get('/{*splat}', (_req, res) => res.sendFile(join(ROOT, 'dist', 'index.html')));

// ── Start ────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => console.log(`🏟️ Stadium Dashboard running on port ${PORT}`));
