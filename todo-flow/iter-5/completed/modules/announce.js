/* =============================================
   modules/announce.js
   Screen-reader live announcer
   ============================================= */

export function announceToScreenReader(msg) {
  const el = document.getElementById('sr-announce');
  if (!el) return;
  el.textContent = '';
  requestAnimationFrame(() => { el.textContent = msg; });
}
