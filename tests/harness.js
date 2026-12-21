// Tiny test harness: test(name, fn), eq/ok asserts. Results go to the page and to window.__results.
const tests = [];
export function test(name, fn) { tests.push({ name, fn }); }
export function ok(v, msg = 'expected truthy') { if (!v) throw new Error(msg); }
export function eq(a, b, msg = '') { const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error(`${msg} expected ${B}, got ${A}`); }
export async function run() {
  const out = document.getElementById('out'), res = [];
  for (const t of tests) {
    const li = document.createElement('li');
    try { await t.fn(); li.className = 'pass'; li.textContent = 'PASS ' + t.name; res.push({ name: t.name, pass: true }); }
    catch (e) { li.className = 'fail'; li.textContent = 'FAIL ' + t.name + ': ' + e.message; res.push({ name: t.name, pass: false, error: e.message }); }
    out.append(li);
  }
  const failed = res.filter(r => !r.pass).length;
  document.getElementById('summary').textContent = `${res.length - failed} passed, ${failed} failed`;
  window.__results = res;
}
