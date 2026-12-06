/**
 * Shared Tailwind class tokens ensuring consistent Dark & Light parity across views.
 */
export const UI_CLASSES = {
  btnPrimary:
    'inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-900 bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white',
  btnSecondary:
    'inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/80',
  sectionCard:
    'space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:shadow-none',
  subCard:
    'rounded-xl border border-zinc-200 bg-zinc-50/80 p-5 dark:border-zinc-800/80 dark:bg-zinc-950/60',
  pill:
    'rounded-full border border-zinc-200 bg-white px-3 py-1 font-mono text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300',
} as const
