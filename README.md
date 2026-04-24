# 🏟️ APL Stadium Command Center

A proactive, real-time command center for large-scale stadium management (100k+ capacity). This dashboard transitions operations from passive monitoring to actionable management by integrating crowd analytics, predictive flow forecasting, and automated dispatch systems.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-6-blue.svg)
![WebSockets](https://img.shields.io/badge/WebSockets-Live-green.svg)

---

## 🌟 Key Features

### 1. 🤖 Digital Twin Simulator
A WebSocket-powered simulator that mirrors real-world stadium dynamics. It feeds live telemetry data (attendance, heat index, match phases) into the dashboard.
- **Match Phases**: Tracks transitions from Pre-match arrival to Innings Break and Exodus.
- **Dynamic Thresholds**: Automatically triggers alerts when crowd density exceeds 85%.

### 2. 🔥 Real-Time Heatmap Visualization
An interactive, multi-level SVG map (Gates, Concourse, Upper Tier) that reflects live crowd densities using a glowing heatmap overlay.
- **Visual Cues**: Green (Safe) → Yellow (Warning) → Red (Critical).
- **Zone Alerts**: Immediate visual indicators on the map when a specific zone is in a critical state.

### 3. ⏱️ Predictive Flow Analytics
A "Future-Flow" slider that allows operators to forecast bottlenecks up to 15 minutes in advance.
- **Trend Projection**: Uses current velocity data to predict how density will evolve.
- **Proactive Management**: Identify potential crushes before they happen.

### 4. 🚨 Admin Dispatch & SOP Playbooks
A centralized control panel for managing incidents and stadium-wide communication.
- **SOP Playbooks**: One-click execution of standard operating procedures for Medical Emergencies or Weather Events.
- **Signage Overrides**: API-driven control to redirect fans via digital signage based on live bottlenecks.
- **Weather Intelligence**: Real-time integration of weather radar data and rain probability.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **State Management**: Zustand (Global Store)
- **Styling**: Vanilla CSS (Glassmorphism & Dark Mode)
- **Backend**: Node.js, Express 5, WebSockets (`ws`)
- **Deployment**: Docker, Google Cloud Run

---

## 🚀 Getting Started

### Local Development

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run in Development Mode**:
   Starts the Vite dev server for the frontend.
   ```bash
   npm run dev
   ```

3. **Start the Full System (Server + Simulator)**:
   This runs the production-ready Node.js server which serves the frontend and starts the WebSocket simulator.
   ```bash
   # First build the frontend
   npm run build
   # Then start the server
   npm start
   ```

### Docker Deployment

Build and run the container locally:
```bash
docker build -t stadium-cc .
docker run -p 8080:8080 stadium-cc
```

---

## 📁 Project Structure

```
├── server/             # Node.js backend & WebSocket simulator
├── src/
│   ├── components/     # UI components (Map, Metrics, Controls)
│   ├── store/          # Zustand global state
│   ├── App.tsx         # Layout orchestration
│   └── main.tsx        # App entry point
├── public/             # Static assets
└── docs/               # Design specs & implementation plans
```

---

## 🤝 Contributing

This project was built as a proactive management solution for modern stadiums. Contributions to the predictive modeling and map interactivity are welcome.

**License**: MIT
