import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag, Sun, Moon, Menu, X, User } from 'lucide-react'
import { ShoesViewLogo } from './ShoesViewLogo'

export interface NavItem {
  id: string
  label: string
  href: string
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'hero', label: 'Drop', href: '#hero' },
  { id: 'models', label: 'Models', href: '#models' },
  { id: 'walk', label: 'Walk', href: '#walk' },
  { id: 'racks', label: 'Racks', href: '#racks' },
  { id: 'vault', label: 'Vault', href: '#vault' },
]

interface NavbarProps {
  activeSection: string
  scrolled: boolean
  theme: 'light' | 'dark'
  guestName: string
  bagCount: number
  bagPulseKey: number
  onToggleTheme: () => void
  onOpenBag: () => void
  onEditName: () => void
}

/**
 * Sleek Floating Glass Pill Navigation Bar.
 * Clean active pill transition — NO tension wire and NO flowing dot.
 */
export function Navbar({
  activeSection,
  scrolled,
  theme,
  guestName,
  bagCount,
  bagPulseKey,
  onToggleTheme,
  onOpenBag,
  onEditName,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const isOverDark = !scrolled || theme === 'dark'

  return (
    <header className="fixed top-3 sm:top-4 inset-x-0 z-50 px-4 sm:px-8 pointer-events-none">
      <div
        className={`pointer-events-auto max-w-[1380px] mx-auto rounded-full px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 transition-all duration-300 border backdrop-blur-xl ${
          isOverDark
            ? 'bg-[#0b0b12]/72 border-white/12 text-white shadow-[0_14px_40px_rgba(0,0,0,0.4)]'
            : 'bg-white/84 border-zinc-200/90 text-[#0f0d0c] shadow-[0_12px_36px_rgba(0,0,0,0.08)]'
        }`}
      >
        {/* Brand Logo */}
        <a href="#hero" className="shrink-0 pl-1" aria-label="ShoesView Home">
          <ShoesViewLogo variant={isOverDark ? 'light' : 'dark'} size="sm" />
        </a>

        {/* Clean Center Pill Navigation (No Wire, No Flowing Dot) */}
        <nav className="hidden md:flex items-center gap-1 rounded-full p-1 bg-black/5 dark:bg-white/5">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id
            return (
              <a
                key={item.id}
                href={item.href}
                className={`relative px-4 py-1.5 rounded-full font-heading text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? isOverDark
                      ? 'text-[#0f0d0c]'
                      : 'text-white'
                    : isOverDark
                      ? 'text-white/75 hover:text-white'
                      : 'text-zinc-600 hover:text-[#0f0d0c]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="floating-nav-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className={`absolute inset-0 rounded-full -z-10 ${
                      isOverDark ? 'bg-white' : 'bg-[#0f0d0c]'
                    }`}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            )
          })}
        </nav>

        {/* Right Controls: Guest Name + Theme Toggle + Bag */}
        <div className="flex items-center gap-2 shrink-0">
          {guestName && (
            <button
              onClick={onEditName}
              title="Edit name"
              className={`hidden lg:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.12em] border transition cursor-pointer ${
                isOverDark
                  ? 'border-white/15 bg-white/8 text-white/90 hover:bg-white/18'
                  : 'border-zinc-200 bg-zinc-100 text-zinc-700 hover:border-zinc-900'
              }`}
            >
              <User className="w-3 h-3 text-[#FF2A5F]" />
              <span className="max-w-[90px] truncate">{guestName}</span>
            </button>
          )}

          <button
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition cursor-pointer ${
              isOverDark
                ? 'border-white/15 bg-white/8 text-amber-300 hover:bg-white/18'
                : 'border-zinc-200 bg-zinc-100 text-zinc-800 hover:bg-zinc-200'
            }`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <motion.button
            id="nav-bag-target"
            key={bagPulseKey}
            animate={bagPulseKey > 0 ? { scale: [1, 1.24, 0.96, 1] } : undefined}
            transition={{ duration: 0.42, ease: 'easeOut' }}
            onClick={onOpenBag}
            aria-label="Open shopping bag"
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-heading text-xs font-bold uppercase tracking-[0.08em] transition cursor-pointer ${
              isOverDark
                ? 'bg-white text-[#0f0d0c] hover:bg-[#FF2A5F] hover:text-white'
                : 'bg-[#0f0d0c] text-white hover:bg-[#FF2A5F]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="font-mono-tech text-[11px] font-bold">{bagCount}</span>
          </motion.button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className={`md:hidden flex h-9 w-9 items-center justify-center rounded-full border transition cursor-pointer ${
              isOverDark
                ? 'border-white/15 bg-white/8 text-white'
                : 'border-zinc-200 text-zinc-800'
            }`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            className={`pointer-events-auto md:hidden mt-2 rounded-3xl border p-4 backdrop-blur-xl shadow-2xl ${
              isOverDark
                ? 'bg-[#0d0d14]/95 border-white/12 text-white'
                : 'bg-white/95 border-zinc-200 text-[#0f0d0c]'
            }`}
          >
            <div className="flex flex-col gap-2">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2 font-heading text-sm font-bold uppercase tracking-[0.12em] transition ${
                    activeSection === item.id
                      ? 'bg-[#FF2A5F] text-white'
                      : 'hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </a>
              ))}
              <button
                onClick={() => {
                  setMobileOpen(false)
                  onEditName()
                }}
                className="mt-1 px-3.5 py-1.5 text-left inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-zinc-400"
              >
                <User className="w-3 h-3 text-[#FF2A5F]" />
                <span>{guestName ? `Name: ${guestName}` : 'Set your name'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
