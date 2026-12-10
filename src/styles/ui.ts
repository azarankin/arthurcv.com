/**
 * Shared Tailwind class tokens for the Deep Navy/Cyan/Emerald dark palette and Ice-Blue/Sky/Emerald light palette.
 */
export const UI_CLASSES = {
  btnPrimary:
    'font-tech-btn inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sky-600 bg-sky-600 px-4 py-2.5 text-sm sm:text-[15px] font-semibold text-white transition-colors hover:bg-sky-700 dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400',
  btnSecondary:
    'font-tech-btn inline-flex cursor-pointer items-center gap-2 rounded-lg border border-sky-200/80 bg-white px-4 py-2.5 text-sm sm:text-[15px] font-medium text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-slate-900 dark:border-sky-900/60 dark:bg-surface-dark dark:text-slate-200 dark:hover:border-sky-700 dark:hover:bg-surface-dark-hover dark:hover:text-white',
  sectionCard:
    'space-y-6 rounded-2xl border border-sky-200/80 bg-white p-6 shadow-sm shadow-sky-900/5 sm:p-8 dark:border-sky-900/50 dark:bg-surface-dark dark:shadow-none',
  subCard:
    'rounded-xl border border-sky-200/80 bg-sky-50/50 p-5 dark:border-sky-900/50 dark:bg-surface-dark-alt',
  pill:
    'font-tech-btn rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs sm:text-[13px] font-medium text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/70 dark:text-sky-300',
  statusBadge:
    'font-tech-btn inline-flex max-w-full items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs sm:text-[13px] font-medium text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-400',
} as const
