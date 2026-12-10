---
order: 6
slug: "arthurcam_iot"
thumbnail: "/thumbnails/06-arthurcam.svg"
mediaType: "pdf"
pdfHeUrl: "/pdfs/sample-architecture-he.pdf"
pdfEnUrl: "/pdfs/sample-architecture-en.pdf"
hardware: "STM32F103RCT6 + 2-Axis Pan-Tilt + Sensors + Local Edge Control"
stack:
  - "STM32F103RCT6"
  - "Embedded C / C++"
  - "PWM Servo Control"
  - "2-Axis Pan-Tilt"
  - "Sensor Telemetry"
  - "Local Control"
githubUrl: "https://github.com/azarankin/"
title_he: "ArthurCam Live IoT Node"
title_en: "ArthurCam Live IoT Node"
subtitle_he: "בקר חומרה בזמן אמת מבוסס STM32F103RCT6, חיישנים וציר Pan-Tilt דו-צירי עם בקרה מקומית ישירה ללא נגן מדיה חיצוני"
subtitle_en: "Real-time STM32F103RCT6 hardware controller managing onboard sensors and a 2-axis Pan-Tilt mechanism with direct local control"
---

- **קושחת זמן אמת על STM32F103RCT6**: טיימרים חומרתיים על ליבת ARM Cortex-M3 להנעה ודגימה דטרמיניסטית ללא השהיות תוכנה.
- **בקרת PWM דו-צירית (Pan-Tilt)**: שליטה מכוילת בצירי **Yaw** ו-**Pitch** עם הגנת גבולות מכניים וריסון קפיצות זווית.
- **עצמאות מלאה מנגן מדיה חיצוני**: ערוץ בקרה מקומי ישיר לחיישנים ולציר המצלמה ללא שכבות תוכנה כבדות או תלות בענן.
- **דגימת חיישנים רציפה**: שילוב קריאות ADC ואפיקי חיישנים ישירות בלולאת הבקרה המקומית לצמצום השהיה.

## ארכיטקטורה וזרימת נתונים

![ארכיטקטורת בקר חומרה STM32F103RCT6 וציר Pan-Tilt דו-צירי](/thumbnails/06-arthurcam.svg)

```text
[Onboard Sensors] ──▶ [STM32F103RCT6 ADC / Bus Polling]
                                │
                                ▼
[Local Command Link] ─▶ [Deterministic Control Loop] ──▶ [Hardware Timers (PWM)]
                                │                                │
                                ▼                                ▼
                    [Telemetry Status Frame]           [2-Axis Pan-Tilt Gimbal]
                    (No External Media Player)         (Bounded Yaw & Pitch)
```

1. **מחזור בקרה על STM32F103RCT6**: טיימרים חומרתיים על גבי המיקרו-בקר מפעילים לולאת דגימה והנעה בתדר קבוע ללא תזמון חוסם.
2. **הפקת אותות PWM לציר דו-צירי**: חישוב מחזורי פעולה מכוילים עבור מנועי **Yaw** ו-**Pitch** עם מגבלות תנועה מכניות למניעת עומס יתר.
3. **דגימת חיישנים משולבת**: קריאת נתוני סביבה ומיקום בזמן אמת והזרמתם לתוך לולאת הבקרה המקומית.
4. **עצמאות מלאה מנגני מדיה חיצוניים**: חשיפת פקודות מיקום וטלמטריה בערוץ מקומי ישיר, כך שהגוף המכני והחיישנים פועלים מיד ללא שכבות תוכנה כבדות.

## צווארי בקבוק שנפתרו

- **מניעת ריצוד (Jitter) במנועי הסרוו**: העברת הפקת אותות ה-**PWM** אל טיימרים ייעודיים בחומרת ה-**STM32F103RCT6** במקום השהיות תוכנה ביטלה רעידות מכניות בזמן קריאת חיישנים במקביל.
- **מניעת חריגות זווית ומאמץ מכני**: שכבת הגבלה חישובית (Clamping & Slew-Rate Limiting) החליקה שינויים חדים בפקודות הזווית והגנה על מנגנון ה-**Pan-Tilt**.
- **צמצום תלות בשכבות מדיה כבדות**: ביטול הצורך בנגן מדיה חיצוני קיצר את זמן העלייה של המערכת והקטין את נקודות הכשל בשטח.

## מדדי ביצוע ויעדים תפעוליים

- **תזמון PWM חומרתי**: הפקת פולסי בקרה מדויקים ל-2 צירי **Pan-Tilt** ברציפות ללא עיכובי תוכנה.
- **עבודה מקומית עצמאית**: זמינות מלאה של בקרת הציר והטלמטריה גם ללא חיבור רשת חיצוני או תוכנת מדיה מארחת.
- **קוד משובץ מודולרי**: הפרדה ברורה בין מנהלי הטיימרים והחיישנים לבין לוגיקת הבקרה להאצת פיתוח ודיבוג בחומרה.

---EN---

- **Real-Time STM32F103RCT6 Firmware**: Hardware timer-driven control loop on ARM Cortex-M3 avoiding software polling jitter.
- **Calibrated 2-Axis Pan-Tilt PWM**: Smooth **Yaw** and **Pitch** servo actuation guarded by hard angular clamps and slew-rate smoothing.
- **Zero External Media Player Dependency**: Direct local command and telemetry channel operating independently from heavyweight host media runtimes.
- **Live Sensor Telemetry**: Continuous ADC and peripheral bus sampling wired directly into the local actuation loop.

## Architecture & Data Flow

![STM32F103RCT6 embedded hardware controller and 2-axis Pan-Tilt architecture](/thumbnails/06-arthurcam.svg)

```text
[Onboard Sensors] ──▶ [STM32F103RCT6 ADC / Bus Polling]
                                │
                                ▼
[Local Command Link] ─▶ [Deterministic Control Loop] ──▶ [Hardware Timers (PWM)]
                                │                                │
                                ▼                                ▼
                    [Telemetry Status Frame]           [2-Axis Pan-Tilt Gimbal]
                    (No External Media Player)         (Bounded Yaw & Pitch)
```

1. **STM32F103RCT6 Control Loop**: Hardware timers orchestrate non-blocking sensor sampling and actuation ticks on bare-metal/RTOS firmware.
2. **Calibrated 2-Axis PWM Drive**: Generates stable **PWM** duty cycles for **Yaw** and **Pitch** servos with strict angular limits.
3. **Real-Time Sensor Telemetry**: Reads onboard sensors on fixed intervals and exposes clean state updates directly alongside gimbal control.
4. **Media-Player-Independent Operation**: Executes local command and telemetry flows directly on the embedded link without requiring heavyweight external media player software.

## Bottlenecks Solved

- **Eliminating Servo Jitter Under Load**: Offloading **PWM** generation to dedicated **STM32F103RCT6** hardware timer channels removed mechanical jitter during concurrent sensor reads.
- **Protecting Gimbal Mechanics**: Applying angular clamping and slew-rate smoothing prevented sudden step inputs from stalling or straining the **2-axis Pan-Tilt** hardware.
- **Removing External Software Fragility**: Eliminating dependency on an external media player simplified startup, reduced latency, and hardened field reliability.

## Performance Metrics

- **Hardware-Timed PWM**: Jitter-free control pulses across both **Pan-Tilt** axes using native STM32 timer peripherals.
- **Autonomous Local Execution**: Full hardware actuation and sensor readout operational offline without host media software.
- **Modular Embedded HAL Layer**: Clean separation between peripheral drivers and control logic for rapid hardware iteration.
