import { PROFILE_LINKS } from '../config/site'

export type Lang = 'he' | 'en'

export interface Translations {
  seo: {
    title: string
    description: string
    keywords: string
    ogLocale: string
  }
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
    backToProjects: string
    contact: string
    switchToLight: string
    switchToDark: string
  }
  projects: {
    selectAriaLabel: string
    stageAriaLabel: string
    githubSource: string
    linkedinPost: string
    linkedinProfile: string
    downloadPdfHe: string
    downloadPdfEn: string
    pdfPreviewEyebrow: string
    pdfModalClose: string
    pdfModalDownload: string
    pdfDocLangHe: string
    pdfDocLangEn: string
    playVideo: string
    videoPlay: string
    videoPause: string
    videoSeek: string
    videoDemoLabel: string
    gifDemoLabel: string
    gifExpandLabel: string
    runApp: string
    appDemoLabel: string
    appLiveBadge: string
    appSandboxBadge: string
    appSandboxStatus: string
    appSandboxHintPrefix: string
    appSandboxHintMiddle: string
    mediaModalClose: string
    scrollLeft: string
    scrollRight: string
    sidebarTitle: string
    sidebarNavHint: string
    sidebarPrevProject: string
    sidebarNextProject: string
    sidebarDotJump: string
    sidebarActiveBadge: string
    sidebarClickHint: string
    architectureFlowTitle: string
    projectStackAriaLabel: string
    empty: string
  }
  cv: {
    ariaLabel: string
    eyebrow: string
    personName: string
    downloadPdf: string
    profileHeading: string
    profileText: string
    experienceHeading: string
    experienceRole: string
    experiencePeriod: string
    experienceCompany: string
    experienceBullets: readonly string[]
    educationHeading: string
    educationInstitution: string
    educationDegree: string
    educationFocus: string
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
    phoneLabel: string
    phoneDisplay: string
    phoneIntl: string
    profilesLabel: string
  }
  footer: {
    techAriaLabel: string
  }
}

export const TRANSLATIONS: Record<Lang, Translations> = {
  he: {
    seo: {
      title: 'ארתור זרנקין | מהנדס C++, CUDA, ראייה ממוחשבת ו-Edge AI',
      description:
        'פורטפוליו הנדסי של ארתור זרנקין — מהנדס C++20, CUDA, TensorRT, NVIDIA DeepStream, ראייה ממוחשבת ו-Edge AI. הדגמות חיות, מדדי ביצועים ומסמכי ארכיטקטורה.',
      keywords:
        'ארתור זרנקין, Arthur Zarankin, C++, C++20, CUDA, TensorRT, NVIDIA DeepStream, ראייה ממוחשבת, Computer Vision, Edge AI, Deep Learning, ROS2, OpenCV, Dear ImGui, LangGraph, Agentic AI, אופטימיזציית GPU, Nsight',
      ogLocale: 'he_IL',
    },
    hero: {
      name: 'Arthur Zarankin CV',
      role: 'מהנדס מערכות AI וראייה ממוחשבת',
      background:
        'לשעבר מהנדס Deep Learning ו-C++/CUDA ב-OpTeamizer (נרכשה על ידי Deloitte) | B.Sc. במערכות מידע (ממוצע 87)',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      downloadCv: 'הורדת קורות חיים PDF',
      langSwitchLabel: 'English',
      switchToCv: 'קורות חיים',
      switchToProjects: 'צפה בפרויקטים',
      backToProjects: 'חזרה לפרויקטים',
      contact: 'צרו קשר',
      switchToLight: 'מצב בהיר',
      switchToDark: 'מצב כהה',
    },
    projects: {
      selectAriaLabel: 'בחירת פרויקט',
      stageAriaLabel: 'תצוגת פרויקטים',
      githubSource: 'קוד מקור GitHub',
      linkedinPost: 'הפוסט בלינקדאין',
      linkedinProfile: 'פרופיל LinkedIn',
      downloadPdfHe: 'PDF בעברית',
      downloadPdfEn: 'English PDF',
      pdfPreviewEyebrow: 'מסמך ארכיטקטורה וביצועים',
      pdfModalClose: 'סגירת תצוגת PDF',
      pdfModalDownload: 'הורדה',
      pdfDocLangHe: 'עברית · RTL',
      pdfDocLangEn: 'English · LTR',
      playVideo: 'הפעל את הסרטון',
      videoPlay: 'הפעלת סרטון',
      videoPause: 'השהיית סרטון',
      videoSeek: 'מיקום בסרטון',
      videoDemoLabel: 'הדגמת וידאו',
      gifDemoLabel: 'הדגמת סימולציה מונפשת',
      gifExpandLabel: 'הגדלת הדגמת הסימולציה',
      runApp: 'הרץ את האפליקציה',
      appDemoLabel: 'סביבת הרצת אפליקציה (WebAssembly)',
      appLiveBadge: 'WebAssembly · פעיל',
      appSandboxBadge: 'WebAssembly · מוכן לחיבור',
      appSandboxStatus: 'סביבת הרצה WebAssembly / Emscripten מוכנה לחיבור',
      appSandboxHintPrefix: 'לחיבור קומפילציית Emscripten / WebGL2, שמור את קובצי הבנייה תחת',
      appSandboxHintMiddle: 'והזן בקובץ הפרויקט:',
      mediaModalClose: 'סגירת תצוגת מדיה',
      scrollLeft: 'גלול שמאלה בקרוסלה',
      scrollRight: 'גלול ימינה בקרוסלה',
      sidebarTitle: 'פרויקטים הנדסיים',
      sidebarNavHint: 'ניווט / גלילה',
      sidebarPrevProject: 'פרויקט קודם',
      sidebarNextProject: 'פרויקט הבא',
      sidebarDotJump: 'קפיצה לפרויקט המרומז',
      sidebarActiveBadge: 'פעיל',
      sidebarClickHint: 'לחץ לתצוגה',
      architectureFlowTitle: 'דיאגרמת ארכיטקטורה וזרימת נתונים',
      projectStackAriaLabel: 'טכנולוגיות הפרויקט',
      empty: 'לא נמצאו פרויקטים.',
    },
    cv: {
      ariaLabel: 'קורות חיים אינטראקטיביים',
      eyebrow: 'קורות חיים',
      personName: 'ארתור זרנקין',
      downloadPdf: 'הורדת קורות חיים PDF',
      profileHeading: 'פרופיל מקצועי',
      profileText:
        'מהנדס תוכנה המתמחה ב-C++ מודרני (11/14/17/20), NVIDIA CUDA, OpenAI Triton, DeepStream SDK, TensorRT, OpenCV, PyTorch וסביבות Linux. בעל ניסיון באספקת מערכות AI, ראייה ממוחשבת, LLM ו-Embedded ML עתירות ביצועים בסביבות ייצור עבור לקוחות כולל Disney, KLA ו-Deloitte.',
      experienceHeading: 'ניסיון תעסוקתי',
      experienceRole: 'Deep Learning & C++/CUDA Engineer',
      experiencePeriod: 'ינואר 2023 – ינואר 2025',
      experienceCompany: 'OpTeamizer (נרכשה על ידי Deloitte)',
      experienceBullets: [
        'אופטימיזציה והמרה של מודלי גילוי אובייקטים ל-TensorRT, שהובילו להפחתה של 40% בזמן השיהוי (Latency) בפרויקט ייצור עבור Disney.',
        'שיפור ביצועי עיבוד ב-50% עבור פרויקטי ביטחון/צבא ו-KLA באמצעות אופטימיזציות ממוקדות של קרנלים ב-CUDA.',
        'בניית צינורות אנליטיקת וידאו מרובי-מצלמות בזמן אמת באמצעות NVIDIA DeepStream SDK, OpenCV ואלגוריתמי מעקב בקנה מידה רחב.',
        'פיתוח צינור AI בייצור לזיהוי פנים והתממשקות API לרשתות חברתיות לצורך איתור נעדרים.',
        'האצת אלגוריתמים להשוואת וידאו ב-30% באמצעות עיבוד מבוזר על גבי Databricks.',
      ],
      educationHeading: 'השכלה',
      educationInstitution: 'המכללה האקדמית עמק יזרעאל (The Max Stern Yezreel Valley College)',
      educationDegree: 'B.Sc. במערכות מידע (ממוצע 87, 2017–2020)',
      educationFocus:
        'התמקדות ב-C++, Python, אלגוריתמים, OpenCV, CUDA, Docker ו-Azure.',
      coreStackHeading: 'מיומנויות וסטאק טכנולוגי',
      stackCategories: [
        {
          title: 'Languages & Low-Level',
          items: ['C++11/14/17/20', 'CUDA', 'OpenAI Triton', 'Python', 'Multi-threading & SIMD'],
        },
        {
          title: 'Edge AI & Computer Vision',
          items: ['TensorRT', 'NVIDIA DeepStream', 'OpenCV', 'PyTorch', 'NVIDIA NeMo'],
        },
        {
          title: 'Systems, Cloud & Containers',
          items: ['Linux/Bash', 'Docker', 'Databricks', 'Azure', 'SQLite'],
        },
        {
          title: 'Agentic AI & Robotics',
          items: ['LangChain/LangGraph', 'ROS2', 'NVIDIA Jetson Orin', 'STM32F103RCT6'],
        },
      ],
    },
    contactView: {
      ariaLabel: 'צרו קשר',
      eyebrow: 'יצירת קשר ישירה',
      heading: 'ארתור זרנקין',
      subtitle:
        'זמין לשיתופי פעולה ותפקידי הנדסה בתחומי Edge Computer Vision, CUDA, C++20, TensorRT ומערכות AI.',
      emailLabel: 'אימייל',
      emailAddress: PROFILE_LINKS.email,
      copyEmail: 'העתק אימייל',
      emailCopied: 'הכתובת הועתקה',
      phoneLabel: 'טלפון',
      phoneDisplay: PROFILE_LINKS.phoneDisplay,
      phoneIntl: PROFILE_LINKS.phoneIntl,
      profilesLabel: 'פרופילים מקצועיים',
    },
    footer: {
      techAriaLabel: 'תגיות טכנולוגיה',
    },
  },
  en: {
    seo: {
      title: 'Arthur Zarankin | C++, CUDA, Computer Vision & Edge AI Engineer',
      description:
        'Engineering portfolio of Arthur Zarankin — C++20, CUDA, TensorRT, NVIDIA DeepStream, Edge AI, and Autonomous Systems Engineer. Live demos, benchmarks, and architecture briefs.',
      keywords:
        'Arthur Zarankin, ארתור זרנקין, C++, C++20, CUDA, TensorRT, NVIDIA DeepStream, Computer Vision, Edge AI, Deep Learning, ROS2, OpenCV, Dear ImGui, LangGraph, Agentic AI, GPU Optimization, Nsight',
      ogLocale: 'en_US',
    },
    hero: {
      name: 'Arthur Zarankin CV',
      role: 'AI Systems & Edge Computer Vision Engineer',
      background:
        'Former Deep Learning & C++/CUDA Engineer at OpTeamizer (Acquired by Deloitte) | B.Sc. Information Systems (GPA 87)',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      downloadCv: 'Download CV PDF',
      langSwitchLabel: 'עברית',
      switchToCv: 'Interactive CV',
      switchToProjects: 'View Projects',
      backToProjects: 'Back to projects',
      contact: 'Contact',
      switchToLight: 'Light Mode',
      switchToDark: 'Dark Mode',
    },
    projects: {
      selectAriaLabel: 'Select project',
      stageAriaLabel: 'Projects feed',
      githubSource: 'GitHub Source Code',
      linkedinPost: 'LinkedIn Post',
      linkedinProfile: 'LinkedIn Profile',
      downloadPdfHe: 'PDF בעברית',
      downloadPdfEn: 'English PDF',
      pdfPreviewEyebrow: 'Engineering Architecture Brief',
      pdfModalClose: 'Close PDF viewer',
      pdfModalDownload: 'Download',
      pdfDocLangHe: 'עברית · RTL',
      pdfDocLangEn: 'English · LTR',
      playVideo: 'Play the video',
      videoPlay: 'Play video',
      videoPause: 'Pause video',
      videoSeek: 'Seek video timeline',
      videoDemoLabel: 'Video Demo',
      gifDemoLabel: 'Animated Simulation Demo',
      gifExpandLabel: 'Expand simulation demo',
      runApp: 'Run the Application',
      appDemoLabel: 'Interactive WebAssembly Application',
      appLiveBadge: 'WebAssembly · Live',
      appSandboxBadge: 'WebAssembly · Ready',
      appSandboxStatus: 'Interactive Dear ImGui WebAssembly Sandbox — Ready for Deployment',
      appSandboxHintPrefix: 'To attach a compiled Emscripten / WebGL2 bundle, place the build output under',
      appSandboxHintMiddle: 'and set in frontmatter:',
      mediaModalClose: 'Close media viewer',
      scrollLeft: 'Scroll carousel left',
      scrollRight: 'Scroll carousel right',
      sidebarTitle: 'Engineering Projects',
      sidebarNavHint: 'Nav / Scroll',
      sidebarPrevProject: 'Previous project',
      sidebarNextProject: 'Next project',
      sidebarDotJump: 'Jump to hinted project',
      sidebarActiveBadge: 'Active',
      sidebarClickHint: 'Click to view',
      architectureFlowTitle: 'Architecture & Data Flow Diagram',
      projectStackAriaLabel: 'Project stack',
      empty: 'No projects found.',
    },
    cv: {
      ariaLabel: 'Interactive CV',
      eyebrow: 'Curriculum Vitae',
      personName: 'Arthur Zarankin',
      downloadPdf: 'Download CV PDF',
      profileHeading: 'Profile',
      profileText:
        'Software Engineer specializing in modern C++ (11/14/17/20), NVIDIA CUDA, OpenAI Triton, DeepStream SDK, TensorRT, OpenCV, PyTorch, and Linux environments. Experienced in delivering high-performance AI, computer vision, LLM, and embedded ML systems in production environments including Disney, KLA, and Deloitte.',
      experienceHeading: 'Experience',
      experienceRole: 'Deep Learning & C++/CUDA Engineer',
      experiencePeriod: 'Jan 2023 – Jan 2025',
      experienceCompany: 'OpTeamizer (Acquired by Deloitte)',
      experienceBullets: [
        'Optimized and converted object detection models to TensorRT, achieving a 40% reduction in inference latency for a Disney production project.',
        'Improved processing performance by 50% for Defense/Army and KLA projects through targeted CUDA kernel optimizations.',
        'Built real-time multi-camera video analytics pipelines using NVIDIA DeepStream SDK, OpenCV, and tracking algorithms at scale.',
        'Developed a production AI facial recognition and social media API pipeline for missing persons detection.',
        'Accelerated video comparison algorithms by 30% using distributed processing on Databricks.',
      ],
      educationHeading: 'Education',
      educationInstitution: 'The Max Stern Yezreel Valley College',
      educationDegree: 'B.Sc. in Information Systems (GPA 87, 2017–2020)',
      educationFocus:
        'Focusing on C++, Python, algorithms, OpenCV, CUDA, Docker, and Azure.',
      coreStackHeading: 'Skills',
      stackCategories: [
        {
          title: 'Languages & Low-Level',
          items: ['C++11/14/17/20', 'CUDA', 'OpenAI Triton', 'Python', 'Multi-threading & SIMD'],
        },
        {
          title: 'Edge AI & Computer Vision',
          items: ['TensorRT', 'NVIDIA DeepStream', 'OpenCV', 'PyTorch', 'NVIDIA NeMo'],
        },
        {
          title: 'Systems, Cloud & Containers',
          items: ['Linux/Bash', 'Docker', 'Databricks', 'Azure', 'SQLite'],
        },
        {
          title: 'Agentic AI & Robotics',
          items: ['LangChain/LangGraph', 'ROS2', 'NVIDIA Jetson Orin', 'STM32F103RCT6'],
        },
      ],
    },
    contactView: {
      ariaLabel: 'Contact',
      eyebrow: 'Direct Contact',
      heading: 'Arthur Zarankin',
      subtitle:
        'Open to engineering roles and collaborations across Edge Computer Vision, CUDA, C++20, TensorRT, and AI Systems.',
      emailLabel: 'Email',
      emailAddress: PROFILE_LINKS.email,
      copyEmail: 'Copy Email',
      emailCopied: 'Copied',
      phoneLabel: 'Phone',
      phoneDisplay: PROFILE_LINKS.phoneDisplay,
      phoneIntl: PROFILE_LINKS.phoneIntl,
      profilesLabel: 'Professional Profiles',
    },
    footer: {
      techAriaLabel: 'Technology tags',
    },
  },
}
