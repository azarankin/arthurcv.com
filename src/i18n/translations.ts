export type Lang = 'he' | 'en'

export interface Translations {
  hero: {
    name: string
    role: string
    background: string
    github: string
    linkedin: string
    downloadCv: string
    langSwitchLabel: string
    switchToCv: string
    switchToProjects: string
    contact: string
    switchToLight: string
    switchToDark: string
  }
  projects: {
    selectAriaLabel: string
    stageAriaLabel: string
    projectLabel: string
    architectureSummary: string
    architectureBenchmarks: string
    repository: string
    nextProject: string
    backToTop: string
    scrollLeft: string
    scrollRight: string
    closeDrawer: string
    empty: string
  }
  cv: {
    ariaLabel: string
    eyebrow: string
    personName: string
    downloadPdf: string
    experienceHeading: string
    experienceRole: string
    experienceCompany: string
    experienceBullets: readonly string[]
    educationHeading: string
    educationDegree: string
    coreStackHeading: string
    stackCategories: readonly {
      title: string
      items: readonly string[]
    }[]
  }
  contactView: {
    ariaLabel: string
    eyebrow: string
    heading: string
    subtitle: string
    emailLabel: string
    emailAddress: string
    copyEmail: string
    emailCopied: string
    locationLabel: string
    locationValue: string
    profilesLabel: string
  }
  footer: {
    techAriaLabel: string
  }
}

export const TRANSLATIONS: Record<Lang, Translations> = {
  he: {
    hero: {
      name: 'Arthur Zarankin CV',
      role: 'מהנדס מערכות AI וראייה ממוחשבת לקצה',
      background:
        'לשעבר מהנדס C++ וראייה ממוחשבת ב-OpTeamizer / Deloitte | בוגר B.Sc. במערכות מידע (ממוצע 87)',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      downloadCv: 'הורדת קורות חיים PDF',
      langSwitchLabel: 'English',
      switchToCv: 'קורות חיים',
      switchToProjects: 'צפה בפרויקטים',
      contact: 'צרו קשר',
      switchToLight: 'מצב בהיר',
      switchToDark: 'מצב כהה',
    },
    projects: {
      selectAriaLabel: 'בחירת פרויקט',
      stageAriaLabel: 'תצוגת פרויקטים',
      projectLabel: 'פרויקט',
      architectureSummary: 'תקציר ארכיטקטורה',
      architectureBenchmarks: 'ארכיטקטורה וביצועים',
      repository: 'קוד מקור',
      nextProject: 'הפרויקט הבא',
      backToTop: 'חזרה לראש העמוד',
      scrollLeft: 'גלול שמאלה בקרוסלה',
      scrollRight: 'גלול ימינה בקרוסלה',
      closeDrawer: 'סגירה',
      empty: 'לא נמצאו פרויקטים.',
    },
    cv: {
      ariaLabel: 'קורות חיים אינטראקטיביים',
      eyebrow: 'קורות חיים',
      personName: 'ארתור זרנקין',
      downloadPdf: 'הורדת קורות חיים PDF',
      experienceHeading: 'ניסיון תעסוקתי',
      experienceRole: 'C++ / CUDA / Computer Vision Engineer',
      experienceCompany: 'OpTeamizer (נרכשה על ידי Deloitte)',
      experienceBullets: [
        'פיתוח מנוע הטלמטריה בזמן אמת opteamonitor ב-C++ וב-ImGui לניטור ביצועים ודיאגנוסטיקה דלת-תקורה.',
        'הנדסה ואופטימיזציה של מערכות ראייה ממוחשבת מואצות חומרה עם CUDA, TensorRT ו-DeepStream על ארכיטקטורות Edge GPU.',
      ],
      educationHeading: 'השכלה',
      educationDegree: 'B.Sc. במערכות מידע — ממוצע 87',
      coreStackHeading: 'סטאק טכנולוגי',
      stackCategories: [
        {
          title: 'Languages & Low-Level',
          items: ['C++20', 'CUDA', 'C', 'Python', 'ImGui', 'SQLite', 'CMake'],
        },
        {
          title: 'Edge AI & Vision',
          items: [
            'TensorRT',
            'NVIDIA DeepStream',
            'NVIDIA Metropolis',
            'OpenCV',
            'NVIDIA NeMo (ASR/TTS)',
          ],
        },
        {
          title: 'Robotics & Embedded',
          items: [
            'ROS',
            'ROS2',
            'NVIDIA Jetson Orin NX',
            'STM32F103RCT6',
            '2-Axis Pan-Tilt Control',
          ],
        },
        {
          title: 'Agentic AI & Automation',
          items: [
            'LangGraph',
            'n8n',
            'Docker',
            'Dual-Model Consensus',
            'Telegram Bot API',
          ],
        },
      ],
    },
    contactView: {
      ariaLabel: 'צרו קשר',
      eyebrow: 'יצירת קשר ישירה',
      heading: 'ארתור זרנקין',
      subtitle:
        'זמין לשיתופי פעולה ותפקידי הנדסה בתחומי Edge Computer Vision, CUDA, Robotics ומערכות AI.',
      emailLabel: 'אימייל',
      emailAddress: 'contact@arthurcv.com',
      copyEmail: 'העתק אימייל',
      emailCopied: 'הכתובת הועתקה',
      locationLabel: 'מיקום',
      locationValue: 'נוף הגליל, ישראל',
      profilesLabel: 'פרופילים מקצועיים',
    },
    footer: {
      techAriaLabel: 'תגיות טכנולוגיה',
    },
  },
  en: {
    hero: {
      name: 'Arthur Zarankin CV',
      role: 'AI Systems & Edge Computer Vision Engineer',
      background:
        'Former C++ & Computer Vision Engineer at OpTeamizer / Deloitte | B.Sc. Information Systems (GPA 87)',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      downloadCv: 'Download CV PDF',
      langSwitchLabel: 'עברית',
      switchToCv: 'Interactive CV',
      switchToProjects: 'View Projects',
      contact: 'Contact',
      switchToLight: 'Light Mode',
      switchToDark: 'Dark Mode',
    },
    projects: {
      selectAriaLabel: 'Select project',
      stageAriaLabel: 'Projects feed',
      projectLabel: 'Project',
      architectureSummary: 'Architecture Summary',
      architectureBenchmarks: 'Architecture & Benchmarks',
      repository: 'Repository',
      nextProject: 'Next Project',
      backToTop: 'Back to Top',
      scrollLeft: 'Scroll carousel left',
      scrollRight: 'Scroll carousel right',
      closeDrawer: 'Close drawer',
      empty: 'No projects found.',
    },
    cv: {
      ariaLabel: 'Interactive CV',
      eyebrow: 'Curriculum Vitae',
      personName: 'Arthur Zarankin',
      downloadPdf: 'Download CV PDF',
      experienceHeading: 'Experience',
      experienceRole: 'C++ / CUDA / Computer Vision Engineer',
      experienceCompany: 'OpTeamizer (acquired by Deloitte)',
      experienceBullets: [
        'Built the opteamonitor real-time telemetry engine in C++ and ImGui for low-overhead runtime diagnostics and system observability.',
        'Engineered and optimized hardware-accelerated computer vision systems leveraging CUDA, TensorRT, and DeepStream on edge GPU architectures.',
      ],
      educationHeading: 'Education',
      educationDegree: 'B.Sc. in Information Systems — GPA 87',
      coreStackHeading: 'Core Stack',
      stackCategories: [
        {
          title: 'Languages & Low-Level',
          items: ['C++20', 'CUDA', 'C', 'Python', 'ImGui', 'SQLite', 'CMake'],
        },
        {
          title: 'Edge AI & Vision',
          items: [
            'TensorRT',
            'NVIDIA DeepStream',
            'NVIDIA Metropolis',
            'OpenCV',
            'NVIDIA NeMo (ASR/TTS)',
          ],
        },
        {
          title: 'Robotics & Embedded',
          items: [
            'ROS',
            'ROS2',
            'NVIDIA Jetson Orin NX',
            'STM32F103RCT6',
            '2-Axis Pan-Tilt Control',
          ],
        },
        {
          title: 'Agentic AI & Automation',
          items: [
            'LangGraph',
            'n8n',
            'Docker',
            'Dual-Model Consensus',
            'Telegram Bot API',
          ],
        },
      ],
    },
    contactView: {
      ariaLabel: 'Contact',
      eyebrow: 'Direct Contact',
      heading: 'Arthur Zarankin',
      subtitle:
        'Open to engineering roles and collaborations across Edge Computer Vision, CUDA, Robotics, and AI Systems.',
      emailLabel: 'Email',
      emailAddress: 'contact@arthurcv.com',
      copyEmail: 'Copy Email',
      emailCopied: 'Copied',
      locationLabel: 'Location',
      locationValue: 'Nof HaGalil, Israel',
      profilesLabel: 'Professional Profiles',
    },
    footer: {
      techAriaLabel: 'Technology tags',
    },
  },
}
