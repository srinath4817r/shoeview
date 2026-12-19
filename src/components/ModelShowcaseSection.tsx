import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, ShoppingBag, Eye } from 'lucide-react'
import { SHOWCASE_SHOES, type ShoeModel } from '../data/shoes'
import { formatPrice, type CurrencyCode } from '../utils/currency'

interface ModelShowcaseSectionProps {
  currency: CurrencyCode
  theme: 'light' | 'dark'
  onSelectShoe: (shoe: ShoeModel, originEl?: HTMLElement | null) => void
  onAddToBag: (shoe: ShoeModel, size: number) => void
}

/**
 * Instant-Response 3D Rolling-Orbit Showcase:
 * - Shoe enters IMMEDIATELY in sync with the Domino Drop title (no mode="wait" delay!)
 * - Clean top-down matching-color spotlight cone onto the shoe + subtle floor spotlight disc
 * - Side shoes clear to left/right of text, rolling smoothly when clicked
 * - Obsidian uses bright white/silver typography in Dark Mode
 * - Animated miniature shoe icon in header (dots removed)
 */
export function ModelShowcaseSection({
  currency,
  theme,
  onSelectShoe,
  onAddToBag,
}: ModelShowcaseSectionProps) {
  const [activeIndex, setActiveIndex] = useState(3) // Jackdaw
  const [size, setSize] = useState(9)
  const [pulseKey, setPulseKey] = useState(0)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [lifting, setLifting] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const stageRef = useRef<HTMLDivElement>(null)

  const isDark = theme === 'dark'
  const count = SHOWCASE_SHOES.length
  const active = SHOWCASE_SHOES[activeIndex]
  const getRelIndex = (offset: number) => (activeIndex + offset + count) % count

  const isObsidian = active.id === 'obsidian'
  const displayColor = isDark && isObsidian ? '#F4F4F7' : active.accent
  const spotlightColor = isDark && isObsidian ? '#E2E8F0' : active.glow
  const btnBgColor = isDark && isObsidian ? '#F4F4F7' : active.accent
  const btnTextColor = isDark && isObsidian ? '#09090D' : '#FFFFFF'

  const rotateTo = (nextIdx: number) => {
    const dir = nextIdx >= activeIndex ? 1 : -1
    setDirection(dir)
    setActiveIndex(((nextIdx % count) + count) % count)
    setPulseKey((k) => k + 1)
  }

  const handleUpwardAdd = (chosenSize: number) => {
    setSize(chosenSize)
    if (lifting) return
    setLifting(true)
    onAddToBag(active, chosenSize)
    window.setTimeout(() => setLifting(false), 480)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: ny * -6, y: nx * 12 })
  }

  const extrusionShadow =
    isDark && isObsidian
      ? '1px 1px 0 #71717a, 2px 2px 0 #52525b, 3px 3px 0 #3f3f46, 6px 14px 28px rgba(0,0,0,0.55)'
      : [
          `1px 1px 0 color-mix(in srgb, ${displayColor} 65%, #000)`,
          `2px 2px 0 color-mix(in srgb, ${displayColor} 60%, #000)`,
          `3px 3px 0 color-mix(in srgb, ${displayColor} 55%, #000)`,
          `4px 4px 0 color-mix(in srgb, ${displayColor} 50%, #000)`,
          `6px 12px 24px rgba(0,0,0,0.2)`,
        ].join(', ')

  const letters = active.name.toUpperCase().split('')
  const prevShoe = SHOWCASE_SHOES[getRelIndex(-1)]
  const nextShoe = SHOWCASE_SHOES[getRelIndex(1)]

  return (
    <section
      id="models"
      className="relative w-full bg-white dark:bg-[#07070b] text-[#0f0d0c] dark:text-[#f4f4f7] overflow-hidden border-t border-zinc-100 dark:border-white/10 py-20 sm:py-24 scroll-mt-20 transition-colors duration-300"
    >
      {/* Top-Down Spotlight Cone Matching Active Shoe Color */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[82%] transition-all duration-500"
        style={{
          background: `radial-gradient(ellipse 38% 66% at 50% 18%, ${spotlightColor}33 0%, ${displayColor}14 45%, transparent 76%)`,
        }}
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14">
        {/* Header Bar with Animated Mini Shoe Icon (Zero Dots!) */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <motion.img
              key={active.id + '-hdr'}
              src={active.image}
              alt=""
              initial={{ rotate: -14, scale: 0.75 }}
              animate={{ rotate: [-4, 4, -4], scale: 1 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="h-5 w-9 object-contain"
            />
            <span className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
              Lineup {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <span className="hidden sm:inline h-3 w-px bg-zinc-300 dark:bg-white/20" />
            <span className="hidden sm:inline font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-400">
              {active.upperMaterial}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => rotateTo(activeIndex - 1)}
              aria-label="Previous model"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-[#0f0d0c] hover:text-white dark:hover:bg-white dark:hover:text-[#0f0d0c] transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => rotateTo(activeIndex + 1)}
              aria-label="Next model"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-[#0f0d0c] hover:text-white dark:hover:bg-white dark:hover:text-[#0f0d0c] transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3D Rolling Orbit Stage */}
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          className="relative flex items-center justify-center min-h-[390px] sm:min-h-[470px] lg:min-h-[520px] perspective-1400 select-none"
        >
          {/* GIANT BACKGROUND MODEL NAME — Domino Drop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-4 sm:top-6 bottom-24 flex items-center justify-center z-0 overflow-hidden"
          >
            <span
              key={`${active.id}-${pulseKey}`}
              className="font-display uppercase whitespace-nowrap leading-[0.82] tracking-[-0.015em] text-[clamp(4.8rem,18vw,16.5rem)] inline-flex"
              style={{ color: displayColor, textShadow: extrusionShadow }}
            >
              {letters.map((ch, i) => (
                <motion.span
                  key={i}
                  className="inline-block"
                  initial={{ y: -84, rotateZ: -12, opacity: 0 }}
                  animate={{ y: 0, rotateZ: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 210, damping: 16, delay: i * 0.032 }}
                >
                  {ch}
                </motion.span>
              ))}
            </span>
          </div>

          {/* LEFT SIDE SHOE (Living subtle float!) */}
          <motion.button
            key={`side-left-${prevShoe.id}`}
            onClick={() => rotateTo(activeIndex - 1)}
            aria-label={`Roll ${prevShoe.name} to center`}
            initial={{ opacity: 0, x: -240, rotate: -14, scale: 0.78 }}
            animate={{ opacity: 0.88, x: 0, rotate: -8, scale: 1 }}
            whileHover={{ scale: 1.09, y: -8, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 190, damping: 20 }}
            className="hidden lg:flex absolute left-0 xl:left-4 bottom-12 z-20 flex-col items-center w-44 xl:w-52 cursor-pointer group"
          >
            <motion.img
              src={prevShoe.image}
              alt={prevShoe.name}
              draggable={false}
              animate={{ y: [0, -6, 0], rotate: [-1, 1.5, -1] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              className="w-full h-auto object-contain sv-shoe-img"
            />
            <span className="mt-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-400 group-hover:text-[#0f0d0c] dark:group-hover:text-white transition">
              ← {prevShoe.name}
            </span>
          </motion.button>

          {/* RIGHT SIDE SHOE (Living subtle float!) */}
          <motion.button
            key={`side-right-${nextShoe.id}`}
            onClick={() => rotateTo(activeIndex + 1)}
            aria-label={`Roll ${nextShoe.name} to center`}
            initial={{ opacity: 0, x: 240, rotate: 14, scale: 0.78 }}
            animate={{ opacity: 0.88, x: 0, rotate: 8, scale: 1 }}
            whileHover={{ scale: 1.09, y: -8, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 190, damping: 20 }}
            className="hidden lg:flex absolute right-0 xl:right-4 bottom-12 z-20 flex-col items-center w-44 xl:w-52 cursor-pointer group"
          >
            <motion.img
              src={nextShoe.image}
              alt={nextShoe.name}
              draggable={false}
              animate={{ y: [0, -6, 0], rotate: [1, -1.5, 1] }}
              transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              className="w-full h-auto object-contain sv-shoe-img"
            />
            <span className="mt-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-400 group-hover:text-[#0f0d0c] dark:group-hover:text-white transition">
              {nextShoe.name} →
            </span>
          </motion.button>

          {/* CENTER SHOE — Simultaneous Entrance + Living 3D Float */}
          <div className="relative z-20 flex flex-col items-center justify-end w-full max-w-[520px] pt-20 sm:pt-24">
            <AnimatePresence initial={false}>
              <motion.div
                key={active.id + '-center'}
                initial={{
                  opacity: 0,
                  x: direction * 180,
                  y: 28,
                  rotate: direction * 14,
                  scale: 0.76,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  y: lifting ? -52 : 16,
                  rotate: lifting ? -10 : -2,
                  scale: lifting ? 0.94 : 1,
                  rotateY: tilt.y,
                  rotateX: tilt.x,
                }}
                exit={{
                  opacity: 0,
                  x: -direction * 180,
                  y: 20,
                  rotate: -direction * 14,
                  scale: 0.74,
                  position: 'absolute',
                }}
                transition={{ type: 'spring', stiffness: 240, damping: 22 }}
                onClick={(e) => onSelectShoe(active, e.currentTarget)}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative z-20 w-[82%] sm:w-[88%] cursor-pointer"
              >
                <motion.img
                  src={active.image}
                  alt={`${active.name} — ${active.tagline}`}
                  draggable={false}
                  animate={{ y: [0, -8, 0], rotateZ: [-0.8, 1.4, -0.8] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-full h-auto object-contain sv-shoe-img"
                />
              </motion.div>
            </AnimatePresence>

            {/* Clean Flat Color Spotlight Oval Under Shoe */}
            <div
              className="mt-1 w-[260px] sm:w-[370px] h-10 sm:h-12 rounded-[50%] transition-all duration-400 pointer-events-none"
              style={{
                background: `radial-gradient(ellipse at 50% 45%, ${spotlightColor} 0%, ${displayColor}85 52%, transparent 82%)`,
                opacity: isDark ? 0.72 : 0.38,
                filter: 'blur(2px)',
              }}
            />
          </div>
        </div>

        {/* Bottom Control Bar */}
        <div className="mt-4 flex flex-col lg:flex-row items-center lg:items-end justify-between gap-6 pt-5 border-t border-zinc-100 dark:border-white/10">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
            <div>
              <div className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">
                {formatPrice(active.priceINR, currency)}
              </div>
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                {active.name} — {active.tagline}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {active.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => handleUpwardAdd(s)}
                  className={`h-9 w-9 rounded-full font-mono-tech text-xs font-bold border transition hover:scale-105 cursor-pointer ${
                    size === s
                      ? 'bg-[#0f0d0c] dark:bg-white text-white dark:text-[#0f0d0c] border-transparent'
                      : 'bg-white dark:bg-white/5 border-zinc-200 dark:border-white/15 hover:border-zinc-900 dark:hover:border-white'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={(e) => onSelectShoe(active, e.currentTarget)}
              className="inline-flex items-center gap-2 rounded-full border border-zinc-300 dark:border-white/20 px-5 py-3 font-heading text-xs font-bold uppercase tracking-[0.08em] hover:border-[#0f0d0c] dark:hover:border-white transition cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Specs</span>
            </button>
            <button
              onClick={() => handleUpwardAdd(size)}
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-heading text-xs font-bold uppercase tracking-[0.08em] shadow-lg transition hover:scale-[1.04] active:scale-[0.97] cursor-pointer"
              style={{ backgroundColor: btnBgColor, color: btnTextColor }}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add To Bag / UK {size}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
