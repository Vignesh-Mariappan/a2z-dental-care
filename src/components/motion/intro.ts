/**
 * Preloader ⇄ page intro contract. Owner: lead.
 *
 * 1. layout.tsx inlines INTRO_BOOT_SCRIPT first in <body>. Before first paint it sets
 *    <html data-intro="pending"> on the first visit of a session (sessionStorage) when motion is
 *    allowed, otherwise data-intro="done". CSS shows the preloader overlay only while pending.
 * 2. The Preloader (brand) plays the logo assembly (≤ 1.2s) and then calls `markIntroDone()`.
 * 3. Hero intro animations (e.g. <SplitHeading intro>) wait on `onIntroDone()`.
 * Failsafe: the boot script force-completes the intro after INTRO_MAX_MS even if JS never runs
 * the preloader, so content is never held hostage.
 */
export const INTRO_EVENT = "a2z:intro-done";
export const INTRO_STORAGE_KEY = "a2z-intro-seen";
export const INTRO_MAX_MS = 1400;

export const INTRO_BOOT_SCRIPT = `(function(){var d=document.documentElement,s="done";try{if(!sessionStorage.getItem("${INTRO_STORAGE_KEY}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){s="pending";sessionStorage.setItem("${INTRO_STORAGE_KEY}","1")}}catch(e){}d.dataset.intro=s;if(s==="pending"){setTimeout(function(){if(d.dataset.intro==="pending"){d.dataset.intro="done";window.dispatchEvent(new Event("${INTRO_EVENT}"))}},${INTRO_MAX_MS})}})();`;

export function isIntroPending(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.intro === "pending";
}

export function markIntroDone(): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (root.dataset.intro === "done") return;
  root.dataset.intro = "done";
  window.dispatchEvent(new Event(INTRO_EVENT));
}

/** Runs `cb` once the intro is done (immediately if it already is). Returns an unsubscribe. */
export function onIntroDone(cb: () => void): () => void {
  if (!isIntroPending()) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener(INTRO_EVENT, handler, { once: true });
  return () => window.removeEventListener(INTRO_EVENT, handler);
}
