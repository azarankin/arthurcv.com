---
order: 2
slug: "agent_robot"
thumbnail: "/thumbnails/02-rosmaster.svg"
mediaType: "youtube"
youtubeId: "SUPT8yU3pgg"
hardware: "NVIDIA Jetson Orin NX + Rosmaster X3 Plus"
stack:
  - "NVIDIA Jetson Orin NX"
  - "NVIDIA NeMo"
  - "ROS2"
  - "Python"
  - "CUDA"
  - "Offline ASR / TTS"
githubUrl: "https://github.com/azarankin/Voice-Agent-Rosmaster.Project"
linkedinPostUrl: "https://www.linkedin.com/posts/arthur-zarankin_jetson-orin-nvidia-activity-7337372543021936641-rE1h/"
title_he: "Voice Agent on Rosmaster X3 Plus"
title_en: "Voice Agent on Rosmaster X3 Plus"
subtitle_he: "סוכן קולי אופליין מלא על NVIDIA Jetson Orin NX עם NVIDIA NeMo (ASR/TTS) ושליטה ישירה בחומרת רובוט ROS2"
subtitle_en: "Fully offline edge voice agent on NVIDIA Jetson Orin NX using NVIDIA NeMo ASR/TTS and direct ROS2 hardware control"
---

- **ריצה מקומית במצב 100% Offline**: כל שרשרת העיבוד פועלת ישירות על **NVIDIA Jetson Orin NX** ללא תלות בענן או בחיבור אינטרנט חיצוני.
- **מחסנית דיבור מואצת GPU**: הרצת **NVIDIA NeMo ASR** ו-**NeMo TTS** בזיכרון המאוחד של ה-Jetson להבנת פקודות טבעיות ומשוב קולי חי.
- **שליטה ישירה בחומרת ROS2**: תרגום כוונות לפקודות `geometry_msgs/Twist` בזמן אמת להנעה אומני-דירקציונלית על גבי שלדת **Rosmaster X3 Plus**.
- **מנגנוני בטיחות והגנת שמע**: חסימת הד עצמי (Half-Duplex Echo Guard) ומגבלות מהירות ותפוגה לכל פקודת תנועה פיזית.

## ארכיטקטורה וזרימת נתונים

![ארכיטקטורת הסוכן הקולי על Jetson Orin NX ו-ROS2](/thumbnails/02-rosmaster.svg)

```text
Mic Array ─▶ VAD Gate ─▶ NVIDIA NeMo ASR (GPU) ─▶ Intent & Safety Router
       ─▶ ROS2 Publisher (/cmd_vel, /rosmaster_ctrl) ─▶ NVIDIA NeMo TTS ─▶ Speaker
```

1. **לכידת שמע וסינון VAD**: מערך המיקרופונים דוגם אות PCM מקומי ומעביר סגמנטים פעילים בלבד אל צינור הזיהוי כדי למנוע עיבוד רקע מיותר.
2. **תמלול וסינתזה על ה-GPU**: מודלי **NVIDIA NeMo ASR** ו-**NeMo TTS** מוחזקים בזיכרון המאוחד בדיוק **FP16** ומבצעים תמלול והחזרת קול במצב אופליין מלא.
3. **בקרת חומרה ישירה ב-ROS2**: פקודות מאומתות מתפרסמות אל `/cmd_vel` ומבצעות הנעה, סיבוב, עצירת חירום והפעלת היקפיים בזמן אמת.

## אתגרים טכניים וצווארי בקבוק שנפתרו

- **תקציב זיכרון משותף ב-Jetson Orin NX**: הרצת ASR, TTS וצומתי ROS2 במקביל על מאגר RAM/VRAM מאוחד עלולה לגרום לחריגת זיכרון; טעינה קבועה ב-**FP16** ובאפרי טבעת קבועים ייצבו את צריכת הזיכרון.
- **מניעת לולאת הד עצמי (Acoustic Echo)**: בעת השמעת תשובת TTS מהרמקול שעל הרובוט, המיקרופון עלול לקלוט את קול הרובוט עצמו; חסימת דגימת ה-ASR בזמן ניגון מנעה הפעלות שווא.
- **בטיחות הנעה (Motion Watchdog)**: כל פקודת תנועה ב-ROS2 מוגבלת בזמן תוקף מרבי ובטווחי מהירות קשיחים להגנה בסביבה פיזית.

## מדדי ביצועים ואופטימיזציה

- **Latency**: תגובה מקצה-לקצה מדיבור לפקודת ROS2 בזמן אמת מקומי ללא תקורת Round-Trip בענן.
- **Throughput**: שמירה על תדר פרסום יציב של צומתי **ROS2** במקביל להסקת מודלי הדיבור על ה-GPU.
- **Memory Footprint**: משקולות NeMo ב-**FP16** המותירות מרווח זיכרון פנוי לחיישני הניווט וה-LiDAR על גבי ה-Orin NX.

---EN---

- **100% Offline Edge Runtime**: Entire speech-to-action pipeline executes locally on **NVIDIA Jetson Orin NX** with zero cloud or API dependency.
- **GPU-Accelerated Speech Stack**: Runs **NVIDIA NeMo ASR** and **NeMo TTS** concurrently on Jetson unified memory for natural voice interaction.
- **Direct ROS2 Hardware Control**: Publishes validated `geometry_msgs/Twist` commands in real time for omnidirectional Mecanum actuation on **Rosmaster X3 Plus**.
- **Acoustic & Motion Safety**: Combines half-duplex echo suppression during TTS playback with bounded velocity and watchdog timeouts.

## Pipeline Architecture & Data Flow

![Offline voice agent architecture on Jetson Orin NX and ROS2](/thumbnails/02-rosmaster.svg)

```text
Mic Array ─▶ VAD Gate ─▶ NVIDIA NeMo ASR (GPU) ─▶ Intent & Safety Router
       ─▶ ROS2 Publisher (/cmd_vel, /rosmaster_ctrl) ─▶ NVIDIA NeMo TTS ─▶ Speaker
```

1. **Audio Capture & VAD Gating**: Local PCM capture passes through voice-activity gating so only active speech frames reach GPU inference.
2. **Offline GPU Speech Stack**: **NVIDIA NeMo ASR** and **NeMo TTS** models stay resident in **FP16** precision on Jetson GPU for zero-network transcription and feedback.
3. **Direct ROS2 Actuation**: Verified commands publish directly to `/cmd_vel` and onboard peripheral topics for immediate physical movement and emergency stops.

## Technical Challenges & Bottlenecks Solved

- **Unified Memory Contention on Orin NX**: Co-locating ASR, TTS, and ROS2 nodes on shared LPDDR5 memory risks OOM spikes; pre-allocated **FP16** weights and fixed audio ring buffers stabilized memory footprint.
- **Self-Echo Loop Elimination**: Gating microphone capture during active speaker playback prevented TTS voice feedback from triggering false follow-up commands.
- **Deterministic Motion Bounds**: Enforcing strict velocity ceilings and watchdog timeouts on every ROS2 command protects surrounding hardware.

## Performance & Optimization Metrics

- **Latency**: Deterministic local speech-to-ROS2 turnaround free from external internet round-trip jitter.
- **Throughput**: Stable control-loop publishing rates sustained alongside active GPU speech inference.
- **Memory Footprint**: Compact **FP16** model layout preserving RAM headroom for LiDAR and navigation nodes.
