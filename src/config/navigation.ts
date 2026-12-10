/**
 * קבועי ניווט, חשיפה, גלילה ותזמון עבור סרגל הפרויקטים הצידי ופריסת הדסקטופ (`lg:` ומעלה).
 */
export const NAV_CONFIG = {
  // ספי חשיפה וגלילה (חוק ה-7%/93% וגלילת הצצה)
  visibilityHideThreshold: 0.07,
  visibilityShowThreshold: 0.93,
  peekRatio: 0.07,

  // זמני חסד, השהיות ו-cooldowns (במילישניות)
  hoverIntentMs: 250,
  navHoverGraceMs: 400,
  buttonClickCooldownMs: 2500,
  stepThroughMs: 550,
  wheelStepCooldownMs: 180,
  hoverScrollSpeedPxPerSec: 240,
  programmaticScrollLockMs: 480,
  spacePulseMs: 1200,
  hintThrottleMs: 650,

  // ספי אינטראקציה ופריסה לוגית
  wheelStepDelta: 45,
  pointerMoveThresholdPx: 6,
  maxClickHints: 4,
  headerSafeMarginPx: 16,
  minSafeTopPx: 20,
  defaultSafeTopPx: 96,
  /**
   * ערך זה חייב להישאר מסונכרן עם נקודת השבירה `lg` (1024px) ב-Tailwind CSS
   * כדי שמצב ה-Split View בדסקטופ ומאזיני ה-Tab יופעלו בדיוק באותו רוחב מסך.
   */
  desktopBreakpointPx: 1024,
} as const
