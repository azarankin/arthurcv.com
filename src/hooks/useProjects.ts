import { useMemo } from 'react'
import type { Lang } from '../i18n/translations'

export interface ProjectMetric {
  label: string
  value: string
}

export interface ProjectItem {
  slug: string
  title: string
  subtitle: string
  order: number
  hardware: string
  stack: string[]
  metrics: ProjectMetric[]
  githubUrl: string
  thumbnail?: string
  summary: string
  content: string
}

const rawProjectModules = import.meta.glob<string>('../content/projects/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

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

/**
 * Lightweight browser-safe YAML frontmatter parser with no Node Buffer dependency.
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
  const lines = yamlBlock.split('\n')

  let currentKey: string | null = null
  let currentObject: Record<string, string> | null = null

  const flushPendingObject = () => {
    if (currentKey && currentObject && Array.isArray(data[currentKey])) {
      ;(data[currentKey] as unknown[]).push(currentObject)
      currentObject = null
    }
  }

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) {
      continue
    }

    const indent = line.search(/\S/)
    const trimmed = line.trim()

    if (indent === 0) {
      flushPendingObject()
      const sepIndex = trimmed.indexOf(':')
      if (sepIndex === -1) continue

      const key = trimmed.slice(0, sepIndex).trim()
      const rawVal = trimmed.slice(sepIndex + 1).trim()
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

    if (!currentKey) continue

    if (trimmed.startsWith('- ')) {
      flushPendingObject()
      if (!Array.isArray(data[currentKey])) {
        data[currentKey] = []
      }

      const itemText = trimmed.slice(2).trim()
      const colonIdx = itemText.indexOf(':')
      if (colonIdx !== -1) {
        const subKey = itemText.slice(0, colonIdx).trim()
        const subVal = stripQuotes(itemText.slice(colonIdx + 1))
        currentObject = { [subKey]: subVal }
      } else {
        ;(data[currentKey] as unknown[]).push(stripQuotes(itemText))
      }
      continue
    }

    if (currentObject) {
      const colonIdx = trimmed.indexOf(':')
      if (colonIdx !== -1) {
        const subKey = trimmed.slice(0, colonIdx).trim()
        const subVal = stripQuotes(trimmed.slice(colonIdx + 1))
        currentObject[subKey] = subVal
      }
    }
  }

  flushPendingObject()
  return { data, content: body.trim() }
}

function normalizeMetrics(rawMetrics: unknown): ProjectMetric[] {
  if (!Array.isArray(rawMetrics)) return []

  return rawMetrics
    .map((entry): ProjectMetric | null => {
      if (typeof entry === 'object' && entry !== null) {
        const record = entry as Record<string, unknown>
        const label = typeof record.label === 'string' ? record.label : ''
        const value = typeof record.value === 'string' ? record.value : ''
        if (label || value) return { label, value }
      }
      if (typeof entry === 'string') {
        const sep = entry.indexOf(':')
        if (sep !== -1) {
          return {
            label: entry.slice(0, sep).trim(),
            value: entry.slice(sep + 1).trim(),
          }
        }
        return { label: 'Metric', value: entry }
      }
      return null
    })
    .filter((item): item is ProjectMetric => item !== null)
}

function splitLocalizedBody(body: string, lang: Lang): string {
  const parts = body.split(/\n?^---EN---\n?/m)
  const heBody = (parts[0] ?? '').trim()
  const enBody = (parts[1] ?? heBody).trim()
  return lang === 'en' ? enBody : heBody
}

function pickLocalizedString(
  data: Record<string, unknown>,
  keyBase: string,
  lang: Lang,
  fallback = '',
): string {
  const primary = data[`${keyBase}_${lang}`]
  if (typeof primary === 'string' && primary.length > 0) return primary

  const secondary = data[`${keyBase}_${lang === 'he' ? 'en' : 'he'}`]
  if (typeof secondary === 'string' && secondary.length > 0) return secondary

  const plain = data[keyBase]
  return typeof plain === 'string' ? plain : fallback
}

function loadProjects(lang: Lang): ProjectItem[] {
  return Object.entries(rawProjectModules)
    .map(([path, raw]) => {
      const { data, content } = parseFrontmatter(raw)
      const slug = path.split('/').pop()?.replace(/\.md$/, '') ?? path
      const metricsRaw =
        data[`metrics_${lang}`] ??
        data[`metrics_${lang === 'he' ? 'en' : 'he'}`] ??
        data.metrics

      return {
        slug,
        title: pickLocalizedString(data, 'title', lang, slug),
        subtitle: pickLocalizedString(data, 'subtitle', lang),
        order: typeof data.order === 'number' ? data.order : Number.MAX_SAFE_INTEGER,
        hardware: typeof data.hardware === 'string' ? data.hardware : '',
        stack: Array.isArray(data.stack)
          ? data.stack.filter((item): item is string => typeof item === 'string')
          : [],
        metrics: normalizeMetrics(metricsRaw),
        githubUrl: typeof data.githubUrl === 'string' ? data.githubUrl : '',
        thumbnail: typeof data.thumbnail === 'string' ? data.thumbnail : undefined,
        summary: pickLocalizedString(data, 'summary', lang),
        content: splitLocalizedBody(content, lang),
      }
    })
    .sort((a, b) => a.order - b.order)
}

/**
 * Loads unified bilingual project markdown files and resolves fields for the active language.
 */
export function useProjects(lang: Lang): ProjectItem[] {
  return useMemo(() => loadProjects(lang), [lang])
}
