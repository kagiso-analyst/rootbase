// components/ui/Logo.tsx

'use client'

import Image from 'next/image'
import { cn } from '@/lib/utils'

interface LogoProps {
  variant?: 'full' | 'icon' | 'text'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  showBadge?: boolean
}

const sizeMap = {
  sm: { wordmarkWidth: 92, wordmarkHeight: 16, markSize: 32, container: 'h-8', gap: 'gap-2' },
  md: { wordmarkWidth: 108, wordmarkHeight: 18, markSize: 36, container: 'h-9', gap: 'gap-2.5' },
  lg: { wordmarkWidth: 120, wordmarkHeight: 20, markSize: 40, container: 'h-10', gap: 'gap-3' },
  xl: { wordmarkWidth: 144, wordmarkHeight: 24, markSize: 48, container: 'h-12', gap: 'gap-3' },
}

export function Logo({ variant = 'full', size = 'md', className, showBadge = false }: LogoProps) {
  const sizes = sizeMap[size]

  if (variant === 'icon') {
    return (
      <div className={cn("flex items-center justify-center", sizes.container, className)}>
        <span
          className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-[#D8F3DC]"
          style={{ width: sizes.markSize, height: sizes.markSize }}
        >
          <Image
            src="/images/rootbase-mark.png"
            alt="RootBase"
            width={sizes.markSize}
            height={sizes.markSize}
            className="h-full w-full object-contain"
          />
        </span>
      </div>
    )
  }

  if (variant === 'text') {
    return (
      <Image
        src="/images/rootbase-wordmark.png"
        alt="RootBase"
        width={sizes.wordmarkWidth}
        height={sizes.wordmarkHeight}
        className={cn("h-auto", className)}
      />
    )
  }

  return (
    <div className={cn("flex items-center", sizes.gap, className)}>
      <Image
        src="/images/rootbase-mark.png"
        alt=""
        width={sizes.markSize}
        height={sizes.markSize}
        className="h-8 w-8 shrink-0 object-contain"
      />
      <Image
        src="/images/rootbase-wordmark.png"
        alt="RootBase"
        width={sizes.wordmarkWidth}
        height={sizes.wordmarkHeight}
        className="h-auto"
      />
      {showBadge && (
        <span className="text-[10px] bg-[#D8F3DC] text-[#2D6A4F] px-2 py-0.5 rounded-full font-medium">
          Beta
        </span>
      )}
    </div>
  )
}

export function LogoWithSVG({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: 32,
    md: 36,
    lg: 40,
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Image
        src="/images/rootbase-mark.png"
        alt=""
        width={sizes[size]}
        height={sizes[size]}
        className="h-8 w-8 object-contain"
      />
      <Image
        src="/images/rootbase-wordmark.png"
        alt="RootBase"
        width={108}
        height={18}
        className="h-auto"
      />
    </div>
  )
}

export default Logo