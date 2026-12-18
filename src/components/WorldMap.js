import { AIRPORTS, getAirportByCode } from '../data/airports.js';

const MAP_W = 1000;
const MAP_H = 500;

/**
 * Projects lat/lon (-90..90, -180..180) onto 1000x500 aviation map coordinates.
 */
export function project(lat, lon) {
  const x = ((lon + 180) / 360) * MAP_W;
  // Slightly cropped polar bands (-62..78) so continents feel generous and balanced
  const clampedLat = Math.max(-62, Math.min(78, lat));
  const y = ((78 - clampedLat) / 140) * MAP_H;
  return { x, y };
}

/**
 * Stylized aviation-chart continent polygons (clean, crisp vector silhouettes).
 */
const CONTINENT_PATHS = [
  // North America
  'M 58 84 L 112 72 L 178 78 L 236 96 L 288 124 L 314 148 L 298 174 L 274 198 L 250 222 L 236 248 L 216 254 L 204 232 L 182 224 L 154 198 L 128 168 L 96 134 L 64 108 Z',
  // Greenland
  'M 326 42 L 384 36 L 414 54 L 392 84 L 354 88 L 328 68 Z',
  // South America
  'M 248 264 L 288 262 L 336 292 L 368 334 L 352 384 L 326 426 L 302 456 L 284 446 L 276 396 L 264 344 L 244 298 Z',
  // Europe
  'M 454 128 L 486 98 L 538 82 L 594 86 L 618 112 L 596 144 L 566 158 L 532 162 L 502 158 L 474 166 L 456 152 Z',
  // UK & Ireland
  'M 462 114 L 478 106 L 484 124 L 468 132 Z',
  // Iceland
  'M 418 76 L 442 74 L 446 86 L 422 88 Z',
  // Africa
  'M 468 184 L 536 178 L 594 192 L 626 232 L 644 268 L 624 316 L 598 372 L 562 406 L 532 394 L 516 344 L 494 292 L 462 254 L 454 214 Z',
  // Madagascar
  'M 624 342 L 636 338 L 638 374 L 624 378 Z',
  // Middle East + Asia
  'M 596 112 L 664 84 L 764 78 L 866 94 L 916 124 L 892 166 L 862 204 L 832 238 L 792 268 L 758 258 L 732 224 L 704 252 L 676 238 L 656 206 L 626 214 L 596 190 L 584 156 Z',
  // Japan
  'M 886 154 L 902 146 L 910 168 L 894 186 L 882 176 Z',
  // SE Asia Islands (Sumatra / Java / Borneo / Philippines)
  'M 762 276 L 792 292 L 806 306 L 784 304 L 756 288 Z',
  'M 812 274 L 836 272 L 842 296 L 818 298 Z',
  'M 848 232 L 862 236 L 864 260 L 850 256 Z',
  // Australia
  'M 816 334 L 876 322 L 928 346 L 938 392 L 902 422 L 846 416 L 812 384 Z',
  // New Zealand
  'M 956 414 L 976 402 L 986 420 L 966 438 Z'
];

/**
 * Evaluates a point & tangent angle along a quadratic Bezier curve from P0 -> P1 -> P2 at t in [0,1].
 */
function evalQuadBezier(p0, p1, p2, t) {
  const u = 1 - t;
  const x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x;
  const y = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y;
  const dx = 2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
  const dy = 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x, y, angleDeg };
}

function getArcControlPoint(p0, p2) {
  const mx = (p0.x + p2.x) / 2;
  const my = (p0.y + p2.y) / 2;
  const dist = Math.hypot(p2.x - p0.x, p2.y - p0.y);
  // Arc gracefully toward the pole (upward on northern routes, slightly downward on deep southern routes)
  const lift = Math.min(135, dist * 0.24);
  const direction = my > 330 ? 0.55 : -1;
  return {
    x: mx,
    y: Math.max(24, Math.min(MAP_H - 24, my + direction * lift))
  };
}

/**
 * Generates an SVG path string for the partial segment [0..progress] of a quadratic Bezier.
 */
function buildProgressPath(p0, p1, p2, progress) {
  if (progress <= 0.001) return '';
  const steps = Math.max(8, Math.ceil(progress * 44));
  let d = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`;
  for (let i = 1; i <= steps; i++) {
    const t = (i / steps) * progress;
    const pt = evalQuadBezier(p0, p1, p2, t);
    d += ` L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
  }
  return d;
}

export function renderWorldMapSVG({
  originCode,
  destinationCode,
  visitedAirports = [],
  progress = 0, // 0..1 during active flight, 0 when planning
  isFlying = false
}) {
  const origin = getAirportByCode(originCode);
  const dest = getAirportByCode(destinationCode);
  const p0 = project(origin.lat, origin.lon);
  const p2 = project(dest.lat, dest.lon);
  const p1 = getArcControlPoint(p0, p2);

  const fullArcD = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const trailD = isFlying ? buildProgressPath(p0, p1, p2, clampedProgress) : '';
  const jetPos = evalQuadBezier(p0, p1, p2, isFlying ? clampedProgress : 0.06);

  // Graticule grid
  const latLines = [60, 30, 0, -30];
  const lonLines = [-120, -60, 0, 60, 120];
  const gridSvg = [
    ...latLines.map(lat => {
      const y = project(lat, 0).y;
      return `<line x1="0" y1="${y.toFixed(1)}" x2="${MAP_W}" y2="${y.toFixed(1)}" class="map-grid-line ${lat === 0 ? 'equator' : ''}" />`;
    }),
    ...lonLines.map(lon => {
      const x = project(0, lon).x;
      return `<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${MAP_H}" class="map-grid-line" />`;
    })
  ].join('');

  const continentsSvg = CONTINENT_PATHS.map(
    d => `<path d="${d}" class="map-continent" />`
  ).join('');

  const LABEL_OFFSETS = {
    YYZ: { dx: -16, dy: -10 },
    JFK: { dx: 16, dy: 14 },
    LHR: { dx: -16, dy: -10 },
    CDG: { dx: 14, dy: -11 },
    GVA: { dx: 15, dy: 12 },
    FCO: { dx: -2, dy: 16 },
    ATH: { dx: 14, dy: 13 },
    ICN: { dx: -15, dy: -9 },
    HND: { dx: 15, dy: 12 }
  };

  const airportsSvg = AIRPORTS.map(ap => {
    const pt = project(ap.lat, ap.lon);
    const isOrigin = ap.code === originCode;
    const isDest = ap.code === destinationCode;
    const isVisited = visitedAirports.includes(ap.code);
    const roleClass = isOrigin ? 'origin' : isDest ? 'destination' : isVisited ? 'visited' : 'unvisited';
    const custom = LABEL_OFFSETS[ap.code];
    const labelOffsetX = custom ? custom.dx : 0;
    const labelOffsetY = custom ? custom.dy : (ap.lat > 52 ? 16 : -11);

    return `
      <g class="map-airport ${roleClass}" data-airport-code="${ap.code}" transform="translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})">
        ${(isOrigin || isDest) ? `<circle r="13" class="airport-pulse" />` : ''}
        <circle r="${isOrigin || isDest ? 5.5 : 3.8}" class="airport-dot" />
        <circle r="13" fill="transparent" class="airport-hit" />
        <text x="${labelOffsetX}" y="${labelOffsetY}" text-anchor="middle" class="airport-code">${ap.code}</text>
        ${(isOrigin || isDest) ? `<text x="${labelOffsetX}" y="${labelOffsetY + (labelOffsetY > 0 ? 11 : -10)}" text-anchor="middle" class="airport-city-tag">${ap.city}</text>` : ''}
      </g>
    `;
  }).join('');

  return `
    <svg class="world-map-svg" viewBox="0 0 ${MAP_W} ${MAP_H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Global Private Jet Flight Route Map">
      <defs>
        <radialGradient id="oceanGlow" cx="50%" cy="46%" r="60%">
          <stop offset="0%" stop-color="#142238" />
          <stop offset="65%" stop-color="#0B1322" />
          <stop offset="100%" stop-color="#070C17" />
        </radialGradient>
        <linearGradient id="flightTrailGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#D4A359" stop-opacity="0.35" />
          <stop offset="100%" stop-color="#FDE68A" stop-opacity="1" />
        </linearGradient>
        <filter id="goldGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="${MAP_W}" height="${MAP_H}" fill="url(#oceanGlow)" rx="16" />
      <g class="map-grid">${gridSvg}</g>
      <g class="map-continents">${continentsSvg}</g>

      <!-- Planned great-circle arc -->
      <path d="${fullArcD}" class="route-arc-planned" />

      <!-- Active flight progress glow trail -->
      ${trailD ? `<path d="${trailD}" class="route-arc-active" filter="url(#goldGlow)" />` : ''}

      <!-- Airports -->
      <g class="map-airports">${airportsSvg}</g>

      <!-- Private Jet Marker -->
      <g class="map-jet-marker ${isFlying ? 'flying' : 'ready'}"
         transform="translate(${jetPos.x.toFixed(1)}, ${jetPos.y.toFixed(1)}) rotate(${jetPos.angleDeg.toFixed(1)})"
         filter="url(#goldGlow)">
        <path d="M 12 0 L -2 -3.2 L -8 -10 L -11 -9.5 L -6.5 -2.2 L -11.5 -1.4 L -14 -4.5 L -16 -4.2 L -14.2 0 L -16 4.2 L -14 4.5 L -11.5 1.4 L -6.5 2.2 L -11 9.5 L -8 10 L -2 3.2 Z"
              fill="#FDE68A" stroke="#0B1322" stroke-width="0.8" />
      </g>
    </svg>
  `;
}
