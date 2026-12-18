# STRATOS — Private Aviation Study & Focus

A Forest-inspired study timer where you fly a private jet between global destinations scaled up to a **4-hour maximum** focus block, earn **Air Miles** upon touchdown, and spend them to customize your private jet cabin interior.

## Features

- **Global Route Dispatch (Max 4h Scale)**: Select from 22 international hubs on an interactive SVG radar map. Great-circle flight distances automatically scale into 15-minute to 4-hour study periods, with optional manual Mach cruise tuning.
- **Strict Flight Mode**: Stay on course for a `+15%` Air Miles bonus. Leaving the cockpit tab triggers a 15-second warning before diverting, and aborting early logs an Emergency Diversion with `0` miles earned.
- **In-Flight Radar & Live Private Cabin**: Toggle between the live flight radar and your customized private jet interior with animated window skies (`Auto`, `Day`, `Golden`, `Night`, `Aurora`) and a procedural Web Audio ambient soundscape (`Cabin Hum`, `Rain on Glass`, `Chimes`).
- **Jet Cabin Atelier**: Spend Air Miles across 8 interior categories (36 items total) — Cabin Trim, Seating, Flooring, Lighting, Study Desk, Refreshments, Bulkhead Art, and Comfort & Pets — with live previewing before purchase.
- **Pilot Passport & Logbook**: Track focused hours, completion rate, daily streaks, tag distribution, flight history, and collectible destination stamps (`+150` Air Miles for each new city).

## Run Locally

Requires Node.js (zero external dependencies):

```bash
npm start
```

Then open [http://localhost:4173](http://localhost:4173).
