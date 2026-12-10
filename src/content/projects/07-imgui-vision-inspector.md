---
order: 7
slug: "imgui_cuda"
thumbnail: "/thumbnails/07-imgui-inspector.svg"
mediaType: "app"
appUrl: ""
hardware: "NVIDIA RTX / Jetson Orin"
stack:
  - "C++20"
  - "Dear ImGui"
  - "CUDA"
  - "OpenGL / WebGL2"
  - "Emscripten"
  - "OpenCV"
githubUrl: "https://github.com/azarankin/"
title_he: "מערכת טלמטריה ודיבוג בזמן אמת (Dear ImGui & CUDA)"
title_en: "CUDA Vision & Telemetry Inspector (Dear ImGui)"
subtitle_he: "כלי דיבוג ופרופיילינג ב-C++20 ו-Dear ImGui עם מדדי ליבות CUDA בזמן אמת ותצוגת וידאו מואצת חומרה"
subtitle_en: "Zero-overhead C++20 & Dear ImGui profiling suite with live CUDA kernel metrics and GPU-accelerated video viewport"
---

- **קצב רענון של 120 FPS בזמן אמת**: תצוגת וידאו `1920x1080` מואצת חומרה עם שכבת זיהוי אובייקטים, תיבות תוחמות ורשת עומק ללא ירידת פריימים.
- **תקורת ממשק מזערית של 0.14ms לפריים**: בניית דשבורד פרופיילינג מלא ב-**Dear ImGui** ו-**C++20** השומרת על תקציב ה-GPU לטובת צינור ההסקה.
- **שיתוף זיכרון CUDA-OpenGL Interop ללא העתקות CPU**: מיפוי ישיר של באפרי `NV12` ו-CUDA Unified Memory לטקסטורות GPU (`Zero-Copy`) המבטל תקורת `cudaMemcpy` דרך אפיק PCIe.
- **ארכיטקטורת הידור כפולה לדסקטופ ולדפדפן**: בסיס קוד אחיד המתקמפל הן לאפליקציית דסקטופ טבעית (**GLFW / OpenGL**) והן ל-**WebAssembly / WebGL2** באמצעות **Emscripten**.

## ארכיטקטורה וזרימת נתונים

```text
[Camera / Video NV12 Stream (CUDA Unified Memory)]
                        │
                        ▼
       [CUDA Vision Pipeline (detect_objects_cuda + nms_kernel)]
             ├── CUDA Events Profiler  ──▶ Lock-Free Ring Buffer
             └── CUDA-OpenGL Interop   ──▶ Direct GPU Texture (Zero-Copy)
                        │
                        ▼
     [Dear ImGui Multi-Viewport Docking Host (0.14ms / frame)]
       ├── GPU Telemetry & Kernel Execution Table
       ├── Real-Time Frame-Time & Jitter Oscilloscope
       ├── Live CV Viewport + Interactive Threshold / NMS Controls
       └── Dual Build Target: Desktop (GLFW/OpenGL) | Web (Emscripten/WebGL2)
```

1. **ארכיטקטורת Multi-Viewport Docking**: הממשק מחולק לפאנלים מודולריים הניתנים לגרירה, עיגון ופיצול בין מסכים — לוח **System Controls** לשליטה חיה בספי `Inference Threshold` ו-`NMS IOU`, לוח **GPU Telemetry & CUDA Profiler**, גרף **Latency & Frame Times**, תצוגת **CV Live Viewport** וקונסולת לוגים בזמן אמת.
2. **פרופיילינג ברמת ליבת CUDA**: דגימת אירועי `cudaEventElapsedTime` עבור כל קרנל (`forward_pass_kernel`, `detect_objects_cuda`, `nms_kernel`), יחד עם ניטור טמפרטורה, אחוזי ניצול ליבות, שימוש ב-VRAM ותפוקת **TFLOPS** ישירות ב-HUD.
3. **גרפי השהיה ו-Jitter בזמן אמת**: ציור רציף של היסטוריית **Frame-Time** וסטיית **Jitter** מתוך חוצץ טבעתי קבוע-גודל (`Ring Buffer`) לזיהוי מיידי של קפיצות עומס או נעילות סנכרון בצינור ההסקה.
4. **מוכנות להידור כפול (Desktop + WebAssembly)**: שכבת הפשטה דקה מעל backend הגרפיקה מאפשרת הרצה טבעית על **NVIDIA RTX / Jetson Orin** דרך **GLFW + OpenGL 3.3**, וקימפול ישיר לדפדפן דרך **Emscripten + WebGL2** להרצה אינטראקטיבית בדפדפן ללא התקנה.

## צווארי בקבוק שנפתרו

- **ביטול צוואר הבקבוק של העתקת פריימים ל-CPU**: חיבור ישיר דרך `cudaGraphicsGLRegisterImage` אפשר הזנת פריימי `1080p @ 120 FPS` ישירות מטנסור הפלט של **CUDA** לחלון התצוגה ב-**OpenGL** בלי להחזיר בייט אחד לזיכרון המארח.
- **מניעת עיכובי UI על לולאת ההסקה**: הפרדת תהליכון ההסקה מתהליכון הרינדור באמצעות תור `SPSC` נטול נעילות (`Lock-Free`) הבטיחה שעדכון גרפי הטלמטריה ולוג הקונסולה אינו מוסיף `Jitter` לצינור הראייה.
- **אחידות בין סביבת פיתוח בדסקטופ להדגמה בדפדפן**: בידוד קוד הליבה של ה-UI והטלמטריה מתלויות מערכת הפעלה אפשר לשמור על תקורת רינדור עקבית של `0.14ms` לפריים בשני יעדי ההידור.

## מדדי ביצוע ויעדים תפעוליים

- **קצב תצוגה והסקה**: `1920x1080 @ 120 FPS` עם זמן פריים ממוצע של ~`8.0ms` ו-**Jitter** של `0.2ms`.
- **תקורת ממשק Dear ImGui**: `0.14ms` לפריים בלבד עבור כלל לוחות הפרופיילינג, הגרפים והקונסולה.
- **יעילות זיכרון**: העברת וידאו `Zero-Copy` ב-GPU ללא הקצאות דינמיות בלולאת הרינדור הראשית.

---EN---

- **Real-Time 120 FPS Hardware-Accelerated Viewport**: Streams `1920x1080` video with live object detection overlays, bounding boxes, and spatial grid diagnostics without frame drops.
- **0.14ms Ultra-Low UI Overhead**: Built in **C++20** and **Dear ImGui** to deliver full profiling visibility while reserving GPU compute budget for vision inference.
- **Zero-Copy CUDA-OpenGL Interop**: Maps `NV12` and CUDA Unified Memory buffers directly to GPU textures, eliminating costly CPU round-trip copies across PCIe.
- **Dual Desktop & WebAssembly Architecture**: Single C++ codebase engineered for native desktop deployment (**GLFW / OpenGL**) and browser execution (**Emscripten / WebAssembly + WebGL2**).

## Architecture & Data Flow

```text
[Camera / Video NV12 Stream (CUDA Unified Memory)]
                        │
                        ▼
       [CUDA Vision Pipeline (detect_objects_cuda + nms_kernel)]
             ├── CUDA Events Profiler  ──▶ Lock-Free Ring Buffer
             └── CUDA-OpenGL Interop   ──▶ Direct GPU Texture (Zero-Copy)
                        │
                        ▼
     [Dear ImGui Multi-Viewport Docking Host (0.14ms / frame)]
       ├── GPU Telemetry & Kernel Execution Table
       ├── Real-Time Frame-Time & Jitter Oscilloscope
       ├── Live CV Viewport + Interactive Threshold / NMS Controls
       └── Dual Build Target: Desktop (GLFW/OpenGL) | Web (Emscripten/WebGL2)
```

1. **Multi-Viewport Docking Workspace**: Modular dockable panels can be rearranged or detached across displays—combining live **System Controls** (`Inference Threshold`, `NMS IOU`), **GPU Telemetry & CUDA Profiler**, **Latency & Frame Times** plots, **CV Live Viewport**, and structured runtime logs.
2. **Per-Kernel CUDA Execution Profiling**: Captures hardware timestamps via `cudaEventElapsedTime` across `forward_pass_kernel`, `detect_objects_cuda`, and `nms_kernel`, alongside live GPU temperature, active CUDA core utilization, VRAM footprint, and throughput (**TFLOPS**).
3. **Real-Time Frame-Time & Jitter Plots**: Streams continuous latency and jitter traces from a fixed-capacity ring buffer to expose micro-stutters, sync stalls, or batch spikes instantaneously.
4. **Dual-Target Desktop & Emscripten Build**: A thin graphics backend abstraction targets native **GLFW / OpenGL 3.3** on **NVIDIA RTX / Jetson Orin** workstations while compiling cleanly to **Emscripten / WebAssembly (WebGL2)** for zero-install browser sandboxes.

## Bottlenecks Solved

- **Eliminating Host-Device Frame Copy Overhead**: Registering display textures through `cudaGraphicsGLRegisterImage` feeds `1080p @ 120 FPS` frames straight from CUDA output buffers into OpenGL textures with zero CPU staging.
- **Decoupling UI Rendering from Inference Timing**: Passing kernel metrics and log records across a lock-free `SPSC` ring buffer prevents telemetry rendering from injecting jitter into the computer vision pipeline.
- **Zero-Allocation Render Loop**: Pre-allocated plot buffers and immediate-mode UI batching keep ImGui draw-list generation deterministic at `0.14ms/frame` across both native and WebAssembly builds.

## Performance Metrics

- **Throughput & Stability**: `1920x1080 @ 120 FPS` with ~`8.0ms` end-to-end frame time and `0.2ms` **Jitter**.
- **Dear ImGui Frame Budget**: `0.14ms/frame` total UI draw overhead including live graphs, kernel tables, and console logs.
- **Memory Pipeline**: Pure GPU **Zero-Copy** texture interop with zero per-frame heap allocations in the render path.
