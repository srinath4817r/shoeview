import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface PreloaderProps {
  theme: 'light' | 'dark'
  onComplete: () => void
}

/**
 * Pure Text Liquid-Fill Preloader:
 * Displays only the `SHOESVIEW` display wordmark filling smoothly from bottom to top
 * with animated undulating SVG liquid waves — zero logos, zero shoe images, zero extra UI.
 */
export function Preloader({ theme, onComplete }: PreloaderProps) {
  const [fillPct, setFillPct] = useState(0)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const start = performance.now()
    const duration = 1550
    let raf = 0

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 2.05)
      setFillPct(eased * 100)
      if (t < 1) {
        raf = requestAnimationFrame(step)
      }
    }
    raf = requestAnimationFrame(step)

    const tExit = window.setTimeout(() => setExiting(true), 1720)
    const tDone = window.setTimeout(() => onComplete(), 2140)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(tExit)
      window.clearTimeout(tDone)
    }
  }, [onComplete])

  const isDark = theme === 'dark'
  const baseOutline = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(15,13,12,0.18)'
  // Text sits roughly between y=42 and y=156 in the 820x200 viewBox
  const waveY = 166 - (fillPct / 100) * 138

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className={`fixed inset-0 z-[100] flex items-center justify-center px-6 select-none ${
            isDark ? 'bg-[#07070b]' : 'bg-[#fafafa]'
          }`}
        >
          <div className="w-full max-w-[760px]">
            <svg
              viewBox="0 0 820 200"
              className="w-full h-auto overflow-visible"
              role="img"
              aria-label="SHOESVIEW loading"
            >
              <defs>
                <linearGradient id="sv-liquid-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FF2A5F" />
                  <stop offset="55%" stopColor="#FF5F3D" />
                  <stop offset="100%" stopColor={isDark ? '#FFFFFF' : '#0F0D0C'} />
                </linearGradient>

                <linearGradient id="sv-liquid-back" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FF2A5F" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#FF7A18" stopOpacity="0.45" />
                </linearGradient>

                <clipPath id="sv-text-clip">
                  <text
                    x="410"
                    y="148"
                    textAnchor="middle"
                    fontFamily="Anton, Impact, Arial Black, sans-serif"
                    fontSize="144"
                    letterSpacing="4"
                  >
                    SHOESVIEW
                  </text>
                </clipPath>
              </defs>

              {/* Hollow Outline Base Text */}
              <text
                x="410"
                y="148"
                textAnchor="middle"
                fontFamily="Anton, Impact, Arial Black, sans-serif"
                fontSize="144"
                letterSpacing="4"
                fill="none"
                stroke={baseOutline}
                strokeWidth="2"
              >
                SHOESVIEW
              </text>

              {/* Animated Liquid Wave Fill Inside Text Letterforms */}
              <g clipPath="url(#sv-text-clip)">
                {/* Back translucent wave */}
                <g transform={`translate(0, ${waveY - 6})`}>
                  <motion.path
                    d="M -200 12 Q -100 -10 0 12 T 200 12 T 400 12 T 600 12 T 800 12 T 1000 12 T 1200 12 V 260 H -200 Z"
                    fill="url(#sv-liquid-back)"
                    animate={{ x: [0, -200] }}
                    transition={{ duration: 1.9, repeat: Infinity, ease: 'linear' }}
                  />
                </g>

                {/* Primary rich liquid wave */}
                <g transform={`translate(0, ${waveY})`}>
                  <motion.path
                    d="M -200 10 Q -100 -12 0 10 T 200 10 T 400 10 T 600 10 T 800 10 T 1000 10 T 1200 10 V 260 H -200 Z"
                    fill="url(#sv-liquid-grad)"
                    animate={{ x: [-200, 0] }}
                    transition={{ duration: 1.35, repeat: Infinity, ease: 'linear' }}
                  />
                </g>
              </g>
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
