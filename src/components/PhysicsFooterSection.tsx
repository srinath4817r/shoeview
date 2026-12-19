import { useEffect, useRef, useState } from 'react'
import { ArrowRight, RefreshCw, Sparkles, ArrowUpRight, Check } from 'lucide-react'
import { ALL_SHOES, type ShoeModel } from '../data/shoes'
import { ShoesViewLogo } from './ShoesViewLogo'

interface PhysicsBody {
  shoe: ShoeModel
  img: HTMLImageElement
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  va: number
  w: number
  h: number
  radius: number
  dragging?: boolean
}

interface PhysicsFooterSectionProps {
  theme: 'light' | 'dark'
  onSelectShoe: (shoe: ShoeModel) => void
}

/**
 * Fixed & Enhanced Vault Footer:
 * - Zero clipping on oversized 3D-extruded SHOESVIEW wordmark or sneakers
 * - Full Dark & Light Mode with exposure-tuned canvas sneaker cutouts
 * - Grab, throw, pop floor pile, Drop +8 & Replay
 * - Clean Srinath portfolio attribution bar at bottom
 */
export function PhysicsFooterSection({ theme, onSelectShoe }: PhysicsFooterSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const bodiesRef = useRef<PhysicsBody[]>([])
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map())
  const themeRef = useRef(theme)
  themeRef.current = theme

  const dragRef = useRef<{ body: PhysicsBody | null; ox: number; oy: number; lx: number; ly: number }>({
    body: null,
    ox: 0,
    oy: 0,
    lx: 0,
    ly: 0,
  })
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [count, setCount] = useState(0)

  const spawnBatch = (amount: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const width = canvas.clientWidth || 1200
    const isMobile = width < 640

    const pool = [...ALL_SHOES].sort(() => Math.random() - 0.5).slice(0, amount)
    pool.forEach((shoe, idx) => {
      const img = imagesRef.current.get(shoe.id)
      if (!img || !img.complete || img.naturalWidth === 0) return
      const w = isMobile ? 76 + Math.random() * 20 : 112 + Math.random() * 34
      const h = w * 0.64
      const margin = w * 0.6
      bodiesRef.current.push({
        shoe,
        img,
        x: margin + Math.random() * Math.max(80, width - margin * 2),
        y: -50 - idx * 32 - Math.random() * 90,
        vx: (Math.random() - 0.5) * 2.6,
        vy: Math.random() * 1.2,
        angle: (Math.random() - 0.5) * 1.1,
        va: (Math.random() - 0.5) * 0.06,
        w,
        h,
        radius: Math.max(w, h) * 0.34,
      })
    })
    if (bodiesRef.current.length > 36) {
      bodiesRef.current = bodiesRef.current.slice(-36)
    }
    setCount(bodiesRef.current.length)
  }

  const resetPile = () => {
    bodiesRef.current = []
    spawnBatch(window.innerWidth < 640 ? 14 : 24)
  }

  useEffect(() => {
    ALL_SHOES.forEach((shoe) => {
      const img = new Image()
      img.src = shoe.image
      imagesRef.current.set(shoe.id, img)
    })

    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = container.clientWidth
      height = container.clientHeight
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    let spawned = false
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !spawned) {
          spawned = true
          window.setTimeout(() => spawnBatch(width < 640 ? 14 : 24), 220)
        }
      },
      { threshold: 0.12 },
    )
    observer.observe(container)

    let rafId = 0
    const gravity = 0.4
    const friction = 0.985
    const bounce = 0.24

    const tick = () => {
      ctx.clearRect(0, 0, width, height)
      const bodies = bodiesRef.current
      const isDark = themeRef.current === 'dark'

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i]
        if (!b.dragging) {
          b.vy += gravity
          b.vx *= friction
          b.vy *= friction
          b.x += b.vx
          b.y += b.vy
          b.angle += b.va
          b.va *= 0.95

          const floorY = height - b.h * 0.56 - 12
          if (b.y > floorY) {
            b.y = floorY
            b.vy = -b.vy * bounce
            b.vx *= 0.82
            b.va *= 0.72
            if (Math.abs(b.vy) < 0.75) b.vy = 0
          }
          const wallPad = b.w * 0.56
          if (b.x < wallPad) {
            b.x = wallPad
            b.vx = Math.abs(b.vx) * 0.45
          } else if (b.x > width - wallPad) {
            b.x = width - wallPad
            b.vx = -Math.abs(b.vx) * 0.45
          }
        }
      }

      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i]
            const b = bodies[j]
            const dx = b.x - a.x
            const dy = b.y - a.y
            const dist = Math.hypot(dx, dy)
            const minDist = (a.radius + b.radius) * 0.9
            if (dist > 0.01 && dist < minDist) {
              const overlap = (minDist - dist) * 0.46
              const nx = dx / dist
              const ny = dy / dist
              if (!a.dragging) {
                a.x -= nx * overlap
                a.y -= ny * overlap
              }
              if (!b.dragging) {
                b.x += nx * overlap
                b.y += ny * overlap
              }
              const rvx = b.vx - a.vx
              const rvy = b.vy - a.vy
              const vn = rvx * nx + rvy * ny
              if (vn < 0) {
                const imp = -vn * 0.3
                if (!a.dragging) {
                  a.vx -= nx * imp
                  a.vy -= ny * imp
                }
                if (!b.dragging) {
                  b.vx += nx * imp
                  b.vy += ny * imp
                }
              }
            }
          }
        }
      }

      // Apply clean dark-mode exposure control on canvas cutouts
      ctx.filter = isDark ? 'brightness(0.84) contrast(1.08)' : 'none'
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i]
        if (!b.img.complete || b.img.naturalWidth === 0) continue
        ctx.save()
        ctx.translate(b.x, b.y)
        ctx.rotate(b.angle)
        ctx.shadowColor = isDark ? 'rgba(0,0,0,0.65)' : 'rgba(0,0,0,0.2)'
        ctx.shadowBlur = 16
        ctx.shadowOffsetY = 8
        ctx.drawImage(b.img, -b.w / 2, -b.h / 2, b.w, b.h)
        ctx.restore()
      }
      ctx.filter = 'none'

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      observer.disconnect()
    }
  }, [])

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pos = getPointerPos(e)
    const bodies = bodiesRef.current
    for (let i = bodies.length - 1; i >= 0; i--) {
      const b = bodies[i]
      if (Math.hypot(pos.x - b.x, pos.y - b.y) <= b.radius * 1.15) {
        b.dragging = true
        dragRef.current = { body: b, ox: b.x - pos.x, oy: b.y - pos.y, lx: pos.x, ly: pos.y }
        e.currentTarget.setPointerCapture(e.pointerId)
        return
      }
    }
    // Click empty floor to pop/bounce the pile!
    bodies.forEach((b) => {
      const dx = b.x - pos.x
      const dy = b.y - pos.y
      const d = Math.hypot(dx, dy)
      if (d < 260) {
        b.vy -= (1 - d / 260) * 11
        b.vx += (dx / Math.max(20, d)) * 4.5
      }
    })
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current
    if (!d.body) return
    const pos = getPointerPos(e)
    d.body.vx = (pos.x - d.lx) * 0.72
    d.body.vy = (pos.y - d.ly) * 0.72
    d.body.x = pos.x + d.ox
    d.body.y = pos.y + d.oy
    d.lx = pos.x
    d.ly = pos.y
  }

  const handlePointerUp = () => {
    if (dragRef.current.body) {
      dragRef.current.body.dragging = false
      dragRef.current.body = null
    }
  }

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const bodies = bodiesRef.current
    for (let i = bodies.length - 1; i >= 0; i--) {
      const b = bodies[i]
      if (Math.hypot(x - b.x, y - b.y) <= b.radius * 1.15) {
        onSelectShoe(b.shoe)
        return
      }
    }
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer
      id="vault"
      className="relative w-full bg-white dark:bg-[#08080c] text-[#0f0d0c] dark:text-[#f4f4f7] overflow-hidden border-t border-zinc-200 dark:border-white/10 pt-16 sm:pt-20 scroll-mt-16 transition-colors duration-300"
    >
      {/* Top Bar: Newsletter + Links */}
      <div className="relative z-20 max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 sm:pb-16">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#E11D48] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Drop Dispatch</span>
          </div>
          <h3 className="font-display text-4xl sm:text-5xl uppercase leading-[0.94]">
            New drops, <span className="text-[#E11D48]">by post.</span>
          </h3>
          <p className="mt-2.5 text-sm text-zinc-500 dark:text-zinc-400 max-w-sm">
            Get early access to limited 3D colorways and paper-layered collector box editions.
          </p>

          {subscribed ? (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 px-5 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              <Check className="w-4 h-4" />
              <span>You’re on the early drop list!</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="mt-5 flex items-center gap-2 max-w-sm">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="flex-1 rounded-full border border-zinc-300 dark:border-white/15 bg-zinc-50 dark:bg-white/5 px-5 py-3 text-sm outline-none focus:border-[#E11D48] transition"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0f0d0c] dark:bg-white text-white dark:text-[#0f0d0c] px-5 py-3 font-heading text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#E11D48] dark:hover:bg-[#E11D48] dark:hover:text-white transition cursor-pointer shrink-0"
              >
                <span>Join</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
          <div>
            <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400 mb-3">
              Flagships
            </div>
            <ul className="space-y-2 text-zinc-600 dark:text-zinc-300 font-medium">
              {['Stryker', 'Cardinal', 'Obsidian', 'Jackdaw', 'Starling', 'VoltX'].map((n) => (
                <li key={n}>
                  <a href="#models" className="hover:text-[#E11D48] transition">
                    {n}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400 mb-3">
              Studio
            </div>
            <ul className="space-y-2 text-zinc-600 dark:text-zinc-300 font-medium">
              <li><a href="#hero" className="hover:text-[#E11D48] transition">3D Hero Drop</a></li>
              <li><a href="#models" className="hover:text-[#E11D48] transition">C-Curve Lineup</a></li>
              <li><a href="#walk" className="hover:text-[#E11D48] transition">Walk It Off</a></li>
              <li><a href="#racks" className="hover:text-[#E11D48] transition">Studio Racks</a></li>
            </ul>
          </div>

          <div>
            <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400 mb-3">
              Physics Vault
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-3">
              Grab &amp; throw any sneaker, click the floor to pop the pile, or double-click a shoe to inspect it.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => spawnBatch(8)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E11D48] px-3.5 py-2 font-mono-tech text-[10px] font-bold uppercase tracking-[0.1em] text-white hover:bg-[#be123c] transition cursor-pointer"
              >
                <span>Drop +8</span>
              </button>
              <button
                onClick={resetPile}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 dark:border-white/20 bg-white dark:bg-white/5 px-3.5 py-2 font-mono-tech text-[10px] font-bold uppercase tracking-[0.1em] hover:border-[#E11D48] transition cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Replay ({count})</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* GIANT 3D Extruded Wordmark + Unclipped Physics Shoe Pile */}
      <div
        ref={containerRef}
        className="relative w-full h-[360px] sm:h-[440px] lg:h-[500px] flex items-center justify-center overflow-hidden select-none pt-10"
      >
        {/* Oversized Wordmark — Full Headroom So Top Is Never Cut */}
        <div className="pointer-events-none relative z-0 flex flex-col items-center justify-center -translate-y-8 sm:-translate-y-12 px-4 max-w-full">
          <div
            className="font-display uppercase text-[#E11D48] text-[clamp(3.8rem,16.5vw,16rem)] leading-[0.88] tracking-[-0.02em] whitespace-nowrap"
            style={{
              textShadow:
                '2px 2px 0 #9f1239, 4px 4px 0 #881337, 6px 6px 0 #6c0e2c, 8px 18px 34px rgba(0,0,0,0.28)',
            }}
          >
            SHOESVIEW
          </div>
          <div
            aria-hidden="true"
            className="font-display uppercase text-[#E11D48] text-[clamp(3.8rem,16.5vw,16rem)] leading-[0.88] tracking-[-0.02em] opacity-15 scale-y-[-0.6] -mt-3 whitespace-nowrap"
            style={{
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.65), transparent 82%)',
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.65), transparent 82%)',
            }}
          >
            SHOESVIEW
          </div>
        </div>

        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={handleDoubleClick}
          className="absolute inset-0 z-10 w-full h-full cursor-grab active:cursor-grabbing touch-none"
          aria-label="Interactive physics pile of tumbling ShoesView sneakers"
        />
      </div>

      {/* Bottom Portfolio Attribution Bar */}
      <div className="relative z-20 bg-[#0b0b0f] text-white border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-7 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
            <ShoesViewLogo variant="light" size="sm" />
            <span className="hidden sm:block h-4 w-px bg-white/15" />
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-zinc-400">
              © {new Date().getFullYear()} ShoesView · 3D Sneaker Studio
            </span>
          </div>

          <div className="flex items-center gap-4 flex-wrap justify-center">
            <span className="text-xs sm:text-sm text-zinc-300">
              Designed &amp; Crafted by{' '}
              <strong className="font-semibold text-white">Srinath</strong>
            </span>
            <a
              href="https://lyagalasrinath.framer.website/"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 rounded-full bg-white text-[#0b0b0f] px-4 py-2 font-heading text-xs font-bold uppercase tracking-[0.06em] transition hover:bg-[#FF2A5F] hover:text-white"
            >
              <span>View Portfolio</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
