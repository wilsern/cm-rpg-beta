// Parent Panel: V1's settings and answer records, plus (new in V2) a PIN lock, interface language,
// save export/import, version, offline and install status. Notices, bedtime and Wake Lock come in M2.
import { G } from '../app/game-state.js';
import { $, esc, ri, shade } from '../app/util.js';
import { t, setLang, LANG_NAMES } from '../i18n/index.js';
import { BUILD } from '../app/build.js';
import { testAllowed } from '../saga/test-play.js';
import { SUBJECTS } from '../learning/questions.js';
import { save, exportCode, importCode, persist } from '../systems/save-manager.js';
import { pwa, install, applyUpdate, offlineReady, isStandalone } from '../systems/pwa.js';
import { openModal, closeModal } from './dialogs.js';
import { setMusic } from './music-button.js';
import { onAct } from './actions.js';
import { hud, questHud } from './hud.js';
import { fillNotices, markRead, clearNotices } from '../systems/notices.js';
import { BED_TIMES, WAKE_TIMES, cleanBed, bedPlus, bedSkip, bedSummary, askNotify } from '../systems/bedtime.js';
import { wakeSupported } from '../systems/wake-lock.js';
import { hasVoice, speak } from '../systems/voice.js';
import { net, startNet, statusText } from '../net/session.js';
import { newFamilyCode, normCode, validCode } from '../net/protocol.js';
import { useRenderer, rendererKind, webglOk, stats, active } from '../render/renderer.js';
import { showPad } from './mobile-controls.js';
import { objective, fragCount, newIsl } from '../world/mission.js';
import { boatOpen } from '../world/areas.js';
import { tabletConnection, pairTablet, disconnect } from '../parent-control/tablet.js';
import { phoneState, putBack, saveChanged } from '../parent-control/game.js';

// Not security: only keeps the 4 digits from being readable at a glance in storage.
export function pinHash(pin) { let h = 0x811c9dc5; for (const ch of 'cm-rpg:' + pin) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); }

let firstPin = null, adult = null;
const pinBox = (title, act, extra = '') => `<h2>${esc(t('pp.title'))}</h2><p class="lead">${esc(title)}</p><div class="pin"><input id="pinIn" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="PIN"></div><p class="badmsg" id="pinMsg" style="text-align:center"></p><div class="row"><button type="button" class="btn" data-act="${act}">${esc(t('btn.ok'))}</button><button type="button" class="btn2" data-act="close">${esc(t('btn.cancel'))}</button>${extra}</div>`;
const focusPin = () => setTimeout(() => $('pinIn')?.focus(), 50);
const pinVal = () => ($('pinIn')?.value || '').replace(/\D/g, '');
const pinMsg = m => { const el = $('pinMsg'); if (el) el.textContent = m; };

export function openParent() {
  firstPin = null; G.menu = true;
  if (!G.store.settings.pin) openModal(pinBox(t('pp.pinSet'), 'pin-set1'));
  else openModal(pinBox(t('pp.pinEnter'), 'pin-enter', `<button type="button" class="btn2" data-act="pin-forgot">${esc(t('pp.forgot'))}</button>`));
  focusPin();
}
onAct('pin-set1', () => { const v = pinVal(); if (v.length !== 4) return pinMsg('4 × 0–9'); firstPin = v; openModal(pinBox(t('pp.pinAgain'), 'pin-set2')); focusPin(); });
onAct('pin-set2', () => {
  const v = pinVal(); if (v !== firstPin) { firstPin = null; openModal(pinBox(t('pp.pinMismatch'), 'pin-set1')); focusPin(); return; }
  G.store.settings.pin = pinHash(v); save(); showPanel();
});
onAct('pin-enter', () => { if (pinHash(pinVal()) === G.store.settings.pin) showPanel(); else { pinMsg(t('pp.pinWrong')); $('pinIn').value = ''; } });
onAct('pin-forgot', () => { adult = [ri(13, 49), ri(6, 9)]; openModal(pinBox(t('pp.adultQ', { a: adult[0], b: adult[1] }), 'pin-adult')); $('pinIn').maxLength = 3; focusPin(); });
onAct('pin-adult', () => {
  if (+pinVal() === adult[0] * adult[1]) { G.store.settings.pin = null; save(); openModal(pinBox(t('pp.pinReset'), 'pin-set1')); focusPin(); }
  else pinMsg(t('pp.adultWrong'));
});
onAct('pin-change', () => { G.store.settings.pin = null; save(); openModal(pinBox(t('pp.pinSet'), 'pin-set1')); focusPin(); });

function showPanel() {
  const s = G.store.settings; G.menu = true;
  const b = s.bed, chk = on => (on ? 'checked' : '');
  const opt = (v, label, cur) => `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(label)}</option>`;
  const stats = G.store.players.map(p => `<div class="li"><b style="color:${shade(p.color, .4)}">${esc(p.name)}</b><span style="font-weight:400">${esc(t('pp.statLine', { lvl: p.lvl, k: p.kills, b: p.bosses || 0 }))}</span></div><div class="bars">${SUBJECTS.map(k => { const [c, tot] = p.stats[k] || [0, 0], pc = tot ? Math.round(c / tot * 100) : 0; return `<div class="brow"><span>${esc(t('subj.' + k))}</span><i><b style="width:${pc}%"></b></i><em>${esc(t('pp.correct', { c, t: tot }))}</em></div>`; }).join('')}</div>`).join('');
  openModal(`<div class="pp"><h2>${esc(t('pp.title'))}</h2><p class="tip">${esc(t('pp.note'))}</p>
<h3>${esc(t('pp.sec.notices'))}</h3><div class="nts" id="ppNotices"></div><div class="row" style="justify-content:flex-start"><button type="button" class="btn2 small" data-act="nt-read">${esc(t('pp.markRead'))}</button><button type="button" class="btn2 small" data-act="nt-clear">${esc(t('pp.clearNotices'))}</button></div>
<h3>${esc(t('pp.sec.lang'))}</h3><label class="f">${esc(t('pp.lang'))} <select data-change="lang">${Object.entries(LANG_NAMES).map(([k, n]) => opt(k, n, s.lang)).join('')}</select></label>
<h3>${esc(t('pp.sec.questions'))}</h3><div class="subj">${SUBJECTS.map(k => `<label class="chk"><input type="checkbox" data-change="subj" data-arg="${k}" ${s.subj[k] ? 'checked' : ''}> ${esc(t('subj.' + k))}</label>`).join('')}</div>
<label class="chk"><input type="checkbox" data-change="rotate" ${s.rotate ? 'checked' : ''}> ${esc(t('pp.rotate'))}</label>
<label class="f">${esc(t('pp.max'))} <select data-change="max">${[10, 20, 50, 100].map(v => opt(v, v, s.max)).join('')}</select></label>
<label class="f">${esc(t('pp.time'))} <select data-change="time">${[0, 10, 15, 20, 30].map(v => opt(v, v ? t('pp.secs', { n: v }) : t('pp.noTimer'), s.time)).join('')}</select></label><p class="tip" style="margin-top:-4px">${esc(t('pp.timeTip'))}</p>
<label class="chk"><input type="checkbox" data-change="read" ${s.read ? 'checked' : ''}> ${esc(t('pp.read'))}</label>
<div id="ppMalay"></div>
<label class="chk"><input type="checkbox" data-change="world2RunAway" ${s.world2RunAway === true ? 'checked' : ''}> ${esc(({en:'World 2 · Allow Run Away',ms:'Dunia 2 · Benarkan lari',zh:'世界二 · 允许逃跑'})[s.lang] || 'World 2 · Allow Run Away')}</label>
<p class="tip">${esc(({en:'Off by default. Finish each battle or puzzle you start. Applies to both heroes on this tablet.',ms:'Dimatikan secara lalai. Selesaikan setiap pertempuran atau teka-teki yang dimulakan. Untuk kedua-dua pemain pada tablet ini.',zh:'默认关闭。开始战斗或答题后必须完成。适用于本平板上的两位玩家。'})[s.lang] || 'Off by default. Finish each battle or puzzle you start.')}</p>
${testAllowed() ? `<label class="chk"><input type="checkbox" data-change="openChapters" ${s.openChapters === true ? 'checked' : ''}> ${esc(t('pp.openCh'))}</label><p class="tip" style="margin-top:-4px">${esc(t('pp.openChTip'))}</p>` : ''}
<label class="chk"><input type="checkbox" data-change="comp" ${s.comp !== false ? 'checked' : ''}> ${esc(t('pp.comp'))}</label><p class="tip" style="margin-top:-4px">${esc(t('pp.compTip'))}</p>
<label class="f">${esc(t('pp.bright'))} <select data-change="bright">${['dark', 'mid', 'bright'].map(v => opt(v, t('bright.' + v), s.bright)).join('')}</select></label>
<h3>${esc(t('pp.sec.music'))}</h3><label class="chk"><input type="checkbox" data-change="music" ${chk(s.music)}> ${esc(t('pp.music'))}</label>
<label class="f">${esc(t('pp.musicVol'))} <select data-change="musicVol">${['low', 'mid', 'high'].map(v => opt(v, t('vol.' + v), s.musicVol)).join('')}</select></label>
<label class="chk"><input type="checkbox" data-change="musicHost" ${chk(s.musicHost)}> ${esc(t('pp.musicHost'))}</label><p class="tip" style="margin-top:-4px">${esc(t('pp.musicTip'))}</p>
<h3>${esc(t('pp.sec.bed'))}</h3><p class="tip" id="bedSum"></p>
<label class="chk"><input type="checkbox" data-change="bed" data-arg="on" ${chk(b.on)}> ${esc(t('pp.bedOn'))}</label>
<label class="f">${esc(t('pp.bedSchool'))} <select data-change="bed" data-arg="school">${BED_TIMES.map(v => opt(v, v, b.school)).join('')}</select></label>
<label class="f">${esc(t('pp.bedWeekend'))} <select data-change="bed" data-arg="weekend">${BED_TIMES.map(v => opt(v, v, b.weekend)).join('')}</select></label>
<label class="f">${esc(t('pp.bedWake'))} <select data-change="bed" data-arg="wake">${WAKE_TIMES.map(v => opt(v, v, b.wake)).join('')}</select></label>
<label class="f">${esc(t('pp.bedDays'))} <select data-change="bed" data-arg="days">${['sat-sun', 'fri-sat'].map(v => opt(v, t('pp.days.' + v), b.days)).join('')}</select></label>
<label class="chk"><input type="checkbox" data-change="bed" data-arg="warn" ${chk(b.warn)}> ${esc(t('pp.bedWarn'))}</label>
<label class="chk"><input type="checkbox" data-change="notify" ${chk(s.notify)}> ${esc(t('pp.notify'))}</label><p class="badmsg" id="notifyMsg"></p>
<div class="row" style="justify-content:flex-start"><button type="button" class="btn2 small" data-act="bed-plus">${esc(t('pp.bedPlus'))}</button><button type="button" class="btn2 small" data-act="bed-skip">${esc(t('pp.bedSkip'))}</button></div>
<p class="tip">${esc(t('pp.bedTip'))}</p>
${tabletConnection().configured ? `<h3>${esc(t('pp.sec.phone'))}</h3><div id="ppPhone" class="phone" aria-live="polite"></div>` : ''}
<h3>${esc(t('pp.sec.net'))}</h3><p class="tip">${esc(t('pp.familyTip'))}</p>
<label class="f">${esc(t('pp.family'))} <input id="famIn" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(s.family || '')}"></label>
<div class="row" style="justify-content:flex-start"><button type="button" class="btn2 small" data-act="fam-new">${esc(t('pp.newCode'))}</button><button type="button" class="btn small" data-act="fam-save">${esc(t('pp.saveCode'))}</button><span id="famMsg"></span></div>
<label class="f">${esc(t('pp.server'))} <input id="srvIn" autocomplete="off" spellcheck="false" placeholder="${esc(t('pp.serverDefault'))}" value="${esc(s.peer || '')}"></label><p class="tip" style="margin-top:-4px">${esc(t('pp.serverTip'))}</p>
<div class="row" style="justify-content:flex-start"><button type="button" class="btn2 small" data-act="srv-save">${esc(t('pp.saveServer'))}</button><span id="srvMsg"></span></div>
<div class="kv"><b>${esc(t('pp.netState'))}</b><span id="netSt"></span></div>
<h3>${esc(t('pp.sec.gfx'))}</h3>
<label class="f">${esc(t('pp.renderer'))} <select data-change="renderer">${opt('canvas', t('pp.renderer.canvas'), s.renderer)}${opt('three', t('pp.renderer.three'), s.renderer)}</select></label>${webglOk() ? '' : `<p class="badmsg">${esc(t('pp.noWebgl'))}</p>`}
<label class="f">${esc(t('pp.quality'))} <select data-change="gfx">${['auto', 'low', 'medium', 'high'].map(v => opt(v, t('pp.q.' + v), s.gfx)).join('')}</select></label>
<label class="f">${esc(t('pp.controls'))} <select data-change="controls">${opt('tap', t('pp.ctl.tap'), s.controls)}${opt('stick', t('pp.ctl.stick'), s.controls)}</select></label>
<p class="tip">${esc(t('pp.gfxTip'))}</p><div class="meter" id="ppMeter"></div>
<h3>${esc(t('pp.sec.island'))}</h3><div id="ppIsland"></div>
<h3>${esc(t('pp.sec.stats'))}</h3>${stats}
<h3>${esc(t('pp.sec.save'))}</h3><div class="row" style="justify-content:flex-start"><button type="button" class="btn2 small" data-act="export">${esc(t('pp.export'))}</button><button type="button" class="btn2 small" data-act="import">${esc(t('pp.import'))}</button></div><div id="saveBox"></div>
<h3>${esc(t('pp.sec.app'))}</h3><div class="kv"><b>${esc(t('pp.version'))}</b><span id="ppVer"></span><b>${esc(t('pp.renderer'))}</b><span id="ppRend"></span><b>${esc(t('pp.storage'))}</b><span id="ppStore">…</span><b>${esc(t('pp.offline'))}</b><span id="ppOff">…</span><b>${esc(t('pp.wake'))}</b><span>${esc(t(wakeSupported() ? 'pp.wake.ok' : 'pp.wake.no'))}</span></div><div class="row" id="ppAppBtns" style="justify-content:flex-start"></div>
<div class="row"><button type="button" class="btn2" data-act="pin-change">${esc(t('pp.changePin'))}</button><button type="button" class="btn" data-act="close">${esc(t('pp.done'))}</button></div></div>`);
  $('ppVer').textContent = `${BUILD.version} (${BUILD.date})`;
  fillNotices($('ppNotices')); fillMalay(); setTimeout(fillMalay, 900); fillIsland(); meter(); $('bedSum').textContent = bedSummary(); $('netSt').textContent = statusText();
  persist().then(ok => { const el = $('ppStore'); if (el) el.textContent = t(ok ? 'pp.storage.ok' : 'pp.storage.no'); });
  offlineReady().then(ok => { const el = $('ppOff'); if (el) el.textContent = t(ok ? 'pp.offline.ok' : 'pp.offline.no'); });
  appButtons(); phoneBox();
}

function appButtons() {
  const box = $('ppAppBtns'); if (!box) return; box.textContent = '';
  if (pwa.waiting) box.insertAdjacentHTML('beforeend', `<button type="button" class="btn small" data-act="update">${esc(t('pp.update'))}</button>`);
  if (pwa.installPrompt) box.insertAdjacentHTML('beforeend', `<button type="button" class="btn2 small" data-act="install">${esc(t('pp.install'))}</button>`);
  else if (!isStandalone()) { const p = document.createElement('p'); p.className = 'note'; p.textContent = t('pp.installHow'); box.append(p); }
}

onAct('export', () => {
  $('saveBox').innerHTML = `<p class="note">${esc(t('pp.exportTip'))}</p><textarea id="exportTa" readonly></textarea><div class="row" style="justify-content:flex-start"><button type="button" class="btn2 small" data-act="copy">${esc(t('pp.copy'))}</button></div>`;
  $('exportTa').value = exportCode();
});
onAct('copy', async (_, b) => {
  const ta = $('exportTa'); ta.select();
  try { await navigator.clipboard.writeText(ta.value); } catch (e) { try { document.execCommand('copy'); } catch (e2) { /* user can copy by hand */ } }
  b.textContent = t('pp.copied');
});
onAct('import', () => {
  $('saveBox').innerHTML = `<p class="note">${esc(t('pp.importTip'))}</p><textarea id="importTa"></textarea><div class="row" style="justify-content:flex-start"><button type="button" class="btn small" data-act="do-import">${esc(t('pp.importBtn'))}</button><span id="importMsg"></span></div>`;
});
onAct('do-import', () => {
  const ok = importCode($('importTa').value), m = $('importMsg');
  m.className = ok ? 'okmsg' : 'badmsg'; m.textContent = t(ok ? 'pp.importOk' : 'pp.importBad');
  if (ok) { hud(); questHud(); saveChanged(); }
});
// The parent's phone: off, a code that waits for the phone, or connected. Drawn again while the panel is open, only when something changed.
let phoneT = 0, phoneSeen = '', phoneCode = '', phoneNote = '', phoneSure = false, phoneBusy = false;
function phoneBox() {
  clearTimeout(phoneT); const box = $('ppPhone'); if (!box) { phoneSure = false; phoneNote = ''; return; }
  const c = tabletConnection(), s = phoneState(), on = c.state === 'paired' || c.state === 'offline'; if (c.state !== 'waiting') phoneCode = '';
  const btn = (act, key, cls = 'btn2') => `<button type="button" class="${cls} small" data-act="${act}" ${phoneBusy ? 'disabled' : ''}>${esc(t(key))}</button>`, tip = (text, cls = 'tip') => `<p class="${cls}">${esc(text)}</p>`, row = (...b) => `<div class="row" style="justify-content:flex-start">${b.join('')}</div>`;
  const html = c.state === 'waiting' && phoneCode ? tip(t('ph.wait')) + `<p class="phcode">${esc(phoneCode.match(/.{1,4}/g).join(' '))}</p>` + row(btn('ph-off', 'ph.cancel'))
    : on ? tip(t('ph.on', { name: c.name })) + s.children.map(h => tip(t(h.label ? 'ph.hero' : 'ph.noChild', { hero: h.name, child: h.label }))).join('') + tip(c.state === 'offline' ? t('ph.offline') : t('ph.seen', { t: c.seen ? new Date(c.seen).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—' }))
      + (['content', 'reading'].includes(s.problem) ? tip(t('ph.' + s.problem), 'badmsg') : '') + (s.order ? `<div class="phback">${tip(t('ph.restore'), '')}${row(btn('ph-restore', 'ph.restoreGo', 'btn'))}</div>` : '') + (phoneSure ? tip(t('ph.sure'), 'badmsg') : '') + row(btn('ph-off', 'ph.disconnect'))
    : (c.state === 'revoked' ? tip(t('ph.revoked')) : c.state === 'expired' ? tip(t('ph.expired'), 'badmsg') : '') + tip(t('ph.off')) + row(btn('ph-connect', 'ph.connect', 'btn'));
  const all = html + (phoneNote ? tip(t(phoneNote), 'badmsg') : ''); if (all !== phoneSeen || !box.innerHTML) { phoneSeen = all; box.innerHTML = all; const sum = $('bedSum'); if (sum) sum.textContent = bedSummary(); }
  phoneT = setTimeout(phoneBox, 1000);
}
const phoneDo = async f => { if (phoneBusy) return; phoneBusy = true; phoneNote = ''; phoneBox(); try { await f(); } finally { phoneBusy = false; phoneBox(); } };
onAct('ph-connect', () => phoneDo(async () => { try { phoneCode = (await pairTablet()).code; } catch (e) { phoneNote = 'ph.failed'; } }));
onAct('ph-off', () => { const c = tabletConnection(); if (c.state !== 'waiting' && !phoneSure) { phoneSure = true; phoneBox(); return; } phoneSure = false; phoneCode = ''; phoneNote = ''; disconnect(); phoneBox(); });
onAct('ph-restore', () => phoneDo(async () => { if (await putBack()) location.reload(); else phoneNote = 'ph.restoreBad'; }));
onAct('install', async () => { await install(); appButtons(); });
// Graphics: 2D/3D switch (same save, no restart), 3D quality profile, controls, and the performance meter.
let meterT = 0;
function meter() {
  clearTimeout(meterT);
  const el = $('ppMeter'), rk = $('ppRend'); if (!el) return;
  if (rk) rk.textContent = t(rendererKind() === 'three' ? 'pp.renderer.three' : 'pp.renderer.canvas');
  const st = stats();
  if (!st) el.textContent = t('pp.meter2d');
  else {
    const hero = Object.entries(st.heroes).map(([k, v]) => `${k}: ${t(v === 'glb' ? 'pp.heroGlb' : v === 'loading' ? 'pp.heroLoading' : 'pp.heroTemp')}`).join(', ');
    el.textContent = t('pp.meter3d', { fps: st.fps, calls: st.calls, tris: st.triangles, geo: st.geometries, tex: st.textures, scale: st.scale.toFixed(1), heap: st.heapMB ?? '—', rec: st.rec ? t('pp.q.' + st.rec) : '…' }) + '\n' + hero;
  }
  meterT = setTimeout(meter, 1000);
}
onAct('change:renderer', async el => {
  G.store.settings.renderer = el.value; save();
  const got = await useRenderer(el.value);
  if (got !== el.value) { G.store.settings.renderer = got; save(); el.value = got; }
  meter();
});
onAct('change:gfx', el => { G.store.settings.gfx = el.value; save(); active().setQuality?.(); meter(); });
onAct('change:controls', el => { G.store.settings.controls = el.value; save(); showPad(); });
// Malay is read only by a Malay voice; what is missing is said here, with the way to install it.
function fillMalay() {
  const d = $('ppMalay'), has = hasVoice('ms-MY'); if (!d) return; if (has === null) { d.innerHTML = ''; return; }
  d.innerHTML = `<p class="tip"><b>${esc(t('pp.malay'))}:</b> ${esc(t(has ? 'pp.malayYes' : 'pp.malayNo'))}${has ? '' : ' ' + esc(t('pp.malayHow'))}</p>${has ? `<div class="row" style="justify-content:flex-start"><button type="button" class="btn2 small" data-act="malay-test">${esc(t('pp.malayTest'))}</button></div>` : ''}`;
}
onAct('malay-test', () => speak({ say: 'Selamat datang. Buku, bola, baju dan kerusi.', lang: 'ms-MY' }));
onAct('nt-read', () => { markRead(); fillNotices($('ppNotices')); });
onAct('nt-clear', () => { clearNotices(); fillNotices($('ppNotices')); });
onAct('change:bed', el => {
  const b = G.store.settings.bed, k = el.dataset.arg;
  b[k] = el.type === 'checkbox' ? el.checked : el.value;
  G.store.settings.bed = cleanBed(b); save(); $('bedSum').textContent = bedSummary();
});
onAct('bed-plus', () => { bedPlus(15); $('bedSum').textContent = bedSummary(); });
onAct('bed-skip', () => { bedSkip(); $('bedSum').textContent = bedSummary(); });
onAct('change:notify', async el => {
  const want = el.checked, ok = want ? await askNotify() : false;
  G.store.settings.notify = ok; save(); el.checked = ok;
  $('notifyMsg').textContent = want && !ok ? t('pp.notifyNo') : '';
});
// Family code: the same 8 characters on both tablets. Changing it restarts two-tablet play with the new code.
const restartNet = () => { if (net.role !== 'solo') startNet(net.role); };
onAct('fam-new', () => { $('famIn').value = newFamilyCode(); });
onAct('fam-save', () => {
  const c = normCode($('famIn').value), m = $('famMsg');
  if (!validCode(c)) { m.className = 'badmsg'; m.textContent = t('pp.codeBad'); return; }
  $('famIn').value = c; G.store.settings.family = c; save(); restartNet();
  m.className = 'okmsg'; m.textContent = t('pp.codeOk');
});
onAct('srv-save', () => {
  const v = $('srvIn').value.trim(), m = $('srvMsg');
  if (v && !/^[\w.:/-]{3,80}$/.test(v)) { m.className = 'badmsg'; m.textContent = t('pp.serverBad'); return; }
  G.store.settings.peer = v || null; save(); restartNet();
  m.className = 'okmsg'; m.textContent = t('pp.codeOk');
});
onAct('update', () => applyUpdate());

onAct('change:lang', el => { G.store.settings.lang = el.value; save(); setLang(el.value); hud(); questHud(); showPanel(); });
onAct('change:subj', el => { G.store.settings.subj[el.dataset.arg] = el.checked; save(); });
onAct('change:music', el => setMusic({ music: el.checked }));
onAct('change:musicVol', el => setMusic({ musicVol: el.value }));
onAct('change:musicHost', el => setMusic({ musicHost: el.checked }));
onAct('change:rotate', el => { G.store.settings.rotate = el.checked; save(); });
onAct('change:max', el => { G.store.settings.max = +el.value; save(); });
onAct('change:time', el => { G.store.settings.time = +el.value; save(); });
onAct('change:read', el => { G.store.settings.read = el.checked; save(); });
// Paradise Island (step I4): each hero's mission progress, and a restart (asked twice).
let islSure = -1;
function fillIsland() {
  const box = $('ppIsland'); if (!box) return; box.textContent = '';
  G.store.players.forEach((p, i) => {
    const row = document.createElement('div'); row.className = 'islrow';
    const txt = document.createElement('span');
    const o = objective(p);
    txt.textContent = !boatOpen(p) ? t('pp.islNone', { name: p.name }) : !o ? t('pp.islDone', { name: p.name }) : t('pp.islRow', { name: p.name, o: t('obj.' + o), n: fragCount(p) });
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn2 small'; b.dataset.act = 'isl-reset'; b.dataset.arg = String(i);
    b.textContent = islSure === i ? t('pp.islSure', { name: p.name }) : t('pp.islReset');
    row.append(txt, b); box.append(row);
  });
}
onAct('isl-reset', a => {
  const i = +a, p = G.store.players[i]; if (!p) return;
  if (islSure !== i) { islSure = i; fillIsland(); return; }
  islSure = -1; p.isl = newIsl(); if (i === G.store.cur && G.area === 'island') { p.area = 'island'; } save(); questHud(); fillIsland();
});
onAct('change:openChapters', el => { G.store.settings.openChapters = el.checked; save(); });
onAct('change:world2RunAway', el => { G.store.settings.world2RunAway = el.checked; save(); });
onAct('change:comp', el => { G.store.settings.comp = el.checked; save(); });
onAct('change:bright', el => { G.store.settings.bright = el.value; save(); });
export { closeModal };
