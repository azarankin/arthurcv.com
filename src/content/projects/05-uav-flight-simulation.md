---
order: 5
slug: "uav_sim"
thumbnail: "/thumbnails/05-uav-sim.svg"
mediaType: "gif"
gifUrl: "/gifs/uav-simulation-demo.gif"
hardware: "C++ Fixed-Step Guidance Core + Python Telemetry Suite"
stack:
  - "C++"
  - "Guidance & Navigation"
  - "Waypoints & Loitering"
  - "CSV Azimuth Telemetry"
  - "Python"
  - "Matplotlib"
githubUrl: "https://github.com/azarankin/"
title_he: "Autonomous UAV Flight Simulation"
title_en: "Autonomous UAV Flight Simulation"
subtitle_he: "מנוע ניווט אוטונומי בצעד זמן קבוע ב-C++, מעבר בין Waypoints, טיסת מעגלים (Loitering) וייצוא CSV לוויזואליזציה ב-Python"
subtitle_en: "Deterministic C++ fixed-step navigation engine with Waypoints traversal, Loitering orbits, CSV azimuth telemetry, and Python plots"
---

- **ליבת ניווט דטרמיניסטית ב-C++**: חישוב קינמטיקה בצעד זמן קבוע (`dt`) לשחזור מדויק של תרחישי טיסה ואילוצי קצב פנייה.
- **מצבי משימה משולבים (Waypoints & Loitering)**: מעבר חלק מנתיבי יירוט קוויים אל טיסת שהייה מעגלית יציבה סביב נקודת מטרה.
- **טלמטריית אזימוט מלאה ב-CSV**: ייצוא מיקום, כיוון ושגיאת אזימוט בכל צעד זמן לתיעוד והרצת בדיקות רגרסיה.
- **חבילת אבחון וגרפים ב-Python**: ניתוח מסלול, התכנסות רדיוס ופרופיל אזימוט ב-**Matplotlib** במנותק מלולאת החישוב המהירה.

## ארכיטקטורה וזרימת נתונים

![סימולציית ניווט כטב"ם בין Waypoints וטיסת Loitering](/thumbnails/05-uav-sim.svg)

```text
[Mission Plan: Waypoints + Orbit Params]
                 │
                 ▼
      [C++ Fixed-Step Solver (dt)]
        ├── Waypoint Guidance   ──▶ Intercept Vector + Capture Radius Check
        └── Loitering Mode      ──▶ Tangential Orbit Control + Cross-Track Bound
                 │
                 ▼
       [CSV Telemetry Exporter] ──▶ (t, x, y, heading, azimuth_err)
                 │
                 ▼
   [Python + Matplotlib Diagnostics] ──▶ Trajectory, Orbit Radius & Azimuth Curves
```

1. **מנוע קינמטיקה בצעד זמן קבוע ב-C++**: מעדכן מיקום, וקטור מהירות ומגבלות קצב פנייה מקסימלי בכל Tick סימולציה.
2. **רצף Waypoints וחישוב אזימוט**: עוקב אחר רשימת נקודות ציון סדורות, מחשב שגיאת אזימוט רגעית ומבצע החלפת יעד אוטומטית עם כניסה לרדיוס הלכידה.
3. **מכונת מצבים ל-Loitering**: עוברת בצורה חלקה מטיסת יירוט קווית למסלול מעגלי יציב סביב מטרה תוך ריסון שגיאת הרדיוס.
4. **צינור CSV וניתוח Python**: מתעדת את וקטור המצב בכל צעד לקובץ **CSV** לצורך הפקת גרפי מסלול, פרופילי אזימוט ובקרת התכנסות ב-**Python**.

## צווארי בקבוק שנפתרו

- **מניעת קפיצות זווית בגזרת 0/360 מעלות**: נרמול עקבי של הפרש האזימוט לטווח `[-pi, pi]` מנע פקודות פנייה הפוכות בעת חציית הצפון במעבר בין נקודות ציון.
- **ריסון תנודות בכניסה ל-Loitering**: שילוב רכיב משיקי ורדיאלי בבקר הכניסה למעגל ביטל תנודות חריגות (Overshoot) בנקודת החיבור שבין מקטע ה-Waypoint לבין המעגל.
- **הפרדת לולאת החישוב מ-I/O כבד**: חציצה (Buffering) של רשומות ה-**CSV** והשארת רינדור הגרפים ל-**Python** מחוץ ללולאת הסימולציה שמרו על ריצת **C++** נקייה ומהירה.

## מדדי ביצוע ויעדים תפעוליים

- **דטרמיניזם מלא**: תוצאות סימולציה זהות לחלוטין בין הרצות חוזרות על בסיס אותו קובץ משימה וצעד זמן `dt`.
- **התכנסות מסלול**: כניסה רציפה ממעבר **Waypoints** למסלול **Loitering** מעגלי ללא אי-רציפות בכיוון הכלי.
- **טלמטריה מלאה**: תיעוד צעד-אחר-צעד ב-**CSV** של מיקום, כיוון ואזימוט זמין לביקורת ולבדיקות רגרסיה אוטומטיות ב-**Python**.

---EN---

- **Deterministic C++ Guidance Core**: Fixed-timestep (`dt`) kinematics solver supporting exact mission replay under physical turn-rate limits.
- **Integrated Waypoints & Loitering Modes**: Smooth transition from linear intercept legs into stable circular target-holding orbits.
- **Structured CSV Azimuth Telemetry**: Logs coordinate, heading, and bearing deltas per simulation tick for inspection and regression checks.
- **Python Diagnostics & Plotting**: Visualizes trajectories, orbit radius convergence, and azimuth curves in **Matplotlib** cleanly decoupled from C++ compute.

## Architecture & Data Flow

![Autonomous UAV guidance simulation across Waypoints and Loitering orbits](/thumbnails/05-uav-sim.svg)

```text
[Mission Plan: Waypoints + Orbit Params]
                 │
                 ▼
      [C++ Fixed-Step Solver (dt)]
        ├── Waypoint Guidance   ──▶ Intercept Vector + Capture Radius Check
        └── Loitering Mode      ──▶ Tangential Orbit Control + Cross-Track Bound
                 │
                 ▼
       [CSV Telemetry Exporter] ──▶ (t, x, y, heading, azimuth_err)
                 │
                 ▼
   [Python + Matplotlib Diagnostics] ──▶ Trajectory, Orbit Radius & Azimuth Curves
```

1. **Fixed-Timestep C++ Solver**: Updates aircraft position, heading, and bounded turn-rate kinematics on deterministic simulation ticks.
2. **Waypoint Guidance Loop**: Computes continuous bearing and azimuth corrections toward ordered **Waypoints**, advancing smoothly upon entering capture radii.
3. **Loitering State Machine**: Transitions into stable circular **Loitering** orbits around target coordinates with bounded cross-track and radius error.
4. **CSV Telemetry & Python Diagnostics**: Exports full state history to **CSV** so **Python** scripts verify flight geometry, orbit stability, and azimuth convergence.

## Bottlenecks Solved

- **Eliminating 0/360° Bearing Wraparound Spikes**: Wrapping heading error consistently into `[-pi, pi]` removed full-turn oscillation glitches whenever flight vectors crossed due north.
- **Damping Orbit Entry Overshoot**: Blending tangential and radial steering terms during waypoint-to-loiter handoff stabilized circular capture without wide radial swings.
- **Decoupling C++ Compute from Visualization I/O**: Buffered **CSV** output and offline **Python** rendering kept the **C++** simulation core fast, deterministic, and easy to regression-test.

## Performance Metrics

- **100% Replay Determinism**: Identical mission configurations and fixed `dt` produce bit-reproducible trajectories across runs.
- **Continuous Mode Transitions**: Smooth handoff from **Waypoints** intercept legs into steady circular **Loitering** without heading discontinuities.
- **Per-Tick Telemetry Resolution**: Complete **CSV** azimuth and coordinate traces ready for automated verification in **Python**.
