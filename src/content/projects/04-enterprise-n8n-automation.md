---
order: 4
slug: "n8n_telegram"
thumbnail: "/thumbnails/04-n8n-telegram.svg"
mediaType: "pdf"
pdfHeUrl: "/pdfs/sample-architecture-he.pdf"
pdfEnUrl: "/pdfs/sample-architecture-en.pdf"
hardware: "Self-Hosted n8n Engine + Telegram Bot Gateway + Dual-LLM Workers"
stack:
  - "n8n"
  - "Telegram Bot API"
  - "Dual-Model Consensus"
  - "QAAuditor"
  - "Structured JSON"
  - "REST Webhooks"
githubUrl: "https://github.com/azarankin/"
title_he: "Enterprise n8n + Telegram Automation"
title_en: "Enterprise n8n + Telegram Automation"
subtitle_he: "זרימת אימות כפול עיוור (Blind Dual-Model Consensus) עם QAAuditor וניהול הקשר לניתוח מסמכים רפואיים ופיננסיים בזמן אמת"
subtitle_en: "Blind Dual-Model Consensus workflow with QAAuditor and session memory for real-time medical and financial document analysis"
---

- **מנגנון Blind Dual-Model Consensus**: שני מודלים מנתחים מסמכים רגישים בענפים מבודדים במקביל ללא חשיפה לפלט הביניים זה של זה.
- **שער בקרת איכות QAAuditor**: אימות סכימה דטרמיניסטי של 100% מהשדות הרפואיים והפיננסיים והפקה מבוקרת של התראת Diff בכל סתירה.
- **ממשק תפעול ב-Telegram בזמן אמת**: קליטת PDF וסריקות דרך REST Webhooks והחזרת סיכום מאומת ישירות למפעילים.
- **זיכרון שיחה חסום (Bounded Session Window)**: ניהול מצטבר של הקשר השיחה לשמירה על תקציב טוקנים יציב וללא חסימת ה-Webhook.

## ארכיטקטורה וזרימת נתונים

![זרימת עבודה ב-n8n ו-Telegram עם קונצנזוס כפול עיוור](/thumbnails/04-n8n-telegram.svg)

```text
[Telegram Webhook] ──▶ [Doc Parser & Schema Normalizer] ──▶ [Session Memory Window]
                                │
             ┌──────────────────┴──────────────────┐
             ▼                                     ▼
   [Model A Inference]                   [Model B Inference]
   (Isolated Prompt Path)                (Isolated Prompt Path)
             │                                     │
             └──────────────────┬──────────────────┘
                                ▼
               [Blind Dual-Model Consensus + QAAuditor]
                ├── Agreement & Schema Valid ──▶ [Structured Telegram Report]
                └── Numerical / Field Mismatch ─▶ [Escalation Diff & Flagged Review]
```

1. **קליטה ותקינון בזמן אמת**: קובצי PDF, סריקות ומטענים מובנים נקלטים דרך Webhooks של Telegram, מנוקים מרעשי פורמט ומנותבים לצינור הרצה מבודד ב-**n8n**.
2. **ענפי ניתוח עיוורים במקביל**: שני מסלולי הסקה עצמאיים מפיקים פלט **Structured JSON** אחיד בסכמה בלי להיחשף לפלט הביניים זה של זה.
3. **שער QAAuditor ובקרת סכימה**: רכיב ה-QA משווה ישויות מפתח, ערכים מספריים, יחידות מידה ושדות חובה לפני שהוא מאשר הפצה אוטומטית.
4. **לולאת מפעיל מיידית ב-Telegram**: תוצאות מאומתות נשלחות בפורמט קריא ומובנה, בעוד שאי-התאמה מפעילה התראת Diff ממוקדת לבדיקה אנושית.

## צווארי בקבוק שנפתרו

- **ביטול הטיית אישור (Confirmation Bias)**: הפעלת **Blind Dual-Model Consensus** בענפים מנותקים מנעה מצב שבו מודל מאמת פשוט מאשר שגיאות של המודל הראשון.
- **בלימת גלישת הקשר וזמני השהיה**: ניהול **זיכרון שיחה חסום (Bounded Session Memory)** שמר על שימוש יציב ב-Token Budget לאורך שיחות רצופות בלי להאט את ה-Webhook של Telegram.
- **עמידות לתקלות פלט חלקי**: שכבת נרמול סכימה עם ניסיונות חוזרים מבוקרים מנעה קריסת זרימה כאשר אחד המודלים החזיר JSON פגום חלקית.

## מדדי ביצוע ויעדים תפעוליים

- **כיסוי אימות**: השוואה צולבת של 100% מהשדות הרפואיים והפיננסיים הקריטיים לפני משלוח למשתמש.
- **תגובתיות Webhook**: החזרת אישור קליטה מיידי ב-Telegram ועיבוד אסינכרוני ב-**n8n** למניעת Timeout.
- **עקביות סכימה**: אכיפת חוזה **JSON** אחיד בין שני המודלים להשוואת Diff אוטומטית אמינה.

---EN---

- **Blind Dual-Model Consensus**: Runs two isolated inference workers in parallel over sensitive documents without sharing intermediate outputs.
- **Automated QAAuditor Gate**: Deterministically checks 100% of extracted clinical and financial fields, flagging numerical discrepancies explicitly.
- **Real-Time Telegram Ops**: Ingests PDFs and scans via REST webhooks and pushes validated structured briefs back to operators.
- **Bounded Session Memory**: Sliding context window preserves multi-turn continuity while keeping token budgets and webhook latency predictable.

## Architecture & Data Flow

![Enterprise n8n and Telegram Blind Dual-Model Consensus architecture](/thumbnails/04-n8n-telegram.svg)

```text
[Telegram Webhook] ──▶ [Doc Parser & Schema Normalizer] ──▶ [Session Memory Window]
                                │
             ┌──────────────────┴──────────────────┐
             ▼                                     ▼
   [Model A Inference]                   [Model B Inference]
   (Isolated Prompt Path)                (Isolated Prompt Path)
             │                                     │
             └──────────────────┬──────────────────┘
                                ▼
               [Blind Dual-Model Consensus + QAAuditor]
                ├── Agreement & Schema Valid ──▶ [Structured Telegram Report]
                └── Numerical / Field Mismatch ─▶ [Escalation Diff & Flagged Review]
```

1. **Real-Time Ingestion & Normalization**: Incoming PDFs, scans, and payloads arrive via Telegram webhooks, get stripped of noisy formatting, and enter an isolated **n8n** execution pipeline.
2. **Parallel Blind Inference Branches**: Two independent extraction paths generate identically constrained **Structured JSON** payloads without access to each other's intermediate reasoning.
3. **QAAuditor Consensus Gate**: The automated auditor verifies entity alignment, numerical values, units, and required schema fields prior to release.
4. **Immediate Operator Loop**: Verified diagnostics are delivered cleanly over **Telegram**, while consensus mismatches trigger an explicit field-level diff alert for review.

## Bottlenecks Solved

- **Eliminating Confirmation Bias**: Executing **Blind Dual-Model Consensus** across strictly isolated branches prevented a verifier model from rubber-stamping subtle hallucinations from the primary model.
- **Controlling Context Bloat & Latency**: A **bounded session memory window** kept token budgets predictable across multi-turn threads without blocking Telegram webhook responses.
- **Resilience to Malformed Model Outputs**: Strict JSON normalization and targeted retry guards prevented workflow crashes on partially malformed responses.

## Performance Metrics

- **Verification Coverage**: Automated cross-model comparison across 100% of extracted clinical and financial fields prior to delivery.
- **Webhook Responsiveness**: Immediate Telegram acknowledgment paired with asynchronous **n8n** worker execution to avoid gateway timeouts.
- **Schema Determinism**: Uniform **JSON** contract across both inference workers enabling reliable diff checks without brittle fallbacks.
