import type { MediaModalItem, MediaOpenSource } from '../components/MediaModalViewer'
import { ACTIVE_PROJECT_STORAGE_KEY, LANG_STORAGE_KEY } from '../config/site'
import type { ProjectItem, SecondaryVideoItem } from '../hooks/useProjects'
import type { Lang } from '../config/translations'

type CanonicalMediaSegment = 'pdf' | 'video' | 'app' | 'gif'

export type ParsedCleanRoute =
  | { kind: 'root' }
  | { kind: 'lang_only'; lang: Lang }
  | { kind: 'project'; lang: Lang; slug: string; hasExplicitLang: boolean }
  | {
      kind: 'media'
      lang: Lang
      slug: string
      mediaSegment: string
      explicitPdfLang?: Lang
      hasExplicitLang: boolean
    }
  | { kind: 'invalid' }

const GLOBAL_MEDIA_ALIAS_MAP: Record<string, CanonicalMediaSegment> = {
  pdf: 'pdf',
  guide: 'pdf',
  video: 'video',
  youtube: 'video',
  app: 'app',
  application: 'app',
  gif: 'gif',
  simulation: 'gif',
}

/**
 * מפרסר נתיב URL נקי לפי חוקי הניתוב הדו-לשוניים (עד 3 מקטעים ללא סיומות קובץ):
 * - `/` -> root
 * - `/he` | `/en` -> lang_only
 * - `/<slug>` -> project (en)
 * - `/en/<slug>` | `/he/<slug>` -> project (en/he)
 * - `/<slug>/<media>` -> media (en)
 * - `/en/<slug>/<media>` | `/he/<slug>/<media>` -> media (en/he)
 * - כל נתיב אחר -> invalid
 */
export function parseCleanRoute(
  pathname: string,
  validSlugs: ReadonlySet<string>,
): ParsedCleanRoute {
  const segments = pathname.split('/').filter(Boolean)

  if (segments.length === 0) {
    return { kind: 'root' }
  }

  if (segments.length === 1) {
    const [first] = segments
    if (first === 'he' || first === 'en') {
      return { kind: 'lang_only', lang: first }
    }
    if (validSlugs.has(first)) {
      return { kind: 'project', lang: 'en', slug: first, hasExplicitLang: false }
    }
    return { kind: 'invalid' }
  }

  if (segments.length === 2) {
    const [first, second] = segments
    if ((first === 'he' || first === 'en') && validSlugs.has(second)) {
      return { kind: 'project', lang: first, slug: second, hasExplicitLang: true }
    }
    if (validSlugs.has(first) && !second.includes('.')) {
      return {
        kind: 'media',
        lang: 'en',
        slug: first,
        mediaSegment: second,
        hasExplicitLang: false,
      }
    }
    return { kind: 'invalid' }
  }

  if (segments.length === 3) {
    const [first, second, third] = segments
    if ((first === 'he' || first === 'en') && validSlugs.has(second) && !third.includes('.')) {
      return {
        kind: 'media',
        lang: first,
        slug: second,
        mediaSegment: third,
        hasExplicitLang: true,
      }
    }
    if (
      validSlugs.has(first) &&
      (second === 'he' || second === 'en') &&
      (third.toLowerCase() === 'pdf' || third.toLowerCase() === 'guide')
    ) {
      return {
        kind: 'media',
        lang: 'en',
        slug: first,
        mediaSegment: third,
        explicitPdfLang: second,
        hasExplicitLang: false,
      }
    }
    return { kind: 'invalid' }
  }

  if (segments.length === 4) {
    const [uiLangSeg, slugSeg, pdfLangSeg, mediaSeg] = segments
    if (
      (uiLangSeg === 'he' || uiLangSeg === 'en') &&
      validSlugs.has(slugSeg) &&
      (pdfLangSeg === 'he' || pdfLangSeg === 'en') &&
      (mediaSeg.toLowerCase() === 'pdf' || mediaSeg.toLowerCase() === 'guide')
    ) {
      return {
        kind: 'media',
        lang: uiLangSeg,
        slug: slugSeg,
        mediaSegment: mediaSeg,
        explicitPdfLang: pdfLangSeg,
        hasExplicitLang: true,
      }
    }
    return { kind: 'invalid' }
  }

  return { kind: 'invalid' }
}

/** ממיר סוג מדיה לנתיב הקנוני ב-URL (למשל `he/pdf`, `en/pdf`, `video1`..`video3`). */
export function getCanonicalMediaSegment(media: MediaModalItem): string {
  if (media.type === 'pdf') return `${media.docLang}/pdf`
  if (media.type === 'youtube') return media.videoSlug ?? 'video'
  return media.type
}

/**
 * מתאים מקטע URL לסרטון משני (`secondaryVideos`) בתוך הפרויקט.
 */
function resolveSecondaryVideoForProject(
  project: ProjectItem,
  videoSegment: string,
): SecondaryVideoItem | null {
  if (!videoSegment || videoSegment.includes('.') || !project.secondaryVideos) return null
  const normalized = videoSegment.trim().toLowerCase()
  return project.secondaryVideos.find((v) => v.slug === normalized) ?? null
}

/**
 * מתאים מקטע URL לסרטון משני (`secondaryVideos`) בתוך הפרויקט ומחזיר `MediaModalItem`.
 */
export function resolveSecondaryVideoModalItem(
  project: ProjectItem,
  videoSegment: string,
  lang: Lang,
  openSource: MediaOpenSource = 'url',
): { videoSlug: string; modalItem: MediaModalItem } | null {
  const secondary = resolveSecondaryVideoForProject(project, videoSegment)
  if (!secondary) return null
  const label = lang === 'he' ? secondary.labelHe : secondary.labelEn
  return {
    videoSlug: secondary.slug,
    modalItem: {
      type: 'youtube',
      youtubeId: secondary.youtubeId,
      title: `${project.title} — ${label}`,
      videoSlug: secondary.slug,
      openSource,
    },
  }
}

/**
 * מתאים מקטע `<media>` מול כינויים גלובליים או `aliases` ספציפיים לפרויקט,
 * ומחזיר אובייקט `MediaModalItem` מוכן לפתיחה (או `null` אם אינו קיים/אינו נתמך בפרויקט).
 */
export function resolveMediaForProject(
  project: ProjectItem,
  mediaSegment: string,
  lang: Lang,
  openSource: MediaOpenSource = 'url',
  explicitPdfLang?: Lang,
): { canonicalMedia: CanonicalMediaSegment; modalItem: MediaModalItem } | null {
  if (!mediaSegment || mediaSegment.includes('.')) return null
  const normalized = mediaSegment.trim().toLowerCase()

  let canonical: CanonicalMediaSegment | undefined = GLOBAL_MEDIA_ALIAS_MAP[normalized]
  if (!canonical && project.aliases?.includes(normalized)) {
    canonical = project.mediaType === 'youtube' ? 'video' : project.mediaType
  }
  if (!canonical) return null

  if (canonical === 'pdf') {
    const targetPdfLang = explicitPdfLang ?? lang
    const preferredUrl =
      targetPdfLang === 'he'
        ? project.pdfHeUrl ?? project.pdfEnUrl
        : project.pdfEnUrl ?? project.pdfHeUrl
    if (!preferredUrl) return null
    const docLang: Lang =
      preferredUrl === project.pdfHeUrl && (targetPdfLang === 'he' || !project.pdfEnUrl)
        ? 'he'
        : 'en'
    return {
      canonicalMedia: 'pdf',
      modalItem: {
        type: 'pdf',
        url: preferredUrl,
        title: project.title,
        docLang,
        openSource,
      },
    }
  }

  if (canonical === 'video') {
    if (project.mediaType !== 'youtube' || !project.youtubeId) return null
    return {
      canonicalMedia: 'video',
      modalItem: {
        type: 'youtube',
        youtubeId: project.youtubeId,
        title: project.title,
        openSource,
      },
    }
  }

  if (canonical === 'app') {
    if (project.mediaType !== 'app') return null
    return {
      canonicalMedia: 'app',
      modalItem: {
        type: 'app',
        title: project.title,
        appUrl: project.appUrl,
        thumbnail: project.thumbnail,
        hardware: project.hardware,
        openSource,
      },
    }
  }

  if (canonical === 'gif') {
    if (project.mediaType !== 'gif' || !project.gifUrl) return null
    return {
      canonicalMedia: 'gif',
      modalItem: {
        type: 'gif',
        url: project.gifUrl,
        title: project.title,
        openSource,
      },
    }
  }

  return null
}

/** בודק אם ב-pathname הנוכחי מופיע slug של פרויקט (כולל נתיבי מדיה). */
export function hasProjectSlugInPath(
  pathname: string,
  validSlugs: ReadonlySet<string>,
): boolean {
  const parsed = parseCleanRoute(pathname, validSlugs)
  return parsed.kind === 'project' || parsed.kind === 'media'
}

export function readStoredLang(fallback: Lang = 'he'): Lang {
  if (typeof window === 'undefined') return fallback
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY)
    return stored === 'en' || stored === 'he' ? stored : fallback
  } catch {
    return fallback
  }
}

export function writeStoredLang(lang: Lang): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang)
  } catch {
    // Ignore storage access restrictions
  }
}

export function readStoredActiveProject(validSlugs: ReadonlySet<string>): string | null {
  if (typeof window === 'undefined') return null
  try {
    const stored = window.localStorage.getItem(ACTIVE_PROJECT_STORAGE_KEY)
    return stored && validSlugs.has(stored) ? stored : null
  } catch {
    return null
  }
}

export function writeStoredActiveProject(slug: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(ACTIVE_PROJECT_STORAGE_KEY, slug)
  } catch {
    // Ignore storage access restrictions
  }
}
