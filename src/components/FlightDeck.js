import {
  AIRPORTS,
  STUDY_TAGS,
  MAX_STUDY_MINUTES,
  MIN_STUDY_MINUTES,
  getAirportByCode,
  calculateDistanceNM,
  estimateRealFlightHours,
  scaleRouteToStudyMinutes,
  computeMachProfile,
  calculateRewardMiles,
  formatMinutes,
  formatCountdown
} from '../data/airports.js';
import { renderWorldMapSVG } from './WorldMap.js';
import { renderJetCabinSVG } from './JetCabin.js';

function getFlightPhase(progress) {
  if (progress < 0.08) return { label: 'Takeoff & Climb', altFactor: progress / 0.08 };
  if (progress < 0.88) return { label: 'Cruising Altitude', altFactor: 1 };
  return { label: 'Final Approach', altFactor: Math.max(0.08, (1 - progress) / 0.12) };
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderActiveFlightDeck(state) {
  const flight = state.activeFlight;
  const origin = getAirportByCode(flight.originCode);
  const dest = getAirportByCode(flight.destinationCode);
  const progress = Math.min(1, flight.elapsedSeconds / flight.totalSeconds);
  const remainingSec = Math.max(0, flight.totalSeconds - flight.elapsedSeconds);
  const phase = getFlightPhase(progress);
  const mach = computeMachProfile(flight.distanceNM, flight.studyMinutes);
  const currentAlt = Math.round(mach.cruiseAltitudeFt * phase.altFactor);
  const groundSpeedKts = Math.round(Number(mach.mach) * 575 * (0.65 + 0.35 * phase.altFactor));
  const tag = STUDY_TAGS.find(t => t.id === flight.tagId) || STUDY_TAGS[0];
  const viewMode = state.ui.inFlightView;

  return `
    <div class="inflight-layout">
      <div class="inflight-stage card">
        <div class="stage-header">
          <div class="stage-route-pill">
            <span class="flight-num">${flight.flightNumber}</span>
            <strong>${origin.code}</strong>
            <span class="route-arrow">✈</span>
            <strong>${dest.code}</strong>
            <span class="stage-city-names">${origin.city} to ${dest.city}</span>
          </div>

          <div class="segmented-control" role="tablist" aria-label="In-flight view mode">
            <button class="seg-btn ${viewMode === 'map' ? 'active' : ''}" data-action="set-inflight-view" data-view="map">
              Flight Radar
            </button>
            <button class="seg-btn ${viewMode === 'cabin' ? 'active' : ''}" data-action="set-inflight-view" data-view="cabin">
              Private Cabin
            </button>
          </div>
        </div>

        <div class="stage-viewport">
          ${
            viewMode === 'map'
              ? renderWorldMapSVG({
                  originCode: flight.originCode,
                  destinationCode: flight.destinationCode,
                  visitedAirports: state.visitedAirports,
                  progress,
                  isFlying: true
                })
              : `
                <div class="cabin-stage-wrap">
                  ${renderJetCabinSVG({
                    equipped: state.equipped,
                    skyPreset: state.ui.skyPreset,
                    flightProgress: progress,
                    isFlying: true,
                    activeFlight: flight
                  })}
                  <div class="sky-preset-bar">
                    <span class="sky-label">Window Sky:</span>
                    ${['auto', 'day', 'golden', 'night', 'aurora']
                      .map(
                        p => `
                          <button class="chip-btn ${state.ui.skyPreset === p ? 'active' : ''}"
                                  data-action="set-sky" data-sky="${p}">
                            ${p.charAt(0).toUpperCase() + p.slice(1)}
                          </button>
                        `
                      )
                      .join('')}
                  </div>
                </div>
              `
          }
        </div>

        <div class="telemetry-strip">
          <div class="telemetry-cell">
            <span class="t-label">Flight Phase</span>
            <span class="t-val gold">${phase.label}</span>
          </div>
          <div class="telemetry-cell">
            <span class="t-label">Altitude</span>
            <span class="t-val mono">${currentAlt.toLocaleString()} ft</span>
          </div>
          <div class="telemetry-cell">
            <span class="t-label">Ground Speed</span>
            <span class="t-val mono">${groundSpeedKts} kts (M${mach.mach})</span>
          </div>
          <div class="telemetry-cell">
            <span class="t-label">Distance Covered</span>
            <span class="t-val mono">${Math.round(flight.distanceNM * progress).toLocaleString()} / ${flight.distanceNM.toLocaleString()} NM</span>
          </div>
        </div>
      </div>

      <aside class="cockpit-panel card">
        <div class="cockpit-top">
          <span class="tag-pill" style="--tag-color:${tag.color}">${tag.label}</span>
          ${flight.strictMode ? `<span class="strict-badge">🔒 Strict Flight Mode</span>` : `<span class="flex-badge">Flexible Cruise</span>`}
        </div>

        ${
          flight.sessionGoal
            ? `<div class="session-goal-box"><span class="goal-kicker">Flight Objective</span><p>${escapeHtml(flight.sessionGoal)}</p></div>`
            : ''
        }

        <div class="timer-display-block">
          <span class="timer-kicker">${flight.paused ? 'HOLDING PATTERN (PAUSED)' : 'TIME TO TOUCHDOWN'}</span>
          <div class="countdown-clock mono">${formatCountdown(remainingSec)}</div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${(progress * 100).toFixed(2)}%"></div>
          </div>
          <div class="progress-endpoints mono">
            <span>${origin.code}</span>
            <span>${Math.round(progress * 100)}% Complete</span>
            <span>${dest.code}</span>
          </div>
        </div>

        <div class="reward-pending-card">
          <div>
            <span class="t-label">On Touchdown</span>
            <div class="pending-miles mono">+${flight.rewardPreview.total.toLocaleString()} Air Miles</div>
          </div>
          ${flight.isNewDestination ? `<span class="stamp-pill">✦ New Stamp</span>` : `<span class="tier-pill">${flight.rewardPreview.tier.name}</span>`}
        </div>

        <div class="sound-mixer">
          <div class="mixer-head">
            <span class="t-label">Cabin Soundscape</span>
            <input type="range" min="0" max="1" step="0.05" value="${state.ui.audio.volume}"
                   data-action="audio-volume" aria-label="Ambient volume" class="mini-slider" />
          </div>
          <div class="mixer-buttons">
            <button class="sound-btn ${state.ui.audio.cabinHum ? 'active' : ''}" data-action="toggle-sound" data-sound="cabinHum">
              ✈ Cabin Hum
            </button>
            <button class="sound-btn ${state.ui.audio.rain ? 'active' : ''}" data-action="toggle-sound" data-sound="rain">
              🌧 Rain on Glass
            </button>
            <button class="sound-btn ${state.ui.audio.chimes ? 'active' : ''}" data-action="toggle-sound" data-sound="chimes">
              🔔 Chimes
            </button>
          </div>
        </div>

        <div class="sim-speed-bar">
          <span class="t-label" title="Speed up time for quick demo/testing">Sim Speed</span>
          <div class="sim-pills">
            ${[1, 60, 300]
              .map(
                spd => `
                  <button class="chip-btn ${flight.simSpeed === spd ? 'active' : ''}"
                          data-action="set-sim-speed" data-speed="${spd}">
                    ${spd === 1 ? '1x Real' : `${spd}x Demo`}
                  </button>
                `
              )
              .join('')}
          </div>
        </div>

        <div class="cockpit-actions">
          ${
            !flight.strictMode
              ? `<button class="btn btn-secondary" data-action="toggle-pause">
                   ${flight.paused ? '▶ Resume Cruise' : '⏸ Hold Pattern'}
                 </button>`
              : ''
          }
          <button class="btn btn-danger-outline" data-action="request-divert">
            Emergency Divert (Abort)
          </button>
        </div>
      </aside>
    </div>
  `;
}

function renderPlannerFlightDeck(state) {
  const { originCode, destinationCode, studyMinutes, autoScaled, tagId, strictMode, sessionGoal } = state.planner;
  const origin = getAirportByCode(originCode);
  const dest = getAirportByCode(destinationCode);
  const distanceNM = calculateDistanceNM(origin, dest);
  const realHours = estimateRealFlightHours(distanceNM);
  const naturalScaled = scaleRouteToStudyMinutes(distanceNM);
  const mach = computeMachProfile(distanceNM, studyMinutes);
  const isNewDestination = !state.visitedAirports.includes(destinationCode);
  const reward = calculateRewardMiles({ studyMinutes, strictMode, isNewDestination });

  // Quick suggested destinations from current origin across short/med/long/4h-max tiers
  const sortedByDist = AIRPORTS.filter(a => a.code !== originCode)
    .map(a => {
      const d = calculateDistanceNM(origin, a);
      return { airport: a, dist: d, mins: scaleRouteToStudyMinutes(d) };
    })
    .sort((a, b) => a.dist - b.dist);

  const quickPicks = [
    sortedByDist[0],
    sortedByDist[Math.floor(sortedByDist.length * 0.35)],
    sortedByDist[Math.floor(sortedByDist.length * 0.7)],
    sortedByDist[sortedByDist.length - 1]
  ].filter(Boolean);

  return `
    <div class="planner-layout">
      <section class="map-column card">
        <div class="map-header">
          <div>
            <h2 class="section-title">Global Flight Dispatch</h2>
            <p class="section-sub">Click any city on the radar to set your destination — route distance scales cleanly up to a 4-hour focus block.</p>
          </div>
          <div class="route-stats-chips">
            <div class="stat-chip">
              <span class="t-label">Distance</span>
              <strong class="mono">${distanceNM.toLocaleString()} NM</strong>
            </div>
            <div class="stat-chip">
              <span class="t-label">Real Jet</span>
              <strong class="mono">~${realHours}h</strong>
            </div>
            <div class="stat-chip highlight">
              <span class="t-label">Study Scale</span>
              <strong class="mono">${formatMinutes(studyMinutes)}</strong>
            </div>
          </div>
        </div>

        <div class="map-canvas-wrap">
          ${renderWorldMapSVG({
            originCode,
            destinationCode,
            visitedAirports: state.visitedAirports,
            progress: 0,
            isFlying: false
          })}
          <div class="map-legend">
            <span><i class="dot dot-origin"></i> Departure</span>
            <span><i class="dot dot-dest"></i> Destination</span>
            <span><i class="dot dot-visited"></i> Stamped</span>
            <span><i class="dot dot-new"></i> Unvisited (+150 mi)</span>
          </div>
        </div>

        <div class="quick-routes">
          <span class="t-label">Recommended Routes from ${origin.city} (${origin.code})</span>
          <div class="quick-route-grid">
            ${quickPicks
              .map(
                q => `
                  <button class="quick-route-btn ${q.airport.code === destinationCode ? 'active' : ''}"
                          data-action="select-destination" data-code="${q.airport.code}">
                    <div class="qr-top">
                      <span class="qr-code">${q.airport.code}</span>
                      <span class="qr-time mono">${formatMinutes(q.mins)}</span>
                    </div>
                    <div class="qr-city">${q.airport.city}</div>
                    <div class="qr-dist mono">${q.dist.toLocaleString()} NM</div>
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
      </section>

      <aside class="dispatch-panel card">
        <div class="dispatch-header">
          <span class="kicker">PRIVATE CHARTER MANIFEST</span>
          <span class="tier-badge">${reward.tier.name} • ${reward.tier.multiplier}x</span>
        </div>

        <div class="route-selectors">
          <label class="airport-select-box">
            <span class="t-label">Departure</span>
            <select data-action="change-origin" aria-label="Departure airport">
              ${AIRPORTS.map(
                a => `<option value="${a.code}" ${a.code === originCode ? 'selected' : ''}>${a.code} — ${a.city}</option>`
              ).join('')}
            </select>
          </label>

          <button class="swap-btn" data-action="swap-route" title="Swap departure and destination" aria-label="Swap departure and destination">
            ⇄
          </button>

          <label class="airport-select-box">
            <span class="t-label">Destination</span>
            <select data-action="change-destination" aria-label="Destination airport">
              ${AIRPORTS.filter(a => a.code !== originCode)
                .map(
                  a => `<option value="${a.code}" ${a.code === destinationCode ? 'selected' : ''}>${a.code} — ${a.city} (${formatMinutes(scaleRouteToStudyMinutes(calculateDistanceNM(origin, a)))})</option>`
                )
                .join('')}
            </select>
          </label>
        </div>

        <div class="destination-blurb">
          <span class="blurb-glyph">${dest.stampGlyph}</span>
          <div>
            <strong>${dest.city}, ${dest.country}</strong>
            <p>${dest.tagline}${isNewDestination ? ' • <span class="gold">New Passport Stamp!</span>' : ''}</p>
          </div>
        </div>

        <div class="duration-control">
          <div class="duration-head">
            <div>
              <span class="t-label">Scaled Study Period (Max 4h)</span>
              <div class="duration-readout">
                <strong class="mono">${formatMinutes(studyMinutes)}</strong>
                <span class="mach-pill">Mach ${mach.mach} • ${mach.modeLabel}</span>
              </div>
            </div>
            ${
              !autoScaled
                ? `<button class="link-btn" data-action="reset-scale">Reset to ${formatMinutes(naturalScaled)}</button>`
                : `<span class="auto-badge">Route Scaled</span>`
            }
          </div>
          <input type="range" min="${MIN_STUDY_MINUTES}" max="${MAX_STUDY_MINUTES}" step="5"
                 value="${studyMinutes}" data-action="change-duration" class="gold-slider" aria-label="Study flight duration in minutes" />
          <div class="slider-ticks mono">
            <span>15m</span>
            <span>1h</span>
            <span>2h</span>
            <span>3h</span>
            <span>4h MAX</span>
          </div>
        </div>

        <div class="tag-section">
          <span class="t-label">Focus Category</span>
          <div class="tag-grid">
            ${STUDY_TAGS.map(
              t => `
                <button class="tag-choice ${t.id === tagId ? 'active' : ''}"
                        style="--tag-color:${t.color}"
                        data-action="select-tag" data-tag="${t.id}">
                  <span class="tag-dot"></span>${t.label}
                </button>
              `
            ).join('')}
          </div>
        </div>

        <div class="goal-input-wrap">
          <label class="t-label" for="session-goal-input">Study Objective (Optional)</label>
          <input id="session-goal-input" type="text" maxlength="80"
                 placeholder="e.g., Complete Algorithms Problem Set 3"
                 value="${escapeHtml(sessionGoal)}"
                 data-action="change-goal" />
        </div>

        <label class="strict-toggle-row">
          <div>
            <strong>Strict Flight Mode (+15% Miles)</strong>
            <span>Leaving this tab triggers an ATC warning; aborting early forfeits miles.</span>
          </div>
          <input type="checkbox" ${strictMode ? 'checked' : ''} data-action="toggle-strict" />
        </label>

        <div class="boarding-pass-summary">
          <div class="bp-row">
            <span>Base Flight Time (${studyMinutes}m × 10)</span>
            <span class="mono">${reward.baseMiles.toLocaleString()} mi</span>
          </div>
          ${
            reward.haulBonus > 0
              ? `<div class="bp-row"><span>${reward.tier.name} Bonus (${reward.tier.multiplier}x)</span><span class="mono gold">+${reward.haulBonus.toLocaleString()} mi</span></div>`
              : ''
          }
          ${
            reward.strictBonus > 0
              ? `<div class="bp-row"><span>Strict Focus Bonus (+15%)</span><span class="mono gold">+${reward.strictBonus.toLocaleString()} mi</span></div>`
              : ''
          }
          ${
            reward.discoveryBonus > 0
              ? `<div class="bp-row"><span>First-Visit Stamp Bonus</span><span class="mono gold">+${reward.discoveryBonus} mi</span></div>`
              : ''
          }
          <div class="bp-total">
            <span>Total Air Miles on Touchdown</span>
            <strong class="mono gold">${reward.total.toLocaleString()} mi</strong>
          </div>
        </div>

        <button class="btn btn-primary takeoff-btn" data-action="start-flight">
          ✈ Clear for Takeoff • ${formatMinutes(studyMinutes)}
        </button>
      </aside>
    </div>
  `;
}

export function renderFlightDeck(state) {
  return state.activeFlight ? renderActiveFlightDeck(state) : renderPlannerFlightDeck(state);
}
