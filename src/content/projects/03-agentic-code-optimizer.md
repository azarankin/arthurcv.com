---
order: 3
slug: "code_optimizer"
thumbnail: "/thumbnails/03-optimizer.svg"
mediaType: "pdf"
pdfHeUrl: "/pdfs/sample-architecture-he.pdf"
pdfEnUrl: "/pdfs/sample-architecture-en.pdf"
secondaryVideos:
  - slug: "video1"
    labelHe: "וידאו 1"
    labelEn: "Video 1"
    youtubeId: "UlxY681SNGs"
  - slug: "video2"
    labelHe: "וידאו 2"
    labelEn: "Video 2"
    youtubeId: "ti69TY3WSmE"
  - slug: "video3"
    labelHe: "וידאו 3"
    labelEn: "Video 3"
    youtubeId: "rfw4fM4OqvI"
hardware: "Dockerized Multi-Core & CUDA Target Runners"
stack:
  - "Python"
  - "LangGraph"
  - "SQLite"
  - "Docker"
  - "C++"
  - "CUDA"
  - "OpenCV"
  - "DeepStream"
githubUrl: "https://github.com/azarankin/"
title_he: "Agentic Code Optimizer"
title_en: "Agentic Code Optimizer"
subtitle_he: "מערכת ריבוי-סוכנים ב-Python, LangGraph ו-SQLite לאופטימיזציית C++, CUDA, OpenCV ו-DeepStream מול Golden Outputs ב-Docker"
subtitle_en: "Multi-agent Python, LangGraph, and SQLite system for automated C++, CUDA, OpenCV, and DeepStream optimization against Golden Outputs in Docker"
---

- **תזמור מבוסס מכונת מצבים**: סריקה ותכנון שיפורי קוד אוטומטיים ב-**Python** ו-**LangGraph** עבור מודולי **C++20**, **CUDA**, **OpenCV** ו-**DeepStream**.
- **אכיפת Golden Output Parity**: דחייה אוטומטית של כל אופטימיזציה החורגת מהפלט המדויק של גרסת הבסיס.
- **בידוד והדירות ב-Docker**: קימפול ומדידת זמני ריצה בקונטיינרים מבודדים בשילוב פרופיל **nsys / ncu** אמיתי.
- **זיכרון ניסויים ב-SQLite**: תיעוד מלא של כל טלאי, שגיאת מהדר ושינוי בביצועים למניעת חזרה על ניסיונות כושלים.

## ארכיטקטורה וזרימת נתונים

![זרימת עבודה רב-סוכנית ב-LangGraph ובקרת Golden Outputs](/thumbnails/03-optimizer.svg)

```text
Source Repo ─▶ AST/Profiler Scan ─▶ LangGraph Planner ─▶ Patch Authoring
       ─▶ Docker Build & Run ─▶ Golden Output Diff + nsys/ncu Gate ─▶ SQLite Commit
```

1. **בניית בסיס השוואה (Baseline)**: הקוד המקורי מקומפל ומורץ בתוך קונטיינר **Docker** להפקת **Golden Outputs** ומדדי פרופיל בסיס (`nsys` / `ncu`).
2. **לולאת שיפור ב-LangGraph**: סוכן התכנון מזהה צווארי בקבוק כגון העתקות זיכרון מיותרות או גישות לא מלוכדות ב-CUDA, וסוכן הכתיבה מפיק טלאי ממוקד.
3. **אימות דטרמיניסטי ומדד זמן**: כל טלאי נבחן מול סף הסטייה של ה-Golden Outputs ומתועד ב-**SQLite** לפני אישור האצה.

## אתגרים טכניים וצווארי בקבוק שנפתרו

- **שינויי דיוק נומרי באופטימיזציה**: דגלי קומפילציה אגרסיביים או שינוי סדר חיבור בנקודה צפה עלולים לשבור פלטים; שער ה-Diff הדטרמיניסטי פוסל חריגות אוטומטית.
- **מניעת לולאות כישלון של סוכנים**: רישום מצב הטלאים ושגיאות המהדר ב-**SQLite** מונע מהסוכן לשחזר אסטרטגיות שנכשלו ומאפשר שחזור הרצה.
- **הפרדת סביבות ותלויות GPU**: שימוש בקונטיינרי **Docker** ייעודיים שומר על תלויות CUDA, OpenCV ו-DeepStream נקיות ונטולות התנגשויות.

## מדדי ביצועים ואופטימיזציה

- **Latency**: צמצום זמן ריצה של נתיבים חמים ב-C++ וקרנלים של CUDA המגובה במדידות פרופיילר אמיתיות.
- **Throughput**: הרצה חוזרת מהירה של מועמדים הודות לשמירת מטמון שכבות בנייה ב-Docker.
- **Memory Footprint**: זיהוי וסילוק העתקות host-device מיותרות והקצאות דינמיות בתוך לולאות.

---EN---

- **LangGraph State Machine**: Orchestrates multi-agent code analysis and patch synthesis in **Python** across **C++20**, **CUDA**, **OpenCV**, and **DeepStream**.
- **Strict Golden Output Parity**: Automatically rejects any optimization patch that drifts outside exact numerical baseline tolerances.
- **Isolated Docker Benchmarking**: Compiles and profiles every candidate patch inside reproducible **Docker** runners using `nsys` / `ncu`.
- **SQLite Experiment Ledger**: Logs diffs, compiler stderr, and latency deltas persistently to eliminate cyclic retry loops.

## Pipeline Architecture & Data Flow

![Multi-agent LangGraph optimization pipeline and Docker Golden Output gate](/thumbnails/03-optimizer.svg)

```text
Source Repo ─▶ AST/Profiler Scan ─▶ LangGraph Planner ─▶ Patch Authoring
       ─▶ Docker Build & Run ─▶ Golden Output Diff + nsys/ncu Gate ─▶ SQLite Commit
```

1. **Baseline Capture**: Compiles and executes the unmodified repository inside a clean Docker runner to lock down reference **Golden Outputs** and baseline `nsys`/`ncu` timings.
2. **LangGraph Optimization Loop**: Planner nodes flag hot spots such as redundant host-device copies or uncoalesced CUDA accesses, while patch nodes emit surgical diffs.
3. **Deterministic Sandbox Verification**: Compiles and runs each patch inside an isolated container, enforcing output parity before committing validated gains to **SQLite**.

## Technical Challenges & Bottlenecks Solved

- **Silent Numerical Drift**: Aggressive math flags or reordered floating-point reductions can silently corrupt results; the automated diff gate enforces strict numerical tolerance.
- **Breaking Agent Retry Loops**: Persisting failed patches and build diagnostics inside **SQLite** stops agents from repeating dead-end edits and enables clean resume.
- **Toolchain Separation**: Dedicated **Docker** runners isolate CUDA, OpenCV, and DeepStream builds cleanly from the host OS.

## Performance & Optimization Metrics

- **Latency**: Measurable kernel and C++ hot-path speedups verified directly through `nsys`/`ncu` telemetry.
- **Throughput**: Fast iterative patch evaluation via cached Docker build layers and deterministic harnesses.
- **Memory Footprint**: Systematic removal of unnecessary host-device copies and inner-loop allocations.
