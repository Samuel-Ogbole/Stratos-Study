import { store } from './state/store.js';
import { soundEngine } from './audio/soundEngine.js';
import { deviceServices } from './mobile/deviceServices.js';
import { renderFlightDeck, getFlightPhase } from './components/FlightDeck.js';
import { renderCabinAtelier } from './components/CabinAtelier.js';
import { renderPassportLogbook } from './components/PassportLogbook.js';
import { globe3D } from './renderers/Globe3D.js';
import { cabin3D } from './renderers/Cabin3D.js';
import {
  getAirportByCode,
  calculateDistanceNM,
  scaleRouteToStudyMinutes,
  computeMachProfile,
  formatMinutes,
  formatCountdown
} from './data/airports.js';

const appEl = document.getElementById('app');
const toastContainer = document.getElementById('toast-container');

let showDivertConfirm = false;
let isDraggingSlider = false;
let lastTickAt = performance.now();
let strictAwayTimer = null;
let strictAwaySecondsLeft = 0;

function showToast(message, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = message;
  toastContainer.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 280);
  }, 3200);
}

function renderArrivalModal(state) {
  const modal = state.ui.lastArrivalModal;
  if (!modal) return '';

  const orig = getAirportByCode(modal.record.originCode);
  const dest = getAirportByCode(modal.record.destinationCode);

  if (modal.type === 'landed') {
    const r = modal.reward;
    return `
      <div class="modal-backdrop" data-action="dismiss-modal">
        <div class="modal-card arrival-modal" role="dialog" aria-modal="true" aria-label="Touchdown Summary">
          <div class="modal-badge success">✈ TOUCHDOWN CONFIRMED</div>
          <h2 class="modal-title">Welcome to ${dest.city}</h2>
          <p class="modal-sub">
            Flight <strong>${modal.record.flightNumber}</strong> from ${orig.city} (${orig.code}) to ${dest.city} (${dest.code}) landed safely after <strong>${formatMinutes(modal.record.studyMinutes)}</strong> of focused study.
          </p>

          ${
            modal.isNewDestination
              ? `<div class="new-stamp-banner">
                   <span class="stamp-emoji">${dest.stampGlyph}</span>
                   <div>
                     <strong>New Passport Stamp Unlocked!</strong>
                     <span>${dest.city}, ${dest.country} added to your Pilot Passport</span>
                   </div>
                 </div>`
              : ''
          }

          <div class="arrival-miles-breakdown">
            <div class="bp-row"><span>Flight Time (${modal.record.studyMinutes}m)</span><span class="mono">+${r.baseMiles.toLocaleString()} mi</span></div>
            ${r.haulBonus > 0 ? `<div class="bp-row"><span>${r.tier.name} Multiplier</span><span class="mono gold">+${r.haulBonus.toLocaleString()} mi</span></div>` : ''}
            ${r.strictBonus > 0 ? `<div class="bp-row"><span>Strict Flight Mode</span><span class="mono gold">+${r.strictBonus.toLocaleString()} mi</span></div>` : ''}
            ${r.discoveryBonus > 0 ? `<div class="bp-row"><span>First Visit Discovery</span><span class="mono gold">+${r.discoveryBonus} mi</span></div>` : ''}
            <div class="bp-total">
              <span>Air Miles Credited</span>
              <strong class="mono gold">+${r.total.toLocaleString()} mi</strong>
            </div>
          </div>

          <div class="modal-actions">
            <button class="btn btn-primary" data-action="modal-go-atelier">
              ✦ Customize Jet Cabin (${state.airMiles.toLocaleString()} mi)
            </button>
            <button class="btn btn-secondary" data-action="dismiss-modal">
              Plan Next Flight
            </button>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="modal-backdrop" data-action="dismiss-modal">
      <div class="modal-card diverted-modal" role="dialog" aria-modal="true" aria-label="Flight Diverted">
        <div class="modal-badge danger">⚠ EMERGENCY DIVERSION</div>
        <h2 class="modal-title">Flight ${modal.record.flightNumber} Aborted</h2>
        <p class="modal-sub">
          ${modal.reason}. Your flight from ${orig.code} to ${dest.code} was logged as <strong>Diverted</strong> after ${formatMinutes(modal.record.studyMinutes)} and earned <strong>0 Air Miles</strong>.
        </p>
        <div class="modal-actions">
          <button class="btn btn-primary" data-action="dismiss-modal">Return to Dispatch</button>
        </div>
      </div>
    </div>
  `;
}

function renderDivertConfirmModal(state) {
  if (!showDivertConfirm || !state.activeFlight) return '';
  const f = state.activeFlight;
  return `
    <div class="modal-backdrop" data-action="cancel-divert">
      <div class="modal-card confirm-modal" role="dialog" aria-modal="true" aria-label="Confirm Emergency Diversion">
        <div class="modal-badge danger">⚠ CONFIRM DIVERSION</div>
        <h2 class="modal-title">Abort Flight ${f.flightNumber}?</h2>
        <p class="modal-sub">
          Just like leaving a tree to wither, declaring an emergency diversion ends your study flight early and forfeits all <strong>${f.rewardPreview.total.toLocaleString()} pending Air Miles</strong>.
        </p>
        <div class="modal-actions">
          <button class="btn btn-secondary" data-action="cancel-divert">Stay on Course</button>
          <button class="btn btn-danger" data-action="confirm-divert">Divert & Forfeit Miles</button>
        </div>
      </div>
    </div>
  `;
}

function renderHeader(state) {
  const tab = state.ui.activeTab;
  const isFlying = Boolean(state.activeFlight);
  const dev = deviceServices.getStatus();
  const flightChip = isFlying
    ? `<button class="inflight-nav-pill" data-action="nav-tab" data-tab="flight-deck">
         <span class="live-dot"></span>
         <span class="mono">${state.activeFlight.originCode}→${state.activeFlight.destinationCode}</span>
         <span class="mono" data-live="nav-countdown">${formatCountdown(state.activeFlight.totalSeconds - state.activeFlight.elapsedSeconds)}</span>
       </button>`
    : '';

  const installBtn = dev.canInstall
    ? `<button class="install-pill" data-action="install-pwa" title="Install STRATOS as an Android app">
         <span>⬇ Install</span>
       </button>`
    : '';

  return `
    <header class="top-nav">
      <div class="brand" data-action="nav-tab" data-tab="flight-deck" role="button" tabindex="0">
        <span class="brand-emblem">✈</span>
        <div>
          <span class="brand-name">STRATOS</span>
          <span class="brand-sub">Private Aviation Focus</span>
        </div>
      </div>

      <nav class="nav-tabs" aria-label="Primary Navigation">
        <button class="nav-tab ${tab === 'flight-deck' ? 'active' : ''}" data-action="nav-tab" data-tab="flight-deck">
          <span>Flight Deck</span>
        </button>
        <button class="nav-tab ${tab === 'cabin' ? 'active' : ''}" data-action="nav-tab" data-tab="cabin">
          <span>Jet Cabin Atelier</span>
        </button>
        <button class="nav-tab ${tab === 'logbook' ? 'active' : ''}" data-action="nav-tab" data-tab="logbook">
          <span>Passport & Logbook</span>
        </button>
      </nav>

      <div class="nav-right">
        ${flightChip}
        ${installBtn}
        <button class="miles-pill" data-action="nav-tab" data-tab="cabin" title="Open Jet Cabin Atelier to spend Air Miles">
          <span class="miles-icon">✦</span>
          <span class="mono">${state.airMiles.toLocaleString()}</span>
          <span class="miles-unit">Air Miles</span>
        </button>
      </div>
    </header>
  `;
}

function renderMobileBottomNav(state) {
  const tab = state.ui.activeTab;
  const isFlying = Boolean(state.activeFlight);

  return `
    <nav class="mobile-bottom-nav" aria-label="Mobile Navigation">
      <button class="mnav-item ${tab === 'flight-deck' ? 'active' : ''}" data-action="nav-tab" data-tab="flight-deck">
        <span class="mnav-icon-wrap">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"></circle>
            <path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"></path>
          </svg>
          ${isFlying ? '<span class="mnav-live-dot"></span>' : ''}
        </span>
        <span class="mnav-label">${isFlying ? 'In Flight' : 'Flight Deck'}</span>
      </button>

      <button class="mnav-item ${tab === 'cabin' ? 'active' : ''}" data-action="nav-tab" data-tab="cabin">
        <span class="mnav-icon-wrap">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 13v-3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"></path>
            <path d="M3 13h18v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4z"></path>
            <path d="M7 19v2M17 19v2"></path>
          </svg>
        </span>
        <span class="mnav-label">3D Cabin</span>
      </button>

      <button class="mnav-item ${tab === 'logbook' ? 'active' : ''}" data-action="nav-tab" data-tab="logbook">
        <span class="mnav-icon-wrap">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="3" width="16" height="18" rx="2.5"></rect>
            <circle cx="12" cy="10" r="3"></circle>
            <path d="M8.5 16.5h7"></path>
          </svg>
        </span>
        <span class="mnav-label">Passport</span>
      </button>
    </nav>
  `;
}

function sync3DStages(state) {
  const globeHost = document.getElementById('globe-3d-host');
  const cabinHost = document.getElementById('cabin-3d-host');

  if (globeHost) {
    globe3D.mount(globeHost, {
      onSelectAirport: code => {
        if (store.state.activeFlight) return;
        if (code && code !== store.state.planner.originCode) {
          store.setRoute(store.state.planner.originCode, code);
          const ap = getAirportByCode(code);
          showToast(`Destination set to ${ap.city} (${ap.code})`, 'info');
        } else if (code === store.state.planner.originCode) {
          showToast('That is your current departure airport.', 'info');
        }
      }
    });

    const isFlying = Boolean(state.activeFlight);
    const originCode = isFlying ? state.activeFlight.originCode : state.planner.originCode;
    const destinationCode = isFlying ? state.activeFlight.destinationCode : state.planner.destinationCode;
    const progress = isFlying ? state.activeFlight.elapsedSeconds / state.activeFlight.totalSeconds : 0;

    globe3D.syncState({
      originCode,
      destinationCode,
      visitedAirports: state.visitedAirports,
      progress,
      isFlying
    });
  } else {
    globe3D.unmount();
  }

  if (cabinHost) {
    cabin3D.mount(cabinHost);
    cabin3D.syncState({
      equipped: state.equipped,
      previewItemId: state.ui.activeTab === 'cabin' ? state.ui.previewItemId : null,
      skyPreset: state.ui.skyPreset,
      flightProgress: state.activeFlight
        ? state.activeFlight.elapsedSeconds / state.activeFlight.totalSeconds
        : 0.35,
      isFlying: Boolean(state.activeFlight),
      activeFlight: state.activeFlight
    });
  } else {
    cabin3D.unmount();
  }
}

function updateLiveFlightHUD(state) {
  const flight = state.activeFlight;
  if (!flight) return;

  const progress = Math.min(1, flight.elapsedSeconds / flight.totalSeconds);
  const remainingSec = Math.max(0, flight.totalSeconds - flight.elapsedSeconds);
  const countdownStr = formatCountdown(remainingSec);
  const phase = getFlightPhase(progress);
  const mach = computeMachProfile(flight.distanceNM, flight.studyMinutes);
  const currentAlt = Math.round(mach.cruiseAltitudeFt * phase.altFactor);
  const groundSpeedKts = Math.round(Number(mach.mach) * 575 * (0.65 + 0.35 * phase.altFactor));

  document.title = `${countdownStr} • ${flight.originCode}→${flight.destinationCode} | STRATOS`;

  const setTxt = (key, val) => {
    const el = appEl.querySelector(`[data-live="${key}"]`);
    if (el) el.textContent = val;
  };

  setTxt('countdown', countdownStr);
  setTxt('nav-countdown', countdownStr);
  setTxt('progress-pct', `${Math.round(progress * 100)}% Complete`);
  setTxt('phase', phase.label);
  setTxt('altitude', `${currentAlt.toLocaleString()} ft`);
  setTxt('ground-speed', `${groundSpeedKts} kts (M${mach.mach})`);
  setTxt('distance', `${Math.round(flight.distanceNM * progress).toLocaleString()} / ${flight.distanceNM.toLocaleString()} NM`);

  const fillEl = appEl.querySelector('[data-live="progress-fill"]');
  if (fillEl) fillEl.style.width = `${(progress * 100).toFixed(2)}%`;

  // Sync live 3D progress smoothly without recreating WebGL DOM
  if (document.getElementById('globe-3d-host')) {
    globe3D.syncState({
      originCode: flight.originCode,
      destinationCode: flight.destinationCode,
      visitedAirports: state.visitedAirports,
      progress,
      isFlying: true
    });
  }
  if (document.getElementById('cabin-3d-host')) {
    cabin3D.syncState({
      equipped: state.equipped,
      previewItemId: state.ui.activeTab === 'cabin' ? state.ui.previewItemId : null,
      skyPreset: state.ui.skyPreset,
      flightProgress: progress,
      isFlying: true,
      activeFlight: flight
    });
  }
}

function render(state) {
  if (isDraggingSlider) return;

  // Update document title dynamically when flying
  if (state.activeFlight) {
    const rem = formatCountdown(state.activeFlight.totalSeconds - state.activeFlight.elapsedSeconds);
    document.title = `${rem} • ${state.activeFlight.originCode}→${state.activeFlight.destinationCode} | STRATOS`;
  } else {
    document.title = 'STRATOS — Private Aviation Study & Focus';
  }

  let mainContent = '';
  if (state.ui.activeTab === 'flight-deck') {
    mainContent = renderFlightDeck(state);
  } else if (state.ui.activeTab === 'cabin') {
    mainContent = renderCabinAtelier(state);
  } else {
    mainContent = renderPassportLogbook(state);
  }

  appEl.innerHTML = `
    <div class="app-shell">
      ${renderHeader(state)}
      <main class="app-main">
        ${mainContent}
      </main>
      ${renderMobileBottomNav(state)}
      ${renderArrivalModal(state)}
      ${renderDivertConfirmModal(state)}
    </div>
  `;

  sync3DStages(state);
}

// Event delegation for clicks
appEl.addEventListener('click', e => {
  // Handle clicking an airport pin directly on the SVG World Map
  const airportPin = e.target.closest('[data-airport-code]');
  if (airportPin && !store.state.activeFlight) {
    const code = airportPin.getAttribute('data-airport-code');
    if (code && code !== store.state.planner.originCode) {
      store.setRoute(store.state.planner.originCode, code);
      const ap = getAirportByCode(code);
      showToast(`Destination set to ${ap.city} (${ap.code})`, 'info');
    } else if (code === store.state.planner.originCode) {
      showToast('That is your current departure airport.', 'info');
    }
    return;
  }

  const target = e.target.closest('[data-action]');
  if (!target) return;
  // Don't dismiss modal when clicking inside modal card itself
  if (
    (target.dataset.action === 'dismiss-modal' || target.dataset.action === 'cancel-divert') &&
    target.classList.contains('modal-backdrop') &&
    e.target !== target
  ) {
    return;
  }

  const action = target.dataset.action;

  switch (action) {
    case 'nav-tab':
      deviceServices.haptic('tap');
      store.setTab(target.dataset.tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;

    case 'install-pwa':
      deviceServices.haptic('tap');
      deviceServices.promptInstall().then(accepted => {
        if (accepted) showToast('STRATOS installed to your home screen!', 'success');
      });
      break;

    case 'swap-route':
      deviceServices.haptic('tap');
      store.swapRoute();
      break;

    case 'select-destination':
      deviceServices.haptic('tap');
      store.setRoute(store.state.planner.originCode, target.dataset.code);
      break;

    case 'reset-scale': {
      const dist = calculateDistanceNM(
        getAirportByCode(store.state.planner.originCode),
        getAirportByCode(store.state.planner.destinationCode)
      );
      store.setStudyMinutes(scaleRouteToStudyMinutes(dist));
      break;
    }

    case 'select-tag':
      store.setPlannerField('tagId', target.dataset.tag);
      break;

    case 'start-flight': {
      const flight = store.startFlight();
      if (flight) {
        lastTickAt = performance.now();
        deviceServices.haptic('takeoff');
        deviceServices.acquireWakeLock();
        deviceServices.requestNotificationPermission();
        soundEngine.playBoardingChime(store.state.ui.audio.chimes);
        soundEngine.syncAudio(store.state.ui.audio);
        showToast(`Flight ${flight.flightNumber} cleared for takeoff!`, 'success');
      }
      break;
    }

    case 'set-inflight-view':
      store.setInFlightView(target.dataset.view);
      break;

    case 'set-sky':
      store.setSkyPreset(target.dataset.sky);
      break;

    case 'toggle-sound': {
      const key = target.dataset.sound;
      const next = !store.state.ui.audio[key];
      store.updateAudio({ [key]: next });
      soundEngine.syncAudio(store.state.ui.audio);
      break;
    }

    case 'set-sim-speed':
      store.setActiveSimSpeed(Number(target.dataset.speed));
      break;

    case 'toggle-pause':
      store.togglePauseFlight();
      break;

    case 'request-divert':
      showDivertConfirm = true;
      render(store.state);
      break;

    case 'cancel-divert':
      showDivertConfirm = false;
      render(store.state);
      break;

    case 'confirm-divert':
      showDivertConfirm = false;
      deviceServices.haptic('warning');
      deviceServices.releaseWakeLock();
      store.divertFlight('Pilot initiated emergency diversion');
      soundEngine.syncAudio({ cabinHum: false, rain: false, volume: store.state.ui.audio.volume });
      break;

    case 'dismiss-modal':
      store.dismissArrivalModal();
      break;

    case 'modal-go-atelier':
      store.dismissArrivalModal();
      store.setTab('cabin');
      break;

    case 'select-category': {
      const cat = target.dataset.category;
      store.setAtelierCategory(cat);
      if (cat === 'desk') cabin3D.setCameraPreset('desk');
      else if (cat === 'galley' || cat === 'bulkhead') cabin3D.setCameraPreset('galley');
      else cabin3D.setCameraPreset('salon');
      break;
    }

    case 'preview-item':
      store.setPreviewItem(target.dataset.itemId);
      break;

    case 'clear-preview':
      store.setPreviewItem(null);
      break;

    case 'equip-item':
    case 'buy-item': {
      const res = store.purchaseOrEquipItem(target.dataset.itemId);
      if (res.ok) {
        if (res.action === 'purchased') {
          deviceServices.haptic('purchase');
          soundEngine.playPurchaseChime(store.state.ui.audio.chimes);
          showToast(`Unlocked & equipped ${res.item.name}!`, 'success');
        } else {
          deviceServices.haptic('tap');
          showToast(`Equipped ${res.item.name}`, 'info');
        }
      } else {
        deviceServices.haptic('warning');
        showToast(res.message, 'error');
      }
      break;
    }

    case 'plan-to-city': {
      if (store.state.activeFlight) {
        showToast('Finish your current flight before plotting a new route.', 'info');
        return;
      }
      const code = target.dataset.code;
      const origin = store.state.planner.originCode === code
        ? (code === 'JFK' ? 'LHR' : 'JFK')
        : store.state.planner.originCode;
      store.setRoute(origin, code);
      store.setTab('flight-deck');
      showToast(`Route plotted to ${getAirportByCode(code).city} (${code})`, 'info');
      break;
    }
  }
});

// Change & input events (selects, sliders, checkboxes, goal text)
appEl.addEventListener('change', e => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  if (action === 'change-origin') {
    store.setRoute(target.value, store.state.planner.destinationCode);
  } else if (action === 'change-destination') {
    store.setRoute(store.state.planner.originCode, target.value);
  } else if (action === 'toggle-strict') {
    store.setPlannerField('strictMode', target.checked);
  } else if (action === 'change-duration') {
    isDraggingSlider = false;
    store.setStudyMinutes(Number(target.value));
  } else if (action === 'audio-volume') {
    isDraggingSlider = false;
    store.updateAudio({ volume: Number(target.value) });
    soundEngine.syncAudio(store.state.ui.audio);
  }
});

appEl.addEventListener('input', e => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  if (action === 'change-goal') {
    // Update quietly so typing never resets input focus
    store.state.planner.sessionGoal = target.value;
    store.persist();
  } else if (action === 'change-duration') {
    // Live update readout while dragging slider
    isDraggingSlider = true;
    const mins = Number(target.value);
    const readout = appEl.querySelector('.duration-readout strong');
    if (readout) readout.textContent = formatMinutes(mins);
  } else if (action === 'audio-volume') {
    isDraggingSlider = true;
    const vol = Number(target.value);
    store.state.ui.audio.volume = vol;
    soundEngine.syncAudio(store.state.ui.audio);
  }
});

window.addEventListener('pointerup', () => {
  if (isDraggingSlider) {
    isDraggingSlider = false;
  }
});

// Strict Flight Mode Tab-Focus Guard
document.addEventListener('visibilitychange', () => {
  const flight = store.state.activeFlight;
  if (!flight || !flight.strictMode) return;

  if (document.hidden) {
    strictAwaySecondsLeft = 15;
    clearInterval(strictAwayTimer);
    strictAwayTimer = setInterval(() => {
      strictAwaySecondsLeft -= 1;
      if (strictAwaySecondsLeft <= 0) {
        clearInterval(strictAwayTimer);
        if (store.state.activeFlight && store.state.activeFlight.strictMode && document.hidden) {
          store.divertFlight('Left cockpit for over 15 seconds in Strict Flight Mode');
          soundEngine.syncAudio({ cabinHum: false, rain: false, volume: store.state.ui.audio.volume });
        }
      }
    }, 1000);
  } else {
    if (strictAwayTimer) {
      clearInterval(strictAwayTimer);
      strictAwayTimer = null;
      if (store.state.activeFlight) {
        showToast('Welcome back to the cockpit — stay focused to earn your Strict Mode bonus!', 'info');
      }
    }
  }
});

// Flight simulation ticker
setInterval(() => {
  const now = performance.now();
  const deltaSec = (now - lastTickAt) / 1000;
  lastTickAt = now;

  if (store.state.activeFlight && !store.state.activeFlight.paused) {
    const destCode = store.state.activeFlight.destinationCode;
    const completed = store.tickFlight(deltaSec);
    if (completed) {
      deviceServices.haptic('touchdown');
      deviceServices.releaseWakeLock();
      const destCity = getAirportByCode(destCode).city;
      const earned = store.state.ui.lastArrivalModal?.reward?.total || 0;
      deviceServices.sendTouchdownNotification(destCity, earned);
      soundEngine.playLandingChime(store.state.ui.audio.chimes);
      soundEngine.syncAudio({ cabinHum: false, rain: false, volume: store.state.ui.audio.volume });
    }
  }
}, 250);

// Handle Android PWA home-screen shortcut URLs (?tab=cabin | logbook | flight-deck)
const urlTab = new URLSearchParams(window.location.search).get('tab');
if (urlTab && ['flight-deck', 'cabin', 'logbook'].includes(urlTab)) {
  store.state.ui.activeTab = urlTab;
}

// Register offline Service Worker & refresh header if Android install prompt arrives
deviceServices.registerServiceWorker();
deviceServices.onChange(() => {
  if (!store.state.activeFlight) {
    render(store.state);
  }
});

// Subscribe & initial render
store.subscribe(render);
store.subscribeTick(updateLiveFlightHUD);
render(store.state);
