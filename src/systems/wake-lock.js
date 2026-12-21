// Keeps the screen on while a hero is playing. Released in menus, at bedtime and when the app goes to the background
// (the browser also drops it then; it is asked for again on return).
let lock = null, want = false, asking = false;
export const wakeSupported = () => 'wakeLock' in navigator;
export const wakeState = () => ({ want, held: !!lock });

export function keepAwake(on) { if (want === on) return; want = on; sync(); }

async function sync() {
  if (want && !document.hidden && !lock && !asking && wakeSupported()) {
    asking = true;
    try {
      const l = await navigator.wakeLock.request('screen');
      if (!want || document.hidden) l.release().catch(() => {});
      else { lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }, { once: true }); }
    } catch (e) { /* refused, e.g. battery saver: the screen may sleep */ }
    asking = false;
  } else if ((!want || document.hidden) && lock) { const l = lock; lock = null; l.release().catch(() => {}); }
}
document.addEventListener('visibilitychange', sync);
