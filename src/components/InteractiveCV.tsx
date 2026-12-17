import { motion } from 'framer-motion'
import { Briefcase, Cpu, FileDown, GraduationCap, Layers, User } from 'lucide-react'
import { PROFILE_LINKS } from '../config/site'
import { TRANSLATIONS, type Lang } from '../config/translations'
import { UI_CLASSES } from '../config/ui-dynamic-style'
import { SubViewHeader, TechTagList } from './shared/UiPrimitives'

interface InteractiveCVProps {
  lang: Lang
  onClose: () => void
}

/**
 * Localized Interactive CV view covering profile, OpTeamizer/Deloitte experience, education, and skills.
 */
export function InteractiveCV({ lang, onClose }: InteractiveCVProps) {
  const t = TRANSLATIONS[lang].cv
  const heroT = TRANSLATIONS[lang].hero

  return (
    <motion.section
      aria-label={t.ariaLabel}
      initial={{ opacity: 0, filter: 'blur(10px)', y: 8 }}
      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      exit={{ opacity: 0, filter: 'blur(8px)', y: -4 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={UI_CLASSES.sectionCard}
    >
      <div className="space-y-3 border-b border-sky-200/80 pb-6 dark:border-sky-900/50">
        <SubViewHeader
          title={t.eyebrow}
          closeLabel={heroT.backToProjects}
          onClose={onClose}
          titleTestId="cv-page-title"
          closeTestId="cv-close-btn"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl dark:text-slate-100">
            {t.personName}
          </p>

          <a
            href={PROFILE_LINKS.cvPdf}
            download={PROFILE_LINKS.cvFileName}
            className={`${UI_CLASSES.btnPrimary} py-2`}
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>{t.downloadPdf}</span>
          </a>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <User className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          <h3 className="font-mono text-xs uppercase tracking-widest text-slate-600 dark:text-sky-300/80">
            {t.profileHeading}
          </h3>
        </div>
        <p
          className={`${UI_CLASSES.subCard} text-base leading-relaxed text-slate-700 md:text-[17px] dark:text-slate-300`}
        >
          {t.profileText}
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <Briefcase className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          <h3 className="font-mono text-xs uppercase tracking-widest text-slate-600 dark:text-sky-300/80">
            {t.experienceHeading}
          </h3>
        </div>

        <article className={`space-y-3 ${UI_CLASSES.subCard}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t.experienceRole}
              </h4>
              <p className="mt-0.5 font-mono text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                {t.experiencePeriod}
              </p>
            </div>
            <span className={UI_CLASSES.statusBadge}>{t.experienceCompany}</span>
          </div>

          <ul className="list-disc space-y-2.5 ps-5 text-base leading-relaxed text-slate-700 md:text-[17px] dark:text-slate-300">
            {t.experienceBullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </article>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <GraduationCap className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          <h3 className="font-mono text-xs uppercase tracking-widest text-slate-600 dark:text-sky-300/80">
            {t.educationHeading}
          </h3>
        </div>

        <article className={`space-y-2 ${UI_CLASSES.subCard}`}>
          <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {t.educationInstitution}
          </h4>
          <p className="text-base font-medium text-emerald-700 dark:text-emerald-400">
            {t.educationDegree}
          </p>
          <p className="text-base leading-relaxed text-slate-600 md:text-[17px] dark:text-slate-300">
            {t.educationFocus}
          </p>
        </article>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <Layers className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          <h3 className="font-mono text-xs uppercase tracking-widest text-slate-600 dark:text-sky-300/80">
            {t.coreStackHeading}
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {t.stackCategories.map((category) => (
            <div key={category.title} className={`space-y-3 p-4 ${UI_CLASSES.subCard}`}>
              <div className="flex items-center gap-2">
                <Cpu className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <h4 className="text-base font-medium text-slate-800 dark:text-slate-100">
                  {category.title}
                </h4>
              </div>
              <TechTagList items={category.items} compact />
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  )
}
