import { useEffect, useRef, useState } from 'react'

export interface UseWindowFocusOptions {
  enabled: boolean
  onBlurCleanup?: () => void
  onFocusRestore?: () => void
}

/**
 * עוקב אחר מצב פוקוס חלון הדפדפן (`focus` / `blur`, `visibilitychange`, ו-`pointerdown` ראשוני)
 * ומפעיל ניקוי טיימרים ביציאה מפוקוס ושחזור תגובתיות בחזרה לפוקוס.
 */
export function useWindowFocus({
  enabled,
  onBlurCleanup,
  onFocusRestore,
}: UseWindowFocusOptions): boolean {
  const [isWindowFocused, setIsWindowFocused] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hasFocus() : true,
  )
  const isWindowFocusedRef = useRef<boolean>(isWindowFocused)
  const onBlurCleanupRef = useRef(onBlurCleanup)
  const onFocusRestoreRef = useRef(onFocusRestore)

  useEffect(() => {
    onBlurCleanupRef.current = onBlurCleanup
    onFocusRestoreRef.current = onFocusRestore
  }, [onBlurCleanup, onFocusRestore])

  useEffect(() => {
    if (!enabled) return

    const handleWindowBlur = () => {
      isWindowFocusedRef.current = false
      setIsWindowFocused(false)
      onBlurCleanupRef.current?.()
    }

    const handleWindowFocus = () => {
      isWindowFocusedRef.current = true
      setIsWindowFocused(true)
      onFocusRestoreRef.current?.()
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleWindowBlur()
      } else if (document.hasFocus()) {
        handleWindowFocus()
      }
    }

    const handlePointerDown = () => {
      if (!isWindowFocusedRef.current) {
        handleWindowFocus()
      }
    }

    window.addEventListener('blur', handleWindowBlur)
    window.addEventListener('focus', handleWindowFocus)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('pointerdown', handlePointerDown, { capture: true })

    return () => {
      window.removeEventListener('blur', handleWindowBlur)
      window.removeEventListener('focus', handleWindowFocus)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('pointerdown', handlePointerDown, { capture: true })
    }
  }, [enabled])

  return isWindowFocused
}
