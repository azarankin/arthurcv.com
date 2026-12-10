import { useMemo } from 'react'
import type { Lang } from '../i18n/translations'

export type ProjectMediaType = 'youtube' | 'pdf' | 'gif' | 'app'

export interface ProjectItem {
  slug: string
  order: number
  title: string
  subtitle: string
  hardware: string
  stack: string[]
  aliases?: string[]
  thumbnail?: string
  mediaType: ProjectMediaType
  youtubeId?: string
  gifUrl?: string
  appUrl?: string
  pdfHeUrl?: string
  pdfEnUrl?: string
  githubUrl: string
  linkedinPostUrl?: string
  content: string
}

const rawProjectModules = import.meta.glob<string>('../content/projects/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** מסיר מרכאות עוטפות מערך מחרוזת בודד מתוך ה-Frontmatter. */
function stripQuotes(value: string): string {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\'/g, "'")
  }
  return trimmed
}

/** מחלץ צמד מפתח-ערך משורת YAML פשוטה (`key: value`). */
function parseYamlKeyValue(text: string): [string, string] | null {
  const sepIndex = text.indexOf(':')
  if (sepIndex === -1) return null
  return [text.slice(0, sepIndex).trim(), text.slice(sepIndex + 1).trim()]
}

/** מחזיר מחרוזת לא ריקה או `undefined`. */
function nonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

/**
 * מפענח בלוק YAML Frontmatter בצורה בטוחה בדפדפן ללא תלות בספריות Node.
 */
function parseFrontmatter(raw: string): {
  data: Record<string, unknown>
  content: string
} {
  const normalized = raw.replace(/\r\n/g, '\n')
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) {
    return { data: {}, content: normalized.trim() }
  }

  const [, yamlBlock, body] = match
  const data: Record<string, unknown> = {}
  let currentKey: string | null = null

  for (const line of yamlBlock.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const indent = line.search(/\S/)
    if (indent === 0) {
      const pair = parseYamlKeyValue(trimmed)
      if (!pair) continue

      const [key, rawVal] = pair
      currentKey = key
      if (!rawVal) {
        data[key] = []
      } else if (/^-?\d+(\.\d+)?$/.test(rawVal)) {
        data[key] = Number(rawVal)
      } else {
        data[key] = stripQuotes(rawVal)
      }
      continue
    }

    if (currentKey && trimmed.startsWith('- ')) {
      if (!Array.isArray(data[currentKey])) {
        data[currentKey] = []
      }
      ;(data[currentKey] as unknown[]).push(stripQuotes(trimmed.slice(2)))
    }
  }

  return { data, content: body.trim() }
}

/**
 * בוחר שדה מתורגם לפי השפה הפעילה (he/en) עם נפילה אוטומטית לשפה החלופית.
 */
function resolveLocalizedString(
  data: Record<string, unknown>,
  keyBase: string,
  lang: Lang,
  fallback = '',
): string {
  const fallbackLang: Lang = lang === 'he' ? 'en' : 'he'
  return (
    nonEmptyString(data[`${keyBase}_${lang}`]) ??
    nonEmptyString(data[`${keyBase}_${fallbackLang}`]) ??
    nonEmptyString(data[keyBase]) ??
    fallback
  )
}

/** מפצל תוכן Markdown דו-לשוני סביב מפריד `---EN---` לפי השפה הפעילה. */
function splitLocalizedBody(body: string, lang: Lang): string {
  const [heSection = '', enSection] = body.split(/\n?^---EN---\n?/m)
  return (lang === 'en' ? (enSection ?? heSection) : heSection).trim()
}

/**
 * מפרסר קובץ פרויקט יחיד לאובייקט `ProjectItem` מסודר לפי חוזה ה-Frontmatter החדש.
 */
function parseProjectModule(path: string, raw: string, lang: Lang): ProjectItem {
  const { data, content } = parseFrontmatter(raw)
  const fileBase = path.split('/').pop()?.replace(/\.md$/, '') ?? path
  const slug = nonEmptyString(data.slug) ?? fileBase
  const youtubeId = nonEmptyString(data.youtubeId)
  const gifUrl = nonEmptyString(data.gifUrl)
  const appUrl = nonEmptyString(data.appUrl)
  const filePrefixOrder = Number.parseInt(fileBase.match(/^(\d+)-/)?.[1] ?? '', 10)
  const order =
    typeof data.order === 'number'
      ? data.order
      : Number.isFinite(filePrefixOrder)
        ? filePrefixOrder
        : Number.MIN_SAFE_INTEGER
  const mediaType: ProjectMediaType =
    data.mediaType === 'youtube' && youtubeId
      ? 'youtube'
      : data.mediaType === 'gif' && gifUrl
        ? 'gif'
        : data.mediaType === 'app'
          ? 'app'
          : 'pdf'

  const aliases = Array.isArray(data.aliases)
    ? data.aliases
        .filter((item): item is string => typeof item === 'string' && !item.includes('.'))
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)
    : undefined

  return {
    slug,
    order,
    title: resolveLocalizedString(data, 'title', lang, slug),
    subtitle: resolveLocalizedString(data, 'subtitle', lang),
    hardware: nonEmptyString(data.hardware) ?? '',
    stack: Array.isArray(data.stack)
      ? data.stack.filter((item): item is string => typeof item === 'string')
      : [],
    aliases: aliases && aliases.length > 0 ? aliases : undefined,
    thumbnail: nonEmptyString(data.thumbnail),
    mediaType,
    youtubeId,
    gifUrl,
    appUrl,
    pdfHeUrl: nonEmptyString(data.pdfHeUrl),
    pdfEnUrl: nonEmptyString(data.pdfEnUrl),
    githubUrl: nonEmptyString(data.githubUrl) ?? '',
    linkedinPostUrl: nonEmptyString(data.linkedinPostUrl),
    content: splitLocalizedBody(content, lang),
  }
}

/**
 * טוען וממיין את כל קובצי ה-Markdown של הפרויקטים בסדר יורד (Descending: 07 -> 01),
 * כך שכל פרויקט חדש עם מספר גבוה יותר (08-, 09- וכו') מופיע אוטומטית ראשון בראש האתר ובקרוסלה.
 */
export function loadProjectsForLang(lang: Lang): ProjectItem[] {
  const items = Object.entries(rawProjectModules)
    .map(([path, raw]) => parseProjectModule(path, raw, lang))
    .sort((a, b) => b.order - a.order || b.slug.localeCompare(a.slug))

  const seen = new Set<string>()
  for (const item of items) {
    if (seen.has(item.slug)) {
      throw new Error(`Duplicate project slug detected: "${item.slug}"`)
    }
    seen.add(item.slug)
  }

  return items
}

export function getAllProjectSlugs(): string[] {
  return loadProjectsForLang('en').map((p) => p.slug)
}

export function useProjects(lang: Lang): ProjectItem[] {
  return useMemo(() => loadProjectsForLang(lang), [lang])
}
