/**
 * Shared Tailwind class tokens for the Soft Dim Slate dark palette and Cool Slate light palette.
 */
export const UI_CLASSES = {
  btnPrimary:
    'font-tech-btn inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sky-700 bg-[#0284c7] px-4 py-2.5 text-sm sm:text-[15px] font-semibold text-slate-50 transition-colors hover:bg-sky-700 dark:border-sky-400/80 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300',
  btnSecondary:
    'font-tech-btn inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border-light bg-surface-light px-4 py-2.5 text-sm sm:text-[15px] font-medium text-slate-800 transition-colors hover:border-slate-500 hover:bg-surface-light-hover hover:text-slate-950 dark:border-border-dark dark:bg-surface-dark-alt dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:bg-surface-dark-hover dark:hover:text-slate-100',
  sectionCard:
    'space-y-6 rounded-2xl border border-border-light bg-surface-light p-6 shadow-sm shadow-slate-900/10 sm:p-8 dark:border-border-dark dark:bg-surface-dark dark:shadow-none',
  subCard:
    'rounded-xl border border-border-light bg-surface-light-alt p-5 dark:border-border-dark dark:bg-surface-dark-alt',
  pill:
    'font-tech-btn rounded-full border border-border-light bg-surface-light-alt px-3 py-1 text-xs sm:text-[13px] font-medium text-slate-800 dark:border-slate-600 dark:bg-surface-dark-hover dark:text-sky-200',
  statusBadge:
    'font-tech-btn inline-flex max-w-full items-center gap-1.5 rounded-full border border-emerald-600/35 bg-emerald-100/80 px-3 py-1 text-xs sm:text-[13px] font-medium text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300',
} as const
