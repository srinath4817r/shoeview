import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react'
import type { BagItem } from '../data/shoes'
import { formatPrice, type CurrencyCode } from '../utils/currency'

interface BagDrawerProps {
  open: boolean
  items: BagItem[]
  currency: CurrencyCode
  onClose: () => void
  onUpdateQty: (key: string, delta: number) => void
  onRemove: (key: string) => void
  onCheckout: () => void
}

export function BagDrawer({
  open,
  items,
  currency,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
}: BagDrawerProps) {
  const subtotal = items.reduce((sum, item) => sum + item.shoe.priceINR * item.quantity, 0)
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="bag-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[75] bg-black/55 backdrop-blur-sm"
          />
          <motion.aside
            key="bag-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="fixed right-0 top-0 bottom-0 z-[76] w-full max-w-md bg-white dark:bg-[#0f0f17] text-[#0f0d0c] dark:text-[#f4f4f7] border-l border-zinc-100 dark:border-white/10 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#FF2A5F]" />
                <h3 className="font-display text-3xl uppercase tracking-wide">
                  In The Bag ({totalCount})
                </h3>
              </div>
              <button
                onClick={onClose}
                aria-label="Close bag"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 hover:bg-[#0B0B0F] hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 dark:bg-white/5 mb-4">
                    <ShoppingBag className="w-7 h-7 text-zinc-400" />
                  </div>
                  <div className="font-heading text-lg font-bold">
                    Your bag is empty
                  </div>
                  <p className="text-sm text-zinc-500 mt-1 max-w-xs">
                    Select any silhouette and UK size across ShoesView to add it straight to your bag.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.key}
                    className="rounded-2xl border border-zinc-100 dark:border-white/10 bg-zinc-50/70 dark:bg-white/5 p-3.5 flex gap-3.5 items-center"
                  >
                    <div
                      className="w-20 h-20 rounded-xl flex items-center justify-center shrink-0 p-2 shadow-sm"
                      style={{
                        background: `linear-gradient(135deg, ${item.shoe.glow} 0%, ${item.shoe.accent} 100%)`,
                      }}
                    >
                      <img
                        src={item.shoe.image}
                        alt={item.shoe.name}
                        className="w-full h-full object-contain sv-shoe-img"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-heading text-sm font-bold text-[#0f0d0c] dark:text-white truncate">
                            {item.shoe.name}
                          </div>
                          <div className="font-mono-tech text-[10px] text-zinc-500 dark:text-zinc-400">
                            UK {item.size} · {item.shoe.sku}
                          </div>
                        </div>
                        <button
                          onClick={() => onRemove(item.key)}
                          aria-label={`Remove ${item.shoe.name}`}
                          className="text-zinc-400 hover:text-[#E11D48] transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#1a1a24] text-[#0f0d0c] dark:text-white border border-zinc-200 dark:border-white/15 px-1.5 py-0.5">
                          <button
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="h-6 w-6 flex items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono-tech text-xs font-bold w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label="Increase quantity"
                            className="h-6 w-6 flex items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="font-heading text-sm font-bold text-[#0f0d0c] dark:text-white">
                          {formatPrice(item.shoe.priceINR * item.quantity, currency)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary */}
            {items.length > 0 && (
              <div className="border-t border-zinc-100 dark:border-white/10 p-6 space-y-4 bg-white dark:bg-[#0f0f17]">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-zinc-500">
                    <span>Express Insured Shipping</span>
                    <span className="font-semibold text-emerald-600">Free</span>
                  </div>
                  <div className="flex justify-between text-base font-bold pt-2 border-t border-zinc-100 dark:border-white/10">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal, currency)}</span>
                  </div>
                </div>

                <button
                  onClick={onCheckout}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0f0d0c] dark:bg-white py-4 font-heading text-xs font-bold uppercase tracking-[0.1em] text-white dark:text-[#0f0d0c] shadow-lg hover:bg-[#FF2A5F] dark:hover:bg-[#FF2A5F] dark:hover:text-white transition cursor-pointer"
                >
                  <span>Check Out</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
