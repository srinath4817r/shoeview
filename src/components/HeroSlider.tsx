import { useEffect, useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import { HERO_SHOES, type ShoeModel } from '../data/shoes'
import { formatPrice, type CurrencyCode } from '../utils/currency'

interface HeroSliderProps {
  currency: CurrencyCode
  onSelectShoe: (shoe: ShoeModel, originEl?: HTMLElement | null) => void
  onAddToBag: (shoe: ShoeModel) => void
}

const AUTO_MS = 4500

const HERO_VFX_MAP: Record<string, string> = {
  stryker: '/images/hero-vfx-stryker.jpg',
  cardinal: '/images/hero-vfx-cardinal.jpg',
  obsidian: '/images/hero-vfx-obsidian.jpg',
  jackdaw: '/images/hero-vfx-jackdaw.jpg',
  starling: '/images/hero-vfx-starling.jpg',
  voltx: '/images/hero-vfx-voltx.jpg',
}

// Deterministic particle layout so sparks/embers stay smooth across transitions
const EMBERS = [
  { left: '22%', bottom: '28%', size: 4, delay: 0.0, dur: 3.4, drift: 14 },
  { left: '31%', bottom: '24%', size: 3, delay: 0.7, dur: 4.1, drift: -18 },
  { left: '39%', bottom: '30%', size: 5, delay: 1.3, dur: 3.6, drift: 10 },
  { left: '46%', bottom: '26%', size: 3, delay: 0.4, dur: 4.4, drift: -12 },
  { left: '54%', bottom: '29%', size: 4, delay: 1.9, dur: 3.2, drift: 20 },
  { left: '61%', bottom: '25%', size: 3, delay: 1.1, dur: 4.0, drift: -15 },
  { left: '68%', bottom: '31%', size: 5, delay: 0.2, dur: 3.8, drift: 16 },
  { left: '74%', bottom: '27%', size: 3, delay: 2.2, dur: 4.3, drift: -10 },
  { left: '28%', bottom: '34%', size: 2.5, delay: 1.5, dur: 3.9, drift: 12 },
  { left: '50%', bottom: '32%', size: 3.5, delay: 0.9, dur: 4.5, drift: -16 },
  { left: '64%', bottom: '36%', size: 2.5, delay: 1.7, dur: 3.7, drift: 18 },
  { left: '78%', bottom: '33%', size: 3, delay: 0.5, dur: 4.2, drift: -14 },
]

export function HeroSlider({ currency, onSelectShoe, onAddToBag }: HeroSliderProps) {
  const [index, setIndex] = useState(0)
  const containerRef = useRef<HTMLElement>(null)

  const shoe = HERO_SHOES[index]

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 })
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 })

  const shoeRotateY = useTransform(smoothX, [-0.5, 0.5], [-16, 16])
  const shoeRotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10])
  const shoeShiftX = useTransform(smoothX, [-0.5, 0.5], [-20, 20])
  const shoeShiftY = useTransform(smoothY, [-0.5, 0.5], [-12, 12])
  const bgShiftX = useTransform(smoothX, [-0.5, 0.5], [14, -14])
  const bgShiftY = useTransform(smoothY, [-0.5, 0.5], [8, -8])

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return
      mouseX.set((e.clientX - rect.left) / rect.width - 0.5)
      mouseY.set((e.clientY - rect.top) / rect.height - 0.5)
    },
    [mouseX, mouseY],
  )

  const handlePointerLeave = useCallback(() => {
    mouseX.set(0)
    mouseY.set(0)
  }, [mouseX, mouseY])

  // Preload all 6 VFX backdrop images so transitions are instant with zero flash
  useEffect(() => {
    Object.values(HERO_VFX_MAP).forEach((src) => {
      const img = new Image()
      img.src = src
    })
  }, [])

  // Pure automatic progression — NO Upcoming popups, NO Pause buttons, NO Sliders
  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_SHOES.length)
    }, AUTO_MS)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section
      id="hero"
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-[96vh] w-full overflow-hidden flex flex-col justify-between pt-24 pb-8 text-white select-none bg-black"
    >
      {/* Dynamic Atmospheric Colorway Base Gradient */}
      <AnimatePresence mode="wait">
        <motion.div
          key={shoe.id + '-bg'}
          initial={{ opacity: 0.25, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 z-0"
          style={{ background: shoe.heroBg }}
        />
      </AnimatePresence>

      {/* Deep ambient edge vignette so photorealistic 3D VFX plates meld seamlessly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse 72% 76% at 68% 52%, transparent 0%, rgba(0,0,0,0.48) 70%, rgba(0,0,0,0.82) 100%)',
        }}
      />

      {/* Full-bleed photorealistic 3D VFX backdrops — all 6 mounted & GPU crossfaded for instant 60fps transitions */}
      <motion.div
        style={{ x: bgShiftX, y: bgShiftY }}
        className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[72%] z-[2] overflow-hidden"
      >
        <div
          className="relative w-full h-full"
          style={{
            WebkitMaskImage:
              'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.85) 22%, black 42%, black 92%, transparent 100%)',
            maskImage:
              'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.85) 22%, black 42%, black 92%, transparent 100%)',
          }}
        >
          {HERO_SHOES.map((item) => {
            const active = item.id === shoe.id
            return (
              <motion.img
                key={item.id + '-vfx-plate'}
                src={HERO_VFX_MAP[item.id] ?? HERO_VFX_MAP.stryker}
                alt=""
                draggable={false}
                animate={{
                  opacity: active ? 1 : 0,
                  scale: active ? 1.03 : 1.07,
                }}
                transition={{
                  opacity: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                  scale: { duration: 4.5, ease: 'easeOut' },
                }}
                className="absolute inset-0 w-full h-full object-cover object-center lg:object-[55%_55%] select-none pointer-events-none"
              />
            )
          })}
        </div>
      </motion.div>

      {/* Soft top/bottom atmospheric framing */}
      <div className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-black/70 via-transparent to-black/45" />

      {/* Main Stage */}
      <div className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-14 flex flex-col lg:grid lg:grid-cols-12 items-center justify-center gap-6 py-4">
        {/* Left: Headline + CTA */}
        <div className="lg:col-span-5 relative z-20 flex flex-col items-start text-left w-full">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-black/35 backdrop-blur-md px-3.5 py-1.5 mb-5">
            <motion.img
              key={shoe.id + '-mini'}
              src={shoe.image}
              alt=""
              draggable={false}
              animate={{ rotate: [-6, 5, -6], y: [0, -2, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              className="h-4 w-7 object-contain select-none"
            />
            <span className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-white/95">
              {shoe.name} — {shoe.tagline}
            </span>
          </div>

          <h1
            key={shoe.id + '-headline'}
            className="font-display uppercase leading-[0.88] tracking-[-0.01em] text-[clamp(3.6rem,8.8vw,7.8rem)] drop-shadow-[0_14px_40px_rgba(0,0,0,0.6)]"
          >
            <span className="block whitespace-nowrap">{shoe.headline[0]}</span>
            <span className="flex flex-wrap items-baseline gap-x-4">
              <span className="whitespace-nowrap">{shoe.headline[1]}</span>
              <span className="whitespace-nowrap" style={{ color: shoe.glow }}>
                {shoe.headline[2]}
              </span>
            </span>
          </h1>

          <p className="mt-5 max-w-md text-sm sm:text-base text-white/80 leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
            {shoe.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5 sm:gap-4">
            <button
              onClick={(e) => onSelectShoe(shoe, e.currentTarget)}
              className="group inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 font-heading text-sm font-bold uppercase tracking-[0.06em] text-black shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-all duration-200 hover:scale-[1.04] active:scale-[0.98] cursor-pointer"
              style={{ backgroundColor: shoe.glow }}
            >
              <span>Inspect {shoe.name}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => onAddToBag(shoe)}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 backdrop-blur-md px-5 py-3.5 font-heading text-xs sm:text-sm font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-white hover:text-black cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add To Bag</span>
            </button>

            <div className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]">
              {formatPrice(shoe.priceINR, currency)}
            </div>
          </div>
        </div>

        {/* Right: Live Animated Energy Haze + Rising Embers + 3D Floating Sneaker above the real 3D metallic podium */}
        <div className="lg:col-span-7 relative w-full flex flex-col items-center justify-center min-h-[340px] sm:min-h-[460px] lg:min-h-[560px] perspective-1400">
          {/* Live Background Animation 1: Pulsing Color Energy Aura */}
          <motion.div
            animate={{ scale: [0.95, 1.15, 0.95], opacity: [0.22, 0.42, 0.22] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-x-10 inset-y-8 rounded-full blur-3xl z-[1] mix-blend-screen"
            style={{
              background: `radial-gradient(circle at 52% 48%, ${shoe.glow}66 0%, ${shoe.glow}1a 45%, transparent 72%)`,
            }}
          />

          {/* Live Background Animation 2: Subtle Rotating Light Sheen */}
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute w-[420px] h-[420px] sm:w-[540px] sm:h-[540px] rounded-full opacity-[0.14] mix-blend-screen blur-2xl z-[2]"
            style={{
              background: `conic-gradient(from 0deg, transparent 0deg, ${shoe.glow} 55deg, transparent 120deg, transparent 220deg, ${shoe.glow}88 260deg, transparent 360deg)`,
            }}
          />

          {/* Live Background Animation 3: Floating Rising Embers / Energy Sparks */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[4] overflow-hidden">
            {EMBERS.map((e, i) => (
              <motion.span
                key={`${shoe.id}-ember-${i}`}
                initial={{ opacity: 0, y: 0, x: 0, scale: 0.6 }}
                animate={{
                  opacity: [0, 0.95, 0.6, 0],
                  y: [-10, -170],
                  x: [0, e.drift],
                  scale: [0.7, 1.15, 0.4],
                }}
                transition={{
                  duration: e.dur,
                  delay: e.delay,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                className="absolute rounded-full"
                style={{
                  left: e.left,
                  bottom: e.bottom,
                  width: e.size,
                  height: e.size,
                  backgroundColor: shoe.glow,
                  boxShadow: `0 0 10px 2px ${shoe.glow}cc`,
                }}
              />
            ))}
          </div>

          {/* 3D Floating Sneaker hovering cleanly above the photorealistic 3D LED podium */}
          <AnimatePresence mode="wait">
            <motion.div
              key={shoe.id + '-shoe'}
              initial={{ opacity: 0, y: 42, rotate: -6, scale: 0.88 }}
              animate={{ opacity: 1, y: -18, rotate: -13, scale: 1 }}
              exit={{ opacity: 0, y: -42, rotate: -20, scale: 0.88 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              style={{
                rotateY: shoeRotateY,
                rotateX: shoeRotateX,
                x: shoeShiftX,
                y: shoeShiftY,
                transformStyle: 'preserve-3d',
              }}
              onClick={(e) => onSelectShoe(shoe, e.currentTarget)}
              className="relative z-10 w-[86%] sm:w-[78%] max-w-[560px] cursor-pointer -mt-8 sm:-mt-14"
            >
              <motion.img
                src={shoe.image}
                alt={`${shoe.name} — ${shoe.tagline}`}
                draggable={false}
                animate={{ y: [0, -12, 0], rotateZ: [-1, 1.8, -1], rotateY: [-4, 4, -4] }}
                transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
                className="w-full h-auto object-contain sv-shoe-hero select-none"
              />
            </motion.div>
          </AnimatePresence>

          {/* Soft Grounded Contact Reflection on top of the real 3D metallic podium plate */}
          <motion.div
            animate={{ scaleX: [0.92, 1.06, 0.92], opacity: [0.42, 0.65, 0.42] }}
            transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none relative z-[6] -mt-2 sm:-mt-3 w-[230px] sm:w-[330px] h-6 rounded-[50%] blur-md"
            style={{
              background: `radial-gradient(ellipse, ${shoe.glow}66 0%, rgba(0,0,0,0.8) 65%, transparent 100%)`,
            }}
          />
        </div>
      </div>

      {/* Bottom Minimal Metadata Only (01 / 06 | SV-STR-001) */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto px-5 sm:px-10 lg:px-14 pt-2 flex items-center justify-between gap-4 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-white/65">
        <span>
          {String(index + 1).padStart(2, '0')} / {String(HERO_SHOES.length).padStart(2, '0')}
        </span>
        <div className="flex items-center gap-3">
          <span>{shoe.weightGrams}g</span>
          <span className="h-3 w-px bg-white/20" />
          <span>{shoe.dropMm}mm Drop</span>
          <span className="h-3 w-px bg-white/20" />
          <span>{shoe.sku}</span>
        </div>
      </div>
    </section>
  )
}
