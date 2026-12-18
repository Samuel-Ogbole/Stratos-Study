import {
  CABIN_CATEGORIES,
  CABIN_ITEMS,
  getItemsByCategory,
  getCabinItem
} from '../data/cabinCatalog.js';
import { renderJetCabinSVG } from './JetCabin.js';

export function renderCabinAtelier(state) {
  const activeCat = state.ui.atelierCategory;
  const items = getItemsByCategory(activeCat);
  const previewItem = state.ui.previewItemId ? getCabinItem(state.ui.previewItemId) : null;
  const unlockedCount = state.unlockedItems.length;
  const totalCount = CABIN_ITEMS.length;

  return `
    <div class="atelier-layout">
      <section class="atelier-showcase card">
        <div class="showcase-header">
          <div>
            <h2 class="section-title">Private Jet Cabin Atelier</h2>
            <p class="section-sub">Spend your earned Air Miles to bespoke-tailor your aircraft interior. Click any locked item to preview it live.</p>
          </div>
          <div class="collection-meter">
            <span class="t-label">Interior Unlocked</span>
            <strong class="mono">${unlockedCount} / ${totalCount}</strong>
          </div>
        </div>

        <div class="cabin-preview-frame">
          ${renderJetCabinSVG({
            equipped: state.equipped,
            previewItemId: state.ui.previewItemId,
            skyPreset: state.ui.skyPreset,
            flightProgress: state.activeFlight
              ? state.activeFlight.elapsedSeconds / state.activeFlight.totalSeconds
              : 0.35,
            isFlying: Boolean(state.activeFlight),
            activeFlight: state.activeFlight
          })}
          ${
            previewItem
              ? `
                <div class="preview-banner">
                  <span>👁 Previewing <strong>${previewItem.name}</strong></span>
                  <button class="chip-btn" data-action="clear-preview">Reset Preview</button>
                </div>
              `
              : ''
          }
        </div>

        <div class="showcase-footer">
          <div class="sky-preset-bar">
            <span class="sky-label">Cabin Lighting Test:</span>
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
          <div class="equipped-summary">
            <span class="t-label">Current Trim:</span>
            <span>${getCabinItem(state.equipped.shell)?.name}</span>
          </div>
        </div>
      </section>

      <aside class="atelier-catalog card">
        <div class="catalog-balance-bar">
          <div>
            <span class="t-label">Available Balance</span>
            <div class="balance-big mono gold">✈ ${state.airMiles.toLocaleString()} Air Miles</div>
          </div>
          <button class="btn btn-secondary btn-sm" data-action="nav-tab" data-tab="flight-deck">
            Fly to Earn More
          </button>
        </div>

        <div class="category-tabs" role="tablist">
          ${CABIN_CATEGORIES.map(
            cat => `
              <button class="cat-tab ${cat.id === activeCat ? 'active' : ''}"
                      data-action="select-category" data-category="${cat.id}">
                <span class="cat-icon">${cat.icon}</span>
                <span>${cat.label}</span>
              </button>
            `
          ).join('')}
        </div>

        <div class="catalog-items-list">
          ${items
            .map(item => {
              const owned = state.unlockedItems.includes(item.id);
              const equipped = state.equipped[item.category] === item.id;
              const isPreviewing = state.ui.previewItemId === item.id;
              const canAfford = state.airMiles >= item.cost;

              return `
                <div class="cabin-item-card ${equipped ? 'equipped' : ''} ${isPreviewing ? 'previewing' : ''}">
                  <div class="item-card-top">
                    <div class="item-swatches">
                      <span class="swatch" style="background:${item.swatch[0]}"></span>
                      <span class="swatch" style="background:${item.swatch[1]}"></span>
                    </div>
                    <div class="item-meta">
                      <div class="item-title-row">
                        <h3>${item.name}</h3>
                        <span class="tier-tag tier-${item.tier.toLowerCase()}">${item.tier}</span>
                      </div>
                      <p>${item.description}</p>
                    </div>
                  </div>

                  <div class="item-card-actions">
                    ${
                      equipped
                        ? `<span class="status-equipped">✓ Equipped in Cabin</span>`
                        : owned
                        ? `<button class="btn btn-secondary btn-sm" data-action="equip-item" data-item-id="${item.id}">
                             Equip Upgrade
                           </button>`
                        : `
                           <button class="btn btn-ghost btn-sm ${isPreviewing ? 'active' : ''}"
                                   data-action="preview-item" data-item-id="${item.id}">
                             ${isPreviewing ? 'Hide Preview' : '👁 Preview'}
                           </button>
                           <button class="btn ${canAfford ? 'btn-primary' : 'btn-locked'} btn-sm"
                                   data-action="buy-item" data-item-id="${item.id}">
                             ${canAfford ? `Unlock • ${item.cost.toLocaleString()} mi` : `🔒 ${item.cost.toLocaleString()} mi`}
                           </button>
                          `
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </aside>
    </div>
  `;
}
