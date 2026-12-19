import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ShoppingBag, Eye } from 'lucide-react'
import {
  ALL_SHOES,
  GALLERY_FILTERS,
  type GalleryFilter,
  type ShoeModel,
} from '../data/shoes'
import { formatPrice, type CurrencyCode } from '../utils/currency'

interface ShoeRacksSectionProps {
  currency: CurrencyCode
  theme: 'light' | 'dark'
  onSelectShoe: (shoe: ShoeModel, originEl?: HTMLElement | null) => void
  onAddToBag: (shoe: ShoeModel) => void
}

const RACK_TITLES = [
  'Rack 01 / Flagship Drop',
  'Rack 02 / Aero & Court',
  'Rack 03 / Apex Editions',
  'Rack 04 / Studio Shades',
  'Rack 05 / Archive Vault',
]

/**
 * True 3D Architectural Boutique Shoe Racks:
 * - Genuine 3D recessed niche geometry: top ceiling soffit overhang, angled 3D side jambs,
 *   fluted vertical wood back wall, deep 3D perspective shelf deck, and thick front fascia!
 * - Zero pill/bulb fixtures — replaced with crisp triangular overhead light beams projecting
 *   straight down in EACH SHOE'S OWN COLOR (and inverting black/Obsidian to crisp white in Dark Mode!)
 * - Audience & Purpose tags (`Unisex`, `Only Male`, `Only Female`, `Running`, `Formal`, `Street`)
 *   exclusively on Studio Racks + brushed brass shelf plaques with View & Add to Bag.
 */
export function ShoeRacksSection({
  currency,
  theme,
  onSelectShoe,
  onAddToBag,
}: ShoeRacksSectionProps) {
  const [filter, setFilter] = useState<GalleryFilter>('Everything')
  const isDark = theme === 'dark'

  const filteredShoes = useMemo(() => {
    if (filter === 'Everything') return ALL_SHOES
    if (filter === 'Unisex' || filter === 'Only Male' || filter === 'Only Female') {
      return ALL_SHOES.filter((s) => s.audience === filter)
    }
    return ALL_SHOES.filter((s) => s.purpose === filter)
  }, [filter])

  const racks = useMemo(() => {
    const numRacks = filter === 'Everything' ? 5 : Math.max(1, Math.ceil(filteredShoes.length / 6))
    const perRack = Math.ceil(filteredShoes.length / numRacks)
    const groups: ShoeModel[][] = []
    for (let i = 0; i < filteredShoes.length; i += perRack) {
      groups.push(filteredShoes.slice(i, i + perRack))
    }
    return groups
  }, [filteredShoes, filter])

  const getShoeLightColor = (shoe: ShoeModel) => {
    if (shoe.id === 'obsidian') {
      return isDark ? '#F4F4F7' : '#3F3F46'
    }
    return shoe.glow || shoe.accent
  }

  return (
    <section
      id="racks"
      className="relative w-full overflow-hidden border-t border-stone-300/60 dark:border-white/10 py-20 sm:py-28 scroll-mt-20 transition-colors duration-300"
      style={{
        background: isDark
          ? 'linear-gradient(180deg, #110e0c 0%, #070709 50%, #0f0c0a 100%)'
          : 'linear-gradient(180deg, #e7decb 0%, #ded3be 50%, #e5dbc7 100%)',
        color: isDark ? '#f4f4f7' : '#1c1815',
      }}
    >
      {/* Travertine Architectural Stone Block Seams */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35 dark:opacity-14"
        style={{
          backgroundImage: isDark
            ? 'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(120,96,68,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,96,68,0.14) 1px, transparent 1px)',
          backgroundSize: '280px 210px',
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14">
        {/* Header & Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-mono-tech text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-stone-600 dark:text-stone-400">
              {racks.length} Boutique Racks / {filteredShoes.length} Silhouettes
            </span>
            <h2 className="font-display text-5xl sm:text-7xl uppercase leading-[0.9] mt-2">
              Studio <span className="text-[#FF2A5F]">Racks</span>
            </h2>
          </div>

          <div className="inline-flex items-center flex-wrap sm:flex-nowrap gap-1.5 rounded-full border border-stone-400/40 dark:border-white/15 bg-white/85 dark:bg-[#171412]/90 backdrop-blur-md p-1.5 shadow-md self-start lg:self-end">
            {GALLERY_FILTERS.map((f) => {
              const active = f === filter
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`whitespace-nowrap rounded-full px-3 sm:px-3.5 py-2 font-heading text-[11px] font-bold uppercase tracking-[0.06em] transition cursor-pointer ${
                    active
                      ? 'bg-[#1c1815] dark:bg-white text-white dark:text-[#1c1815]'
                      : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-white/10'
                  }`}
                >
                  {f}
                </button>
              )
            })}
          </div>
        </div>

        {/* 5 True 3D Recessed Architectural Shelf Racks */}
        <div className="space-y-14 sm:space-y-16">
          {racks.map((rackShoes, rIdx) => (
            <div key={`rack-${rIdx}`} className="relative">
              <div className="flex items-center justify-between gap-2 mb-2.5 px-1">
                <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-stone-700 dark:text-stone-300">
                  {RACK_TITLES[rIdx] ?? `Rack 0${rIdx + 1}`}
                </span>
                <span className="font-mono-tech text-[10px] text-stone-600 dark:text-stone-400">
                  {rackShoes.length} Pairs
                </span>
              </div>

              {/* 3D Architectural Cabinet Shell */}
              <div
                className="relative rounded-md shadow-[0_28px_60px_rgba(0,0,0,0.42)]"
                style={{
                  border: `6px solid ${isDark ? '#352b22' : '#c6b69b'}`,
                  background: isDark ? '#14100d' : '#2d2219',
                }}
              >
                {/* 3D INNER RECESS + SIDE WALLS + TOP CEILING OVERHANG */}
                <div className="relative overflow-hidden">
                  {/* Fluted Vertical Wood Back Wall */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: isDark
                        ? 'linear-gradient(180deg, #120e0b 0%, #1e1712 68%, #100c09 100%)'
                        : 'linear-gradient(180deg, #35271d 0%, #4b382b 65%, #2a1e16 100%)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-65"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(90deg, rgba(0,0,0,0.42) 0px, rgba(0,0,0,0.42) 4px, rgba(255,232,198,0.06) 4px, rgba(255,232,198,0.06) 11px)',
                    }}
                  />

                  {/* 3D Top Ceiling Soffit Overhang (Real Depth Angle!) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none relative z-10 h-5 w-full border-b border-black/30"
                    style={{
                      background: isDark
                        ? 'linear-gradient(180deg, #2b221a 0%, #15100c 100%)'
                        : 'linear-gradient(180deg, #9d8b71 0%, #453326 100%)',
                      boxShadow: '0 8px 18px rgba(0,0,0,0.45)',
                    }}
                  />

                  {/* 3D Left & Right Angled Recessed Side Jambs */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-7 z-20"
                    style={{
                      background: isDark
                        ? 'linear-gradient(90deg, rgba(46,37,29,0.95) 0%, rgba(12,9,7,0.75) 100%)'
                        : 'linear-gradient(90deg, rgba(168,150,124,0.95) 0%, rgba(36,26,19,0.72) 100%)',
                      clipPath: 'polygon(0 0, 100% 18px, 100% calc(100% - 42px), 0 100%)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-7 z-20"
                    style={{
                      background: isDark
                        ? 'linear-gradient(270deg, rgba(46,37,29,0.95) 0%, rgba(12,9,7,0.75) 100%)'
                        : 'linear-gradient(270deg, rgba(168,150,124,0.95) 0%, rgba(36,26,19,0.72) 100%)',
                      clipPath: 'polygon(100% 0, 0 18px, 0 calc(100% - 42px), 100% 100%)',
                    }}
                  />

                  {/* 3D Perspective Shelf Floor Deck (Trapezoidal 3D Surface Shoes Rest On!) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 sm:h-16 z-10"
                    style={{
                      background: isDark
                        ? 'linear-gradient(180deg, #271f18 0%, #3d3126 100%)'
                        : 'linear-gradient(180deg, #8e7b60 0%, #ccbba1 100%)',
                      clipPath: 'polygon(24px 0%, calc(100% - 24px) 0%, 100% 100%, 0% 100%)',
                      boxShadow: 'inset 0 10px 18px rgba(0,0,0,0.45)',
                    }}
                  />

                  {/* 6-Slot Row: Sharp Triangle Overhead Beams (Color = Each Shoe!) + Shoes Standing On 3D Deck */}
                  <div className="relative z-20 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5 px-5 sm:px-9 pt-2 pb-4 items-end">
                    {rackShoes.map((shoe) => {
                      const beamColor = getShoeLightColor(shoe)
                      return (
                        <div
                          key={shoe.id}
                          className="group relative flex flex-col items-center pt-5"
                        >
                          {/* SINGLE FULL-SHOE TRIANGULAR SPOTLIGHT CONE: Color at top -> Luminous White wide wash heel-to-toe */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-2 -bottom-1 left-1/2 -translate-x-1/2 w-[114%] z-0 transition-opacity duration-300 opacity-90 group-hover:opacity-100"
                            style={{
                              clipPath: 'polygon(47% 0%, 53% 0%, 100% 100%, 0% 100%)',
                              background: `linear-gradient(180deg, ${beamColor}b5 0%, ${beamColor}70 28%, color-mix(in srgb, ${beamColor} 38%, rgba(255,255,255,0.5)) 60%, rgba(255,255,255,0.44) 88%, rgba(255,255,255,0.16) 100%)`,
                              filter: 'blur(3.5px)',
                            }}
                          />

                          {/* Audience & Purpose Tags (Studio Racks Only) */}
                          <div className="relative z-20 mb-1.5 flex items-center justify-center gap-1 flex-wrap">
                            <span className="rounded-full bg-black/55 backdrop-blur-sm border border-white/15 px-2 py-0.5 font-mono-tech text-[8px] font-semibold uppercase tracking-[0.1em] text-stone-100">
                              {shoe.audience}
                            </span>
                            <span className="rounded-full bg-white/15 backdrop-blur-sm border border-white/15 px-2 py-0.5 font-mono-tech text-[8px] font-semibold uppercase tracking-[0.1em] text-white">
                              {shoe.purpose}
                            </span>
                          </div>

                          {/* 3D Shoe Standing on 3D Shelf Deck with Living Motion */}
                          <motion.div
                            whileHover={{ y: -10, scale: 1.07, rotateZ: -3 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                            onClick={(e) => onSelectShoe(shoe, e.currentTarget)}
                            className="relative z-10 w-full aspect-[16/10] flex items-end justify-center cursor-pointer"
                          >
                            <motion.img
                              src={shoe.image}
                              alt={`${shoe.name} — ${shoe.tagline}`}
                              loading="lazy"
                              draggable={false}
                              animate={{ y: [0, -2.5, 0] }}
                              transition={{
                                duration: 3.6 + (rIdx % 3) * 0.4,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              }}
                              className="relative z-10 w-full max-w-[220px] h-auto object-contain drop-shadow-[0_14px_14px_rgba(0,0,0,0.72)]"
                            />
                            {/* Wide heel-to-toe luminous white light pool + grounded sole contact shadow on 3D deck */}
                            <div
                              className="pointer-events-none absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-[106%] h-4 rounded-[50%] blur-[5px] opacity-85"
                              style={{
                                background: `radial-gradient(ellipse, rgba(255,255,255,0.62) 0%, ${beamColor}40 48%, rgba(0,0,0,0) 78%)`,
                              }}
                            />
                            <div
                              className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 w-[82%] h-2.5 rounded-[50%] blur-[3px] opacity-65"
                              style={{
                                background: 'radial-gradient(ellipse, rgba(0,0,0,0.85) 0%, transparent 78%)',
                              }}
                            />
                          </motion.div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* THICK 3D FRONT FASCIA LEDGE + EMBEDDED BRUSHED BRASS NAMEPLATES */}
                <div
                  className="relative z-30 border-t px-5 sm:px-9 py-3"
                  style={{
                    borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(255,248,232,0.55)',
                    background: isDark
                      ? 'linear-gradient(180deg, #3c3024 0%, #241c15 70%, #17120d 100%)'
                      : 'linear-gradient(180deg, #dfd0b8 0%, #c1af93 72%, #a59275 100%)',
                    boxShadow: '0 14px 28px rgba(0,0,0,0.38)',
                  }}
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
                    {rackShoes.map((shoe) => {
                      const btnBg = isDark && shoe.id === 'obsidian' ? '#F4F4F7' : shoe.accent
                      const btnInk = isDark && shoe.id === 'obsidian' ? '#09090D' : '#FFFFFF'
                      return (
                        <div
                          key={`plaque-${shoe.id}`}
                          className="rounded-md border border-black/20 dark:border-white/10 px-2.5 py-1.5 flex items-center justify-between gap-1.5 shadow-inner"
                          style={{
                            background: isDark
                              ? 'linear-gradient(135deg, #2b231b 0%, #1b1611 100%)'
                              : 'linear-gradient(135deg, #cbb697 0%, #b59e7c 100%)',
                          }}
                        >
                          <div className="min-w-0">
                            <div className="font-heading text-[11px] font-bold leading-tight text-[#1a140e] dark:text-stone-100 truncate">
                              {shoe.name}
                            </div>
                            <div className="font-mono-tech text-[9.5px] font-semibold text-[#3c2f22] dark:text-stone-300">
                              {formatPrice(shoe.priceINR, currency)}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => onSelectShoe(shoe, e.currentTarget)}
                              aria-label={`View ${shoe.name}`}
                              title="Inspect from shelf"
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-black/15 dark:bg-white/12 text-[#1a140e] dark:text-white hover:bg-[#1a140e] hover:text-white dark:hover:bg-white dark:hover:text-[#1a140e] transition cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onAddToBag(shoe)}
                              aria-label={`Add ${shoe.name} to bag`}
                              title="Add to bag"
                              className="flex h-6 w-6 items-center justify-center rounded-full shadow transition hover:scale-110 cursor-pointer"
                              style={{ backgroundColor: btnBg, color: btnInk }}
                            >
                              <ShoppingBag className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
