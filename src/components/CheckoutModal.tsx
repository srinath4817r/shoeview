import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle2, Box } from 'lucide-react'
import type { BagItem } from '../data/shoes'
import { formatPrice, type CurrencyCode } from '../utils/currency'

interface CheckoutModalProps {
  open: boolean
  items: BagItem[]
  currency: CurrencyCode
  onClose: () => void
  onComplete: () => void
}

export function CheckoutModal({
  open,
  items,
  currency,
  onClose,
  onComplete,
}: CheckoutModalProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [city, setCity] = useState('')
  const [method, setMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI')
  const [orderId, setOrderId] = useState<string | null>(null)

  const total = items.reduce((sum, i) => sum + i.shoe.priceINR * i.quantity, 0)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const id = `SV-${Math.floor(100000 + Math.random() * 899999)}`
    setOrderId(id)
    onComplete()
  }

  const handleClose = () => {
    setOrderId(null)
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="checkout-bg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/65 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-[2rem] bg-white dark:bg-[#111119] text-[#0f0d0c] dark:text-[#f4f4f7] border border-zinc-200 dark:border-white/10 p-6 sm:p-8 shadow-2xl"
          >
            <button
              onClick={handleClose}
              aria-label="Close checkout"
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 hover:bg-zinc-900 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {orderId ? (
              <div className="text-center py-6">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-4">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-zinc-400">
                  Demo Order Confirmed
                </div>
                <h3 className="font-display text-4xl uppercase mt-1">
                  Boxes Sealed &amp; Ready
                </h3>
                <p className="text-sm text-zinc-500 mt-2 max-w-sm mx-auto">
                  Order <strong className="text-zinc-900">{orderId}</strong> has been packed with custom collector labels and queued for dispatch.
                </p>
                <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-zinc-100 px-4 py-2 font-mono-tech text-xs font-bold text-zinc-700">
                  <Box className="w-4 h-4 text-[#FF2A5F]" />
                  <span>{formatPrice(total, currency)} · {method}</span>
                </div>
                <div className="mt-6">
                  <button
                    onClick={handleClose}
                    className="rounded-full bg-[#0B0B0F] px-8 py-3 font-heading text-xs font-bold uppercase tracking-[0.1em] text-white hover:bg-[#FF2A5F] transition cursor-pointer"
                  >
                    Back to ShoesView
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#FF2A5F]">
                    ShoesView Studio Checkout
                  </div>
                  <h3 className="font-display text-3xl sm:text-4xl uppercase mt-1">
                    Dispatch Your Boxes
                  </h3>
                </div>

                <div className="space-y-3">
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/5 px-4 py-3 text-sm outline-none focus:border-[#FF2A5F] transition"
                  />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/5 px-4 py-3 text-sm outline-none focus:border-[#FF2A5F] transition"
                  />
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City & PIN Code"
                    className="w-full rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-white/5 px-4 py-3 text-sm outline-none focus:border-[#FF2A5F] transition"
                  />
                </div>

                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-zinc-400 mb-2">
                    Payment Method
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['UPI', 'Card', 'COD'] as const).map((m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => setMethod(m)}
                        className={`rounded-xl py-2.5 font-heading text-xs font-bold border transition cursor-pointer ${
                          method === m
                            ? 'bg-[#0B0B0F] text-white border-[#0B0B0F]'
                            : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-900'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-sm font-bold">
                  <span>Total ({items.reduce((s, i) => s + i.quantity, 0)} pairs)</span>
                  <span className="font-heading text-xl">{formatPrice(total, currency)}</span>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#FF2A5F] py-3.5 font-heading text-xs font-bold uppercase tracking-[0.1em] text-white shadow-lg hover:bg-[#e11d48] transition cursor-pointer"
                >
                  Confirm &amp; Seal Order
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
