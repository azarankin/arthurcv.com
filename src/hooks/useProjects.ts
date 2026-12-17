import { useMemo } from 'react'
import type { Lang } from '../config/translations'

export type ProjectMediaType = 'youtube' | 'pdf' | 'gif' | 'app'

export const MAX_SECONDARY_VIDEOS = 3 as const

export interface SecondaryVideoItem {
  slug: string
  labelHe: string
  labelEn: string
  youtubeId: string
}

export interface ProjectItem {
  slug: string
  order: number
  title: string
  subtitle: string
  hardware: string
  stack: string[]
  aliases?: string[]
  secondaryVideos?: readonly SecondaryVideoItem[]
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

const rawProjectModules = import.meta.glob<string>('../content/*.md', {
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
  let currentObject: Record<string, unknown> | null = null

  const parseScalar = (rawVal: string): string | number => {
    if (/^-?\d+(\.\d+)?$/.test(rawVal)) {
      return Number(rawVal)
    }
    return stripQuotes(rawVal)
  }

  for (const line of yamlBlock.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const indent = line.search(/\S/)
    if (indent === 0) {
      const pair = parseYamlKeyValue(trimmed)
      if (!pair) continue

      const [key, rawVal] = pair
      currentKey = key
      currentObject = null
      if (!rawVal) {
        data[key] = []
      } else {
        data[key] = parseScalar(rawVal)
      }
      continue
    }

    if (currentKey && trimmed.startsWith('- ')) {
      if (!Array.isArray(data[currentKey])) {
        data[currentKey] = []
      }
      const itemText = trimmed.slice(2).trim()
      const pair = parseYamlKeyValue(itemText)
      if (pair) {
        const [k, v] = pair
        const obj: Record<string, unknown> = { [k]: parseScalar(v) }
        ;(data[currentKey] as unknown[]).push(obj)
        currentObject = obj
      } else {
        currentObject = null
        ;(data[currentKey] as unknown[]).push(stripQuotes(itemText))
      }
      continue
    }

    if (currentKey && currentObject) {
      const pair = parseYamlKeyValue(trimmed)
      if (pair) {
        const [k, v] = pair
        currentObject[k] = parseScalar(v)
      }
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

/** מפרסר ומאמת עד 3 סרטונים משניים (`secondaryVideos`) מתוך Frontmatter. */
function parseSecondaryVideos(rawVideos: unknown, slug: string): SecondaryVideoItem[] | undefined {
  if (!Array.isArray(rawVideos)) return undefined
  if (rawVideos.length > MAX_SECONDARY_VIDEOS) {
    throw new Error(
      `Project "${slug}" exceeds maximum of ${MAX_SECONDARY_VIDEOS} secondaryVideos`,
    )
  }

  const parsedVideos: SecondaryVideoItem[] = []
  const seenVideoSlugs = new Set<string>()
  for (const rawItem of rawVideos) {
    if (typeof rawItem !== 'object' || rawItem === null) continue
    const record = rawItem as Record<string, unknown>
    const vSlug = nonEmptyString(record.slug)?.toLowerCase()
    const labelHe = nonEmptyString(record.labelHe)
    const labelEn = nonEmptyString(record.labelEn)
    const youtubeId = nonEmptyString(record.youtubeId)
    if (!vSlug || !labelHe || !labelEn || !youtubeId) {
      throw new Error(`Invalid secondaryVideo entry in project "${slug}"`)
    }
    if (seenVideoSlugs.has(vSlug)) {
      throw new Error(`Duplicate secondaryVideo slug "${vSlug}" in project "${slug}"`)
    }
    seenVideoSlugs.add(vSlug)
    parsedVideos.push({ slug: vSlug, labelHe, labelEn, youtubeId })
  }

  return parsedVideos.length > 0 ? parsedVideos : undefined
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
  const filePrefixOrder = Number.parseInt(fileBase.match(/^(\d+)[-_]/)?.[1] ?? '', 10)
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

  const secondaryVideos = parseSecondaryVideos(data.secondaryVideos, slug)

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
    secondaryVideos,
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
const projectsCache = new Map<Lang, ProjectItem[]>()

export function loadProjectsForLang(lang: Lang): ProjectItem[] {
  const cached = projectsCache.get(lang)
  if (cached) return cached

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

  projectsCache.set(lang, items)
  return items
}

export function getAllProjectSlugs(): string[] {
  return loadProjectsForLang('en').map((p) => p.slug)
}

export function useProjects(lang: Lang): ProjectItem[] {
  return useMemo(() => loadProjectsForLang(lang), [lang])
}
