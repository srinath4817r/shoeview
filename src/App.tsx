import { useEffect, useState, useCallback } from 'react'
import { Navbar, NAV_ITEMS } from './components/Navbar'
import { Preloader } from './components/Preloader'
import { WelcomeNameModal } from './components/WelcomeNameModal'
import { HeroSlider } from './components/HeroSlider'
import { ModelShowcaseSection } from './components/ModelShowcaseSection'
import { WalkSection } from './components/WalkSection'
import { ShoeRacksSection } from './components/ShoeRacksSection'
import { PhysicsFooterSection } from './components/PhysicsFooterSection'
import { ProductPreviewModal, type ModalOriginRect } from './components/ProductPreviewModal'
import { BagDrawer } from './components/BagDrawer'
import { CheckoutModal } from './components/CheckoutModal'
import type { BagItem, ShoeModel } from './data/shoes'
import type { CurrencyCode } from './utils/currency'

export function App() {
  const [loading, setLoading] = useState(true)
  const [welcomeOpen, setWelcomeOpen] = useState(false)
  const [guestName, setGuestName] = useState(() => {
    try {
      return localStorage.getItem('shoesview_guest_name') || ''
    } catch {
      return ''
    }
  })
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('shoesview_theme')
      return saved === 'dark' ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')
  const [currency] = useState<CurrencyCode>('INR')
  const [previewState, setPreviewState] = useState<{
    shoe: ShoeModel
    origin: ModalOriginRect | null
  } | null>(null)
  const [bagOpen, setBagOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [bag, setBag] = useState<BagItem[]>([])

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      localStorage.setItem('shoesview_theme', theme)
    } catch {
      // ignore
    }
  }, [theme])

  useEffect(() => {
    const preventImageDrag = (e: DragEvent) => {
      if (e.target instanceof HTMLImageElement) {
        e.preventDefault()
      }
    }
    const preventImageContextDrag = (e: Event) => {
      if (e.target instanceof HTMLImageElement) {
        e.preventDefault()
      }
    }
    document.addEventListener('dragstart', preventImageDrag, true)
    document.addEventListener('selectstart', preventImageContextDrag, true)
    return () => {
      document.removeEventListener('dragstart', preventImageDrag, true)
      document.removeEventListener('selectstart', preventImageContextDrag, true)
    }
  }, [])

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.65)
      const scrollMid = window.scrollY + window.innerHeight * 0.4
      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_ITEMS[i].id)
        if (el && el.offsetTop <= scrollMid) {
          setActiveSection(NAV_ITEMS[i].id)
          break
        }
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handlePreloaderDone = () => {
    setLoading(false)
    try {
      if (!sessionStorage.getItem('shoesview_asked_name')) {
        setWelcomeOpen(true)
      }
    } catch {
      setWelcomeOpen(true)
    }
  }

  const handleConfirmName = (name: string) => {
    setGuestName(name)
    setWelcomeOpen(false)
    try {
      localStorage.setItem('shoesview_guest_name', name)
      sessionStorage.setItem('shoesview_asked_name', '1')
    } catch {
      // ignore
    }
  }

  const openPreview = useCallback((shoe: ShoeModel, originEl?: HTMLElement | null) => {
    if (originEl) {
      const r = originEl.getBoundingClientRect()
      setPreviewState({
        shoe,
        origin: { x: r.left + r.width / 2, y: r.top + r.height / 2 },
      })
    } else {
      setPreviewState({ shoe, origin: null })
    }
  }, [])

  const addToBag = useCallback((shoe: ShoeModel, size = 9) => {
    const key = `${shoe.id}-${size}`
    setBag((prev) => {
      const existing = prev.find((i) => i.key === key)
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + 1 } : i,
        )
      }
      return [...prev, { key, shoe, size, quantity: 1, packed: true }]
    })
  }, [])

  const handleUpdateQty = (key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  const handleRemove = (key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key))
  }

  const totalItems = bag.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="min-h-screen w-full bg-white dark:bg-[#07070b] text-[#0f0d0c] dark:text-[#f4f4f7] transition-colors duration-300">
      {loading && <Preloader theme={theme} onComplete={handlePreloaderDone} />}

      <WelcomeNameModal
        open={welcomeOpen}
        initialName={guestName}
        onConfirm={handleConfirmName}
      />

      <Navbar
        activeSection={activeSection}
        scrolled={scrolled}
        theme={theme}
        guestName={guestName}
        bagCount={totalItems}
        bagPulseKey={0}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenBag={() => setBagOpen(true)}
        onEditName={() => setWelcomeOpen(true)}
      />

      <main>
        <HeroSlider
          currency={currency}
          onSelectShoe={openPreview}
          onAddToBag={(s) => addToBag(s, 9)}
        />

        <ModelShowcaseSection
          currency={currency}
          theme={theme}
          onSelectShoe={openPreview}
          onAddToBag={addToBag}
        />

        <WalkSection theme={theme} />

        <ShoeRacksSection
          currency={currency}
          theme={theme}
          onSelectShoe={openPreview}
          onAddToBag={(s) => addToBag(s, 9)}
        />
      </main>

      <PhysicsFooterSection
        theme={theme}
        onSelectShoe={(s) => openPreview(s)}
      />

      <ProductPreviewModal
        shoe={previewState?.shoe ?? null}
        origin={previewState?.origin ?? null}
        theme={theme}
        currency={currency}
        onClose={() => setPreviewState(null)}
        onAddToBag={addToBag}
      />

      <BagDrawer
        open={bagOpen}
        items={bag}
        currency={currency}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onCheckout={() => {
          setBagOpen(false)
          setCheckoutOpen(true)
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={bag}
        currency={currency}
        onClose={() => setCheckoutOpen(false)}
        onComplete={() => setBag([])}
      />
    </div>
  )
}

export default App
