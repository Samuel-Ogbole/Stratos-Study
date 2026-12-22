# STRATOS — Private Aviation Study & Focus

A Forest-inspired **3D mobile & desktop PWA** study timer where you fly a private jet across an interactive **3D Earth globe** between global destinations scaled up to a **4-hour maximum** focus block, earn **Air Miles** upon touchdown, and spend them to customize your **3D private jet cabin interior**.

## Features

- **Interactive 3D Earth Globe (Max 4h Scale)**: Spin and pinch-zoom a 3D WebGL globe with 22 international hubs, great-circle flight arcs, and an animated 3D private jet. Route distance automatically scales into 15-minute to 4-hour study periods.
- **Interactive 3D Private Jet Cabin**: Drag to look around and pinch-zoom inside your curved fuselage salon with 6 panoramic oval windows, live animated 3D skies/clouds/aurora, 4 camera presets (`Salon`, `Desk`, `Galley`, `Window`), and **36 live 3D upgrades** across 8 categories.
- **Android Mobile PWA & Offline Mode**: Installable full-screen app with native bottom navigation bar, offline Service Worker (works in Airplane Mode), Screen Wake Lock during flights, haptic feedback, and touchdown notifications.
- **Strict Flight Mode**: Stay on course for a `+15%` Air Miles bonus. Leaving the cockpit triggers a 15-second warning before diverting, and aborting early logs an Emergency Diversion with `0` miles earned.
- **Pilot Passport & Logbook**: Track focused hours, completion rate, daily streaks, focus tag distribution, flight history, and collectible destination stamps (`+150` Air Miles for each new city).

## Install on Android

1. Enable **GitHub Pages** in your repository (**Settings → Pages → Deploy from `main` branch / `(root)`**).
2. Open your live HTTPS URL (e.g., `https://samuel-ogbole.github.io/Stratos-Study/`) in **Chrome on Android**.
3. Tap the gold **⬇ Install** pill in the top bar (or Chrome menu **⋮ → Install app / Add to Home screen**) to install **STRATOS** as a full-screen standalone mobile app with offline Airplane Mode support.

## Run Locally

Requires Node.js (zero external dependencies):

```bash
npm start
```

Then open [http://localhost:4173](http://localhost:4173).
