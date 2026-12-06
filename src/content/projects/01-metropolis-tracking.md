---
order: 1
thumbnail: "/thumbnails/01-mcmt.svg"
hardware: "Edge GPU / NVIDIA DeepStream Pipeline"
stack:
  - "NVIDIA DeepStream"
  - "NVIDIA Metropolis"
  - "CUDA"
  - "TensorRT"
  - "OpenCV"
  - "C++"
githubUrl: "https://github.com/azarankin"
title_he: "NVIDIA Metropolis & DeepStream Multi-Camera Tracking"
title_en: "NVIDIA Metropolis & DeepStream Multi-Camera Tracking"
subtitle_he: "מעקב מרובה מצלמות בזמן אמת (4 מצלמות 720p), כיול הומוגרפיה למפת 2D אחודה ומניעת כפילויות TrackIDs"
subtitle_en: "Real-time 4-camera 720p tracking with unified 2D homography mapping and TrackID deduplication"
summary_he: "צינור ראייה ממוחשבת מרובה-מצלמות על בסיס NVIDIA Metropolis ו-DeepStream הקולט 4 זרמי 720p במקביל, ממפה זיהויים למפת רצפה דו-ממדית באמצעות הומוגרפיה ומונע כפילויות TrackIDs בסביבה דינמית."
summary_en: "Real-time multi-camera perception pipeline on NVIDIA Metropolis and DeepStream ingesting four 720p streams simultaneously, projecting detections onto a unified 2D map via homography, and preventing duplicate TrackIDs in dynamic scenes."
metrics_he:
  - label: "זרמי וידאו"
    value: "4x 720p Real-Time"
  - label: "מיפוי מרחבי"
    value: "2D Homography Map"
  - label: "יציבות זהות"
    value: "TrackID Deduplication"
metrics_en:
  - label: "Video Streams"
    value: "4x 720p Real-Time"
  - label: "Spatial Fusion"
    value: "2D Homography Map"
  - label: "Identity Stability"
    value: "TrackID Deduplication"
---

## סקירת מערכת

צינור תפיסה חזותית בזמן אמת הבנוי על **NVIDIA Metropolis** ו-**DeepStream**, הקולט ארבעה זרמי וידאו מסונכרנים ברזולוציית **720p** במקביל ומקרין זיהויים מכל מצלמה למרחב קואורדינטות **2D** אחוד.

## ארכיטקטורת הזרימה

1. **קליטה ואיגוד זרמים (Batching)**: ארבע הזנות מצלמות 720p מפוענחות ישירות על ה-GPU ומאוגדות באמצעות `nvstreammux` להסקת מודל באצווה אחת.
2. **גילוי ומעקב מואצי TensorRT**: זיהוי אובייקטים ומעקב מקומי (`NvDCF`) מקצים תיבות תוחמות ומזהי מעקב ללא העתקות זיכרון מיותרות בין Host ל-Device.
3. **כיול הומוגרפיה למפה דו-ממדית**: כל מישור מצלמה מכויל מול מפת העל באמצעות מטריצות הומוגרפיה של OpenCV (`3x3`) המופעלות על נקודות המגע בקרקע.
4. **מניעת כפילויות TrackIDs**: חפיפות שדות ראייה בין מצלמות מאוחדות במרחב העולם לפי קרבה מרחבית ועקביות זמנית, כך שנמנעת הקצאה כפולה של `TrackID` בעת מעבר בין אזורים.

## דגשים הנדסיים

- **קואורדינטות עולם אחודות**: ביטול שטחים מתים על ידי איחוד שדות ראייה חופפים למפה קנונית אחת.
- **עמידות בסצנה דינמית**: שמירה על רציפות זהות גלובלית בעת חציית גבולות מצלמה או הסתרה חלקית.
- **ביצוע GPU-First**: שמירת באפרים של פענוח, הסקה ומעקב בתוך זיכרון CUDA לשמירה על קצב זמן אמת בכל ארבעת הזרמים.

---EN---

## System Overview

A real-time multi-camera perception pipeline built on **NVIDIA Metropolis** and **DeepStream**, ingesting four synchronized **720p** video streams simultaneously and projecting per-camera detections into a unified **2D floor-plan coordinate space**.

## Architecture Pipeline

1. **Multi-Stream Ingest & Batching**: Four 720p camera feeds are decoded on GPU and batched via `nvstreammux` for single-pass batched inference.
2. **TensorRT Detection & Tracking**: Object detection and per-stream tracking (`NvDCF`) assign local bounding boxes and tracking IDs with zero host-device copy overhead inside the DeepStream pipeline.
3. **Homography Calibration**: Each camera plane is calibrated against the shared top-down 2D map using OpenCV homography matrices (`3x3` perspective transforms) applied to ground-plane footpoints.
4. **Dynamic TrackID Deduplication**: Overlapping fields of view across cameras are reconciled in world coordinates using spatial proximity and temporal consistency, preventing duplicate `TrackID` assignments as subjects move dynamically between zones.

## Engineering Focus

- **Unified 2D World Coordinates**: Eliminates per-camera blind spots by fusing overlapping frustums onto one canonical map.
- **Dynamic Scene Resilience**: Maintains consistent global identity handoffs when subjects cross camera boundaries or experience partial occlusion.
- **GPU-First Execution**: Keeps decode, inference, and tracking memory resident in CUDA buffers to sustain real-time throughput across all four streams.
