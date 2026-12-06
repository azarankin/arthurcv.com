import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { createPortal } from 'react-dom'
import ReactMarkdown from 'react-markdown'
import type { ProjectItem } from '../hooks/useProjects'
import { TRANSLATIONS, type Lang } from '../i18n/translations'

interface ProjectDrawerProps {
  lang: Lang
  project: ProjectItem | null
  onClose: () => void
}

/**
 * Portal-rendered Markdown drawer for project architecture and benchmarks with dark/light parity.
 */
export function ProjectDrawer({ lang, project, onClose }: ProjectDrawerProps) {
  if (typeof document === 'undefined') return null

  const t = TRANSLATIONS[lang].projects
  const isRtl = lang === 'he'

  const drawerMarkup = (
    <AnimatePresence>
      {project && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          lang={lang}
          className="fixed inset-0 z-50 flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-zinc-950/40 backdrop-blur-sm dark:bg-black/75"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} ${t.architectureBenchmarks}`}
            initial={{ x: isRtl ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? '-100%' : '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className={`relative z-10 h-full w-full max-w-2xl overflow-y-auto bg-white p-5 text-zinc-700 shadow-2xl sm:p-8 dark:bg-zinc-950 dark:text-zinc-300 ${
              isRtl
                ? 'border-e border-zinc-200 dark:border-zinc-800'
                : 'border-s border-zinc-200 dark:border-zinc-800'
            }`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-5 dark:border-zinc-800">
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
                  {t.architectureBenchmarks}
                </p>
                <h3 className="text-lg font-semibold text-zinc-900 sm:text-xl dark:text-zinc-100">
                  {project.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.closeDrawer}
                className="shrink-0 cursor-pointer rounded-lg border border-zinc-200 bg-zinc-100 p-2 text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              <ReactMarkdown
                components={{
                  h2: ({ children }) => (
                    <h4 className="mt-6 border-b border-zinc-200 pb-2 text-base font-semibold text-zinc-900 first:mt-0 dark:border-zinc-800/80 dark:text-zinc-100">
                      {children}
                    </h4>
                  ),
                  h3: ({ children }) => (
                    <h5 className="mt-4 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                      {children}
                    </h5>
                  ),
                  p: ({ children }) => (
                    <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {children}
                    </p>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc space-y-2 ps-5 text-zinc-700 dark:text-zinc-300">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal space-y-2 ps-5 text-zinc-700 dark:text-zinc-300">
                      {children}
                    </ol>
                  ),
                  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                  strong: ({ children }) => (
                    <strong className="font-semibold text-zinc-950 dark:text-zinc-100">
                      {children}
                    </strong>
                  ),
                  pre: ({ children }) => (
                    <pre
                      dir="ltr"
                      className="my-4 overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-100 p-4 font-mono text-xs leading-relaxed text-zinc-900 [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-200"
                    >
                      {children}
                    </pre>
                  ),
                  code: ({ children }) => (
                    <code
                      dir="ltr"
                      className="rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      {children}
                    </code>
                  ),
                  table: ({ children }) => (
                    <div className="my-4 w-full overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
                      <table className="w-full border-collapse text-start text-xs sm:text-sm">
                        {children}
                      </table>
                    </div>
                  ),
                  thead: ({ children }) => (
                    <thead className="border-b border-zinc-200 bg-zinc-100 font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-400">
                      {children}
                    </thead>
                  ),
                  tbody: ({ children }) => (
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/70">
                      {children}
                    </tbody>
                  ),
                  tr: ({ children }) => (
                    <tr className="transition-colors hover:bg-zinc-100/70 dark:hover:bg-zinc-900/40">
                      {children}
                    </tr>
                  ),
                  th: ({ children }) => (
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium text-zinc-900 dark:text-zinc-200">
                      {children}
                    </th>
                  ),
                  td: ({ children }) => (
                    <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">{children}</td>
                  ),
                }}
              >
                {project.content}
              </ReactMarkdown>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )

  return createPortal(drawerMarkup, document.body)
}
