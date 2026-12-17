import { useLayoutEffect, type ReactNode } from 'react'

function normalizePathnameToLowercase(): void {
  if (typeof window === 'undefined') return
  const { pathname, search, hash } = window.location
  const lowerPath = pathname.toLowerCase()
  if (pathname !== lowerPath) {
    window.history.replaceState(null, '', `${lowerPath}${search}${hash}`)
  }
}

interface LowercaseRedirectProps {
  children: ReactNode
}

/**
 * רכיב שורש המנרמל כל `location.pathname` לאותיות קטנות (`.toLowerCase()`)
 * לפני פענוח השפה והניתוב, תוך שמירה מלאה על פרמטרי `search` ו-`hash`.
 */
export function LowercaseRedirect({ children }: LowercaseRedirectProps) {
  useLayoutEffect(() => {
    normalizePathnameToLowercase()
    window.addEventListener('popstate', normalizePathnameToLowercase)
    return () => window.removeEventListener('popstate', normalizePathnameToLowercase)
  }, [])

  return <>{children}</>
}
