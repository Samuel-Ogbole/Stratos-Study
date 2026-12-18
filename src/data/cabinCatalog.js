export const CABIN_CATEGORIES = [
  { id: 'shell', label: 'Cabin Trim', icon: '✦' },
  { id: 'seats', label: 'Seating', icon: '❖' },
  { id: 'floor', label: 'Flooring', icon: '▦' },
  { id: 'lighting', label: 'Lighting', icon: '☀' },
  { id: 'desk', label: 'Study Desk', icon: '✎' },
  { id: 'galley', label: 'Refreshments', icon: '☕' },
  { id: 'bulkhead', label: 'Bulkhead Art', icon: '▭' },
  { id: 'companion', label: 'Comfort & Pets', icon: '★' }
];

export const CABIN_ITEMS = [
  // 1. CABIN SHELL & TRIM
  {
    id: 'shell-ivory',
    category: 'shell',
    name: 'Cloud Ivory Shell',
    cost: 0,
    tier: 'Standard',
    description: 'Clean satin-matte ivory composite panels with brushed aluminum window bezels.',
    swatch: ['#E8E4DC', '#C9C2B5'],
    style: {
      wallTop: '#2A2D36',
      wallMain: '#DDD8CE',
      wallLower: '#BEB6A8',
      trim: '#A39887',
      windowFrame: '#C5BFB4',
      accentLine: '#B59E7A'
    }
  },
  {
    id: 'shell-walnut',
    category: 'shell',
    name: 'Cognac Walnut Veneer',
    cost: 450,
    tier: 'Signature',
    description: 'Hand-rubbed European walnut panelling paired with satin champagne gold inlays.',
    swatch: ['#6B442A', '#D4A359'],
    style: {
      wallTop: '#2B1F19',
      wallMain: '#6E472D',
      wallLower: '#4A2E1C',
      trim: '#D4A359',
      windowFrame: '#C89B54',
      accentLine: '#E8C589'
    }
  },
  {
    id: 'shell-carbon',
    category: 'shell',
    name: 'Obsidian Carbon Stealth',
    cost: 800,
    tier: 'Bespoke',
    description: 'Matte woven carbon fiber walls with gunmetal window surrounds and titanium trim.',
    swatch: ['#1E222B', '#64748B'],
    style: {
      wallTop: '#0E1117',
      wallMain: '#232834',
      wallLower: '#161A22',
      trim: '#64748B',
      windowFrame: '#475569',
      accentLine: '#94A3B8'
    }
  },
  {
    id: 'shell-emerald',
    category: 'shell',
    name: 'Belgravia Emerald Suite',
    cost: 1200,
    tier: 'Atelier',
    description: 'Deep British racing green acoustic suede walls framed in antique brass.',
    swatch: ['#1A3A32', '#D4AF37'],
    style: {
      wallTop: '#0F241F',
      wallMain: '#1E453B',
      wallLower: '#142F28',
      trim: '#C9A24B',
      windowFrame: '#B8923E',
      accentLine: '#E2C374'
    }
  },
  {
    id: 'shell-nordic',
    category: 'shell',
    name: 'Nordic Birch & Stone',
    cost: 950,
    tier: 'Bespoke',
    description: 'Minimalist Scandinavian pale birch slats with warm limestone acoustic panels.',
    swatch: ['#E4D7C5', '#8C7A6B'],
    style: {
      wallTop: '#322E2A',
      wallMain: '#DFD2C0',
      wallLower: '#BCAE9C',
      trim: '#8A7664',
      windowFrame: '#B39F8B',
      accentLine: '#D6B994'
    }
  },

  // 2. SEATING UPHOLSTERY
  {
    id: 'seats-cream',
    category: 'seats',
    name: 'Alabaster Leather',
    cost: 0,
    tier: 'Standard',
    description: 'Ergonomic executive club seats finished in soft alabaster full-grain leather.',
    swatch: ['#EFECE6', '#C8C2B8'],
    style: {
      base: '#E7E2D8',
      cushion: '#F3EFE8',
      shadow: '#BEB7AB',
      stitch: '#D1C9BC',
      armrest: '#9E9487'
    }
  },
  {
    id: 'seats-cognac',
    category: 'seats',
    name: 'Saddle Tan Heritage',
    cost: 400,
    tier: 'Signature',
    description: 'Supple Italian saddle leather with diamond-quilted lumbar support.',
    swatch: ['#A46334', '#75411D'],
    style: {
      base: '#9C5C2E',
      cushion: '#B56E3A',
      shadow: '#6E3D1B',
      stitch: '#D89B65',
      armrest: '#542D14'
    }
  },
  {
    id: 'seats-obsidian',
    category: 'seats',
    name: 'Midnight Quilted Nappa',
    cost: 650,
    tier: 'Signature',
    description: 'Charcoal black Nappa leather with contrast champagne piping.',
    swatch: ['#252A34', '#D4A359'],
    style: {
      base: '#20252E',
      cushion: '#2D3440',
      shadow: '#14171D',
      stitch: '#C99B53',
      armrest: '#191D24'
    }
  },
  {
    id: 'seats-navy',
    category: 'seats',
    name: 'Royal Maritime Velvet',
    cost: 900,
    tier: 'Bespoke',
    description: 'Deep navy velvet lounge armchairs built for marathon 4-hour focus flights.',
    swatch: ['#1E3A5F', '#4A6FA5'],
    style: {
      base: '#1D3557',
      cushion: '#284975',
      shadow: '#122238',
      stitch: '#6B8FC4',
      armrest: '#142640'
    }
  },
  {
    id: 'seats-terracotta',
    category: 'seats',
    name: 'Sienna Bouclé Lounge',
    cost: 1100,
    tier: 'Atelier',
    description: 'Textured warm terracotta bouclé upholstery inspired by Milanese design studios.',
    swatch: ['#B85B43', '#873D2B'],
    style: {
      base: '#AD533C',
      cushion: '#C6664D',
      shadow: '#7A3625',
      stitch: '#E29780',
      armrest: '#632B1D'
    }
  },

  // 3. FLOORING & CARPET
  {
    id: 'floor-slate',
    category: 'floor',
    name: 'Woven Slate Wool',
    cost: 0,
    tier: 'Standard',
    description: 'Sound-dampening slate grey woven wool cabin carpeting.',
    swatch: ['#3E4451', '#2B303B'],
    style: {
      base: '#363C48',
      runner: '#444B5A',
      pattern: 'weave',
      accent: '#545D6E'
    }
  },
  {
    id: 'floor-teak',
    category: 'floor',
    name: 'Yacht Herringbone Teak',
    cost: 550,
    tier: 'Signature',
    description: 'Marine-grade varnished herringbone teak planking with brass inlay strips.',
    swatch: ['#7B5233', '#52341E'],
    style: {
      base: '#6E472B',
      runner: '#855838',
      pattern: 'herringbone',
      accent: '#C99B53'
    }
  },
  {
    id: 'floor-silk',
    category: 'floor',
    name: 'Champagne Silk Shag',
    cost: 700,
    tier: 'Bespoke',
    description: 'Ultra-plush ivory and champagne hand-tufted silk carpet.',
    swatch: ['#DDD3C2', '#BFB29B'],
    style: {
      base: '#CFC4B0',
      runner: '#E1D8C8',
      pattern: 'plush',
      accent: '#B5A58C'
    }
  },
  {
    id: 'floor-persian',
    category: 'floor',
    name: 'Crimson Heritage Runner',
    cost: 1050,
    tier: 'Atelier',
    description: 'Hand-knotted burgundy and gold geometric runner down the center aisle.',
    swatch: ['#6F1D2B', '#D4A359'],
    style: {
      base: '#2D2726',
      runner: '#7A2030',
      pattern: 'persian',
      accent: '#D4A359'
    }
  },

  // 4. AMBIENT LIGHTING
  {
    id: 'light-warm',
    category: 'lighting',
    name: 'Warm Cabin Tungsten',
    cost: 0,
    tier: 'Standard',
    description: 'Gentle 3000K overhead cove lighting ideal for relaxed reading and writing.',
    swatch: ['#FDE68A', '#F59E0B'],
    style: {
      strip: '#FDE68A',
      glow: 'rgba(253, 224, 130, 0.24)',
      accent: '#F59E0B'
    }
  },
  {
    id: 'light-sunset',
    category: 'lighting',
    name: 'Golden Hour Amber',
    cost: 350,
    tier: 'Signature',
    description: 'Rich amber and coral ceiling wash tuned for deep late-night focus.',
    swatch: ['#FB923C', '#EA580C'],
    style: {
      strip: '#FDBA74',
      glow: 'rgba(251, 146, 60, 0.30)',
      accent: '#FB923C'
    }
  },
  {
    id: 'light-aurora',
    category: 'lighting',
    name: 'Polar Aurora Cyan',
    cost: 600,
    tier: 'Bespoke',
    description: 'Crisp bioluminescent teal and sky-blue LED coves inspired by Reykjavík flights.',
    swatch: ['#2DD4BF', '#38BDF8'],
    style: {
      strip: '#5EEAD4',
      glow: 'rgba(45, 212, 191, 0.28)',
      accent: '#2DD4BF'
    }
  },
  {
    id: 'light-rose',
    category: 'lighting',
    name: 'Rosé Champagne Dusk',
    cost: 750,
    tier: 'Bespoke',
    description: 'Soft rose-gold ambient illumination with starlight pin-spots along the ceiling.',
    swatch: ['#F9A8D4', '#C084FC'],
    style: {
      strip: '#FBCFE8',
      glow: 'rgba(244, 114, 182, 0.26)',
      accent: '#F472B6',
      starlight: true
    }
  },
  {
    id: 'light-starlight',
    category: 'lighting',
    name: 'Celestial Starlight Headliner',
    cost: 1500,
    tier: 'Atelier',
    description: 'Hundreds of hand-woven fiber-optic stars shimmering across the cabin ceiling.',
    swatch: ['#E0F2FE', '#818CF8'],
    style: {
      strip: '#BAE6FD',
      glow: 'rgba(129, 140, 248, 0.28)',
      accent: '#818CF8',
      starlight: true
    }
  },

  // 5. STUDY DESK & TECH
  {
    id: 'desk-basic',
    category: 'desk',
    name: 'Fold-Out Study Table',
    cost: 0,
    tier: 'Standard',
    description: 'Compact walnut fold-out worktable with notebook and fountain pen.',
    swatch: ['#9C7A54', '#E5E7EB'],
    variant: 'basic'
  },
  {
    id: 'desk-laptop',
    category: 'desk',
    name: 'Executive Laptop & Brass Lamp',
    cost: 400,
    tier: 'Signature',
    description: 'Sleek aluminum workstation paired with a warm green-shaded banker lamp.',
    swatch: ['#94A3B8', '#D4A359'],
    variant: 'laptop-lamp'
  },
  {
    id: 'desk-studio',
    category: 'desk',
    name: 'Dual Ultra-Wide Flight Rig',
    cost: 950,
    tier: 'Bespoke',
    description: 'Floating carbon-arm dual displays and mechanical keyboard for marathon coding.',
    swatch: ['#38BDF8', '#1E293B'],
    variant: 'dual-monitor'
  },
  {
    id: 'desk-scholar',
    category: 'desk',
    name: 'Oxford Scholar Desk',
    cost: 850,
    tier: 'Bespoke',
    description: 'Stacked hardcover volumes, leather-bound journal, brass globe, and reading lamp.',
    swatch: ['#7C2D12', '#F59E0B'],
    variant: 'scholar'
  },

  // 6. REFRESHMENTS & GALLEY
  {
    id: 'galley-water',
    category: 'galley',
    name: 'Alpine Crystal Carafe',
    cost: 0,
    tier: 'Standard',
    description: 'Chilled glass water carafe and tumbler to keep hydrated at 43,000 feet.',
    swatch: ['#BAE6FD', '#E2E8F0'],
    variant: 'water'
  },
  {
    id: 'galley-espresso',
    category: 'galley',
    name: 'Italian Brass Espresso Bar',
    cost: 500,
    tier: 'Signature',
    description: 'Built-in chrome & brass espresso machine pulling velvet crema mid-flight.',
    swatch: ['#D4A359', '#451A03'],
    variant: 'espresso'
  },
  {
    id: 'galley-matcha',
    category: 'galley',
    name: 'Kyoto Matcha & Bonsai Tray',
    cost: 650,
    tier: 'Bespoke',
    description: 'Ceremonial stoneware matcha bowl, bamboo whisk, and miniature juniper bonsai.',
    swatch: ['#4ADE80', '#166534'],
    variant: 'matcha'
  },
  {
    id: 'galley-champagne',
    category: 'galley',
    name: 'Vintage Champagne Chiller',
    cost: 1150,
    tier: 'Atelier',
    description: 'Silver ice bucket and twin crystal flutes to celebrate 4-hour landings.',
    swatch: ['#FDE68A', '#CBD5E1'],
    variant: 'champagne'
  },

  // 7. BULKHEAD DECOR
  {
    id: 'bulkhead-clock',
    category: 'bulkhead',
    name: 'Swiss Aviation Chronometer',
    cost: 0,
    tier: 'Standard',
    description: 'Precision analog cabin chronometer mounted cleanly on the forward bulkhead.',
    swatch: ['#E2E8F0', '#334155'],
    variant: 'clock'
  },
  {
    id: 'bulkhead-map',
    category: 'bulkhead',
    name: 'Illuminated Brass World Map',
    cost: 550,
    tier: 'Signature',
    description: 'Backlit gold-foil world map charting every destination in your passport.',
    swatch: ['#D4A359', '#1E293B'],
    variant: 'map'
  },
  {
    id: 'bulkhead-cinema',
    category: 'bulkhead',
    name: '4K Live Flight Telemetry Wall',
    cost: 900,
    tier: 'Bespoke',
    description: 'Frameless bulkhead OLED screen displaying live altitude, route, and focus pulse.',
    swatch: ['#38BDF8', '#0F172A'],
    variant: 'cinema'
  },
  {
    id: 'bulkhead-library',
    category: 'bulkhead',
    name: 'Illuminated Cabin Library',
    cost: 1300,
    tier: 'Atelier',
    description: 'Recessed walnut shelving packed with rare editions and soft accent lighting.',
    swatch: ['#92400E', '#FBBF24'],
    variant: 'library'
  },

  // 8. CABIN COMPANIONS & COMFORT
  {
    id: 'companion-none',
    category: 'companion',
    name: 'Minimalist Clear Aisle',
    cost: 0,
    tier: 'Standard',
    description: 'Uncluttered zen cabin layout with folded cashmere throw.',
    swatch: ['#D6CFC2', '#94A3B8'],
    variant: 'throw'
  },
  {
    id: 'companion-plant',
    category: 'companion',
    name: 'Sculptural Monstera & Brass Pot',
    cost: 350,
    tier: 'Signature',
    description: 'Lush indoor botanical in a weighted hammered-brass planter.',
    swatch: ['#15803D', '#D4A359'],
    variant: 'plant'
  },
  {
    id: 'companion-cat',
    category: 'companion',
    name: 'Tuxedo Cat Co-Pilot',
    cost: 800,
    tier: 'Bespoke',
    description: 'A serene tuxedo cat curled up peacefully on the opposite club chair.',
    swatch: ['#1F2937', '#F9FAFB'],
    variant: 'cat'
  },
  {
    id: 'companion-shiba',
    category: 'companion',
    name: 'Sleeping Shiba Inu',
    cost: 950,
    tier: 'Bespoke',
    description: 'Your loyal Shiba Inu snoozing in an aviator scarf at cruising altitude.',
    swatch: ['#EA8C3A', '#FEF3C7'],
    variant: 'shiba'
  },
  {
    id: 'companion-vinyl',
    category: 'companion',
    name: 'Audiophile Vinyl Turntable',
    cost: 1250,
    tier: 'Atelier',
    description: 'Gyro-stabilized walnut hi-fi turntable spinning warm lo-fi records above the clouds.',
    swatch: ['#78350F', '#18181B'],
    variant: 'vinyl'
  }
];

export const DEFAULT_EQUIPPED = {
  shell: 'shell-ivory',
  seats: 'seats-cream',
  floor: 'floor-slate',
  lighting: 'light-warm',
  desk: 'desk-basic',
  galley: 'galley-water',
  bulkhead: 'bulkhead-clock',
  companion: 'companion-none'
};

export function getCabinItem(id) {
  return CABIN_ITEMS.find(item => item.id === id);
}

export function getItemsByCategory(categoryId) {
  return CABIN_ITEMS.filter(item => item.category === categoryId);
}
