import { useCallback, useLayoutEffect, useState } from 'react'
import { TRANSLATIONS, type Lang } from '../config/translations'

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
 * מנהל את מצב השפה הדטרמיניסטי כפי שנקבע מה-URL (ללא דריסות רקע מ-localStorage).
 */
export function useLanguage(initialLang: Lang) {
  const [lang, setLang] = useState<Lang>(initialLang)

  const dir = lang === 'he' ? 'rtl' : 'ltr'

  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    syncDocumentSeo(lang)
  }, [lang, dir])

  const setLangDirect = useCallback((nextLang: Lang) => {
    const nextDir = nextLang === 'he' ? 'rtl' : 'ltr'
    setLang(nextLang)
    document.documentElement.lang = nextLang
    document.documentElement.dir = nextDir
    syncDocumentSeo(nextLang)
  }, [])

  return { lang, dir, setLangDirect } as const
}
