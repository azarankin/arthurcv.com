---
order: 1
slug: "processes"
thumbnail: "/images/processes.webp"
hardware: "x86_64 / ARM64 Linux / Apple"
stack:
  - "C"
  - "Linux"
  - "POSIX"
  - "IPC & Signals"
linkedinPostUrl: "https://lnkd.in/p/e5mwERzz"
title_he: "מדריך תהליכים בשפת C וב-Linux"
title_en: "Unix Processes Guide in C & Linux"
subtitle_he: "מדריך טכני מעשי על ניהול תהליכים ב-Kernel, תקשורת בין תהליכים ואותות."
subtitle_en: "Practical guide (EN/HE) covering Linux process management, IPC, signals, and terminal equivalents."
mediaType: "pdf"
pdfHeUrl: "/pdfs/C_Processes_HE.pdf"
pdfEnUrl: "/pdfs/C_Processes_EN.pdf"
secondaryVideos:
  - slug: "he_video"
    labelHe: "סרטון עברית"
    labelEn: "Hebrew Video"
    youtubeId: "s7eLsVcdy2I"
  - slug: "en_video"
    labelHe: "סרטון אנגלית"
    labelEn: "English Video"
    youtubeId: "pfiiTcRDCiA"
  - slug: "ru_video"
    labelHe: "סרטון רוסית"
    labelEn: "Russian Video"
    youtubeId: "LN493PxU--U"
---

מדריך מעשי בן 21 עמודים בעברית ובאנגלית על ניהול תהליכים ב-C וב-Linux, כולל דוגמאות קוד מלאות, פלטי ריצה והקבלה ישירה לטרמינל.

## מה תמצאו במדריך?

- **יסודות וארכיטקטורה:** מהו תהליך, טעינת ה-Kernel לזיכרון וההבדל בין Process ל-Thread.
- **ליבה ותקשורת ב-C:** עבודה עם fork, wait, errno וצינורות מסוג pipe ו-FIFO, כולל תקשורת דו-כיוונית והעברת מערכים ומחרוזות.
- **הרצה ושליטה:** שימוש ב-exec וב-dup2 להפניית קלט ופלט, טיפול באותות באמצעות sigaction ו-kill, והמתנה לא-חוסמת עם waitpid.
- **מקבילה מלאה לטרמינל:** הצמדת כל מנגנון ב-C לפקודת Linux תואמת כמו הפניות קלט ופלט, Pipeline, עבודה ברקע וניהול משימות.

## פרויקט סיכום וקרדיט

המדריך מסתיים במימוש תקשורת בטבעת בין 10 תהליכי בן המחוברים דרך 11 צינורות, ללא דליפות מתארים או תקיעות. הוא מבוסס על הסדרה Unix Processes in C מאת CodeVault (Sergiu Mureșan).

בגרסה הבאה (Version 2.0) המיקוד יורחב לעבודה עם תהליכים ב-C++ באמצעות Boost בסביבות Linux ו-Windows.

---EN---

A 21-page practical guide in English and Hebrew covering process management in C and Linux, complete with full source listings, terminal outputs, and direct shell equivalents.

## What's Inside the Guide?

- **Fundamentals & Architecture:** What a process is, how the kernel loads into memory, and the practical difference between a Process and a Thread.
- **Core C & IPC:** Working with fork, wait, errno, and anonymous or named pipes (pipe and FIFO), including two-way communication and sending arrays and strings.
- **Execution & Control:** Program replacement with exec, stream redirection with dup2, signal handling with sigaction and kill, and non-blocking waiting with waitpid.
- **Direct Terminal Equivalents:** Pairing each C mechanism with its Bash counterpart, covering I/O redirection, pipelines, background jobs, and terminal signals.

## Capstone Project & Credit

The guide concludes with a ring communication project chaining 10 child processes across 11 pipes with clean descriptor handling and no deadlocks. It is based on the Unix Processes in C series by CodeVault (Sergiu Mureșan).

The next release (Version 2.0) will expand to cross-platform process management in modern C++ using Boost on Linux and Windows.