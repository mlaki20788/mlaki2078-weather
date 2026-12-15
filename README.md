# mlaki2078 Weather Analytics — Climate Analytics & Live Weather Dashboard

A modern, bilingual (**Persian RTL / English LTR**) meteorological analytics dashboard built with **React**, **TypeScript**, and **Tailwind CSS**, powered by real-time telemetry from the Open-Meteo Forecast & Air Quality APIs.

## Key Features

- **Statistical & Meteorological Engine (`src/lib/weather.ts`)**
  - **12-Hour OLS Linear Regression:** Computes hourly thermal slope (°C/hr) to classify warming, cooling, or stable trends.
  - **Thermal Anomaly Detection (Z-Score):** Compares current temperature against the 7-day baseline mean and standard deviation.
  - **Pearson Correlation ($r$):** Measures real-time correlation between temperature and relative humidity over the next 24 hours.
  - **Magnus-Tetens Dew Point & Thermal Comfort Index:** Calculates dew point and a composite comfort score (0–100) alongside the optimal outdoor activity window.
- **Interactive Multi-Layer Chart (`Hourly.tsx`)**
  - Smooth cubic Bézier temperature curve with toggleable secondary overlays for **Humidity**, **Wind Speed**, and **Atmospheric Pressure**.
- **Air Quality Telemetry (`Details.tsx`)**
  - Live **US AQI** badge plus granular particulate and gas concentrations (`PM2.5`, `PM10`, `O₃`, `NO₂`).
- **Side-by-Side City Comparison (`CityCompareModal.tsx`)**
  - Compare live temperature delta, humidity, wind speed, AQI, and thermal comfort between any two global cities.
- **Live ECMWF Precipitation & Cloud Radar (`RadarMap.tsx`)**
  - Embedded interactive weather radar centered on the selected city's coordinates.
- **Custom Themes, Pinned Locations & Offline Resilience**
  - Switch between **Auto Sky**, **Crimson**, and **Midnight** palettes, pin favorite cities to `localStorage`, toggle `°C / °F` and `km/h / m/s`, and fall back gracefully to cached telemetry when offline.

## Quick Start

```bash
npm install
npm run dev
```

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Styling:** Tailwind CSS v4, Glassmorphism UI, Custom SVG & Canvas Particle Engine
- **Icons:** Lucide React
- **Data Sources:** Open-Meteo Forecast API, Open-Meteo Air Quality API, BigDataCloud Reverse Geocoding, Windy ECMWF Radar
