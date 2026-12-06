---
order: 6
thumbnail: "/thumbnails/06-arthurcam.svg"
hardware: "STM32F103RCT6 + 2-Axis Pan-Tilt + Sensors"
stack:
  - "STM32F103RCT6"
  - "Embedded C / C++"
  - "PWM Servo Control"
  - "2-Axis Pan-Tilt"
  - "Sensor Telemetry"
  - "Local Control"
githubUrl: "https://github.com/azarankin"
title_he: "ArthurCam Live IoT Node"
title_en: "ArthurCam Live IoT Node"
subtitle_he: "בקר חומרה בזמן אמת מבוסס STM32F103RCT6, חיישנים וציר Pan-Tilt דו-צירי עם בקרה מקומית ללא נגן מדיה חיצוני"
subtitle_en: "Real-time STM32F103RCT6 hardware controller managing onboard sensors and a 2-axis Pan-Tilt mechanism with local control"
summary_he: "בקר IoT בזמן אמת המבוסס על מיקרו-בקר STM32F103RCT6, חיישנים משולבים ומנגנון Pan-Tilt דו-צירי עם בקרה מקומית ישירה ללא תלות בנגן מדיה חיצוני."
summary_en: "Real-time embedded IoT controller on an STM32F103RCT6 microcontroller integrating onboard sensors and a 2-axis Pan-Tilt gimbal under direct local control with no external media player dependency."
metrics_he:
  - label: "מיקרו-בקר"
    value: "STM32F103RCT6"
  - label: "מנגנון הנעה"
    value: "2-Axis Pan-Tilt Gimbal"
  - label: "ארכיטקטורה"
    value: "Direct Local Control"
metrics_en:
  - label: "MCU Target"
    value: "STM32F103RCT6"
  - label: "Actuation"
    value: "2-Axis Pan-Tilt Gimbal"
  - label: "Architecture"
    value: "Direct Local Control"
---

## סקירת מערכת

צומת **מצלמת IoT משובצת בזמן אמת** הבנויה סביב מיקרו-בקר **STM32F103RCT6**, המשלבת קריאת חיישנים חיה והנעת **Pan-Tilt דו-צירית** תחת בקרה מקומית עצמאית וללא תלות בנגן מדיה חיצוני.

## ארכיטקטורת הזרימה

1. **לולאת קושחה על STM32F103RCT6**: הפעלת טיימרים חומרתיים ואפיקי תקשורת על גבי ליבת ARM Cortex-M3 למחזורי בקרה דטרמיניסטיים.
2. **הנעת Pan-Tilt דו-צירית**: הפקת אותות PWM מכוילים לשליטה חלקה בזוויות Yaw ו-Pitch עם גבולות תנועה מוגדרים.
3. **אינטגרציית חיישנים**: דגימת חיישני סביבה ומיקום בזמן אמת והזנת המצב הישיר ללולאת הבקרה המקומית.
4. **בקרה ללא נגן מדיה חיצוני**: חשיפת ממשק פקודות מקומי לניהול ציר ה-Pan-Tilt והטלמטריה בלי להסתמך על תוכנות מדיה כבדות.

## דגשים הנדסיים

- **תזמון דטרמיניסטי**: שמירה על עדכוני PWM וקריאות חיישנים ללא ריצוד על גבי חומרת MCU מוגבלת משאבים.
- **נתיב בקרה עצמאי**: ניתוק מלא בין בקרת החומרה והחיישנים לבין נגני מדיה חיצוניים.
- **שכבת חומרה מודולרית**: הפשטה נקייה מעל טיימרים ופיני I/O של משפחת STM32 להתאמה מהירה בשטח.

---EN---

## System Overview

A self-contained **real-time embedded IoT camera node** built around the **STM32F103RCT6** microcontroller, integrating live sensor acquisition and deterministic **2-axis Pan-Tilt** actuation under local control with zero dependency on an external media player.

## Architecture Pipeline

1. **STM32F103RCT6 Firmware Loop**: Drives hardware timers and peripheral buses on the ARM Cortex-M3 MCU for deterministic control cycles.
2. **2-Axis Pan-Tilt Actuation**: Generates calibrated PWM control signals for smooth yaw and pitch positioning with bounded angular limits.
3. **Sensor Integration**: Polls onboard environmental/positioning sensors and feeds real-time state into the local control loop.
4. **Media-Player-Independent Control**: Exposes direct local command handling for pan-tilt orientation and node telemetry without relying on external media player runtimes.

## Engineering Focus

- **Deterministic Bare-Metal/RTOS Timing**: Keeps servo PWM updates and sensor reads jitter-free on constrained MCU hardware.
- **Self-Contained Control Path**: Decouples hardware actuation and sensor state from heavyweight external media software.
- **Modular Sensor & Gimbal Bus**: Clean hardware abstraction around STM32 timers and I/O interfaces for rapid field iteration.
