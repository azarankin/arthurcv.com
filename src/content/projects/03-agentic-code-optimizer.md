---
order: 3
thumbnail: "/thumbnails/03-optimizer.svg"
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
githubUrl: "https://github.com/azarankin"
title_he: "Agentic Code Optimizer"
title_en: "Agentic Code Optimizer"
subtitle_he: "מערכת ריבוי-סוכנים ב-Python, LangGraph ו-SQLite לאופטימיזציית C++, CUDA, OpenCV ו-DeepStream מול Golden Outputs ב-Docker"
subtitle_en: "Multi-agent Python, LangGraph, and SQLite system for automated C++, CUDA, OpenCV, and DeepStream optimization against Golden Outputs in Docker"
summary_he: "מערכת ריבוי-סוכנים מבוססת Python, LangGraph ו-SQLite הסורקת ומבצעת אופטימיזציה אוטומטית של קוד C++, CUDA, OpenCV ו-DeepStream בתוך סביבות Docker מבודדות תוך אימות קשיח מול Golden Outputs."
summary_en: "Multi-agent Python, LangGraph, and SQLite workflow that scans and optimizes C++, CUDA, OpenCV, and DeepStream code inside isolated Docker containers while enforcing strict Golden Output parity."
metrics_he:
  - label: "תזמור סוכנים"
    value: "LangGraph State Machine"
  - label: "אימות נכונות"
    value: "Golden Output Parity"
  - label: "בידוד הרצה"
    value: "Isolated Docker Runners"
metrics_en:
  - label: "Orchestration"
    value: "LangGraph State Machine"
  - label: "Verification"
    value: "Golden Output Parity"
  - label: "Sandboxing"
    value: "Isolated Docker Runners"
---

## סקירת מערכת

מערכת **ריבוי-סוכנים אוטונומית** הבנויה ב-**Python**, **LangGraph** ו-**SQLite** לניתוח, שיפור ואופטימיזציה של קוד ביצועים ב-**C++**, **CUDA**, **OpenCV** ו-**DeepStream** עם אימות דטרמיניסטי של נכונות התוצאות.

## ארכיטקטורת הזרימה

1. **סריקת מאגר ושמירת מצב**: מודולי קוד, אבחון קומפיילר וניסיונות אופטימיזציה קודמים נשמרים ב-**SQLite** לשמירת הקשר מתמשך בין איטרציות.
2. **לולאת סוכנים ב-LangGraph**: סוכני תכנון, כתיבת טלאים ובקרת איכות מתואמים בגרף מצבים מכוון של **LangGraph** להצעת שיפורי זיכרון, קרנלים וצינור עיבוד.
3. **בנייה והרצה בתוך Docker**: כל טלאי מועמד מתקמפל ומורץ בתוך קונטיינר **Docker** הדיר למניעת זליגה לסביבת המארח.
4. **שער רגרסיה מול Golden Outputs**: פלטי הריצה מושווים מול **Golden Outputs** לפני קבלת כל אופטימיזציה.

## דגשים הנדסיים

- **נכונות לפני מהירות**: פוסל אוטומטית כל שינוי אגרסיבי ב-C++ או ב-CUDA שסוטה מגבולות ה-Golden Outputs.
- **תיעוד ניסויים מתמשך**: שומר diffs, לוגי קומפילציה ותוצאות בדיקה ב-SQLite לשחזור ומעקב מלא.
- **כיסוי רב-שכבתי**: תומך ב-C++20, קרנלים של CUDA, עיבוד OpenCV ותצורות DeepStream בצורה אחידה.

---EN---

## System Overview

An autonomous **multi-agent engineering workflow** built with **Python**, **LangGraph**, and **SQLite** to inspect, refactor, and optimize performance-critical **C++**, **CUDA**, **OpenCV**, and **DeepStream** codebases with deterministic correctness checks.

## Architecture Pipeline

1. **Repository Scan & State Persistence**: Target source modules, compiler diagnostics, and historical optimization attempts are indexed into **SQLite** so agents maintain persistent context across iterations.
2. **LangGraph Multi-Agent Loop**: Specialized planner, patch-authoring, and reviewer nodes coordinate via a directed **LangGraph** state graph to propose targeted memory, kernel, and pipeline optimizations.
3. **Dockerized Build & Execution**: Every candidate patch is compiled and executed inside reproducible **Docker** containers to isolate toolchains and prevent host contamination.
4. **Golden Output Regression Gate**: Outputs and telemetry from patched binaries are strictly diffed against **Golden Outputs** before any optimization is accepted.

## Engineering Focus

- **Correctness Before Speed**: Rejects any aggressive C++/CUDA optimization that drifts from Golden Output tolerances.
- **Resumable Experiment Tracking**: Stores patch diffs, build logs, and execution verdicts in SQLite for full auditability.
- **Multi-Toolchain Coverage**: Handles native C++20, CUDA kernels, OpenCV transforms, and DeepStream configs uniformly inside containerized runners.
