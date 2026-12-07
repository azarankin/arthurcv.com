import { useEffect, useState } from 'react'
import { LANG_STORAGE_KEY } from '../config/site'
import { TRANSLATIONS, type Lang } from '../i18n/translations'

/** מעדכן או יוצר תגית meta ב-head עבור סנכרון SEO דו-לשוני בזמן אמת. */
function setMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

/** מסנכרן את תגיות ה-SEO ו-Open Graph ב-DOM לפי השפה הפעילה. */
function syncDocumentSeo(lang: Lang): void {
  const seo = TRANSLATIONS[lang].seo
  document.title = seo.title
  setMetaTag('name', 'description', seo.description)
  setMetaTag('name', 'keywords', seo.keywords)
  setMetaTag('property', 'og:title', seo.title)
  setMetaTag('property', 'og:description', seo.description)
  setMetaTag('property', 'og:locale', seo.ogLocale)
  setMetaTag('name', 'twitter:title', seo.title)
  setMetaTag('name', 'twitter:description', seo.description)
}

/**
 * Manages persisted Hebrew/English language state synchronized with `<html>` `lang`, `dir`, and SEO meta tags.
 */
export function useLanguage() {
  const [lang, setLang] = useState<Lang>(() => {
    if (typeof window === 'undefined') return 'he'
    try {
      const stored = window.localStorage.getItem(LANG_STORAGE_KEY)
      return stored === 'en' || stored === 'he' ? stored : 'he'
    } catch {
      return 'he'
    }
  })

  const dir = lang === 'he' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    syncDocumentSeo(lang)
  }, [lang, dir])

  const toggleLang = () => {
    const nextLang: Lang = lang === 'he' ? 'en' : 'he'
    const nextDir = nextLang === 'he' ? 'rtl' : 'ltr'
    setLang(nextLang)
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang)
    } catch {
      // Ignore storage access restrictions
    }
    document.documentElement.lang = nextLang
    document.documentElement.dir = nextDir
    syncDocumentSeo(nextLang)
  }

  return { lang, dir, toggleLang } as const
}
