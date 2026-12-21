// Bedtime rules with no other imports (also used by save repair and the unit tests).
export const BED_DEF = { on: true, school: '21:00', weekend: '21:30', wake: '06:30', warn: true, days: 'sat-sun' };
export const BED_TIMES = ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30'];
export const WAKE_TIMES = ['05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00'];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function cleanBed(b) {
  const o = Object.assign({}, BED_DEF, b && typeof b === 'object' ? b : {});
  o.on = !!o.on; o.warn = !!o.warn;
  for (const k of ['school', 'weekend']) if (!TIME_RE.test(o[k]) || !BED_TIMES.includes(o[k])) o[k] = BED_DEF[k];
  if (!TIME_RE.test(o.wake) || !WAKE_TIMES.includes(o.wake)) o.wake = BED_DEF.wake;
  if (!['sat-sun', 'fri-sat'].includes(o.days)) o.days = 'sat-sun';
  return o;
}

const hm = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
export const isSchoolDay = (d, days) => { const w = d.getDay(); return days === 'fri-sat' ? !(w === 5 || w === 6) : !(w === 0 || w === 6); };

// Pure: where `now` stands against the bedtime windows. extra = epoch ms the parent postponed bedtime to (0 = none).
// Returns { active, ms (until bedtime; <= 0 while active), start, endAt } — times in epoch ms.
export function bedState(b, extra = 0, now = new Date()) {
  if (!b || !b.on) return { active: false, ms: Infinity, start: 0, endAt: 0 };
  const n = +now, y = now.getFullYear(), mo = now.getMonth(), d = now.getDate();
  for (const off of [-1, 0, 1]) {
    const next = new Date(y, mo, d + off + 1);
    const base = +new Date(y, mo, d + off, 0, hm(isSchoolDay(next, b.days) ? b.school : b.weekend));
    const endAt = +new Date(y, mo, d + off + 1, 0, hm(b.wake));
    const start = Math.max(base, +extra || 0);
    if (n >= endAt || start >= endAt) continue;   // this night is over, or the parent lifted it
    return { active: n >= start, ms: start - n, start, endAt };
  }
  return { active: false, ms: Infinity, start: 0, endAt: 0 };
}

