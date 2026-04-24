# Stadium Command Center - Design Specification

## Overview
A comprehensive Staff & Operations Dashboard designed for large-scale venues (100k+ capacity, specifically tailored for Cricket stadiums). The goal is to evolve stadium management from a passive monitoring tool to a proactive, predictive command center that ensures safety, optimizes crowd flow, and enhances the attendee experience.

## Architecture & Data Flow
**Tech Stack:**
*   **Frontend:** React (Next.js or Vite).
*   **Styling:** Vanilla CSS with custom modern design tokens (dark mode, glassmorphism, high-contrast neon accents for alerts).
*   **State Management & Real-time Sync:** WebSockets for live telemetry data fed into a global state store (e.g., Zustand or React Context).

**Data Flow:**
1.  **Ingestion:** Computer Vision on CCTV feeds and IoT sensors at turnstiles/POS systems collect real-time data.
2.  **Processing:** Edge computing processes data to ensure sub-second alerts for crowd density, heat stress, and queue lengths.
3.  **UI Updates:** The central `DataManager` updates the global state, simultaneously reflecting changes on the 2D Map and the Metrics Grid.
4.  **Output:** Data is visualized on the Ops Dashboard, dispatched to Staff Handhelds, and mirrored to the fan-facing Digital Signage API.

## Core Components & Layout

### 1. Split-View Container
*   **Left Pane (65%):** Geospatial Map-Driven view.
*   **Right Pane (35%):** Metrics Widget Grid and Alerts Feed.

### 2. Interactive Map (Z-Axis Enabled)
*   **Visual Representation:** Stylized stadium map with Z-Axis toggling (Level 0, Level 1, Level 2) to navigate between concourses and stands.
*   **Heatmap & Predictive Flow:** Shows current crowd density with a "Time-Slider" to predict flow 15 minutes into the future based on historical/current rates.
*   **Staff Dispatch Overlay:** Displays real-time locations of stewards and security personnel. Managers can drag-and-drop incident pins onto staff icons to assign tasks.

### 3. Metrics Column
*   **Global Status Header:** Displays Total Attendance, Egress Rate, and a **Heat Stress/Hydration Index**.
*   **Alerts Feed:** Actionable, high-priority alerts with micro-animations. Clicking an alert auto-pans the map to the incident location.
*   **Key Widgets:** Gate wait times and F&B load, enhanced with trend indicators (↑/↓) to show if congestion is growing or shrinking.

### 4. Siren Mode & Signage API
*   **Siren Mode:** A global toggle for emergencies (e.g., sudden rain, evacuation) that shifts the UI to a high-contrast theme, prioritizing safe exit paths.
*   **Digital Signage API:** Automatically routes relevant dashboard insights to physical LED screens in the stadium (e.g., "Gate 4 is busy. 4-minute walk to Gate 7").

## Reliability & Edge Cases
*   **Network Degradation:** Incorporates a "Stale Data Indicator" if telemetry drops >5 seconds. Staff handhelds use an offline-first architecture to sync data when reconnected.
*   **Innings Break Spikes:** Employs data debouncing and smoothed UI animations to prevent dashboard flickering when 100k fans move simultaneously.
*   **Testing Strategy:** Requires simulated load testing (100k concurrent data points/sec) and chaos engineering (simulating network drops and sensor failures).
