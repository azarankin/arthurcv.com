---
order: 1
slug: "metropolis_tracking"
thumbnail: "/thumbnails/01-mcmt.svg"
mediaType: "pdf"
pdfHeUrl: "/pdfs/sample-architecture-he.pdf"
pdfEnUrl: "/pdfs/sample-architecture-en.pdf"
hardware: "Edge GPU / NVIDIA DeepStream Pipeline"
stack:
  - "NVIDIA DeepStream"
  - "NVIDIA Metropolis"
  - "CUDA"
  - "TensorRT"
  - "OpenCV"
  - "C++"
githubUrl: "https://github.com/azarankin/"
title_he: "NVIDIA Metropolis & DeepStream Multi-Camera Tracking"
title_en: "NVIDIA Metropolis & DeepStream Multi-Camera Tracking"
subtitle_he: "מעקב מרובה מצלמות בזמן אמת (4 מצלמות 720p), כיול הומוגרפיה למפת 2D אחודה ומניעת כפילויות TrackIDs"
subtitle_en: "Real-time 4-camera 720p tracking with unified 2D homography mapping and TrackID deduplication"
---

- **זרמי וידאו וביצועים**: עיבוד מקבילי של **4 מצלמות 720p בזמן אמת** (`Batch=4`) בתוך גרף GStreamer אחוד של **NVIDIA DeepStream** ללא ירידת פריימים.
- **מיפוי מרחבי אחוד**: השלכת נקודות אחיזה בקרקע דרך **מטריצות הומוגרפיה 3x3** של OpenCV אל **מפת רצפה דו-ממדית** משותפת.
- **יציבות זהות (Zero Duplicates)**: אלגוריתם איחוד חוצה-מצלמות המשלב מרחק אוקלידי ווקטורי ReID למניעת כפילויות **TrackID**.
- **אפס העתקות ל-CPU**: השארת באפרי הפריים ב-**NVMM / GPU** מפענוח `NVDEC` ועד הסקת **TensorRT FP16** וחילוץ מטא-דאטה ב-C++.

## ארכיטקטורה וזרימת נתונים

![ארכיטקטורת מעקב מרובת מצלמות ומפת 2D](/thumbnails/01-mcmt.svg)

```text
4x RTSP (720p) ─▶ nvv4l2decoder ─▶ nvstreammux (Batch=4) ─▶ nvinfer (TensorRT)
       ─▶ nvtracker (NvDCF) ─▶ Custom C++ Probe (3x3 Homography + ReID Deduplication)
       ─▶ Unified 2D Floor Map Telemetry
```

1. **קליטה ואיגוד זרמים (Batching)**: מפענח חומרה (`NVDEC`) מפענח ארבע הזנות במקביל ומזין את `nvstreammux` לבניית אצווה מסונכרנת בחלון זמן קשיח למניעת סחיפת פריימים בין מצלמות.
2. **הסקה ומעקב מואץ TensorRT**: מודל הגילוי רץ דרך `nvinfer` בדיוק **FP16**, ומיד אחריו `nvtracker` (`NvDCF`) מחשב מיקום ומהירות מקומית לכל אובייקט בכל זרם.
3. **כיול הומוגרפיה ומיזוג TrackIDs**: Probe ייעודי ב-**C++** קורא את המטא-דאטה, משליך את נקודות הבסיס בקרקע למפת 2D ומאחד ישויות חופפות בין מצלמות סמוכות.

## אתגרים טכניים וצווארי בקבוק שנפתרו

- **ניהול זיכרון GPU (Zero-Copy Pipeline)**: העברת תמונות בין GPU ל-CPU עבור 4 זרמים יוצרת תקורת PCIe משמעותית; השארת עיבוד הווידאו ב-`NVMM` ושליפת וקטורי הקואורדינטות בלבד פתרה את צוואר הבקבוק.
- **מניעת כפילויות באזורי חפיפה**: מעבר אובייקט בין שדה הראייה של מצלמה 01 למצלמה 02 יצר בעבר TrackIDs כפולים; איחוד לפי קרבה במפת 2D וחלון ReID שמר על זהות עקבית.
- **עיוותי פרספקטיבה במעבר לרצפה**: הטלת הנקודה התחתונה של ה-Bounding Box (נקודת המגע ברצפה) במקום מרכז התיבה מנעה שגיאות מרחק של מטרים בזוויות צילום נמוכות.

## מדדי ביצועים ואופטימיזציה

- **Throughput**: עיבוד רציף של 4 זרמי **720p** בזמן אמת באצווה מסונכרנת (`Batch=4`) תחת עומס תנועה דינמי.
- **Latency**: קיצור השיהוי מקליטת הפריים ועד עדכון קואורדינטות הודות לפענוח NVDEC, הסקת **TensorRT FP16** ואפס העתקות פריים ל-Host.
- **Memory Footprint**: שימוש בבריכת באפרי `NvBufSurface` ממוחזרת בזיכרון CUDA ללא הקצאות דינמיות בלולאת ה-Probe.

---EN---

- **Real-Time Streams & Compute**: Concurrent **4x 720p real-time processing** (`Batch=4`) inside a unified **NVIDIA DeepStream** GStreamer graph with zero frame drops.
- **Unified Spatial Fusion**: Projects ground footpoints through OpenCV **3x3 homography matrices** onto a canonical **2D floor map**.
- **Identity Stability**: Cross-camera **TrackID deduplication** combining 2D Euclidean proximity and ReID affinity vectors across overlapping fields of view.
- **Zero Host Frame Copies**: Keeps decoded surfaces resident in **NVMM GPU memory** from `NVDEC` through **TensorRT FP16** inference and C++ metadata extraction.

## Pipeline Architecture & Data Flow

![Multi-camera tracking architecture and 2D homography map](/thumbnails/01-mcmt.svg)

```text
4x RTSP (720p) ─▶ nvv4l2decoder ─▶ nvstreammux (Batch=4) ─▶ nvinfer (TensorRT)
       ─▶ nvtracker (NvDCF) ─▶ Custom C++ Probe (3x3 Homography + ReID Deduplication)
       ─▶ Unified 2D Floor Map Telemetry
```

1. **Multi-Stream Ingest & Batching**: Hardware decoders (`NVDEC`) decode all four feeds concurrently into `nvstreammux`, assembling aligned `Batch=4` frames within a strict timeout window to prevent inter-camera drift.
2. **TensorRT Inference & Tracking**: Detection executes in **FP16** via `nvinfer`, followed immediately by `nvtracker` (`NvDCF`) for per-stream bounding-box tracking and occlusion recovery.
3. **Homography & TrackID Reconciliation**: A custom **C++** pad probe parses `NvDsBatchMeta`, maps footpoints to 2D world coordinates, and merges duplicate identities across adjacent cameras.

## Technical Challenges & Bottlenecks Solved

- **Eliminating PCIe Host-Device Copies**: Keeping tensors strictly inside `NVMM` memory and copying only compact coordinate telemetry to CPU removed PCIe saturation across four parallel streams.
- **Cross-Camera Overlap Deduplication**: Subjects moving between camera 01 and camera 02 previously spawned duplicate IDs; fusing spatial distance on the 2D plane with ReID history maintains one global TrackID.
- **Ground-Plane Perspective Drift**: Projecting bounding-box bottom centers (footpoints) rather than box centroids removed height-induced projection errors on shallow camera angles.

## Performance & Optimization Metrics

- **Throughput**: Continuous real-time `Batch=4` execution across four synchronized **720p** streams under dense scene loads.
- **Latency**: End-to-end frame-to-map latency minimized by hardware `NVDEC`, TensorRT **FP16** acceleration, and zero-copy GPU buffers.
- **Memory Footprint**: Pre-allocated `NvBufSurface` memory pool in CUDA with zero per-frame heap allocations inside the C++ probe.
