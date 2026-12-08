'use client'

import * as React from 'react'
import { createPortal } from 'react-dom'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

type DropdownMenuContextValue = {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  triggerRef: React.RefObject<HTMLButtonElement | null>
}

const DropdownMenuContext = createContext<DropdownMenuContextValue | undefined>(undefined)

function useDropdownMenu() {
  const context = useContext(DropdownMenuContext)
  if (!context) {
    throw new Error('DropdownMenu components must be used within a DropdownMenu provider')
  }
  return context
}

export function DropdownMenu({
  children,
  onOpenChange,
}: {
  children: React.ReactNode
  onOpenChange?: (open: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    onOpenChange?.(open)
  }, [open, onOpenChange])

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen, triggerRef }}>
      <div className="relative">{children}</div>
    </DropdownMenuContext.Provider>
  )
}

export function DropdownMenuTrigger({
  children,
  asChild = false,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }) {
  const { open, setOpen, triggerRef } = useDropdownMenu()

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<
      React.ButtonHTMLAttributes<HTMLButtonElement> & React.RefAttributes<HTMLButtonElement>
    >, {
      ...props,
      ref: triggerRef,
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        props.onClick?.(event)
        setOpen((prev) => !prev)
      },
      'aria-expanded': open,
    })
  }

  return (
    <button
      type="button"
      ref={triggerRef}
      {...props}
      aria-expanded={open}
      onClick={(event) => {
        props.onClick?.(event)
        setOpen((prev) => !prev)
      }}
    >
      {children}
    </button>
  )
}

export function DropdownMenuContent({
  children,
  className,
  align = 'end',
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { align?: 'start' | 'end' | 'center' }) {
  const { open, setOpen, triggerRef } = useDropdownMenu()
  const contentRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<{
    top: number
    left: number
    width?: number
    mobile: boolean
  } | null>(null)

  useEffect(() => {
    if (!open) return

    const updatePosition = () => {
      const trigger = triggerRef.current
      const content = contentRef.current
      if (!trigger || !content) return

      const triggerRect = trigger.getBoundingClientRect()
      const edgeGap = 8
      if (window.matchMedia('(max-width: 639px)').matches) {
        const width = Math.min(window.innerWidth - 24, 420)
        const menuHeight = Math.min(content.scrollHeight, window.innerHeight - 32)
        const nextPosition = {
          top: window.innerHeight - menuHeight - 16,
          left: (window.innerWidth - width) / 2,
          width,
          mobile: true,
        }
        setPosition((previous) => previous
          && previous.top === nextPosition.top
          && previous.left === nextPosition.left
          && previous.width === nextPosition.width
          ? previous
          : nextPosition)
        return
      }

      const menuWidth = Math.min(content.getBoundingClientRect().width || 224, window.innerWidth - edgeGap * 2)
      const requestedLeft = align === 'start'
        ? triggerRect.left
        : align === 'center'
          ? triggerRect.left + (triggerRect.width - menuWidth) / 2
          : triggerRect.right - menuWidth
      const left = Math.max(edgeGap, Math.min(requestedLeft, window.innerWidth - menuWidth - edgeGap))
      const menuHeight = Math.min(content.scrollHeight, window.innerHeight - edgeGap * 2)
      const roomBelow = window.innerHeight - triggerRect.bottom - edgeGap * 2
      const top = menuHeight > roomBelow && triggerRect.top > menuHeight + edgeGap
        ? triggerRect.top - menuHeight - edgeGap
        : Math.max(edgeGap, Math.min(triggerRect.bottom + edgeGap, window.innerHeight - menuHeight - edgeGap))

      setPosition((previous) => previous && previous.top === top && previous.left === left && !previous.mobile
        ? previous
        : { top, left, mobile: false })
    }

    const frame = window.requestAnimationFrame(updatePosition)
    const resizeObserver = new ResizeObserver(updatePosition)
    if (contentRef.current) resizeObserver.observe(contentRef.current)
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (target && (contentRef.current?.contains(target) || triggerRef.current?.contains(target))) return
      setOpen(false)
    }
    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open, align, setOpen, triggerRef])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <>
      {position?.mobile && (
        <button
          type="button"
          aria-label="Close account menu"
          className="fixed inset-0 z-[999] bg-black/25 backdrop-blur-[1px]"
          onClick={() => setOpen(false)}
        />
      )}
      <div
        ref={contentRef}
        data-dropdown-menu-content
        style={{
          position: 'fixed',
          top: position?.top ?? 0,
          left: position?.left ?? 0,
          width: position?.width,
          visibility: position ? 'visible' : 'hidden',
          maxHeight: 'calc(100dvh - 2rem)',
          overflowY: 'auto',
        }}
        className={cn(
          'z-[1000] min-w-[12rem] max-w-[calc(100vw-1rem)] rounded-xl border border-gray-200 bg-white p-1 shadow-xl',
          position?.mobile && 'rounded-2xl p-2',
          className,
        )}
        onKeyDown={(event) => {
          props.onKeyDown?.(event)
          if (event.key === 'Escape') setOpen(false)
        }}
        {...props}
      >
        {children}
      </div>
    </>,
    document.body,
  )
}

export function DropdownMenuLabel({ children, className }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-2 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gray-400', className)}>{children}</div>
}

export function DropdownMenuSeparator({ className }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('my-1 h-px bg-gray-100', className)} />
}

export function DropdownMenuItem({
  children,
  className,
  onClick,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { setOpen } = useDropdownMenu()
  return (
    <button
      type="button"
      className={cn('flex w-full items-center rounded-lg px-2 py-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-50', className)}
      onClick={(event) => {
        onClick?.(event)
        setOpen(false)
      }}
      {...props}
    >
      {children}
    </button>
  )
}
