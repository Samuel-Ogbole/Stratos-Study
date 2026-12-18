import { getCabinItem, DEFAULT_EQUIPPED } from '../data/cabinCatalog.js';
import { formatCountdown } from '../data/airports.js';

function resolveSkyPalette(skyPreset, progress, isFlying) {
  let mode = skyPreset;
  if (mode === 'auto') {
    if (!isFlying) {
      mode = 'golden';
    } else if (progress < 0.25) {
      mode = 'day';
    } else if (progress < 0.62) {
      mode = 'golden';
    } else if (progress < 0.85) {
      mode = 'night';
    } else {
      mode = 'aurora';
    }
  }

  const palettes = {
    day: {
      top: '#1D4ED8',
      mid: '#60A5FA',
      bottom: '#DBEAFE',
      cloud: 'rgba(255,255,255,0.82)',
      stars: false,
      aurora: false,
      sun: '#FEF08A'
    },
    golden: {
      top: '#1E293B',
      mid: '#C2410C',
      bottom: '#FDBA74',
      cloud: 'rgba(254, 215, 170, 0.72)',
      stars: false,
      aurora: false,
      sun: '#FDE047'
    },
    night: {
      top: '#020617',
      mid: '#0F172A',
      bottom: '#1E293B',
      cloud: 'rgba(148, 163, 184, 0.22)',
      stars: true,
      aurora: false,
      sun: null
    },
    aurora: {
      top: '#020617',
      mid: '#064E3B',
      bottom: '#0F172A',
      cloud: 'rgba(45, 212, 191, 0.22)',
      stars: true,
      aurora: true,
      sun: null
    }
  };
  return palettes[mode] || palettes.golden;
}

function renderFloorPattern(floorStyle) {
  if (floorStyle.pattern === 'herringbone') {
    return `
      <pattern id="floorPat" width="28" height="14" patternUnits="userSpaceOnUse">
        <rect width="28" height="14" fill="${floorStyle.base}" />
        <path d="M0 7 L7 0 L14 7 L7 14 Z M14 7 L21 0 L28 7 L21 14 Z" fill="${floorStyle.runner}" fill-opacity="0.45" stroke="${floorStyle.accent}" stroke-opacity="0.22" stroke-width="0.6" />
      </pattern>
    `;
  }
  if (floorStyle.pattern === 'persian') {
    return `
      <pattern id="floorPat" width="32" height="20" patternUnits="userSpaceOnUse">
        <rect width="32" height="20" fill="${floorStyle.runner}" />
        <path d="M16 2 L28 10 L16 18 L4 10 Z" fill="none" stroke="${floorStyle.accent}" stroke-width="1" stroke-opacity="0.7" />
        <circle cx="16" cy="10" r="2.2" fill="${floorStyle.accent}" fill-opacity="0.8" />
      </pattern>
    `;
  }
  if (floorStyle.pattern === 'plush') {
    return `
      <pattern id="floorPat" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="${floorStyle.runner}" />
        <circle cx="3" cy="3" r="1" fill="${floorStyle.accent}" fill-opacity="0.35" />
        <circle cx="9" cy="8" r="1.2" fill="#FFFFFF" fill-opacity="0.35" />
      </pattern>
    `;
  }
  return `
    <pattern id="floorPat" width="14" height="10" patternUnits="userSpaceOnUse">
      <rect width="14" height="10" fill="${floorStyle.runner}" />
      <line x1="0" y1="5" x2="14" y2="5" stroke="${floorStyle.accent}" stroke-opacity="0.3" stroke-width="1" />
    </pattern>
  `;
}

function renderBulkheadDecor(variant, activeFlight) {
  if (variant === 'map') {
    return `
      <g transform="translate(362, 134)">
        <rect x="0" y="0" width="236" height="114" rx="10" fill="#131924" stroke="#D4A359" stroke-width="2" />
        <rect x="7" y="7" width="222" height="100" rx="6" fill="#0B111C" />
        <!-- Stylized gold-foil continents -->
        <path d="M24 38 L58 34 L76 52 L54 66 L34 56 Z M102 32 L134 28 L142 46 L114 48 Z M112 52 L138 54 L134 84 L114 78 Z M146 34 L196 36 L204 62 L166 66 L146 52 Z M184 72 L208 74 L204 88 L184 86 Z"
              fill="#D4A359" fill-opacity="0.65" />
        <path d="M58 46 Q 112 18 164 46" fill="none" stroke="#FDE68A" stroke-width="1.6" stroke-dasharray="3 3" />
        <circle cx="58" cy="46" r="3" fill="#FDE68A" />
        <circle cx="164" cy="46" r="3" fill="#38BDF8" />
        <text x="118" y="99" text-anchor="middle" fill="#D4A359" font-size="7.5" letter-spacing="2.2" font-family="JetBrains Mono, monospace">STRATOS GLOBAL CHARTER</text>
      </g>
    `;
  }

  if (variant === 'cinema') {
    const routeText = activeFlight
      ? `${activeFlight.originCode} → ${activeFlight.destinationCode}`
      : 'READY FOR DEPARTURE';
    const subText = activeFlight
      ? `FL430 • ${formatCountdown(activeFlight.totalSeconds - activeFlight.elapsedSeconds)}`
      : 'STRATOS AVIONICS HUD';
    const pct = activeFlight ? Math.round((activeFlight.elapsedSeconds / activeFlight.totalSeconds) * 100) : 0;

    return `
      <g transform="translate(350, 128)">
        <rect x="0" y="0" width="260" height="126" rx="10" fill="#090D16" stroke="#38BDF8" stroke-opacity="0.65" stroke-width="2" />
        <rect x="8" y="8" width="244" height="110" rx="6" fill="url(#cinemaGlow)" />
        <path d="M24 72 Q 130 22 236 72" fill="none" stroke="#38BDF8" stroke-opacity="0.5" stroke-width="1.6" stroke-dasharray="4 4" />
        <circle cx="${24 + (212 * pct) / 100}" cy="${72 - Math.sin((pct / 100) * Math.PI) * 24}" r="4" fill="#FDE68A" />
        <text x="130" y="42" text-anchor="middle" fill="#F8FAFC" font-size="14" font-weight="700" letter-spacing="2" font-family="JetBrains Mono, monospace">${routeText}</text>
        <text x="130" y="60" text-anchor="middle" fill="#7DD3FC" font-size="9.5" letter-spacing="1.4" font-family="JetBrains Mono, monospace">${subText}</text>
        <rect x="34" y="92" width="192" height="5" rx="2.5" fill="rgba(255,255,255,0.12)" />
        <rect x="34" y="92" width="${Math.max(8, (192 * pct) / 100)}" height="5" rx="2.5" fill="#38BDF8" />
      </g>
    `;
  }

  if (variant === 'library') {
    return `
      <g transform="translate(362, 126)">
        <rect x="0" y="0" width="236" height="128" rx="8" fill="#3A2315" stroke="#C99B53" stroke-width="1.8" />
        <rect x="8" y="8" width="220" height="52" rx="3" fill="#24150C" />
        <rect x="8" y="68" width="220" height="52" rx="3" fill="#24150C" />
        <!-- Soft under-shelf warm light -->
        <rect x="12" y="10" width="212" height="3" fill="#FDE68A" fill-opacity="0.55" />
        <rect x="12" y="70" width="212" height="3" fill="#FDE68A" fill-opacity="0.55" />
        <!-- Upper books -->
        <rect x="18" y="20" width="12" height="38" rx="1" fill="#881337" />
        <rect x="32" y="24" width="10" height="34" rx="1" fill="#1E3A5F" />
        <rect x="44" y="18" width="14" height="40" rx="1" fill="#92400E" />
        <rect x="60" y="22" width="11" height="36" rx="1" fill="#14532D" />
        <rect x="73" y="26" width="13" height="32" rx="1" fill="#D4A359" />
        <rect x="92" y="20" width="12" height="38" rx="1" fill="#334155" />
        <rect x="106" y="24" width="14" height="34" rx="1" fill="#7C2D12" />
        <rect x="128" y="22" width="11" height="36" rx="1" fill="#1E293B" />
        <rect x="142" y="18" width="15" height="40" rx="1" fill="#B45309" />
        <rect x="160" y="25" width="12" height="33" rx="1" fill="#0F766E" />
        <rect x="174" y="21" width="13" height="37" rx="1" fill="#6D28D9" />
        <rect x="192" y="26" width="22" height="32" rx="1" fill="#78350F" transform="rotate(-10 203 42)" />
        <!-- Lower shelf books + miniature brass globe -->
        <rect x="18" y="80" width="13" height="38" rx="1" fill="#0F766E" />
        <rect x="33" y="84" width="11" height="34" rx="1" fill="#9A3412" />
        <rect x="46" y="78" width="14" height="40" rx="1" fill="#1E3A8A" />
        <rect x="62" y="84" width="12" height="34" rx="1" fill="#713F12" />
        <circle cx="118" cy="96" r="14" fill="#1E3A5F" stroke="#D4A359" stroke-width="2" />
        <path d="M118 110 L118 118 M110 118 L126 118" stroke="#D4A359" stroke-width="2" />
        <rect x="150" y="82" width="14" height="36" rx="1" fill="#881337" />
        <rect x="166" y="79" width="12" height="39" rx="1" fill="#365314" />
        <rect x="180" y="85" width="15" height="33" rx="1" fill="#B45309" />
        <rect x="197" y="81" width="13" height="37" rx="1" fill="#1E293B" />
      </g>
    `;
  }

  // Default: Swiss Aviation Chronometer
  const now = new Date();
  const minAngle = now.getMinutes() * 6;
  const hrAngle = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
  return `
    <g transform="translate(480, 188)">
      <circle r="44" fill="#181C24" stroke="#C9A86A" stroke-width="3.5" />
      <circle r="38" fill="#0D1118" stroke="#475569" stroke-width="1" />
      <circle r="2.8" fill="#D4A359" />
      <line x1="0" y1="-34" x2="0" y2="-28" stroke="#E2E8F0" stroke-width="2" />
      <line x1="34" y1="0" x2="28" y2="0" stroke="#E2E8F0" stroke-width="2" />
      <line x1="0" y1="34" x2="0" y2="28" stroke="#E2E8F0" stroke-width="2" />
      <line x1="-34" y1="0" x2="-28" y2="0" stroke="#E2E8F0" stroke-width="2" />
      <line x1="0" y1="0" x2="0" y2="-18" stroke="#F8FAFC" stroke-width="2.6" stroke-linecap="round" transform="rotate(${hrAngle})" />
      <line x1="0" y1="0" x2="0" y2="-26" stroke="#D4A359" stroke-width="1.8" stroke-linecap="round" transform="rotate(${minAngle})" />
      <text y="18" text-anchor="middle" fill="#94A3B8" font-size="6.5" letter-spacing="1.5" font-family="JetBrains Mono, monospace">STRATOS</text>
    </g>
  `;
}

function renderGalleyItem(variant) {
  if (variant === 'espresso') {
    return `
      <g transform="translate(362, 260)">
        <!-- Brass & Chrome Italian Espresso Machine -->
        <rect x="0" y="8" width="58" height="44" rx="5" fill="#27272A" stroke="#D4A359" stroke-width="1.8" />
        <rect x="6" y="14" width="46" height="14" rx="2" fill="#D4A359" />
        <rect x="18" y="32" width="22" height="16" rx="2" fill="#18181B" />
        <rect x="24" y="26" width="10" height="7" rx="1" fill="#E5E7EB" />
        <!-- Ceramic Espresso Cup + Steam -->
        <path d="M23 41 L35 41 L33 48 L25 48 Z" fill="#F8FAFC" />
        <path d="M27 36 Q 25 32 28 29 M31 36 Q 33 32 30 29" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.2" class="steam-wisp" />
        <!-- Coffee Grinder -->
        <rect x="64" y="24" width="20" height="28" rx="3" fill="#451A03" stroke="#C99B53" stroke-width="1.2" />
        <path d="M66 24 L62 12 L86 12 L82 24 Z" fill="rgba(180,140,100,0.45)" stroke="#C99B53" stroke-width="1" />
      </g>
    `;
  }

  if (variant === 'matcha') {
    return `
      <g transform="translate(360, 266)">
        <!-- Wooden Kyoto Tray -->
        <rect x="0" y="38" width="96" height="8" rx="2" fill="#5C3A21" stroke="#A67C52" stroke-width="1" />
        <!-- Ceramic Matcha Bowl -->
        <path d="M12 24 L36 24 L32 38 L16 38 Z" fill="#1F2937" stroke="#94A3B8" stroke-width="1" />
        <ellipse cx="24" cy="24" rx="12" ry="3.5" fill="#4ADE80" />
        <!-- Bamboo Whisk -->
        <rect x="44" y="24" width="5" height="14" rx="2" fill="#D9B382" />
        <!-- Miniature Bonsai -->
        <rect x="60" y="28" width="28" height="10" rx="2" fill="#334155" stroke="#94A3B8" stroke-width="1" />
        <path d="M74 28 Q 70 18 76 12" fill="none" stroke="#78350F" stroke-width="3.5" stroke-linecap="round" />
        <ellipse cx="67" cy="14" rx="10" ry="6" fill="#166534" />
        <ellipse cx="81" cy="10" rx="11" ry="6.5" fill="#15803D" />
        <ellipse cx="75" cy="18" rx="8" ry="5" fill="#22C55E" fill-opacity="0.7" />
      </g>
    `;
  }

  if (variant === 'champagne') {
    return `
      <g transform="translate(364, 256)">
        <!-- Silver Chiller Bucket -->
        <path d="M10 22 L46 22 L40 54 L16 54 Z" fill="url(#silverGrad)" stroke="#CBD5E1" stroke-width="1.2" />
        <!-- Champagne Bottle Neck -->
        <path d="M24 22 L28 4 L35 5 L32 22 Z" fill="#14532D" />
        <rect x="28" y="2" width="7" height="7" rx="1" fill="#D4A359" transform="rotate(8 31 5)" />
        <!-- Twin Crystal Flutes -->
        <path d="M58 26 L66 26 L64 42 L60 42 Z" fill="rgba(253,230,138,0.55)" stroke="#E2E8F0" stroke-width="1" />
        <line x1="62" y1="42" x2="62" y2="54" stroke="#E2E8F0" stroke-width="1.2" />
        <line x1="57" y1="54" x2="67" y2="54" stroke="#E2E8F0" stroke-width="1.4" />

        <path d="M74 26 L82 26 L80 42 L76 42 Z" fill="rgba(253,230,138,0.55)" stroke="#E2E8F0" stroke-width="1" />
        <line x1="78" y1="42" x2="78" y2="54" stroke="#E2E8F0" stroke-width="1.2" />
        <line x1="73" y1="54" x2="83" y2="54" stroke="#E2E8F0" stroke-width="1.4" />
      </g>
    `;
  }

  // Default: Alpine Crystal Water Carafe
  return `
    <g transform="translate(376, 266)">
      <path d="M16 14 L26 14 L30 44 L12 44 Z" fill="rgba(186, 230, 253, 0.35)" stroke="#E0F2FE" stroke-width="1.3" />
      <rect x="14" y="26" width="14" height="17" rx="2" fill="rgba(56, 189, 248, 0.3)" />
      <rect x="40" y="30" width="12" height="14" rx="1.5" fill="rgba(186, 230, 253, 0.35)" stroke="#E0F2FE" stroke-width="1.1" />
    </g>
  `;
}

function renderStudyDesk(variant) {
  // Base center study table between club seats (x: 345..615, y: 356..420)
  const tableBase = `
    <g class="cabin-table">
      <!-- Pedestal leg -->
      <rect x="464" y="388" width="32" height="62" rx="4" fill="#1F242D" stroke="#64748B" stroke-width="1" />
      <!-- Table top -->
      <path d="M 358 362 L 602 362 L 624 388 L 336 388 Z" fill="#5A3921" stroke="#C99B53" stroke-width="1.8" />
      <rect x="336" y="388" width="288" height="10" rx="3" fill="#3D2515" />
    </g>
  `;

  if (variant === 'laptop-lamp') {
    return `
      ${tableBase}
      <g transform="translate(385, 316)">
        <!-- Sleek Laptop -->
        <rect x="46" y="14" width="84" height="44" rx="4" fill="#1E293B" stroke="#CBD5E1" stroke-width="2" />
        <rect x="52" y="20" width="72" height="32" rx="2" fill="#0F172A" />
        <line x1="58" y1="28" x2="104" y2="28" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" />
        <line x1="58" y1="35" x2="112" y2="35" stroke="#94A3B8" stroke-width="1.5" stroke-linecap="round" />
        <line x1="58" y1="42" x2="94" y2="42" stroke="#D4A359" stroke-width="1.5" stroke-linecap="round" />
        <path d="M36 58 L140 58 L148 64 L28 64 Z" fill="#CBD5E1" />
        <!-- Green-shaded Brass Banker Lamp -->
        <rect x="156" y="54" width="24" height="6" rx="2" fill="#D4A359" />
        <line x1="168" y1="54" x2="168" y2="26" stroke="#D4A359" stroke-width="3" />
        <path d="M152 26 Q 168 12 184 26 Z" fill="#15803D" stroke="#D4A359" stroke-width="1.4" />
        <ellipse cx="168" cy="44" rx="26" ry="12" fill="rgba(253, 224, 71, 0.16)" />
      </g>
    `;
  }

  if (variant === 'dual-monitor') {
    return `
      ${tableBase}
      <g transform="translate(362, 298)">
        <!-- Floating dual displays -->
        <line x1="118" y1="72" x2="118" y2="48" stroke="#64748B" stroke-width="4" />
        <rect x="24" y="8" width="90" height="50" rx="4" fill="#090D16" stroke="#38BDF8" stroke-width="1.8" />
        <rect x="122" y="8" width="90" height="50" rx="4" fill="#090D16" stroke="#818CF8" stroke-width="1.8" />
        <!-- Code & chart graphics -->
        <line x1="34" y1="20" x2="72" y2="20" stroke="#34D399" stroke-width="2" />
        <line x1="34" y1="28" x2="96" y2="28" stroke="#38BDF8" stroke-width="1.8" />
        <line x1="34" y1="36" x2="84" y2="36" stroke="#94A3B8" stroke-width="1.5" />
        <line x1="34" y1="44" x2="100" y2="44" stroke="#F472B6" stroke-width="1.5" />
        <polyline points="132,46 148,34 166,40 184,22 202,28" fill="none" stroke="#FDE68A" stroke-width="2" />
        <!-- Mechanical keyboard -->
        <rect x="74" y="68" width="88" height="10" rx="2" fill="#1E293B" stroke="#38BDF8" stroke-opacity="0.6" stroke-width="1" />
      </g>
    `;
  }

  if (variant === 'scholar') {
    return `
      ${tableBase}
      <g transform="translate(368, 314)">
        <!-- Stacked hardcover books -->
        <rect x="16" y="42" width="54" height="11" rx="2" fill="#7F1D1D" stroke="#D4A359" stroke-width="1" />
        <rect x="20" y="31" width="48" height="11" rx="2" fill="#1E3A5F" stroke="#D4A359" stroke-width="1" />
        <rect x="24" y="21" width="42" height="10" rx="2" fill="#14532D" stroke="#D4A359" stroke-width="1" />
        <!-- Open Leather Journal -->
        <path d="M84 48 Q 112 40 138 48 L138 62 Q 112 55 84 62 Z" fill="#FEF3C7" stroke="#92400E" stroke-width="1.5" />
        <path d="M138 48 Q 164 40 190 48 L190 62 Q 164 55 138 62 Z" fill="#FDE68A" stroke="#92400E" stroke-width="1.5" />
        <!-- Brass Fountain Pen -->
        <line x1="152" y1="54" x2="184" y2="44" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round" />
        <line x1="180" y1="45" x2="186" y2="43" stroke="#D4A359" stroke-width="2.5" />
      </g>
    `;
  }

  // Default: Compact notebook + fountain pen
  return `
    ${tableBase}
    <g transform="translate(425, 344)">
      <rect x="12" y="18" width="76" height="18" rx="2" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2" />
      <line x1="22" y1="24" x2="76" y2="24" stroke="#94A3B8" stroke-width="1.2" />
      <line x1="22" y1="30" x2="62" y2="30" stroke="#94A3B8" stroke-width="1.2" />
      <line x1="94" y1="32" x2="112" y2="20" stroke="#D4A359" stroke-width="2.5" stroke-linecap="round" />
    </g>
  `;
}

function renderCompanion(variant) {
  if (variant === 'plant') {
    return `
      <g transform="translate(624, 240)">
        <!-- Brass Planter -->
        <path d="M14 58 L54 58 L48 92 L20 92 Z" fill="url(#brassGrad)" stroke="#FDE68A" stroke-width="1.2" />
        <!-- Monstera Leaves -->
        <path d="M34 58 Q 12 34 10 14 Q 32 18 34 58 Z" fill="#15803D" />
        <path d="M34 58 Q 36 24 44 6 Q 56 26 34 58 Z" fill="#16A34A" />
        <path d="M34 58 Q 58 38 66 24 Q 60 50 34 58 Z" fill="#166534" />
        <path d="M34 58 Q 22 46 2 36 Q 16 58 34 58 Z" fill="#22C55E" fill-opacity="0.85" />
      </g>
    `;
  }

  if (variant === 'cat') {
    return `
      <g transform="translate(712, 336)">
        <!-- Sleeping Tuxedo Cat curled on right club chair -->
        <ellipse cx="42" cy="32" rx="34" ry="18" fill="#18181B" />
        <ellipse cx="44" cy="36" rx="18" ry="9" fill="#F8FAFC" />
        <!-- Head & Ears -->
        <circle cx="20" cy="24" r="14" fill="#18181B" />
        <polygon points="10,14 14,4 20,12" fill="#18181B" />
        <polygon points="22,12 28,4 32,14" fill="#18181B" />
        <polygon points="12,13 14.5,7 18,12" fill="#F472B6" fill-opacity="0.6" />
        <polygon points="24,12 27.5,7 30,13" fill="#F472B6" fill-opacity="0.6" />
        <!-- White muzzle & peaceful closed eyes -->
        <ellipse cx="20" cy="29" rx="7" ry="5" fill="#F8FAFC" />
        <path d="M13 23 Q 16 25 18 23 M22 23 Q 24 25 27 23" fill="none" stroke="#CBD5E1" stroke-width="1.3" stroke-linecap="round" />
        <!-- Curled tail -->
        <path d="M72 34 Q 84 22 70 16" fill="none" stroke="#18181B" stroke-width="6" stroke-linecap="round" />
        <circle cx="70" cy="16" r="3" fill="#F8FAFC" />
      </g>
    `;
  }

  if (variant === 'shiba') {
    return `
      <g transform="translate(702, 326)">
        <!-- Sleeping Shiba Inu with Aviator Scarf -->
        <ellipse cx="48" cy="40" rx="38" ry="20" fill="#D97736" />
        <ellipse cx="52" cy="46" rx="22" ry="10" fill="#FEF3C7" />
        <!-- Head -->
        <circle cx="24" cy="30" r="16" fill="#E38742" />
        <ellipse cx="24" cy="36" rx="11" ry="8" fill="#FEF3C7" />
        <!-- Pointy Ears -->
        <polygon points="10,20 13,5 21,16" fill="#C46525" />
        <polygon points="27,16 35,5 38,20" fill="#C46525" />
        <!-- Closed smiling eyes + nose -->
        <path d="M15 29 Q 18 32 21 29 M27 29 Q 30 32 33 29" fill="none" stroke="#292524" stroke-width="1.5" stroke-linecap="round" />
        <ellipse cx="24" cy="35" rx="3" ry="2" fill="#1C1917" />
        <!-- Red Aviator Scarf -->
        <path d="M14 42 Q 26 49 42 43" fill="none" stroke="#DC2626" stroke-width="5.5" stroke-linecap="round" />
        <path d="M36 44 L48 54" stroke="#B91C1C" stroke-width="5" stroke-linecap="round" />
        <!-- Fluffy curled tail -->
        <path d="M82 38 Q 92 22 76 18" fill="none" stroke="#E38742" stroke-width="8" stroke-linecap="round" />
      </g>
    `;
  }

  if (variant === 'vinyl') {
    return `
      <g transform="translate(526, 266)">
        <!-- Walnut Hi-Fi Turntable on Credenza -->
        <rect x="0" y="24" width="76" height="20" rx="3" fill="#5C3A21" stroke="#D4A359" stroke-width="1.4" />
        <ellipse cx="32" cy="24" rx="22" ry="6.5" fill="#18181B" stroke="#475569" stroke-width="1.2" />
        <ellipse cx="32" cy="24" rx="7" ry="2.2" fill="#D4A359" />
        <!-- Tonearm -->
        <line x1="62" y1="22" x2="44" y2="25" stroke="#E2E8F0" stroke-width="1.8" stroke-linecap="round" />
        <circle cx="63" cy="22" r="3" fill="#CBD5E1" />
        <!-- Soft floating music note -->
        <text x="64" y="14" fill="#FDE68A" font-size="11" class="steam-wisp">♪</text>
      </g>
    `;
  }

  // Default: Folded Cashmere Throw on right chair
  return `
    <g transform="translate(724, 344)">
      <rect x="8" y="14" width="54" height="22" rx="8" fill="#D6CFC2" stroke="#A89F91" stroke-width="1.2" />
      <line x1="16" y1="24" x2="54" y2="24" stroke="#B5AA99" stroke-width="1.5" stroke-dasharray="4 3" />
    </g>
  `;
}

function renderClubSeat(x, seatsStyle, flip = false) {
  const transform = flip ? `translate(${x}, 0) scale(-1, 1)` : `translate(${x}, 0)`;
  return `
    <g transform="${transform}">
      <!-- Seat shadow -->
      <ellipse cx="80" cy="458" rx="68" ry="14" fill="rgba(0,0,0,0.42)" />
      <!-- Backrest -->
      <rect x="18" y="256" width="96" height="134" rx="24" fill="${seatsStyle.base}" stroke="${seatsStyle.shadow}" stroke-width="2" />
      <!-- Quilted headrest pad -->
      <rect x="30" y="266" width="72" height="36" rx="14" fill="${seatsStyle.cushion}" stroke="${seatsStyle.stitch}" stroke-width="1.2" />
      <!-- Lumbar cushion -->
      <rect x="28" y="310" width="76" height="68" rx="14" fill="${seatsStyle.cushion}" stroke="${seatsStyle.stitch}" stroke-width="1.2" stroke-dasharray="4 3" />
      <!-- Seat pan -->
      <path d="M 16 374 L 138 374 Q 152 374 152 392 L 146 432 Q 144 446 128 446 L 26 446 Q 12 446 12 430 Z"
            fill="${seatsStyle.base}" stroke="${seatsStyle.shadow}" stroke-width="2" />
      <rect x="24" y="382" width="116" height="34" rx="12" fill="${seatsStyle.cushion}" />
      <!-- Armrest -->
      <rect x="6" y="346" width="118" height="24" rx="11" fill="${seatsStyle.armrest}" stroke="${seatsStyle.shadow}" stroke-width="1.5" />
      <!-- Pedestal -->
      <rect x="52" y="446" width="48" height="12" rx="4" fill="#181C24" />
    </g>
  `;
}

function renderOvalWindow(cx, cy, sky, frameColor, clipId, delaySec = 0) {
  return `
    <g class="cabin-window">
      <defs>
        <clipPath id="${clipId}">
          <rect x="${cx - 46}" y="${cy - 68}" width="92" height="136" rx="46" />
        </clipPath>
      </defs>
      <!-- Outer recessed bezel -->
      <rect x="${cx - 52}" y="${cy - 74}" width="104" height="148" rx="52" fill="${frameColor}" stroke="rgba(0,0,0,0.45)" stroke-width="2.5" />
      <!-- Sky backdrop inside window -->
      <g clip-path="url(#${clipId})">
        <rect x="${cx - 46}" y="${cy - 68}" width="92" height="136" fill="url(#skyGrad)" />
        ${sky.sun ? `<circle cx="${cx + 12}" cy="${cy - 18}" r="16" fill="${sky.sun}" fill-opacity="0.72" />` : ''}
        ${sky.stars ? `
          <circle cx="${cx - 22}" cy="${cy - 36}" r="1.2" fill="#FFFFFF" fill-opacity="0.9" />
          <circle cx="${cx + 18}" cy="${cy - 44}" r="1.5" fill="#FDE68A" fill-opacity="0.85" />
          <circle cx="${cx - 6}" cy="${cy - 18}" r="1" fill="#FFFFFF" fill-opacity="0.7" />
          <circle cx="${cx + 26}" cy="${cy - 10}" r="1.2" fill="#BAE6FD" fill-opacity="0.85" />
          <circle cx="${cx - 28}" cy="${cy - 4}" r="1" fill="#FFFFFF" fill-opacity="0.6" />
        ` : ''}
        ${sky.aurora ? `
          <path d="M ${cx - 54} ${cy - 10} Q ${cx - 10} ${cy - 42} ${cx + 52} ${cy - 18} L ${cx + 52} ${cy + 6} Q ${cx - 10} ${cy - 16} ${cx - 54} ${cy + 12} Z"
                fill="rgba(45, 212, 191, 0.32)" />
        ` : ''}
        <!-- Drifting clouds -->
        <g class="window-clouds" style="animation-delay: ${delaySec}s">
          <ellipse cx="${cx - 10}" cy="${cy + 26}" rx="42" ry="12" fill="${sky.cloud}" />
          <ellipse cx="${cx + 24}" cy="${cy + 40}" rx="38" ry="11" fill="${sky.cloud}" />
          <ellipse cx="${cx - 26}" cy="${cy + 48}" rx="34" ry="10" fill="${sky.cloud}" />
        </g>
        <!-- Subtle glass reflection -->
        <path d="M ${cx - 38} ${cy - 54} Q ${cx - 18} ${cy - 64} ${cx - 8} ${cy - 44} L ${cx - 34} ${cy + 14} Z"
              fill="rgba(255,255,255,0.12)" />
      </g>
      <!-- Inner rim highlight -->
      <rect x="${cx - 46}" y="${cy - 68}" width="92" height="136" rx="46" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.6" />
    </g>
  `;
}

export function renderJetCabinSVG({
  equipped = DEFAULT_EQUIPPED,
  previewItemId = null,
  skyPreset = 'auto',
  flightProgress = 0,
  isFlying = false,
  activeFlight = null
}) {
  const effective = { ...DEFAULT_EQUIPPED, ...equipped };
  if (previewItemId) {
    const previewItem = getCabinItem(previewItemId);
    if (previewItem) {
      effective[previewItem.category] = previewItem.id;
    }
  }

  const shell = getCabinItem(effective.shell)?.style || getCabinItem(DEFAULT_EQUIPPED.shell).style;
  const seats = getCabinItem(effective.seats)?.style || getCabinItem(DEFAULT_EQUIPPED.seats).style;
  const floor = getCabinItem(effective.floor)?.style || getCabinItem(DEFAULT_EQUIPPED.floor).style;
  const lighting = getCabinItem(effective.lighting)?.style || getCabinItem(DEFAULT_EQUIPPED.lighting).style;
  const desk = getCabinItem(effective.desk)?.variant || 'basic';
  const galley = getCabinItem(effective.galley)?.variant || 'water';
  const bulkhead = getCabinItem(effective.bulkhead)?.variant || 'clock';
  const companion = getCabinItem(effective.companion)?.variant || 'throw';

  const sky = resolveSkyPalette(skyPreset, flightProgress, isFlying);

  // Generate subtle starlight headliner dots if lighting.starlight
  const starlightDots = lighting.starlight
    ? [
        [240, 38], [295, 28], [350, 44], [405, 24], [455, 36], [510, 26],
        [565, 42], [620, 29], [680, 38], [725, 48], [320, 56], [480, 52],
        [640, 54], [430, 46], [535, 48], [375, 32], [590, 34]
      ]
        .map(
          ([x, y], idx) =>
            `<circle cx="${x}" cy="${y}" r="${idx % 3 === 0 ? 1.8 : 1.2}" fill="#FFFFFF" class="starlight-twinkle" style="animation-delay:${(idx * 0.35).toFixed(2)}s" />`
        )
        .join('')
    : '';

  return `
    <svg class="jet-cabin-svg" viewBox="0 0 960 520" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Customizable Private Jet Cabin Interior">
      <defs>
        <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${sky.top}" />
          <stop offset="56%" stop-color="${sky.mid}" />
          <stop offset="100%" stop-color="${sky.bottom}" />
        </linearGradient>

        <linearGradient id="cabinWallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${shell.wallTop}" />
          <stop offset="28%" stop-color="${shell.wallMain}" />
          <stop offset="100%" stop-color="${shell.wallLower}" />
        </linearGradient>

        <linearGradient id="coveWash" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${lighting.strip}" stop-opacity="0.45" />
          <stop offset="100%" stop-color="${lighting.strip}" stop-opacity="0" />
        </linearGradient>

        <linearGradient id="cinemaGlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0F172A" />
          <stop offset="100%" stop-color="#172554" />
        </linearGradient>

        <linearGradient id="brassGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#9A7032" />
          <stop offset="50%" stop-color="#E6C27A" />
          <stop offset="100%" stop-color="#8C6226" />
        </linearGradient>

        <linearGradient id="silverGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#64748B" />
          <stop offset="50%" stop-color="#F1F5F9" />
          <stop offset="100%" stop-color="#475569" />
        </linearGradient>

        ${renderFloorPattern(floor)}
      </defs>

      <!-- Outer dark fuselage surround -->
      <rect width="960" height="520" rx="20" fill="#090D15" />

      <!-- Curved Private Jet Fuselage Interior Shell -->
      <path d="M 140 18 Q 480 -6 820 18 Q 942 135 942 290 Q 942 435 848 504 L 112 504 Q 18 435 18 290 Q 18 135 140 18 Z"
            fill="url(#cabinWallGrad)" stroke="${shell.trim}" stroke-width="3" />

      <!-- Recessed Overhead Ceiling Arch -->
      <path d="M 175 18 Q 480 -2 785 18 L 745 84 Q 480 62 215 84 Z"
            fill="${shell.wallTop}" />

      <!-- Ambient Lighting Cove Strip + Soft Glow Wash -->
      <path d="M 212 82 Q 480 60 748 82" fill="none" stroke="${lighting.strip}" stroke-width="6" stroke-linecap="round" />
      <path d="M 212 84 Q 480 64 748 84 L 780 185 Q 480 165 180 185 Z" fill="url(#coveWash)" />
      ${starlightDots}

      <!-- Side Wall Accent Trim Lines -->
      <path d="M 42 320 L 296 320 M 664 320 L 918 320" stroke="${shell.accentLine}" stroke-width="2.5" stroke-opacity="0.7" />

      <!-- Forward Bulkhead Wall & Credenza -->
      <path d="M 294 94 Q 480 80 666 94 L 666 364 L 294 364 Z"
            fill="${shell.wallLower}" stroke="${shell.trim}" stroke-width="2.2" />
      <!-- Forward Credenza Countertop -->
      <rect x="316" y="308" width="328" height="14" rx="4" fill="#2A1F18" stroke="${shell.accentLine}" stroke-width="1.4" />
      <rect x="322" y="322" width="316" height="44" rx="3" fill="${shell.wallTop}" stroke="${shell.trim}" stroke-opacity="0.5" stroke-width="1" />

      <!-- Panoramic Oval Jet Windows (2 left, 2 right) -->
      ${renderOvalWindow(116, 206, sky, shell.windowFrame, 'winL1', 0)}
      ${renderOvalWindow(232, 204, sky, shell.windowFrame, 'winL2', 2.4)}
      ${renderOvalWindow(728, 204, sky, shell.windowFrame, 'winR1', 1.2)}
      ${renderOvalWindow(844, 206, sky, shell.windowFrame, 'winR2', 3.6)}

      <!-- Cabin Flooring & Center Aisle Runner -->
      <path d="M 112 504 L 294 364 L 666 364 L 848 504 Z" fill="${floor.base}" />
      <path d="M 264 504 L 352 364 L 608 364 L 696 504 Z" fill="url(#floorPat)" stroke="${floor.accent}" stroke-width="2" />

      <!-- Bulkhead Centerpiece (Chronometer / World Map / 4K Cinema / Library) -->
      ${renderBulkheadDecor(bulkhead, activeFlight)}

      <!-- Credenza Refreshments & Galley -->
      ${renderGalleyItem(galley)}

      <!-- Left & Right Luxury Club Seats -->
      ${renderClubSeat(158, seats, false)}
      ${renderClubSeat(802, seats, true)}

      <!-- Center Executive Study Desk & Tech -->
      ${renderStudyDesk(desk)}

      <!-- Cabin Companion / Comfort Upgrade -->
      ${renderCompanion(companion)}

      <!-- Subtle Cabin Ambient Mood Vignette -->
      <rect width="960" height="520" rx="20" fill="${lighting.glow}" pointer-events="none" style="mix-blend-mode: screen; opacity: 0.32;" />
    </svg>
  `;
}
