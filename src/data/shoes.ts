export type ShoeCategory = 'High-Top' | 'Runner' | 'Court' | 'Futuristic'
export type RackAudience = 'Unisex' | 'Only Male' | 'Only Female'
export type RackPurpose = 'Running' | 'Formal' | 'Street' | 'Court'

export interface ShoeModel {
  id: string
  name: string
  tagline: string
  headline: [string, string, string]
  description: string
  category: ShoeCategory
  audience: RackAudience
  purpose: RackPurpose
  priceINR: number
  image: string
  /** Optional dedicated full-exploded render */
  explodedImage?: string
  /** Primary vibrant accent (pedestal, CTA pill, box color, giant title) */
  accent: string
  /** Secondary bright glow color (radial halo & gradient highlights) */
  glow: string
  /** Dark hero radial background stops */
  heroBg: string
  /** Box lid color */
  boxColor: string
  /** Box accent ink */
  boxTextColor: string
  /** Soft tint behind cards */
  softBg: string
  /** Specs */
  weightGrams: number
  dropMm: number
  cushion: string
  upperMaterial: string
  sku: string
  sizes: number[]
  featuredInHero?: boolean
  featuredInShowcase?: boolean
  isLimited?: boolean
  /** True for generated base models vs hue-shifted colorway variants */
  isBaseModel?: boolean
  editionLabel?: string
}

export interface AnatomyLayer {
  id: 'upper' | 'sock' | 'footbed' | 'springs' | 'sole'
  name: string
  side: 'left' | 'right'
  shortSpec: string
  description: string
  yPercent: number // Target pointer height on exploded visual
  colorTag: string
}

export const ANATOMY_LAYERS: AnatomyLayer[] = [
  {
    id: 'upper',
    name: 'Upper',
    side: 'left',
    shortSpec: 'AeroWeave + Full-Grain Shell',
    description:
      'Hydro-repellent structured shell engineered to lock the midfoot without adding heat or crease bulk.',
    yPercent: 18,
    colorTag: '#FF2A5F',
  },
  {
    id: 'sock',
    name: 'Sock',
    side: 'right',
    shortSpec: 'Seamless Knit Collar',
    description:
      '360° adaptive ankle sleeve that wraps cleanly around motion points for zero-rub, sock-free comfort.',
    yPercent: 39,
    colorTag: '#FF7A18',
  },
  {
    id: 'footbed',
    name: 'Footbed',
    side: 'left',
    shortSpec: 'Dual-Density Memory Core',
    description:
      'Contoured antimicrobial insole molded to disperse heel strike energy across every arch profile.',
    yPercent: 56,
    colorTag: '#8B5CF6',
  },
  {
    id: 'springs',
    name: 'Springs',
    side: 'right',
    shortSpec: 'Kinetic Carbon Blades',
    description:
      'Responsive torsion spring suspension returning up to 84% forward propulsion from heel-to-toe lift-off.',
    yPercent: 72,
    colorTag: '#0EA5E9',
  },
  {
    id: 'sole',
    name: 'Sole',
    side: 'left',
    shortSpec: 'Micro-Grip Compound',
    description:
      'Vulcanized high-abrasion outsole cut with radial traction channels for razor-sharp court and street grip.',
    yPercent: 87,
    colorTag: '#10B981',
  },
]

export const CORE_SHOES: ShoeModel[] = [
  {
    id: 'stryker',
    name: 'Stryker',
    tagline: 'Tigerclaw High-Top',
    headline: ['STRIPES', 'BITE', 'BACK.'],
    description:
      'Sculpted knit-and-leather high-top wrapped in kinetic tiger stripes over a split-torque court midsole.',
    category: 'High-Top',
    audience: 'Only Male',
    purpose: 'Court',
    priceINR: 13999,
    image: '/shoes/stryker.png',
    accent: '#F59E0B',
    glow: '#FF9E00',
    heroBg: 'radial-gradient(circle at 68% 48%, #ff9900 0%, #7c3800 34%, #180900 72%, #0b0603 100%)',
    boxColor: '#D97706',
    boxTextColor: '#FFF7ED',
    softBg: '#FFFBEB',
    weightGrams: 342,
    dropMm: 8,
    cushion: 'PulseFoam Dual',
    upperMaterial: 'Engineered Tiger Knit',
    sku: 'SV-STR-001',
    sizes: [6, 7, 8, 9, 10, 11],
    featuredInHero: true,
    featuredInShowcase: true,
    isBaseModel: true,
    editionLabel: 'APEX 01',
  },
  {
    id: 'cardinal',
    name: 'Cardinal',
    tagline: 'Signature Red High-Top',
    headline: ['RED', 'DIGS', 'IN.'],
    description:
      'Full-grain crimson leather high-top with brushed steel eyelets, crisp white vulcanized sole, and kinetic springs.',
    category: 'High-Top',
    audience: 'Unisex',
    purpose: 'Formal',
    priceINR: 15999,
    image: '/shoes/cardinal.png',
    explodedImage: '/shoes/cardinal-exploded.png',
    accent: '#E11D48',
    glow: '#FF2A85',
    heroBg: 'radial-gradient(circle at 68% 48%, #ff2a85 0%, #9d0c3b 34%, #25020f 74%, #0d0307 100%)',
    boxColor: '#BE123C',
    boxTextColor: '#FFF1F2',
    softBg: '#FFF1F2',
    weightGrams: 356,
    dropMm: 6,
    cushion: 'Kinetic Spring Core',
    upperMaterial: 'Full-Grain Crimson Leather',
    sku: 'SV-CRD-002',
    sizes: [6, 7, 8, 9, 10, 11],
    featuredInHero: true,
    featuredInShowcase: true,
    isLimited: true,
    isBaseModel: true,
    editionLabel: 'ICON 02',
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    tagline: 'Stealth Wing High-Top',
    headline: ['BLACK', 'TAKES', 'OFF.'],
    description:
      'Matte-black winged aero panels reinforced with woven carbon heel armor and stealth sculpted outsole.',
    category: 'Futuristic',
    audience: 'Only Male',
    purpose: 'Formal',
    priceINR: 13999,
    image: '/shoes/obsidian.png',
    accent: '#18181B',
    glow: '#E2E8F0',
    heroBg: 'radial-gradient(circle at 68% 48%, #e2e8f0 0%, #475569 30%, #0f131a 68%, #050608 100%)',
    boxColor: '#18181B',
    boxTextColor: '#F4F4F5',
    softBg: '#F4F4F5',
    weightGrams: 318,
    dropMm: 7,
    cushion: 'StealthAir Max',
    upperMaterial: 'Carbon-Weave Matte Shell',
    sku: 'SV-OBS-003',
    sizes: [6, 7, 8, 9, 10, 11],
    featuredInHero: true,
    featuredInShowcase: true,
    isBaseModel: true,
    editionLabel: 'STEALTH 03',
  },
  {
    id: 'jackdaw',
    name: 'Jackdaw',
    tagline: 'Slate Navy Court High',
    headline: ['BLUE', 'RULES', 'AIR.'],
    description:
      'Deep slate-navy canvas and brushed suede high-top engineered for everyday weightless court stance.',
    category: 'Court',
    audience: 'Unisex',
    purpose: 'Formal',
    priceINR: 12999,
    image: '/shoes/jackdaw.png',
    accent: '#2563EB',
    glow: '#38BDF8',
    heroBg: 'radial-gradient(circle at 68% 48%, #38bdf8 0%, #1d4ed8 34%, #061430 72%, #030914 100%)',
    boxColor: '#1E40AF',
    boxTextColor: '#EFF6FF',
    softBg: '#EFF6FF',
    weightGrams: 334,
    dropMm: 6,
    cushion: 'CloudGrid EVA',
    upperMaterial: 'Heavyweight Canvas & Suede',
    sku: 'SV-JKD-004',
    sizes: [6, 7, 8, 9, 10, 11],
    featuredInHero: true,
    featuredInShowcase: true,
    isBaseModel: true,
    editionLabel: 'COURT 04',
  },
  {
    id: 'starling',
    name: 'Starling',
    tagline: 'Violet Orbit Mid-Top',
    headline: ['VIOLET', 'BREAKS', 'ORBIT.'],
    description:
      'Electric violet sculpted mid-top layered with iridescent lavender plates over a gravity-tuned white sole.',
    category: 'Futuristic',
    audience: 'Only Female',
    purpose: 'Running',
    priceINR: 14999,
    image: '/shoes/starling.png',
    accent: '#8B5CF6',
    glow: '#C084FC',
    heroBg: 'radial-gradient(circle at 68% 48%, #c084fc 0%, #6d28d9 34%, #180833 72%, #090312 100%)',
    boxColor: '#7C3AED',
    boxTextColor: '#F5F3FF',
    softBg: '#F5F3FF',
    weightGrams: 298,
    dropMm: 9,
    cushion: 'OrbitFlex Nitrogen',
    upperMaterial: 'Iridescent Polymer Knit',
    sku: 'SV-STL-005',
    sizes: [6, 7, 8, 9, 10, 11],
    featuredInHero: true,
    featuredInShowcase: true,
    isLimited: true,
    isBaseModel: true,
    editionLabel: 'ORBIT 05',
  },
  {
    id: 'flamingo',
    name: 'Flamingo',
    tagline: 'Coral Aero Runner',
    headline: ['PINK', 'MOVES', 'FAST.'],
    description:
      'Hot coral sculptural runner tuned with translucent rose air chambers and ultra-curved cream rocker sole.',
    category: 'Runner',
    audience: 'Only Female',
    purpose: 'Running',
    priceINR: 14499,
    image: '/shoes/flamingo.png',
    accent: '#EC4899',
    glow: '#FF70B8',
    heroBg: 'radial-gradient(circle at 68% 48%, #ff70b8 0%, #be185d 34%, #280416 74%, #0f0309 100%)',
    boxColor: '#DB2777',
    boxTextColor: '#FDF2F8',
    softBg: '#FDF2F8',
    weightGrams: 262,
    dropMm: 10,
    cushion: 'RoseAir Rocker',
    upperMaterial: 'Mono-Mesh Stretch Upper',
    sku: 'SV-FLM-006',
    sizes: [6, 7, 8, 9, 10, 11],
    featuredInShowcase: true,
    isBaseModel: true,
    editionLabel: 'AERO 06',
  },
  {
    id: 'voltx',
    name: 'VoltX',
    tagline: 'Cyber Carbon Runner',
    headline: ['VOLT', 'RUNS', 'WILD.'],
    description:
      'High-voltage neon lime carbon-plate speed runner engineered with suspended floating heel geometry.',
    category: 'Futuristic',
    audience: 'Only Male',
    purpose: 'Running',
    priceINR: 16499,
    image: '/shoes/voltx.png',
    accent: '#65A30D',
    glow: '#A3E635',
    heroBg: 'radial-gradient(circle at 68% 48%, #a3e635 0%, #3f6212 34%, #0b1403 74%, #050802 100%)',
    boxColor: '#4D7C0F',
    boxTextColor: '#F7FEE7',
    softBg: '#F7FEE7',
    weightGrams: 248,
    dropMm: 11,
    cushion: 'Full-Length Carbon Plate',
    upperMaterial: 'Cyber-Ripstop & Kevlar',
    sku: 'SV-VLX-007',
    sizes: [6, 7, 8, 9, 10, 11],
    featuredInHero: true,
    featuredInShowcase: true,
    isLimited: true,
    isBaseModel: true,
    editionLabel: 'VOLT 07',
  },
  {
    id: 'solaris',
    name: 'Solaris',
    tagline: 'Gold Edition High-Top',
    headline: ['GOLD', 'OWNS', 'FLOOR.'],
    description:
      'Metallic brushed gold meets matte obsidian armor in a championship-grade sculpted silhouette.',
    category: 'High-Top',
    audience: 'Only Male',
    purpose: 'Formal',
    priceINR: 17999,
    image: '/shoes/solaris.png',
    accent: '#B45309',
    glow: '#FACC15',
    heroBg: 'radial-gradient(circle at 68% 48%, #facc15 0%, #92400e 35%, #1c0f02 74%, #0a0602 100%)',
    boxColor: '#92400E',
    boxTextColor: '#FEFCE8',
    softBg: '#FEFCE8',
    weightGrams: 368,
    dropMm: 8,
    cushion: 'ApexGold Impact Unit',
    upperMaterial: 'Anodized Foil Leather',
    sku: 'SV-SLR-008',
    sizes: [6, 7, 8, 9, 10, 11],
    featuredInShowcase: true,
    isLimited: true,
    isBaseModel: true,
    editionLabel: 'GOLD 08',
  },
  {
    id: 'glacier',
    name: 'Glacier',
    tagline: 'Arctic Crystal Runner',
    headline: ['ICE', 'CUTS', 'CLEAN.'],
    description:
      'Frosted arctic white and crystal cyan runner perched on a translucent zero-gravity air chassis.',
    category: 'Runner',
    audience: 'Unisex',
    purpose: 'Running',
    priceINR: 15499,
    image: '/shoes/glacier.png',
    accent: '#0891B2',
    glow: '#22D3EE',
    heroBg: 'radial-gradient(circle at 68% 48%, #22d3ee 0%, #0e7490 36%, #041d26 74%, #020b0f 100%)',
    boxColor: '#0E7490',
    boxTextColor: '#ECFEFF',
    softBg: '#ECFEFF',
    weightGrams: 274,
    dropMm: 9,
    cushion: 'CryoGel Capsule',
    upperMaterial: 'Silver Frost Mesh',
    sku: 'SV-GLC-009',
    sizes: [6, 7, 8, 9, 10, 11],
    isBaseModel: true,
    editionLabel: 'ARCTIC 09',
  },
  {
    id: 'nebula',
    name: 'Nebula',
    tagline: '3D-Printed Lattice Trainer',
    headline: ['FUTURE', 'IN', 'MOTION.'],
    description:
      'Holographic pearl, lilac, and mint 3D-printed lattice trainer delivering tailored zonal bounce.',
    category: 'Futuristic',
    audience: 'Only Female',
    purpose: 'Street',
    priceINR: 16999,
    image: '/shoes/nebula.png',
    accent: '#9333EA',
    glow: '#F0ABFC',
    heroBg: 'radial-gradient(circle at 68% 48%, #f0abfc 0%, #7e22ce 35%, #17082a 74%, #090311 100%)',
    boxColor: '#6B21A8',
    boxTextColor: '#FAF5FF',
    softBg: '#FAF5FF',
    weightGrams: 288,
    dropMm: 7,
    cushion: '3D-Printed Lattice Core',
    upperMaterial: 'Bio-TPU Holo Knit',
    sku: 'SV-NBL-010',
    sizes: [6, 7, 8, 9, 10, 11],
    isLimited: true,
    isBaseModel: true,
    editionLabel: 'LAB 10',
  },
  {
    id: 'vortex',
    name: 'Vortex',
    tagline: 'Cobalt Speed Runner',
    headline: ['SPEED', 'LOCKED', 'IN.'],
    description:
      'Electric cobalt aero runner ignited with safety-orange acceleration pods and a wave-cut midsole.',
    category: 'Runner',
    audience: 'Unisex',
    purpose: 'Running',
    priceINR: 13499,
    image: '/shoes/vortex.png',
    accent: '#1D4ED8',
    glow: '#60A5FA',
    heroBg: 'radial-gradient(circle at 68% 48%, #60a5fa 0%, #1d4ed8 35%, #06102d 74%, #030714 100%)',
    boxColor: '#1E3A8A',
    boxTextColor: '#EFF6FF',
    softBg: '#EFF6FF',
    weightGrams: 256,
    dropMm: 10,
    cushion: 'WavePulse Superfoam',
    upperMaterial: 'AeroFlow Warp Knit',
    sku: 'SV-VTX-011',
    sizes: [6, 7, 8, 9, 10, 11],
    isBaseModel: true,
    editionLabel: 'PACE 11',
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    tagline: 'Retro-Future Suede Court',
    headline: ['EARTH', 'GRIPS', 'HARD.'],
    description:
      'Burnt rust suede and raw cream paneling anchored to a natural heritage gum rubber court outsole.',
    category: 'Court',
    audience: 'Unisex',
    purpose: 'Formal',
    priceINR: 12499,
    image: '/shoes/terracotta.png',
    accent: '#C2410C',
    glow: '#FB923C',
    heroBg: 'radial-gradient(circle at 68% 48%, #fb923c 0%, #9a3412 35%, #230c04 74%, #0d0502 100%)',
    boxColor: '#9A3412',
    boxTextColor: '#FFF7ED',
    softBg: '#FFF7ED',
    weightGrams: 326,
    dropMm: 5,
    cushion: 'Heritage Latex Gum',
    upperMaterial: 'Brushed Rust Suede',
    sku: 'SV-TRC-012',
    sizes: [6, 7, 8, 9, 10, 11],
    isBaseModel: true,
    editionLabel: 'COURT 12',
  },
]

// Additional studio colorway drops (generated via sharp selective hue shift from genuine 3D renders)
const COLORWAY_VARIANTS: ShoeModel[] = [
  { ...CORE_SHOES[0], id: 'stryker-jade', name: 'Stryker Jade', tagline: 'Emerald Claw High-Top', audience: 'Only Male', purpose: 'Street', priceINR: 14299, image: '/shoes/stryker-jade.png', accent: '#059669', glow: '#34D399', boxColor: '#047857', softBg: '#ECFDF5', sku: 'SV-STR-013', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 13' },
  { ...CORE_SHOES[1], id: 'cardinal-cobalt', name: 'Cardinal Cobalt', tagline: 'Electric Blue High-Top', audience: 'Unisex', purpose: 'Formal', priceINR: 15999, image: '/shoes/cardinal-cobalt.png', accent: '#2563EB', glow: '#60A5FA', boxColor: '#1D4ED8', softBg: '#EFF6FF', sku: 'SV-CRD-014', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 14' },
  { ...CORE_SHOES[1], id: 'cardinal-emerald', name: 'Cardinal Pine', tagline: 'Forest Leather High-Top', audience: 'Only Male', purpose: 'Formal', priceINR: 15499, image: '/shoes/cardinal-emerald.png', accent: '#059669', glow: '#10B981', boxColor: '#065F46', softBg: '#ECFDF5', sku: 'SV-CRD-015', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 15' },
  { ...CORE_SHOES[1], id: 'cardinal-plum', name: 'Cardinal Plum', tagline: 'Royal Velvet High-Top', audience: 'Only Female', purpose: 'Formal', priceINR: 16299, image: '/shoes/cardinal-plum.png', accent: '#9333EA', glow: '#C084FC', boxColor: '#7E22CE', softBg: '#FAF5FF', sku: 'SV-CRD-016', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 16' },
  { ...CORE_SHOES[3], id: 'jackdaw-crimson', name: 'Jackdaw Crimson', tagline: 'Garnet Canvas High-Top', audience: 'Unisex', purpose: 'Street', priceINR: 12999, image: '/shoes/jackdaw-crimson.png', accent: '#BE123C', glow: '#FB7185', boxColor: '#9F1239', softBg: '#FFF1F2', sku: 'SV-JKD-017', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 17' },
  { ...CORE_SHOES[3], id: 'jackdaw-sage', name: 'Jackdaw Sage', tagline: 'Muted Olive Court High', audience: 'Only Male', purpose: 'Formal', priceINR: 12999, image: '/shoes/jackdaw-sage.png', accent: '#4D7C0F', glow: '#A3E635', boxColor: '#3F6212', softBg: '#F7FEE7', sku: 'SV-JKD-018', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 18' },
  { ...CORE_SHOES[4], id: 'starling-aqua', name: 'Starling Aqua', tagline: 'Teal Orbit Mid-Top', audience: 'Unisex', purpose: 'Running', priceINR: 14999, image: '/shoes/starling-aqua.png', accent: '#0891B2', glow: '#22D3EE', boxColor: '#0E7490', softBg: '#ECFEFF', sku: 'SV-STL-019', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 19' },
  { ...CORE_SHOES[4], id: 'starling-rose', name: 'Starling Rose', tagline: 'Magenta Orbit Mid-Top', audience: 'Only Female', purpose: 'Running', priceINR: 15299, image: '/shoes/starling-rose.png', accent: '#DB2777', glow: '#F472B6', boxColor: '#BE185D', softBg: '#FDF2F8', sku: 'SV-STL-020', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 20' },
  { ...CORE_SHOES[5], id: 'flamingo-sunset', name: 'Flamingo Sunset', tagline: 'Tangerine Aero Runner', audience: 'Only Female', purpose: 'Running', priceINR: 14499, image: '/shoes/flamingo-sunset.png', accent: '#EA580C', glow: '#FB923C', boxColor: '#C2410C', softBg: '#FFF7ED', sku: 'SV-FLM-021', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 21' },
  { ...CORE_SHOES[5], id: 'flamingo-iris', name: 'Flamingo Iris', tagline: 'Lavender Aero Runner', audience: 'Only Female', purpose: 'Running', priceINR: 14699, image: '/shoes/flamingo-iris.png', accent: '#7C3AED', glow: '#A78BFA', boxColor: '#6D28D9', softBg: '#F5F3FF', sku: 'SV-FLM-022', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 22' },
  { ...CORE_SHOES[6], id: 'voltx-cyan', name: 'VoltX Cyan', tagline: 'Electric Pulse Runner', audience: 'Only Male', purpose: 'Running', priceINR: 16499, image: '/shoes/voltx-cyan.png', accent: '#0284C7', glow: '#38BDF8', boxColor: '#0369A1', softBg: '#F0F9FF', sku: 'SV-VLX-023', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 23' },
  { ...CORE_SHOES[6], id: 'voltx-amber', name: 'VoltX Amber', tagline: 'Solar Pulse Runner', audience: 'Unisex', purpose: 'Running', priceINR: 16499, image: '/shoes/voltx-amber.png', accent: '#D97706', glow: '#FBBF24', boxColor: '#B45309', softBg: '#FFFBEB', sku: 'SV-VLX-024', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 24' },
  { ...CORE_SHOES[10], id: 'vortex-crimson', name: 'Vortex Crimson', tagline: 'Scarlet Aero Runner', audience: 'Only Male', purpose: 'Running', priceINR: 13499, image: '/shoes/vortex-crimson.png', accent: '#DC2626', glow: '#F87171', boxColor: '#B91C1C', softBg: '#FEF2F2', sku: 'SV-VTX-025', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 25' },
  { ...CORE_SHOES[10], id: 'vortex-mint', name: 'Vortex Mint', tagline: 'Neon Mint Aero Runner', audience: 'Unisex', purpose: 'Running', priceINR: 13499, image: '/shoes/vortex-mint.png', accent: '#0D9488', glow: '#2DD4BF', boxColor: '#0F766E', softBg: '#F0FDFA', sku: 'SV-VTX-026', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 26' },
  { ...CORE_SHOES[11], id: 'terracotta-ocean', name: 'Terracotta Tide', tagline: 'Indigo Suede Court', audience: 'Unisex', purpose: 'Formal', priceINR: 12499, image: '/shoes/terracotta-ocean.png', accent: '#0369A1', glow: '#38BDF8', boxColor: '#075985', softBg: '#F0F9FF', sku: 'SV-TRC-027', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 27' },
  { ...CORE_SHOES[11], id: 'terracotta-berry', name: 'Terracotta Berry', tagline: 'Mulberry Suede Court', audience: 'Only Female', purpose: 'Formal', priceINR: 12899, image: '/shoes/terracotta-berry.png', accent: '#9D174D', glow: '#F472B6', boxColor: '#831843', softBg: '#FDF2F8', sku: 'SV-TRC-028', featuredInHero: false, featuredInShowcase: false, isBaseModel: false, editionLabel: 'DROP 28' },
]

export const ALL_SHOES: ShoeModel[] = [...CORE_SHOES, ...COLORWAY_VARIANTS]

export const HERO_SHOES: ShoeModel[] = CORE_SHOES.filter((s) => s.featuredInHero)
export const SHOWCASE_SHOES: ShoeModel[] = CORE_SHOES.filter((s) => s.featuredInShowcase)
export const EXPLODABLE_SHOES: ShoeModel[] = CORE_SHOES.slice(0, 6)

export const GALLERY_FILTERS = [
  'Everything',
  'Unisex',
  'Only Male',
  'Only Female',
  'Running',
  'Formal',
] as const

export type GalleryFilter = (typeof GALLERY_FILTERS)[number]

export interface BagItem {
  key: string
  shoe: ShoeModel
  size: number
  quantity: number
  customName?: string
  packed: boolean
}
