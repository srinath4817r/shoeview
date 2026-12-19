import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause } from 'lucide-react'
import { CORE_SHOES, type ShoeModel } from '../data/shoes'

const WALK_WORDS = ['W', 'A', 'L', 'K', ' ', 'I', 'T', ' ', 'O', 'F', 'F']
const WALK_PAIRS = CORE_SHOES.slice(0, 8)

interface WalkSectionProps {
  theme: 'light' | 'dark'
}

interface FootPose {
  /** Local horizontal stride offset in % of track width */
  offsetX: number
  /** Vertical lift in px (0 = firmly planted on floor) */
  y: number
  /** Pitch in degrees (- = heel strike toe up, + = toe-off heel up) */
  rot: number
  /** Transform-origin X% for realistic heel / toe pivots */
  originX: number
  /** Ground contact shadow scale (1 = planted, <1 = lifted) */
  shadowScale: number
  /** Ground contact shadow opacity */
  shadowOpacity: number
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function easeInOutSine(t: number) {
  return -(Math.cos(Math.PI * t) - 1) / 2
}

/**
 * Biomechanical human walking gait solver (phase u in [0, 1)):
 * - 0.00 -> 0.14 : Heel strike rolling smoothly onto flat foot (pivots around heel)
 * - 0.14 -> 0.44 : Mid-stance flat glide locked firmly on the studio floor (y = 0)
 * - 0.44 -> 0.60 : Toe-off heel peel (pivots around ball/toe)
 * - 0.60 -> 1.00 : Low, silky forward swing gliding into next heel strike (NO half-moon hop!)
 */
function sampleFootGait(uRaw: number, strideHalfPct: number): FootPose {
  const u = ((uRaw % 1) + 1) % 1

  if (u < 0.6) {
    // Planted stance phase: glides steadily backward relative to body center
    const stanceT = u / 0.6
    const offsetX = strideHalfPct * (1 - 2 * stanceT)

    if (u < 0.14) {
      const k = smoothstep(0, 0.14, u)
      return {
        offsetX,
        y: 0,
        rot: -11 * (1 - k),
        originX: 18,
        shadowScale: 0.9 + 0.1 * k,
        shadowOpacity: 0.72 + 0.24 * k,
      }
    }

    if (u < 0.44) {
      return {
        offsetX,
        y: 0,
        rot: 0,
        originX: 50,
        shadowScale: 1,
        shadowOpacity: 0.96,
      }
    }

    // Heel peel / toe-off (0.44 -> 0.60)
    const k = smoothstep(0.44, 0.6, u)
    return {
      offsetX,
      y: -1.5 * k,
      rot: 15 * k,
      originX: 80,
      shadowScale: 1 - 0.14 * k,
      shadowOpacity: 0.96 - 0.26 * k,
    }
  }

  // Swing phase (0.60 -> 1.00): smooth forward glide with low elongated arc
  const swingT = (u - 0.6) / 0.4
  const forwardT = easeInOutSine(swingT)
  const offsetX = strideHalfPct * (-1 + 2 * forwardT)

  // Asymmetric low teardrop clearance: rises early after toe-off, skims down into heel strike
  const liftEnv = Math.sin(Math.pow(swingT, 0.82) * Math.PI)
  const y = -1.5 * (1 - swingT) - liftEnv * 14

  // Smooth continuous pitch rotation from +15° (toe-off) -> 0° (mid-swing) -> -11° (heel strike)
  let rot: number
  if (swingT < 0.5) {
    rot = 15 * (1 - smoothstep(0, 0.5, swingT))
  } else {
    rot = -11 * smoothstep(0.5, 1, swingT)
  }

  const originX = 80 - 62 * swingT
  return {
    offsetX,
    y,
    rot,
    originX,
    shadowScale: 0.86 - 0.16 * liftEnv,
    shadowOpacity: 0.7 - 0.34 * liftEnv,
  }
}

/**
 * Silky 60fps Autonomous Walking Section (Zero Half-Moon Hop!):
 * - Direct GPU transform updates via refs (zero React re-render overhead per frame)
 * - Authentic heel-strike -> flat stance -> toe-off -> low forward swing gait
 * - Grounded dynamic contact shadows under each sneaker
 * - Smooth "WALK IT OFF" letter fill synced to the walking pair (Obsidian renders white in Dark Mode)
 */
export function WalkSection({ theme }: WalkSectionProps) {
  const [shoeIndex, setShoeIndex] = useState(1) // Cardinal
  const [pickerOpen, setPickerOpen] = useState(false)
  const [walking, setWalking] = useState(true)

  const progressRef = useRef(0.18)
  const leftShoeRef = useRef<HTMLDivElement>(null)
  const rightShoeRef = useRef<HTMLDivElement>(null)
  const leftShadowRef = useRef<HTMLDivElement>(null)
  const rightShadowRef = useRef<HTMLDivElement>(null)
  const letterFillRefs = useRef<(HTMLSpanElement | null)[]>([])

  const shoe: ShoeModel = WALK_PAIRS[shoeIndex]
  const isDark = theme === 'dark'
  const paintColor = isDark && shoe.id === 'obsidian' ? '#F4F4F7' : shoe.accent

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const SPEED = 0.088 // Calm natural studio runway walk pace
    const CYCLES_PER_PASS = 4.6 // Natural stride count across stage
    const STRIDE_HALF_PCT = 4.4

    const applyFrame = (p: number) => {
      // Soft edge opacity so wrap-around feels seamless
      const edgeFade =
        p < 0.06 ? smoothstep(0, 0.06, p) : p > 0.94 ? smoothstep(1, 0.94, p) : 1

      const xBase = 4 + p * 92 // 4% -> 96%
      const phase = p * CYCLES_PER_PASS

      const leftPose = sampleFootGait(phase, STRIDE_HALF_PCT)
      const rightPose = sampleFootGait(phase + 0.5, STRIDE_HALF_PCT)

      const leftX = xBase + leftPose.offsetX
      const rightX = xBase + rightPose.offsetX

      if (leftShoeRef.current) {
        leftShoeRef.current.style.left = `${leftX}%`
        leftShoeRef.current.style.opacity = `${0.95 * edgeFade}`
        leftShoeRef.current.style.transformOrigin = `${leftPose.originX}% 90%`
        leftShoeRef.current.style.transform = `translate(-50%, ${leftPose.y}px) rotate(${leftPose.rot}deg)`
      }
      if (rightShoeRef.current) {
        rightShoeRef.current.style.left = `${rightX}%`
        rightShoeRef.current.style.opacity = `${edgeFade}`
        rightShoeRef.current.style.transformOrigin = `${rightPose.originX}% 90%`
        rightShoeRef.current.style.transform = `translate(-50%, ${rightPose.y}px) rotate(${rightPose.rot}deg)`
      }

      if (leftShadowRef.current) {
        leftShadowRef.current.style.left = `${leftX}%`
        leftShadowRef.current.style.opacity = `${leftPose.shadowOpacity * edgeFade}`
        leftShadowRef.current.style.transform = `translateX(-50%) scaleX(${leftPose.shadowScale})`
      }
      if (rightShadowRef.current) {
        rightShadowRef.current.style.left = `${rightX}%`
        rightShadowRef.current.style.opacity = `${rightPose.shadowOpacity * edgeFade}`
        rightShadowRef.current.style.transform = `translateX(-50%) scaleX(${rightPose.shadowScale})`
      }

      const paintReach = xBase + 3.5
      for (let i = 0; i < WALK_WORDS.length; i++) {
        const el = letterFillRefs.current[i]
        if (!el) continue
        const letterCenterPct = ((i + 0.5) / WALK_WORDS.length) * 100
        const fillRatio = Math.max(0, Math.min(1, (paintReach - (letterCenterPct - 6)) / 11))
        el.style.clipPath = `inset(${(1 - fillRatio) * 100}% 0 0 0)`
      }
    }

    // Paint initial frame immediately
    applyFrame(progressRef.current)

    if (!walking) return

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      progressRef.current += dt * SPEED
      if (progressRef.current >= 1) {
        progressRef.current = 0
      }
      applyFrame(progressRef.current)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [walking, shoeIndex, paintColor])

  return (
    <section
      id="walk"
      className="relative w-full bg-white dark:bg-[#07070b] text-[#0f0d0c] dark:text-[#f4f4f7] overflow-hidden border-t border-zinc-100 dark:border-white/10 py-20 sm:py-28 scroll-mt-20 transition-colors duration-300"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14">
        {/* Top Row */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <span className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400">
            Autonomous Walk · {shoe.name}
          </span>

          <button
            onClick={() => setWalking((w) => !w)}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-white/15 bg-white dark:bg-white/5 px-4 py-2 font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] hover:border-[#0f0d0c] dark:hover:border-white transition cursor-pointer"
          >
            {walking ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
            <span>{walking ? 'Pause Walk' : 'Walk'}</span>
          </button>
        </div>

        {/* Walk Stage (Silky Direct-Ref 60fps Biomechanical Stride) */}
        <div className="relative w-full min-h-[290px] sm:min-h-[390px] lg:min-h-[440px] flex flex-col justify-center select-none">
          {/* OVERSIZED 3D "WALK IT OFF" LETTERS */}
          <div
            aria-hidden="true"
            className="relative z-10 w-full flex items-center justify-center px-2 overflow-hidden"
          >
            <div className="font-display uppercase whitespace-nowrap leading-[0.86] tracking-[-0.015em] text-[clamp(3.8rem,15.5vw,14.5rem)] flex items-center">
              {WALK_WORDS.map((ch, i) => {
                if (ch === ' ') return <span key={i} className="w-[0.22em]" />

                return (
                  <span key={i} className="relative inline-block">
                    <span
                      className="text-zinc-200 dark:text-zinc-800/90"
                      style={{
                        textShadow:
                          '2px 2px 0 rgba(0,0,0,0.08), 4px 4px 0 rgba(0,0,0,0.06), 6px 10px 20px rgba(0,0,0,0.1)',
                      }}
                    >
                      {ch}
                    </span>

                    <span
                      ref={(el) => {
                        letterFillRefs.current[i] = el
                      }}
                      className="absolute inset-0 overflow-hidden will-change-[clip-path]"
                      style={{
                        color: paintColor,
                        clipPath: 'inset(100% 0 0 0)',
                        textShadow: `2px 2px 0 color-mix(in srgb, ${paintColor} 65%, #000), 4px 4px 0 color-mix(in srgb, ${paintColor} 55%, #000)`,
                      }}
                    >
                      {ch}
                    </span>
                  </span>
                )
              })}
            </div>
          </div>

          {/* GROUNDED BIOMECHANICAL WALKING PAIR + DYNAMIC FLOOR SHADOWS */}
          <div className="relative z-20 -mt-12 sm:-mt-20 w-full h-[145px] sm:h-[195px]">
            {/* Left Floor Contact Shadow */}
            <div
              ref={leftShadowRef}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-5 sm:bottom-6 w-28 sm:w-44 h-3.5 rounded-[50%] blur-[6px] bg-black/35 dark:bg-black/75 will-change-transform z-10"
            />
            {/* Right Floor Contact Shadow */}
            <div
              ref={rightShadowRef}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 sm:bottom-1.5 w-28 sm:w-44 h-4 rounded-[50%] blur-[6px] bg-black/45 dark:bg-black/85 will-change-transform z-20"
            />

            {/* Left Shoe (Back Depth) */}
            <div
              ref={leftShoeRef}
              className="absolute bottom-6 sm:bottom-7 z-20 pointer-events-none will-change-transform"
            >
              <img
                src={shoe.image}
                alt={`${shoe.name} left foot`}
                draggable={false}
                className="w-36 sm:w-52 md:w-64 h-auto object-contain sv-shoe-img"
              />
            </div>

            {/* Right Shoe (Front Depth) */}
            <div
              ref={rightShoeRef}
              className="absolute bottom-2 sm:bottom-2.5 z-30 pointer-events-none will-change-transform"
            >
              <img
                src={shoe.image}
                alt={`${shoe.name} right foot`}
                draggable={false}
                className="w-36 sm:w-52 md:w-64 h-auto object-contain sv-shoe-img"
              />
            </div>
          </div>
        </div>

        {/* Bottom Caption + "Pick another pair" */}
        <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 pt-4 border-t border-zinc-100 dark:border-white/10">
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            Nobody in them yet. Natural heel-strike, mid-stance, and toe-off stride across the studio floor.
          </p>

          <div className="relative flex flex-col items-end gap-2">
            <button
              onClick={() => setPickerOpen((v) => !v)}
              className="rounded-full border border-zinc-300 dark:border-white/20 bg-white dark:bg-white/5 px-5 py-2.5 font-heading text-xs font-bold uppercase tracking-[0.06em] hover:border-[#0f0d0c] dark:hover:border-white transition cursor-pointer"
            >
              Pick another pair
            </button>

            <AnimatePresence>
              {pickerOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  className="flex items-center gap-1.5 flex-wrap justify-end rounded-2xl border border-zinc-200 dark:border-white/15 bg-white dark:bg-[#111119] p-2 shadow-xl"
                >
                  {WALK_PAIRS.map((pair, idx) => {
                    const active = idx === shoeIndex
                    return (
                      <button
                        key={pair.id}
                        onClick={() => {
                          setShoeIndex(idx)
                          setPickerOpen(false)
                        }}
                        className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 border transition cursor-pointer ${
                          active
                            ? 'bg-[#0f0d0c] dark:bg-white text-white dark:text-[#0f0d0c] border-transparent'
                            : 'bg-zinc-50 dark:bg-white/5 border-zinc-200 dark:border-white/10 hover:border-zinc-500'
                        }`}
                      >
                        <img
                          src={pair.image}
                          alt={pair.name}
                          draggable={false}
                          className="h-5 w-8 object-contain"
                        />
                        <span className="font-heading text-[10px] font-bold uppercase hidden sm:inline">
                          {pair.name}
                        </span>
                      </button>
                    )
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
