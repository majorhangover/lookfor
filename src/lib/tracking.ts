/**
 * Facebook/Instagram retargeting (Meta Pixel), only after the visitor accepts
 * cookies. It is off until NEXT_PUBLIC_META_PIXEL_ID is set in Vercel.
 *
 * We send broad gift info only (occasion, relationship like "Grandad", gift
 * idea titles), never nicknames, ages, birthdays or anything from notes.
 */
export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "";
export const CONSENT_KEY = "lookfor-cookie-consent";
export const CONSENT_EVENT = "lookfor-consent-change";

type Fbq = (...args: unknown[]) => void;
declare global {
  interface Window {
    fbq?: Fbq & { callMethod?: Fbq; queue?: unknown[]; loaded?: boolean; version?: string; push?: Fbq };
    _fbq?: unknown;
  }
}

export type Consent = "yes" | "no" | null;

export function getConsent(): Consent {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "yes" || v === "no" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(v: Consent) {
  try {
    if (v) localStorage.setItem(CONSENT_KEY, v);
    else localStorage.removeItem(CONSENT_KEY);
  } catch {}
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

/**
 * Meta's own base code, word for word (run only once the visitor has said yes).
 * Using their exact snippet avoids any difference in how the queued
 * init/PageView calls are handed to Meta's script.
 */
export function loadPixel() {
  if (!PIXEL_ID || !/^\d+$/.test(PIXEL_ID) || window.fbq) return;
  const s = document.createElement("script");
  s.text =
    "!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?" +
    "n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;" +
    "n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;" +
    "t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}" +
    "(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');" +
    `fbq('init','${PIXEL_ID}');fbq('track','PageView');`;
  document.head.appendChild(s);
}

/** Send an event, if the pixel is on (consent given). Otherwise does nothing. */
export function track(event: string, params: Record<string, string | string[]>, custom = true) {
  if (!window.fbq || getConsent() !== "yes") return;
  window.fbq(custom ? "trackCustom" : "track", event, params);
}
