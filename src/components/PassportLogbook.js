import { AIRPORTS, STUDY_TAGS, formatMinutes, getAirportByCode } from '../data/airports.js';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderPassportLogbook(state) {
  const totalHours = (state.totalFocusMinutes / 60).toFixed(1);
  const completionRate =
    state.completedFlights + state.divertedFlights > 0
      ? Math.round((state.completedFlights / (state.completedFlights + state.divertedFlights)) * 100)
      : 100;

  // Compute study minutes per tag
  const tagTotals = STUDY_TAGS.map(t => {
    const mins = state.flightHistory
      .filter(f => f.status === 'landed' && f.tagId === t.id)
      .reduce((sum, f) => sum + (f.studyMinutes || 0), 0);
    return { ...t, mins };
  });
  const maxTagMins = Math.max(1, ...tagTotals.map(t => t.mins));

  return `
    <div class="logbook-layout">
      <section class="kpi-grid">
        <div class="kpi-card card">
          <span class="t-label">Total Flight Study Time</span>
          <strong class="kpi-val mono">${totalHours} hrs</strong>
          <span class="kpi-sub">${state.totalFocusMinutes.toLocaleString()} focused minutes</span>
        </div>
        <div class="kpi-card card">
          <span class="t-label">Air Miles Balance</span>
          <strong class="kpi-val mono gold">${state.airMiles.toLocaleString()} mi</strong>
          <span class="kpi-sub">Lifetime: ${state.lifetimeMiles.toLocaleString()} mi</span>
        </div>
        <div class="kpi-card card">
          <span class="t-label">Completed Landings</span>
          <strong class="kpi-val mono">${state.completedFlights}</strong>
          <span class="kpi-sub">${completionRate}% completion • ${state.divertedFlights} diverted</span>
        </div>
        <div class="kpi-card card">
          <span class="t-label">Global Passport</span>
          <strong class="kpi-val mono">${state.visitedAirports.length} / ${AIRPORTS.length}</strong>
          <span class="kpi-sub">${state.streakDays} day focus streak</span>
        </div>
      </section>

      <div class="logbook-columns">
        <section class="card passport-section">
          <div class="section-head-row">
            <div>
              <h2 class="section-title">Pilot Passport Stamps</h2>
              <p class="section-sub">Land at new destinations to collect stamps and earn +150 discovery Air Miles. Click any city to plot a route.</p>
            </div>
          </div>

          <div class="stamps-grid">
            ${AIRPORTS.map(ap => {
              const unlocked = state.visitedAirports.includes(ap.code);
              return `
                <button class="passport-stamp ${unlocked ? 'unlocked' : 'locked'}"
                        style="--stamp-accent:${ap.accent}"
                        data-action="plan-to-city" data-code="${ap.code}"
                        title="${unlocked ? `Visited ${ap.city} — Click to fly here again` : `Unvisited — Click to plan a study flight to ${ap.city}`}">
                  <span class="stamp-ring">
                    <span class="stamp-glyph">${ap.stampGlyph}</span>
                    <strong class="stamp-code mono">${ap.code}</strong>
                    <span class="stamp-city">${ap.city}</span>
                    <span class="stamp-status">${unlocked ? 'STAMPED' : '+150 MI'}</span>
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        </section>

        <aside class="logbook-side">
          <section class="card tag-breakdown-card">
            <h2 class="section-title">Focus Distribution</h2>
            <div class="tag-bars">
              ${tagTotals
                .map(
                  t => `
                    <div class="tag-bar-row">
                      <div class="tag-bar-meta">
                        <span><i class="dot" style="background:${t.color}"></i> ${t.label}</span>
                        <span class="mono">${formatMinutes(t.mins)}</span>
                      </div>
                      <div class="bar-track">
                        <div class="bar-fill" style="width:${Math.round((t.mins / maxTagMins) * 100)}%; background:${t.color}"></div>
                      </div>
                    </div>
                  `
                )
                .join('')}
            </div>
          </section>

          <section class="card history-card">
            <h2 class="section-title">Recent Flight Log</h2>
            ${
              state.flightHistory.length === 0
                ? `<div class="empty-state">
                     <span class="empty-icon">✈</span>
                     <p>Your logbook is pristine. Complete your first study flight to earn Air Miles and your first destination stamp.</p>
                   </div>`
                : `<div class="history-list">
                     ${state.flightHistory
                       .slice(0, 14)
                       .map(rec => {
                         const orig = getAirportByCode(rec.originCode);
                         const dest = getAirportByCode(rec.destinationCode);
                         const tag = STUDY_TAGS.find(t => t.id === rec.tagId) || STUDY_TAGS[0];
                         const dateStr = new Date(rec.completedAt).toLocaleDateString(undefined, {
                           month: 'short',
                           day: 'numeric'
                         });
                         return `
                           <div class="history-row ${rec.status}">
                             <div class="hr-left">
                               <div class="hr-route mono">
                                 <span>${orig.code}</span>
                                 <span class="route-arrow">→</span>
                                 <span>${dest.code}</span>
                                 <span class="hr-badge ${rec.status}">${rec.status === 'landed' ? 'LANDED' : 'DIVERTED'}</span>
                               </div>
                               <div class="hr-sub">
                                 <span>${orig.city} to ${dest.city}</span> •
                                 <span style="color:${tag.color}">${tag.label}</span> •
                                 <span>${dateStr}</span>
                               </div>
                               ${rec.sessionGoal ? `<div class="hr-goal">"${escapeHtml(rec.sessionGoal)}"</div>` : ''}
                             </div>
                             <div class="hr-right mono">
                               <div class="hr-dur">${formatMinutes(rec.studyMinutes)}</div>
                               <div class="hr-miles ${rec.milesEarned > 0 ? 'gold' : 'muted'}">
                                 ${rec.milesEarned > 0 ? `+${rec.milesEarned.toLocaleString()} mi` : '0 mi'}
                               </div>
                             </div>
                           </div>
                         `;
                       })
                       .join('')}
                   </div>`
            }
          </section>
        </aside>
      </div>
    </div>
  `;
}
