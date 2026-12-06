---
order: 4
thumbnail: "/thumbnails/04-n8n-telegram.svg"
hardware: "Self-Hosted n8n Engine + Telegram Bot Gateway"
stack:
  - "n8n"
  - "Telegram Bot API"
  - "Dual-Model Consensus"
  - "Structured JSON"
  - "Automated QA"
  - "REST Webhooks"
githubUrl: "https://github.com/azarankin"
title_he: "Enterprise n8n + Telegram Automation"
title_en: "Enterprise n8n + Telegram Automation"
subtitle_he: "זרימת אימות כפול עיוור (Dual-Model Consensus) עם בקרת איכות אוטומטית לניתוח מסמכים רפואיים ופיננסיים בזמן אמת"
subtitle_en: "Blind Dual-Model Consensus workflow with automated quality control for real-time medical and financial document analysis"
summary_he: "זרימת עיבוד ואימות ארגונית ב-n8n וב-Telegram המפעילה Dual-Model Consensus עיוור ובקרת איכות אוטומטית לאבחון וניתוח מסמכים רפואיים ופיננסיים בזמן אמת."
summary_en: "Enterprise n8n and Telegram automation executing blind Dual-Model Consensus with automated quality control to analyze and validate medical and financial documents in real time."
metrics_he:
  - label: "מנגנון אימות"
    value: "Blind Dual-Model Consensus"
  - label: "תחומי תוכן"
    value: "מסמכים רפואיים ופיננסיים"
  - label: "ממשק תפעול"
    value: "Real-Time Telegram Ops"
metrics_en:
  - label: "Verification"
    value: "Blind Dual-Model Consensus"
  - label: "Domains"
    value: "Medical & Financial Docs"
  - label: "Interface"
    value: "Real-Time Telegram Ops"
---

## סקירת מערכת

צינור עיבוד ואבחון מסמכים ברמת ארגון המנוהל ב-**n8n** ומונגש דרך **Telegram**, ותוכנן למסמכים **רפואיים ופיננסיים** רגישים שבהם טעויות של מודל יחיד אינן קבילות.

## ארכיטקטורת הזרימה

1. **קליטת מסמכים בזמן אמת**: קובצי PDF, סריקות ומטענים מובנים נקלטים דרך Webhooks של Telegram אל צינור הרצה מבודד ב-**n8n**.
2. **ניתוח כפול עיוור (Blind Dual-Model)**: שני מסלולי חילוץ והיסק עצמאיים מנתחים את אותו מסמך במקביל בלי להיחשף לפלט הביניים זה של זה.
3. **שער קונצנזוס ובקרת איכות**: רכיב QA אוטומטי מאמת שלמות סכמה, עקביות מספרית והסכמה צולבת בין המודלים לפני אישור הפלט.
4. **הפצה מיידית ב-Telegram**: סיכומים מאומתים, התראות על פערים ורמות ביטחון נשלחים בזמן אמת למפעילים לבקרה מהירה.

## דגשים הנדסיים

- **ארכיטקטורת קונצנזוס עיוור**: מבודדת הרצות הסקה מקבילות כדי לבטל הטיית אישור בין מודלים.
- **בקרת איכות אוטומטית**: אוכפת תקינות ברמת השדה הבודד עבור ערכים קליניים ונתונים פיננסיים קריטיים.
- **ממשק תפעול מיידי**: מספקת אבחון מובנה ישירות ב-Telegram עם הסלמה מיידית בכל אי-התאמה.

---EN---

## System Overview

An enterprise-grade document processing and diagnostic pipeline orchestrated in **n8n** and surfaced over **Telegram**, engineered for high-stakes **medical** and **financial** documents where single-model hallucinations are unacceptable.

## Architecture Pipeline

1. **Real-Time Document Ingestion**: Incoming PDFs, scans, and structured payloads arrive via Telegram webhooks into an isolated **n8n** execution pipeline.
2. **Blind Dual-Model Analysis**: Two independent extraction/reasoning paths analyze the same source document in parallel without seeing each other's intermediate outputs.
3. **Consensus & Quality Control Gate**: An automated QA comparator validates schema completeness, numerical consistency, and cross-model agreement before approving the result.
4. **Actionable Telegram Delivery**: Verified summaries, discrepancy flags, and confidence statuses are pushed back to operators in real time, routing disagreements for explicit review.

## Engineering Focus

- **Blind Consensus Architecture**: Eliminates confirmation bias between models by isolating parallel inference passes prior to reconciliation.
- **Automated Quality Control**: Enforces strict field-level validation for sensitive clinical and financial figures.
- **Low-Friction Operator Loop**: Delivers structured diagnostics directly inside Telegram with immediate escalation on consensus mismatches.
