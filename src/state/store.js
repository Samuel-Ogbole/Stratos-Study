import { DEFAULT_EQUIPPED, CABIN_ITEMS, getCabinItem } from '../data/cabinCatalog.js';
import {
  getAirportByCode,
  calculateDistanceNM,
  scaleRouteToStudyMinutes,
  calculateRewardMiles,
  MIN_STUDY_MINUTES,
  MAX_STUDY_MINUTES
} from '../data/airports.js';

const STORAGE_KEY = 'stratos_study_state_v1';

function createInitialState() {
  const defaultOrigin = 'JFK';
  const defaultDestination = 'CDG';
  const dist = calculateDistanceNM(getAirportByCode(defaultOrigin), getAirportByCode(defaultDestination));
  const scaled = scaleRouteToStudyMinutes(dist);

  return {
    airMiles: 350, // Welcome charter bonus so new pilots can test customization early
    lifetimeMiles: 350,
    totalFocusMinutes: 0,
    completedFlights: 0,
    divertedFlights: 0,
    streakDays: 0,
    lastFlightDate: null,
    visitedAirports: ['JFK'],
    unlockedItems: CABIN_ITEMS.filter(i => i.cost === 0).map(i => i.id),
    equipped: { ...DEFAULT_EQUIPPED },
    flightHistory: [],

    // Planner state
    planner: {
      originCode: defaultOrigin,
      destinationCode: defaultDestination,
      studyMinutes: scaled,
      autoScaled: true,
      tagId: 'deep-work',
      strictMode: true,
      simSpeed: 1, // 1 = real-time; 60 or 300 for quick demo testing
      sessionGoal: ''
    },

    // Active flight session (null when grounded)
    activeFlight: null,

    // UI transient state (not persisted)
    ui: {
      activeTab: 'flight-deck', // 'flight-deck' | 'cabin' | 'logbook'
      inFlightView: 'map', // 'map' | 'cabin'
      atelierCategory: 'shell',
      previewItemId: null,
      skyPreset: 'auto', // 'auto' | 'day' | 'golden' | 'night' | 'aurora'
      audio: {
        cabinHum: false,
        rain: false,
        chimes: true,
        volume: 0.45
      },
      focusWarningSeconds: null, // countdown if user switches tab in strict mode
      lastArrivalModal: null
    }
  };
}

function loadPersistedState() {
  const base = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    return {
      ...base,
      airMiles: typeof saved.airMiles === 'number' ? saved.airMiles : base.airMiles,
      lifetimeMiles: typeof saved.lifetimeMiles === 'number' ? saved.lifetimeMiles : base.lifetimeMiles,
      totalFocusMinutes: saved.totalFocusMinutes || 0,
      completedFlights: saved.completedFlights || 0,
      divertedFlights: saved.divertedFlights || 0,
      streakDays: saved.streakDays || 0,
      lastFlightDate: saved.lastFlightDate || null,
      visitedAirports: Array.isArray(saved.visitedAirports) && saved.visitedAirports.length
        ? saved.visitedAirports
        : base.visitedAirports,
      unlockedItems: Array.isArray(saved.unlockedItems)
        ? Array.from(new Set([...base.unlockedItems, ...saved.unlockedItems]))
        : base.unlockedItems,
      equipped: { ...DEFAULT_EQUIPPED, ...(saved.equipped || {}) },
      flightHistory: Array.isArray(saved.flightHistory) ? saved.flightHistory : [],
      planner: { ...base.planner, ...(saved.planner || {}), simSpeed: 1 }
    };
  } catch {
    return base;
  }
}

class Store {
  constructor() {
    this.state = loadPersistedState();
    this.listeners = new Set();
    this.tickListeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  subscribeTick(fn) {
    this.tickListeners.add(fn);
    return () => this.tickListeners.delete(fn);
  }

  emit() {
    this.persist();
    for (const fn of this.listeners) {
      fn(this.state);
    }
  }

  emitTick() {
    for (const fn of this.tickListeners) {
      fn(this.state);
    }
  }

  persist() {
    try {
      const toSave = {
        airMiles: this.state.airMiles,
        lifetimeMiles: this.state.lifetimeMiles,
        totalFocusMinutes: this.state.totalFocusMinutes,
        completedFlights: this.state.completedFlights,
        divertedFlights: this.state.divertedFlights,
        streakDays: this.state.streakDays,
        lastFlightDate: this.state.lastFlightDate,
        visitedAirports: this.state.visitedAirports,
        unlockedItems: this.state.unlockedItems,
        equipped: this.state.equipped,
        flightHistory: this.state.flightHistory.slice(0, 60),
        planner: this.state.planner
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Ignore storage quota errors
    }
  }

  setTab(tab) {
    this.state.ui.activeTab = tab;
    if (tab !== 'cabin') {
      this.state.ui.previewItemId = null;
    }
    this.emit();
  }

  setInFlightView(view) {
    this.state.ui.inFlightView = view;
    this.emit();
  }

  setSkyPreset(preset) {
    this.state.ui.skyPreset = preset;
    this.emit();
  }

  setAtelierCategory(catId) {
    this.state.ui.atelierCategory = catId;
    this.state.ui.previewItemId = null;
    this.emit();
  }

  setPreviewItem(itemId) {
    this.state.ui.previewItemId = this.state.ui.previewItemId === itemId ? null : itemId;
    this.emit();
  }

  updateAudio(partial) {
    this.state.ui.audio = { ...this.state.ui.audio, ...partial };
    this.emit();
  }

  setRoute(originCode, destinationCode) {
    if (this.state.activeFlight) return;
    let orig = originCode || this.state.planner.originCode;
    let dest = destinationCode || this.state.planner.destinationCode;
    if (orig === dest) {
      dest = orig === 'JFK' ? 'LHR' : 'JFK';
    }
    const dist = calculateDistanceNM(getAirportByCode(orig), getAirportByCode(dest));
    const scaledMinutes = scaleRouteToStudyMinutes(dist);

    this.state.planner = {
      ...this.state.planner,
      originCode: orig,
      destinationCode: dest,
      studyMinutes: scaledMinutes,
      autoScaled: true
    };
    this.emit();
  }

  swapRoute() {
    if (this.state.activeFlight) return;
    this.setRoute(this.state.planner.destinationCode, this.state.planner.originCode);
  }

  setStudyMinutes(minutes) {
    if (this.state.activeFlight) return;
    const clamped = Math.max(MIN_STUDY_MINUTES, Math.min(MAX_STUDY_MINUTES, Math.round(minutes / 5) * 5));
    const dist = calculateDistanceNM(
      getAirportByCode(this.state.planner.originCode),
      getAirportByCode(this.state.planner.destinationCode)
    );
    const natural = scaleRouteToStudyMinutes(dist);
    this.state.planner = {
      ...this.state.planner,
      studyMinutes: clamped,
      autoScaled: clamped === natural
    };
    this.emit();
  }

  setPlannerField(field, value) {
    this.state.planner = { ...this.state.planner, [field]: value };
    this.emit();
  }

  startFlight() {
    if (this.state.activeFlight) return null;
    const { originCode, destinationCode, studyMinutes, tagId, strictMode, simSpeed, sessionGoal } = this.state.planner;
    const origin = getAirportByCode(originCode);
    const destination = getAirportByCode(destinationCode);
    const distanceNM = calculateDistanceNM(origin, destination);
    const isNewDestination = !this.state.visitedAirports.includes(destinationCode);
    const rewardPreview = calculateRewardMiles({ studyMinutes, strictMode, isNewDestination });

    const totalSeconds = studyMinutes * 60;
    const flightNumber = `ST-${100 + Math.floor(Math.random() * 899)}`;

    this.state.activeFlight = {
      id: `flt_${Date.now()}`,
      flightNumber,
      originCode,
      destinationCode,
      distanceNM,
      studyMinutes,
      totalSeconds,
      elapsedSeconds: 0,
      paused: false,
      tagId,
      strictMode,
      simSpeed,
      sessionGoal: sessionGoal.trim(),
      startedAt: new Date().toISOString(),
      rewardPreview,
      isNewDestination
    };
    this.state.ui.inFlightView = 'map';
    this.state.ui.activeTab = 'flight-deck';
    this.state.ui.lastArrivalModal = null;
    this.emit();
    return this.state.activeFlight;
  }

  tickFlight(deltaRealSeconds) {
    const flight = this.state.activeFlight;
    if (!flight || flight.paused) return false;
    flight.elapsedSeconds = Math.min(flight.totalSeconds, flight.elapsedSeconds + deltaRealSeconds * flight.simSpeed);
    if (flight.elapsedSeconds >= flight.totalSeconds) {
      this.completeFlight();
      return true;
    }
    this.emitTick();
    return false;
  }

  togglePauseFlight() {
    const flight = this.state.activeFlight;
    if (!flight || flight.strictMode) return;
    flight.paused = !flight.paused;
    this.emit();
  }

  setActiveSimSpeed(speed) {
    if (this.state.activeFlight) {
      this.state.activeFlight.simSpeed = speed;
    }
    this.state.planner.simSpeed = speed;
    this.emit();
  }

  completeFlight() {
    const flight = this.state.activeFlight;
    if (!flight) return;

    const reward = calculateRewardMiles({
      studyMinutes: flight.studyMinutes,
      strictMode: flight.strictMode,
      isNewDestination: !this.state.visitedAirports.includes(flight.destinationCode)
    });

    this.state.airMiles += reward.total;
    this.state.lifetimeMiles += reward.total;
    this.state.totalFocusMinutes += flight.studyMinutes;
    this.state.completedFlights += 1;

    if (!this.state.visitedAirports.includes(flight.destinationCode)) {
      this.state.visitedAirports.push(flight.destinationCode);
    }

    // Update daily streak
    const todayStr = new Date().toISOString().slice(0, 10);
    if (this.state.lastFlightDate !== todayStr) {
      if (this.state.lastFlightDate) {
        const last = new Date(this.state.lastFlightDate);
        const today = new Date(todayStr);
        const diffDays = Math.round((today - last) / (1000 * 60 * 60 * 24));
        this.state.streakDays = diffDays === 1 ? this.state.streakDays + 1 : 1;
      } else {
        this.state.streakDays = 1;
      }
      this.state.lastFlightDate = todayStr;
    }

    const record = {
      id: flight.id,
      flightNumber: flight.flightNumber,
      originCode: flight.originCode,
      destinationCode: flight.destinationCode,
      distanceNM: flight.distanceNM,
      studyMinutes: flight.studyMinutes,
      tagId: flight.tagId,
      sessionGoal: flight.sessionGoal,
      strictMode: flight.strictMode,
      milesEarned: reward.total,
      status: 'landed',
      completedAt: new Date().toISOString()
    };

    this.state.flightHistory.unshift(record);
    this.state.activeFlight = null;

    // Move departure hub to where you just landed for seamless island-hopping!
    const nextOrigin = flight.destinationCode;
    const nextDest = flight.originCode;
    this.state.planner.originCode = nextOrigin;
    this.state.planner.destinationCode = nextDest;

    this.state.ui.lastArrivalModal = {
      type: 'landed',
      record,
      reward,
      isNewDestination: flight.isNewDestination
    };
    this.emit();
  }

  divertFlight(reason = 'Pilot initiated emergency diversion') {
    const flight = this.state.activeFlight;
    if (!flight) return;

    const elapsedMinutes = Math.floor(flight.elapsedSeconds / 60);
    // Consolation: 0 miles if aborted early (just like Forest's withered tree encourages finishing!)
    const record = {
      id: flight.id,
      flightNumber: flight.flightNumber,
      originCode: flight.originCode,
      destinationCode: flight.destinationCode,
      distanceNM: flight.distanceNM,
      studyMinutes: elapsedMinutes,
      plannedMinutes: flight.studyMinutes,
      tagId: flight.tagId,
      sessionGoal: flight.sessionGoal,
      strictMode: flight.strictMode,
      milesEarned: 0,
      status: 'diverted',
      reason,
      completedAt: new Date().toISOString()
    };

    this.state.divertedFlights += 1;
    this.state.flightHistory.unshift(record);
    this.state.activeFlight = null;
    this.state.ui.lastArrivalModal = {
      type: 'diverted',
      record,
      reason
    };
    this.emit();
  }

  dismissArrivalModal() {
    this.state.ui.lastArrivalModal = null;
    this.emit();
  }

  purchaseOrEquipItem(itemId) {
    const item = getCabinItem(itemId);
    if (!item) return { ok: false, message: 'Item not found.' };

    const owned = this.state.unlockedItems.includes(item.id);
    if (owned) {
      this.state.equipped = { ...this.state.equipped, [item.category]: item.id };
      this.state.ui.previewItemId = null;
      this.emit();
      return { ok: true, action: 'equipped', item };
    }

    if (this.state.airMiles < item.cost) {
      return {
        ok: false,
        message: `Need ${(item.cost - this.state.airMiles).toLocaleString()} more Air Miles.`
      };
    }

    this.state.airMiles -= item.cost;
    this.state.unlockedItems.push(item.id);
    this.state.equipped = { ...this.state.equipped, [item.category]: item.id };
    this.state.ui.previewItemId = null;
    this.emit();
    return { ok: true, action: 'purchased', item };
  }
}

export const store = new Store();
