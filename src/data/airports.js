export const MAX_STUDY_MINUTES = 240; // 4 hours max
export const MIN_STUDY_MINUTES = 15;

export const AIRPORTS = [
  {
    code: 'JFK',
    city: 'New York',
    country: 'United States',
    region: 'North America',
    lat: 40.64,
    lon: -73.78,
    accent: '#D4A359',
    stampGlyph: '🗽',
    tagline: 'Manhattan Skyline Approach'
  },
  {
    code: 'LAX',
    city: 'Los Angeles',
    country: 'United States',
    region: 'North America',
    lat: 33.94,
    lon: -118.41,
    accent: '#E07A5F',
    stampGlyph: '🌴',
    tagline: 'Pacific Coast Golden Hour'
  },
  {
    code: 'MIA',
    city: 'Miami',
    country: 'United States',
    region: 'North America',
    lat: 25.79,
    lon: -80.29,
    accent: '#38BDF8',
    stampGlyph: '🌊',
    tagline: 'Biscayne Bay Jetstream'
  },
  {
    code: 'YYZ',
    city: 'Toronto',
    country: 'Canada',
    region: 'North America',
    lat: 43.68,
    lon: -79.62,
    accent: '#EF4444',
    stampGlyph: '🍁',
    tagline: 'Great Lakes Corridor'
  },
  {
    code: 'MEX',
    city: 'Mexico City',
    country: 'Mexico',
    region: 'North America',
    lat: 19.44,
    lon: -99.07,
    accent: '#10B981',
    stampGlyph: '☀️',
    tagline: 'High-Altitude Valley Descent'
  },
  {
    code: 'GRU',
    city: 'São Paulo',
    country: 'Brazil',
    region: 'South America',
    lat: -23.43,
    lon: -46.47,
    accent: '#22C55E',
    stampGlyph: '🌿',
    tagline: 'Southern Cross Executive Hub'
  },
  {
    code: 'EZE',
    city: 'Buenos Aires',
    country: 'Argentina',
    region: 'South America',
    lat: -34.82,
    lon: -58.54,
    accent: '#60A5FA',
    stampGlyph: '✨',
    tagline: 'Río de la Plata Horizon'
  },
  {
    code: 'LHR',
    city: 'London',
    country: 'United Kingdom',
    region: 'Europe',
    lat: 51.47,
    lon: -0.45,
    accent: '#94A3B8',
    stampGlyph: '🕰️',
    tagline: 'Thames Private Terminal'
  },
  {
    code: 'CDG',
    city: 'Paris',
    country: 'France',
    region: 'Europe',
    lat: 49.01,
    lon: 2.55,
    accent: '#F472B6',
    stampGlyph: '🥐',
    tagline: 'Le Bourget Atelier Arrival'
  },
  {
    code: 'GVA',
    city: 'Geneva',
    country: 'Switzerland',
    region: 'Europe',
    lat: 46.24,
    lon: 6.11,
    accent: '#F87171',
    stampGlyph: '🏔️',
    tagline: 'Alpine Mont Blanc Overflight'
  },
  {
    code: 'FCO',
    city: 'Rome',
    country: 'Italy',
    region: 'Europe',
    lat: 41.80,
    lon: 12.24,
    accent: '#F59E0B',
    stampGlyph: '🏛️',
    tagline: 'Mediterranean Sunset Run'
  },
  {
    code: 'KEF',
    city: 'Reykjavík',
    country: 'Iceland',
    region: 'Europe',
    lat: 63.99,
    lon: -22.62,
    accent: '#2DD4BF',
    stampGlyph: '🌌',
    tagline: 'Northern Lights Polar Crossing'
  },
  {
    code: 'ATH',
    city: 'Athens',
    country: 'Greece',
    region: 'Europe',
    lat: 37.94,
    lon: 23.94,
    accent: '#3B82F6',
    stampGlyph: '⛵',
    tagline: 'Aegean Azure Approach'
  },
  {
    code: 'DXB',
    city: 'Dubai',
    country: 'UAE',
    region: 'Middle East',
    lat: 25.25,
    lon: 55.36,
    accent: '#EAB308',
    stampGlyph: '🏜️',
    tagline: 'Arabian Gulf Gold Horizon'
  },
  {
    code: 'CPT',
    city: 'Cape Town',
    country: 'South Africa',
    region: 'Africa',
    lat: -33.97,
    lon: 18.60,
    accent: '#FB923C',
    stampGlyph: '🧭',
    tagline: 'Table Mountain Cape Route'
  },
  {
    code: 'CAI',
    city: 'Cairo',
    country: 'Egypt',
    region: 'Africa',
    lat: 30.12,
    lon: 31.41,
    accent: '#D97706',
    stampGlyph: '🔺',
    tagline: 'Nile Delta Twilight Cruise'
  },
  {
    code: 'BOM',
    city: 'Mumbai',
    country: 'India',
    region: 'Asia',
    lat: 19.09,
    lon: 72.87,
    accent: '#F97316',
    stampGlyph: '🌅',
    tagline: 'Arabian Sea Coastal Vector'
  },
  {
    code: 'SIN',
    city: 'Singapore',
    country: 'Singapore',
    region: 'Asia',
    lat: 1.36,
    lon: 103.99,
    accent: '#34D399',
    stampGlyph: '🌺',
    tagline: 'Equatorial Marina Skylane'
  },
  {
    code: 'HND',
    city: 'Tokyo',
    country: 'Japan',
    region: 'Asia',
    lat: 35.55,
    lon: 139.78,
    accent: '#FB7185',
    stampGlyph: '🗻',
    tagline: 'Mount Fuji Night Descent'
  },
  {
    code: 'ICN',
    city: 'Seoul',
    country: 'South Korea',
    region: 'Asia',
    lat: 37.46,
    lon: 126.44,
    accent: '#818CF8',
    stampGlyph: '🏮',
    tagline: 'Han River Express Corridor'
  },
  {
    code: 'SYD',
    city: 'Sydney',
    country: 'Australia',
    region: 'Oceania',
    lat: -33.95,
    lon: 151.18,
    accent: '#06B6D4',
    stampGlyph: '🦘',
    tagline: 'Tasman Harbour Ultra-Long-Haul'
  },
  {
    code: 'AKL',
    city: 'Auckland',
    country: 'New Zealand',
    region: 'Oceania',
    lat: -37.01,
    lon: 174.79,
    accent: '#14B8A6',
    stampGlyph: '🥝',
    tagline: 'South Pacific Edge of the World'
  }
];

export const STUDY_TAGS = [
  { id: 'deep-work', label: 'Deep Work', color: '#D4A359' },
  { id: 'exam-prep', label: 'Exam Prep', color: '#60A5FA' },
  { id: 'reading', label: 'Reading', color: '#34D399' },
  { id: 'coding', label: 'Coding', color: '#A78BFA' },
  { id: 'writing', label: 'Writing', color: '#F472B6' },
  { id: 'research', label: 'Research', color: '#38BDF8' }
];

export function getAirportByCode(code) {
  return AIRPORTS.find(a => a.code === code) || AIRPORTS[0];
}

/**
 * Great-circle distance in nautical miles (NM) using Haversine formula.
 */
export function calculateDistanceNM(origin, destination) {
  if (!origin || !destination || origin.code === destination.code) return 0;
  const toRad = deg => (deg * Math.PI) / 180;
  const R_NM = 3440.065;
  const dLat = toRad(destination.lat - origin.lat);
  const dLon = toRad(destination.lon - origin.lon);
  const lat1 = toRad(origin.lat);
  const lat2 = toRad(destination.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R_NM * c);
}

/**
 * Real-world private jet flight time in hours (assuming ~475 knots avg block speed + 25 min taxi/climb).
 */
export function estimateRealFlightHours(distanceNM) {
  if (distanceNM <= 0) return 0;
  return Number((distanceNM / 475 + 0.35).toFixed(1));
}

/**
 * Scales any real global route (100 NM -> 9,500+ NM) cleanly into a
 * study period between 15 min and 240 min (4 hours max), rounded to 5-min increments.
 */
export function scaleRouteToStudyMinutes(distanceNM) {
  if (distanceNM <= 0) return MIN_STUDY_MINUTES;
  // Nonlinear gentle curve so short regional hops feel crisp (20-45m),
  // medium haul is 60-120m, transatlantic is 135-185m, and antipodal/ultra-long-haul reaches 240m (4h max).
  const normalized = Math.min(1, distanceNM / 8400);
  const rawMinutes = MIN_STUDY_MINUTES + Math.pow(normalized, 0.88) * (MAX_STUDY_MINUTES - MIN_STUDY_MINUTES);
  const rounded = Math.round(rawMinutes / 5) * 5;
  return Math.max(MIN_STUDY_MINUTES, Math.min(MAX_STUDY_MINUTES, rounded));
}

/**
 * Computes effective Mach cruise indicator when user adjusts study duration manually
 * relative to the route's natural scaled duration.
 */
export function computeMachProfile(distanceNM, selectedMinutes) {
  const natural = scaleRouteToStudyMinutes(distanceNM);
  const ratio = natural / Math.max(MIN_STUDY_MINUTES, selectedMinutes);
  const mach = Math.max(0.68, Math.min(0.95, 0.82 * ratio));
  let modeLabel = 'Standard Cruise';
  if (mach >= 0.90) modeLabel = 'Supersonic Sprint';
  else if (mach >= 0.85) modeLabel = 'High-Speed Cruise';
  else if (mach <= 0.74) modeLabel = 'Long-Range Eco';
  return {
    mach: mach.toFixed(2),
    modeLabel,
    cruiseAltitudeFt: selectedMinutes >= 150 ? 47000 : selectedMinutes >= 75 ? 43000 : 37000
  };
}

/**
 * Tier classification & Air Miles reward formula.
 */
export function getHaulTier(studyMinutes) {
  if (studyMinutes >= 240) return { name: 'Ultra-Long-Haul', multiplier: 1.5, badge: '4H MAX' };
  if (studyMinutes >= 150) return { name: 'Long-Haul', multiplier: 1.35, badge: 'LONG' };
  if (studyMinutes >= 90) return { name: 'Transcontinental', multiplier: 1.25, badge: 'TRANS' };
  if (studyMinutes >= 45) return { name: 'Continental', multiplier: 1.15, badge: 'CONT' };
  return { name: 'Regional Hop', multiplier: 1.0, badge: 'SHORT' };
}

export function calculateRewardMiles({ studyMinutes, strictMode, isNewDestination }) {
  const baseMiles = studyMinutes * 10;
  const tier = getHaulTier(studyMinutes);
  const haulScaled = Math.round(baseMiles * tier.multiplier);
  const strictBonus = strictMode ? Math.round(haulScaled * 0.15) : 0;
  const discoveryBonus = isNewDestination ? 150 : 0;
  return {
    baseMiles,
    tier,
    haulBonus: haulScaled - baseMiles,
    strictBonus,
    discoveryBonus,
    total: haulScaled + strictBonus + discoveryBonus
  };
}

export function formatMinutes(totalMinutes) {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h 00m`;
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

export function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
