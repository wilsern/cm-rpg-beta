// Talks to the cloud for World 3: answers and finished missions go up, stars, gifts and the parent's wishes come down.
// The game never waits for it. Without internet everything stays in the save and goes up later.
//
//   game      heroes(): both player records · write(slot, player): saves one hero in one commit, false if it was not saved
//             all(): the whole save · writeAll(store): replaces the whole save in one commit
//   call      (operation, payload) => the answer of public.rpg_tablet_family, or an error
//   storage   get(key) / set(key, value) outside the save, to notice when an older save has been put back
import { visitHero, applyVisit, cleanW3, startNewLog, restore, backupBody } from './w3save.js';

const BACKUP_EVERY = 10 * 60e3, MARK = 'cm-w3-log-';
export function createSync({ game, call, storage, newId, sha256, now = () => Date.now(), tell = () => {} }) {
  let busy = false, state = 'idle', order = null, lastBackup = 0, lastSum = null;
  const mark = slot => { const { log } = cleanW3(game.heroes()[slot]?.w3); if (log.id) storage.set(MARK + slot, JSON.stringify([log.id, log.n])); };
  // Called when the game starts and after a save code was put in. A save may go on in its log only if it is the save this
  // tablet wrote last. An older one, or one copied from another tablet, continues in a new log, so no number is used twice.
  function check() {
    game.heroes().forEach((p, slot) => { let was = null; try { was = JSON.parse(storage.get(MARK + slot)); } catch { /* nothing noted */ } const { log } = cleanW3(p?.w3); if (log.id && !(Array.isArray(was) && was[0] === log.id && was[1] <= log.n)) game.write(slot, startNewLog(p, newId)); mark(slot); });
  }
  const restored = () => game.heroes().map(p => p?.w3?.restored).find(Boolean) ?? null;

  async function visit() {
    if (busy) return state; busy = true;
    try {
      for (let round = 0; round < 40; round++) {
        const heroes = game.heroes().map((p, slot) => visitHero(p, slot)), done = restored(), ans = await call('visit', { heroes, ...(done ? { restored: done } : {}) });
        if (ans?.state !== 'paired') { state = ans?.state ?? 'offline'; return state; }
        let more = false;
        for (const h of ans.heroes) { const r = applyVisit(game.heroes()[h.slot], h, newId); if (!game.write(h.slot, r.player)) { state = 'full'; return state; } mark(h.slot); more ||= r.more; for (const t of r.tell) tell(h.slot, t); }
        order = ans.restore && ans.restore.order !== done ? ans.restore : null; if (order) { tell(null, 'restore'); more = false; }
        if (!more) break;
      }
      state = 'paired'; return state;
    } catch (e) { state = 'offline'; return state; } finally { busy = false; }
  }
  // The parent chose a backup on the phone and confirms it here, on the tablet.
  async function acceptRestore() {
    if (!order) return false; const got = await call('backup-get', {}); if (got?.error || got.order !== order.order || (await sha256(got.body)) !== got.sha256) return false;
    if (!game.writeAll(restore(game.all(), got.body, got.order, newId))) return false; order = null; game.heroes().forEach((_, slot) => mark(slot)); await visit(); return true;
  }
  async function backup(version, force = false) {
    if (!force && now() - lastBackup < BACKUP_EVERY) return false; const body = backupBody(game.all()), sum = await sha256(body); if (sum === lastSum) return false;
    try { const ans = await call('backup-put', { body, sha256: sum, game: version }); if (ans?.kept) { lastBackup = now(); lastSum = sum; return true; } } catch { /* later */ } return false;
  }
  // Stars are spent in the cloud, so two purchases can never use the same stars. The item comes with the next visit.
  async function buy(slot, item) {
    const child = cleanW3(game.heroes()[slot].w3).child; if (!child) return { bought: false, reason: 'unlinked' };
    try { const ans = await call('buy', { slot, child, item }); if (!ans?.bought) return { bought: false, reason: ans?.error ? 'refused' : 'stars', stars: ans?.stars, price: ans?.price }; await visit(); return { bought: true }; } catch { return { bought: false, reason: 'offline' }; }
  }
  return { check, visit, acceptRestore, backup, buy, mark, get state() { return state; }, get order() { return order; } };
}
