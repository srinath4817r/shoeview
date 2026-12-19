import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { ShoesViewLogo } from './ShoesViewLogo'

interface WelcomeNameModalProps {
  open: boolean
  initialName: string
  onConfirm: (name: string) => void
}

/**
 * Sleek first-open welcome gate that asks the visitor's name
 * (no hardcoded brand/creator name is stamped on the shoebox by default).
 */
export function WelcomeNameModal({
  open,
  initialName,
  onConfirm,
}: WelcomeNameModalProps) {
  const [value, setValue] = useState(initialName)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onConfirm(value.trim())
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="welcome-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[92] flex items-center justify-center bg-black/68 backdrop-blur-lg p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            className="relative w-full max-w-md rounded-[2rem] bg-white dark:bg-[#111118] text-[#0f0d0c] dark:text-[#f4f4f7] border border-zinc-200 dark:border-white/10 p-8 shadow-2xl overflow-hidden"
          >
            {/* Subtle ambient corner glow */}
            <div className="pointer-events-none absolute -top-20 -right-20 w-48 h-48 rounded-full bg-[#FF2A5F]/20 blur-3xl" />

            <div className="relative">
              <div className="mb-6">
                <ShoesViewLogo variant="auto" size="sm" />
              </div>

              <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FF2A5F]">
                Welcome to the Studio
              </div>
              <h2 className="font-display text-4xl sm:text-5xl uppercase leading-[0.92] mt-1.5">
                Who’s Stepping In?
              </h2>
              <p className="mt-2.5 text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Enter your name to personalize your studio session — or skip to browse right away.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-3">
                <input
                  type="text"
                  autoFocus
                  maxLength={20}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="Your name (optional)"
                  className="w-full rounded-2xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/5 px-4 py-3.5 font-heading text-sm font-semibold tracking-wide text-[#0f0d0c] dark:text-white placeholder:text-zinc-400 outline-none focus:border-[#FF2A5F] transition"
                />

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0f0d0c] dark:bg-white text-white dark:text-[#0f0d0c] py-3.5 font-heading text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#FF2A5F] dark:hover:bg-[#FF2A5F] dark:hover:text-white transition cursor-pointer"
                >
                  <span>Enter ShoesView</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <button
                type="button"
                onClick={() => onConfirm('')}
                className="mt-3.5 w-full text-center font-mono-tech text-[10px] uppercase tracking-[0.18em] text-zinc-400 hover:text-[#FF2A5F] transition cursor-pointer"
              >
                Skip for now
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
