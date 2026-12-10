import { useEffect, useState } from 'react'
import { NAV_CONFIG } from '../config/navigation'

const DESKTOP_MEDIA_QUERY = `(min-width: ${NAV_CONFIG.desktopBreakpointPx}px)`

/**
 * מאזין רספונסיבי לנקודת השבירה של דסקטופ (`lg:` >= 1024px) עבור Split View וניהול Tab.
 */
export function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(DESKTOP_MEDIA_QUERY).matches : false,
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia(DESKTOP_MEDIA_QUERY)
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return isDesktop
}
