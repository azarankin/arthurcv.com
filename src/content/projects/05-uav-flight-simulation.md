---
order: 5
thumbnail: "/thumbnails/05-uav-sim.svg"
hardware: "C++ Simulation Core + Python Telemetry Suite"
stack:
  - "C++"
  - "Guidance & Navigation"
  - "CSV Telemetry"
  - "Python"
  - "Matplotlib"
  - "Kinematics"
githubUrl: "https://github.com/azarankin"
title_he: "Autonomous UAV Flight Simulation"
title_en: "Autonomous UAV Flight Simulation"
subtitle_he: "מנוע סימולציית ניווט אוטונומי, מעבר בין Waypoints וטיסת מעגלים (Loitering) ב-C++ עם ייצוא CSV וויזואליזציה ב-Python"
subtitle_en: "C++ autonomous navigation engine with Waypoints traversal, Loitering orbits, CSV azimuth telemetry export, and Python visualization"
summary_he: "מנוע סימולציית טיסת כטב\"ם אוטונומי בליבת C++ דטרמיניסטית התומך במעבר בין Waypoints ובטיסת מעגלים (Loitering), ומייצא טלמטריית אזימוט בקובץ CSV לניתוח וויזואליזציה ב-Python."
summary_en: "Deterministic C++ autonomous UAV navigation engine supporting Waypoints traversal and circular Loitering orbits, exporting azimuth telemetry to CSV for Python visualization."
metrics_he:
  - label: "מצבי טיסה"
    value: "Waypoints & Loitering"
  - label: "ליבת חישוב"
    value: "Deterministic C++ Sim"
  - label: "טלמטריה"
    value: "CSV Azimuth + Python Plots"
metrics_en:
  - label: "Flight Modes"
    value: "Waypoints & Loitering"
  - label: "Core Engine"
    value: "Deterministic C++ Sim"
  - label: "Telemetry"
    value: "CSV Azimuth + Python Plots"
---

## סקירת מערכת

מערכת **סימולציית טיסת כטב"ם אוטונומי** הבנויה סביב ליבת ניווט וקינמטיקה מהירה ב-**C++**, בשילוב תיעוד **טלמטריית אזימוט ב-CSV** ומערך ויזואליזציה ב-**Python**.

## ארכיטקטורת הזרימה

1. **ליבת הכוונה ב-C++**: מחשבת כיוון טיסה, אילוצי קצב פנייה ורדיוסי לכידת נקודות ציון בצעדי זמן קבועים.
2. **מעבר בין Waypoints**: מבצעת מעבר חלק בין נקודות ציון סדורות במשימה עם תיקוני אזימוט ווקטורי יירוט רציפים.
3. **מכונת מצבים ל-Loitering**: כניסה אוטומטית למסלולי מעגלים יציבים סביב נקודת מטרה תוך שמירה על שגיאת מסלול חסומה.
4. **ייצוא טלמטריה וויזואליזציה**: הזרמת מיקום, כיוון ואזימוט בכל צעד אל קובץ **CSV**, והפקת גרפי מסלול ויציבות מעגלים ב-**Python**.

## דגשים הנדסיים

- **שחזור משימות דטרמיניסטי**: צעדי זמן קבועים ב-C++ מאפשרים שחזור מדויק של תרחישי קצה בניווט.
- **הפרדת סימולציה ואנליזה**: ממשק CSV נקי מפריד בין חישובי ה-C++ המהירים לבין ניתוח וויזואליזציה ב-Python.
- **מעברי מצב חלקים**: טיפול במעבר בין מקטעי Waypoints ישרים למסלולי Loitering מעגליים ללא קפיצות אזימוט.

---EN---

## System Overview

A deterministic **autonomous UAV flight simulation** built around a high-speed **C++** guidance and kinematics core, paired with **CSV azimuth telemetry** logging and **Python** trajectory visualization.

## Architecture Pipeline

1. **C++ Guidance Core**: Evaluates aircraft heading, turn-rate constraints, and waypoint capture radii in fixed-step simulation ticks.
2. **Waypoint Sequencing**: Transitions smoothly across ordered mission **Waypoints**, computing continuous bearing corrections and intercept vectors.
3. **Loitering State Machine**: Enters stable circular **Loitering** orbits around designated target coordinates with bounded cross-track error.
4. **Telemetry Export & Python Visualization**: Streams per-tick position, heading, and azimuth data to **CSV**, then renders flight paths, orbit stability, and azimuth profiles in **Python**.

## Engineering Focus

- **Deterministic Mission Replay**: Fixed-timestep C++ state updates allow exact reproduction of guidance edge cases.
- **Decoupled Simulation & Analysis**: Clean CSV telemetry interface separates real-time C++ math from offline Python inspection and plotting.
- **Smooth Mode Transitions**: Handles transitions between linear waypoint legs and circular loitering trajectories without heading discontinuities.
