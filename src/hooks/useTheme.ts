import { useEffect, useState } from 'react'
import { THEME_STORAGE_KEY } from '../config/site'

export type ThemeMode = 'dark' | 'light'

/**
 * Manages persisted light/dark theme state synchronized with the `<html>` `dark` class.
 */
export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'light'
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const toggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    } catch {
      // Ignore storage access restrictions
    }
    document.documentElement.classList.toggle('dark', nextTheme === 'dark')
  }

  return { theme, toggleTheme } as const
}
