---
order: 2
thumbnail: "/thumbnails/02-rosmaster.svg"
hardware: "NVIDIA Jetson Orin NX + Rosmaster X3 Plus"
stack:
  - "NVIDIA Jetson Orin NX"
  - "NVIDIA NeMo"
  - "ROS2"
  - "Python"
  - "CUDA"
  - "Offline ASR / TTS"
githubUrl: "https://github.com/azarankin"
title_he: "Voice Agent on Rosmaster X3 Plus"
title_en: "Voice Agent on Rosmaster X3 Plus"
subtitle_he: "סוכן קולי אופליין מלא על NVIDIA Jetson Orin NX עם NVIDIA NeMo (ASR/TTS) ושליטה ישירה בחומרת רובוט ROS2"
subtitle_en: "Fully offline edge voice agent on NVIDIA Jetson Orin NX using NVIDIA NeMo ASR/TTS and direct ROS2 hardware control"
summary_he: "סוכן קולי מקצה-לקצה הפועל אופליין לחלוטין על NVIDIA Jetson Orin NX המורכב על פלטפורמת Rosmaster X3 Plus, ומשלב זיהוי וסינתזת דיבור עם NVIDIA NeMo לשליטה ישירה בבקרי התנועה של ROS2."
summary_en: "End-to-end offline voice robotics agent running on NVIDIA Jetson Orin NX aboard a Rosmaster X3 Plus platform, uniting NVIDIA NeMo ASR/TTS with direct ROS2 hardware actuation."
metrics_he:
  - label: "מצב הרצה"
    value: "100% Offline Edge"
  - label: "מנוע דיבור"
    value: "NVIDIA NeMo ASR/TTS"
  - label: "שליטה בחומרה"
    value: "Direct ROS2 Control"
metrics_en:
  - label: "Runtime"
    value: "100% Offline Edge"
  - label: "Speech Stack"
    value: "NVIDIA NeMo ASR/TTS"
  - label: "Robot Bus"
    value: "Direct ROS2 Control"
---

## סקירת מערכת

סוכן רובוטיקה קולי מקצה-לקצה הפועל **אופליין לחלוטין** על **NVIDIA Jetson Orin NX** המותקן על גבי רובוט **Rosmaster X3 Plus**, ומאפשר פקודות קוליות טבעיות והנעה פיזית ישירה ללא תלות בענן.

## ארכיטקטורת הזרימה

1. **קליטת שמע ו-ASR מקומי**: אודיו מהמיקרופון המובנה מתומלל בזמן אמת על ה-GPU באמצעות מודלי **NVIDIA NeMo ASR** ללא חיבור רשת.
2. **ניתוב כוונה לפקודה**: הוראות הדיבור ממופות לפקודות רובוט מובנות, גבולות בטיחות ופרימיטיבים של ניווט ותנועה.
3. **שליטה ישירה ב-ROS2**: פקודות מאומתות מפורסמות ישירות אל Topics של **ROS2** (כגון `/cmd_vel` וממשקי החומרה) להנעה אומני-דירקציונלית והפעלת רכיבי הרובוט.
4. **משוב קולי מקומי (TTS)**: סטטוס הביצוע ותשובות המערכת מסונתזים מקומית דרך **NVIDIA NeMo TTS** ומושמעים חזרה מהרובוט.

## דגשים הנדסיים

- **אמינות מנותקת רשת**: פועל עצמאית ללא קריאות API חיצוניות או Wi-Fi, עם זמני תגובה צפויים בשטח.
- **ניהול משאבי Jetson**: איזון זיכרון GPU וכוח עיבוד בין מודלי NeMo ASR, NeMo TTS וצומתי בקרה של ROS2 במקביל.
- **לולאת ביצוע סגורה**: חיבור ישיר מדיבור אל מפעילי החומרה ב-ROS2 עם אישור קולי מיידי.

---EN---

## System Overview

An end-to-end **offline voice-controlled robotics agent** deployed directly on an **NVIDIA Jetson Orin NX** mounted on a **Rosmaster X3 Plus** mobile platform, enabling natural spoken interaction and direct physical actuation with zero cloud dependency.

## Architecture Pipeline

1. **On-Device Audio Capture & ASR**: Local microphone input is transcribed in real time on the Jetson GPU using **NVIDIA NeMo ASR** models running completely offline.
2. **Intent-to-Action Routing**: Spoken instructions are mapped to structured robot commands, safety bounds, and navigation/actuation primitives.
3. **Direct ROS2 Hardware Control**: Validated commands publish directly to **ROS2** control topics (`/cmd_vel` and platform hardware interfaces) to drive omnidirectional motion and onboard peripherals.
4. **Local Voice Feedback (TTS)**: Execution status and conversational responses are synthesized locally via **NVIDIA NeMo TTS** and played back over the robot's audio output.

## Engineering Focus

- **Air-Gapped Reliability**: Operates independently of external APIs or Wi-Fi connectivity, making latency predictable in field environments.
- **Jetson Resource Budgeting**: Balances GPU memory and compute across concurrent NeMo ASR, NeMo TTS, and ROS2 control nodes on Jetson Orin NX.
- **Closed-Loop Hardware Execution**: Bridges spoken commands directly to ROS2 actuator topics with immediate audible confirmation.
