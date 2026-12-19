import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ShoppingBag, Scale, Ruler, ShieldCheck } from 'lucide-react'
import type { ShoeModel } from '../data/shoes'
import { formatPrice, type CurrencyCode } from '../utils/currency'

export interface ModalOriginRect {
  x: number
  y: number
}

interface ProductPreviewModalProps {
  shoe: ShoeModel | null
  origin: ModalOriginRect | null
  theme: 'light' | 'dark'
  currency: CurrencyCode
  onClose: () => void
  onAddToBag: (shoe: ShoeModel, size: number) => void
}

/**
 * 4-Corner Directional Triangular Spotlight Modal:
 * - Zero background watermark text
 * - 4 crisp volumetric triangular light beams project inward from all 4 corners
 *   (Top-Left, Top-Right, Bottom-Left, Bottom-Right) intersecting on the shoe
 * - Colors match the active shoe (black/Obsidian inverts to crisp white in Dark Mode)
 */
export function ProductPreviewModal({
  shoe,
  origin,
  theme,
  currency,
  onClose,
  onAddToBag,
}: ProductPreviewModalProps) {
  const [size, setSize] = useState(9)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (!shoe) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shoe, onClose])

  const startOffsetX =
    origin && typeof window !== 'undefined' ? origin.x - window.innerWidth / 2 : 0
  const startOffsetY =
    origin && typeof window !== 'undefined' ? origin.y - window.innerHeight / 2 : 28

  const isDark = theme === 'dark'
  const isObsidian = shoe?.id === 'obsidian'
  const beamColor = isObsidian
    ? isDark
      ? '#F4F4F7'
      : '#3F3F46'
    : shoe?.glow || shoe?.accent || '#FF2A5F'
  const btnBg = isDark && isObsidian ? '#F4F4F7' : shoe?.accent || '#FF2A5F'
  const btnInk = isDark && isObsidian ? '#09090D' : '#FFFFFF'

  return (
    <AnimatePresence>
      {shoe && (
        <motion.div
          key="preview-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 sm:p-6"
        >
          <motion.div
            key={shoe.id}
            initial={{
              opacity: 0,
              x: startOffsetX * 0.65,
              y: startOffsetY * 0.65,
              scale: 0.34,
            }}
            animate={{
              opacity: 1,
              x: 0,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              x: startOffsetX * 0.45,
              y: startOffsetY * 0.45,
              scale: 0.42,
            }}
            transition={{ type: 'spring', stiffness: 250, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-[2rem] bg-white dark:bg-[#111119] text-[#0f0d0c] dark:text-[#f4f4f7] border border-zinc-200 dark:border-white/10 shadow-2xl grid grid-cols-1 md:grid-cols-12"
          >
            <button
              onClick={onClose}
              aria-label="Close preview"
              className="absolute top-4 right-4 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 dark:bg-white/10 text-zinc-800 dark:text-white border border-zinc-200 dark:border-white/15 hover:bg-[#0f0d0c] hover:text-white dark:hover:bg-white dark:hover:text-[#0f0d0c] transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Stage: 4 Crisp Directional Triangular Spotlight Beams Focusing on Shoe */}
            <div
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const nx = (e.clientX - rect.left) / rect.width - 0.5
                const ny = (e.clientY - rect.top) / rect.height - 0.5
                setTilt({ x: ny * -14, y: nx * 20 })
              }}
              onPointerLeave={() => setTilt({ x: 0, y: 0 })}
              className="md:col-span-6 relative flex flex-col items-center justify-center p-8 sm:p-10 min-h-[340px] overflow-hidden perspective-1000 bg-zinc-950"
            >
              {/* SVG 4-Corner Volumetric Triangular Spotlight Cones */}
              <svg
                viewBox="0 0 400 400"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full z-0"
              >
                <defs>
                  {/* Top-Left -> Center Beam */}
                  <linearGradient id="beam-tl" x1="0%" y1="0%" x2="72%" y2="72%">
                    <stop offset="0%" stopColor={beamColor} stopOpacity="0.62" />
                    <stop offset="48%" stopColor={beamColor} stopOpacity="0.22" />
                    <stop offset="100%" stopColor={beamColor} stopOpacity="0" />
                  </linearGradient>
                  {/* Top-Right -> Center Beam */}
                  <linearGradient id="beam-tr" x1="100%" y1="0%" x2="28%" y2="72%">
                    <stop offset="0%" stopColor={beamColor} stopOpacity="0.62" />
                    <stop offset="48%" stopColor={beamColor} stopOpacity="0.22" />
                    <stop offset="100%" stopColor={beamColor} stopOpacity="0" />
                  </linearGradient>
                  {/* Bottom-Left -> Center Beam */}
                  <linearGradient id="beam-bl" x1="0%" y1="100%" x2="72%" y2="28%">
                    <stop offset="0%" stopColor={beamColor} stopOpacity="0.52" />
                    <stop offset="48%" stopColor={beamColor} stopOpacity="0.18" />
                    <stop offset="100%" stopColor={beamColor} stopOpacity="0" />
                  </linearGradient>
                  {/* Bottom-Right -> Center Beam */}
                  <linearGradient id="beam-br" x1="100%" y1="100%" x2="28%" y2="28%">
                    <stop offset="0%" stopColor={beamColor} stopOpacity="0.52" />
                    <stop offset="48%" stopColor={beamColor} stopOpacity="0.18" />
                    <stop offset="100%" stopColor={beamColor} stopOpacity="0" />
                  </linearGradient>
                  <filter id="beam-soft" x="-10%" y="-10%" width="120%" height="120%">
                    <feGaussianBlur stdDeviation="5" />
                  </filter>
                </defs>

                <g filter="url(#beam-soft)" style={{ mixBlendMode: 'screen' }}>
                  {/* Sharp triangular spotlight beam from Top-Left corner */}
                  <polygon points="0,0 135,285 285,135" fill="url(#beam-tl)" />
                  {/* Sharp triangular spotlight beam from Top-Right corner */}
                  <polygon points="400,0 115,135 265,285" fill="url(#beam-tr)" />
                  {/* Sharp triangular spotlight beam from Bottom-Left corner */}
                  <polygon points="0,400 285,265 135,115" fill="url(#beam-bl)" />
                  {/* Sharp triangular spotlight beam from Bottom-Right corner */}
                  <polygon points="400,400 265,115 115,265" fill="url(#beam-br)" />
                </g>
              </svg>

              {/* Center Shoe Illuminated by 4-Corner Beams with Living 3D Float */}
              <motion.img
                src={shoe.image}
                alt={shoe.name}
                animate={{
                  rotateX: tilt.x,
                  rotateY: tilt.y,
                  rotate: [-6, -3.5, -6],
                  y: [0, -9, 0],
                }}
                transition={{
                  rotate: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
                  y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
                  rotateX: { type: 'spring', stiffness: 150, damping: 18 },
                  rotateY: { type: 'spring', stiffness: 150, damping: 18 },
                }}
                className="relative z-10 w-[92%] max-w-[380px] h-auto object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.7)] select-none"
              />
            </div>

            {/* Right: Specs & Add To Bag */}
            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span
                    className="rounded-full px-2.5 py-1 font-mono-tech text-[9px] font-bold uppercase tracking-[0.16em]"
                    style={{ backgroundColor: btnBg, color: btnInk }}
                  >
                    {shoe.category}
                  </span>
                  <span className="rounded-full bg-zinc-100 dark:bg-white/10 px-2.5 py-1 font-mono-tech text-[9px] font-semibold uppercase tracking-[0.12em]">
                    {shoe.audience}
                  </span>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    {shoe.sku}
                  </span>
                </div>

                <h3 className="font-display text-4xl sm:text-5xl uppercase leading-none">
                  {shoe.name}
                </h3>
                <div className="font-heading text-sm font-medium text-zinc-500 dark:text-zinc-400 mt-1">
                  {shoe.tagline}
                </div>

                <div className="mt-4 font-heading text-3xl font-bold">
                  {formatPrice(shoe.priceINR, currency)}
                </div>

                <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {shoe.description}
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-zinc-50 dark:bg-white/5 border border-zinc-100 dark:border-white/10 p-2.5">
                    <Scale className="w-3.5 h-3.5 text-zinc-400 mb-1" />
                    <div className="font-heading text-xs font-bold">{shoe.weightGrams}g</div>
                    <div className="font-mono-tech text-[9px] text-zinc-400">WEIGHT</div>
                  </div>
                  <div className="rounded-xl bg-zinc-50 dark:bg-white/5 border border-zinc-100 dark:border-white/10 p-2.5">
                    <Ruler className="w-3.5 h-3.5 text-zinc-400 mb-1" />
                    <div className="font-heading text-xs font-bold">{shoe.dropMm}mm</div>
                    <div className="font-mono-tech text-[9px] text-zinc-400">DROP</div>
                  </div>
                  <div className="rounded-xl bg-zinc-50 dark:bg-white/5 border border-zinc-100 dark:border-white/10 p-2.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-zinc-400 mb-1" />
                    <div className="font-heading text-[11px] font-bold truncate">{shoe.cushion}</div>
                    <div className="font-mono-tech text-[9px] text-zinc-400">CUSHION</div>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500 mb-2">
                    Select Size (UK)
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {shoe.sizes.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSize(s)}
                        className={`h-10 w-11 rounded-xl font-mono-tech text-xs font-bold border transition cursor-pointer ${
                          size === s
                            ? 'bg-[#0f0d0c] dark:bg-white text-white dark:text-[#0f0d0c] border-transparent'
                            : 'bg-white dark:bg-white/5 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/15 hover:border-zinc-900'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  onAddToBag(shoe, size)
                  onClose()
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full py-4 px-6 font-heading text-xs font-bold uppercase tracking-[0.08em] shadow-lg transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                style={{ backgroundColor: btnBg, color: btnInk }}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add To Bag / UK {size}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
