import { motion } from 'framer-motion'

interface LogoProps {
  variant?: 'light' | 'dark' | 'auto'
  showWordmark?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

/**
 * Smooth Sculpted 3D Sneaker Emblem + Wordmark.
 * Renders the studio-lit transparent 3D pearl-white/obsidian/crimson sneaker icon
 * with responsive 3D spring hover tilt and crisp anti-drag protection.
 */
export function ShoesViewLogo({
  variant = 'dark',
  showWordmark = true,
  size = 'md',
  className = '',
}: LogoProps) {
  const iconClass =
    size === 'sm' ? 'h-7 w-auto' : size === 'lg' ? 'h-12 w-auto' : 'h-9 w-auto'
  const textClass =
    size === 'sm'
      ? 'text-[17px] tracking-[0.08em]'
      : size === 'lg'
        ? 'text-4xl tracking-[0.06em]'
        : 'text-xl tracking-[0.07em]'

  const wordClass =
    variant === 'auto'
      ? 'text-[#0f0d0c] dark:text-white'
      : variant === 'light'
        ? 'text-white'
        : 'text-[#0f0d0c]'

  return (
    <span className={`inline-flex items-center gap-2.5 select-none group perspective-1000 ${className}`}>
      <motion.img
        src="/logo-3d.png"
        alt="ShoesView 3D emblem"
        draggable={false}
        whileHover={{ rotateY: 18, rotateX: -8, scale: 1.1, y: -1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18 }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`${iconClass} object-contain drop-shadow-[0_4px_10px_rgba(255,42,95,0.28)] select-none`}
      />

      {showWordmark && (
        <span className={`font-display uppercase leading-none ${textClass} ${wordClass}`}>
          SHOES<span className="text-[#FF2A5F]">VIEW</span>
        </span>
      )}
    </span>
  )
}
