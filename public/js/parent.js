// The parent area, behind a gear that must be held for 3 seconds (a short press does nothing),
// and the "who is playing?" picker shown when there is more than one child.
import { state, save, child, setActive, addChild, removeChild, resetChild, CHILD_COLORS } from './store.js';
import { t } from './i18n.js';

const HOLD = 3000;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const face = p => `<i class="face" style="--c:${p.color}">${esc([...(p.name || '')][0] || '★')}</i>`;

// Hold to open: the ring fills while the finger stays down.
export function holdGear(gear, open) {
  let timer = 0, finger = null;
  const stop = () => { clearTimeout(timer); finger = null; gear.classList.remove('holding'); };
  gear.addEventListener('pointerdown', e => {
    if (finger !== null) return;
    finger = e.pointerId; gear.setPointerCapture?.(e.pointerId); gear.classList.add('holding');
    timer = setTimeout(() => { stop(); open(); }, HOLD);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) gear.addEventListener(type, e => { if (e.pointerId === finger) stop(); });
  gear.addEventListener('contextmenu', e => e.preventDefault());
}

export function showPicker(box, chosen) {
  box.innerHTML = `<div class="panel"><h2>${t('who')}</h2><div class="kids">${state.profiles.map(p =>
    `<button data-id="${p.id}" aria-label="${esc(p.name || t('title'))}">${face(p)}<span>${esc(p.name)}</span></button>`).join('')}</div></div>`;
  box.hidden = false; box.setAttribute('aria-label', t('who'));
  box.onclick = e => { const b = e.target.closest('[data-id]'); if (b) { setActive(b.dataset.id); box.hidden = true; chosen(); } };
}

// Two taps for anything that deletes: the first one asks, the second (within 4 s) does it.
const twice = (button, act) => {
  let armed = 0;
  button.onclick = () => {
    if (armed) { clearTimeout(armed); armed = 0; act(); return; }
    const was = button.textContent; button.textContent = t('sure'); button.classList.add('armed');
    armed = setTimeout(() => { armed = 0; button.textContent = was; button.classList.remove('armed'); }, 4000);
  };
};

export function showParent(box, changed) {
  const render = () => {
    const c = child();
    box.innerHTML = `<div class="panel" dir="${state.lang === 'ar' ? 'rtl' : 'ltr'}">
      <header><h2>${t('parentTitle')}</h2><button class="tool" data-close aria-label="${t('close')}"><svg viewBox="0 0 32 32"><path d="M8 8l16 16M24 8L8 24"/></svg></button></header>
      <h3>${t('children')}</h3>
      <div class="kids">${state.profiles.map(p => `<button data-id="${p.id}" class="${p.id === c.id ? 'on' : ''}">${face(p)}<span>${esc(p.name) || '…'}</span></button>`).join('')}
        <button data-add>${t('addChild')}</button></div>
      <label>${t('name')} <input id="pname" maxlength="16" autocomplete="off" value="${esc(c.name)}" dir="auto"></label>
      <div class="swatches">${CHILD_COLORS.map(k => `<button data-color="${k}" style="--c:${k}" class="${k === c.color ? 'on' : ''}" aria-label="${k}"></button>`).join('')}</div>
      ${state.profiles.length > 1 ? `<button class="wide" data-remove>${t('remove')}: ${esc(c.name) || '…'}</button>` : ''}
      <h3>${t('language')}</h3>
      <div class="row"><button data-lang="ar" class="${state.lang === 'ar' ? 'on' : ''}">العربية</button><button data-lang="en" class="${state.lang === 'en' ? 'on' : ''}">English</button></div>
      <h3>${t('volumes')}</h3>
      ${['voice', 'music', 'fx'].map(k => `<label class="vol">${t(k === 'fx' ? 'effects' : k)}<input type="range" min="0" max="100" step="5" data-vol="${k}" value="${Math.round(state.vol[k] * 100)}"></label>`).join('')}
      <p class="note">${t('silent')}</p>
      <h3>${t('progress')}</h3>
      <button class="wide" data-unlock>${c.unlocked ? t('relock') : t('unlock')}</button>
      <button class="wide danger" data-reset>${t('reset')}</button>
    </div>`;
    const $ = s => box.querySelector(s);
    $('[data-close]').onclick = () => { box.hidden = true; changed(); };
    box.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { setActive(b.dataset.id); render(); });
    $('[data-add]').onclick = () => { addChild(); render(); $('#pname').focus(); };
    $('#pname').oninput = e => { child().name = e.target.value.trim(); save(); box.querySelector('.kids .on span').textContent = child().name || '…'; box.querySelector('.kids .on .face').textContent = [...child().name][0] || '★'; };
    box.querySelectorAll('[data-color]').forEach(b => b.onclick = () => { child().color = b.dataset.color; save(); render(); });
    if ($('[data-remove]')) twice($('[data-remove]'), () => { removeChild(child().id); render(); });
    box.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { if (state.lang !== b.dataset.lang) { state.lang = b.dataset.lang; save(); location.reload(); } });
    box.querySelectorAll('[data-vol]').forEach(r => r.oninput = () => { state.vol[r.dataset.vol] = r.value / 100; save(); changed('vol'); });
    $('[data-unlock]').onclick = () => { child().unlocked = !child().unlocked; save(); render(); };
    twice($('[data-reset]'), () => { resetChild(); render(); });
  };
  render();
  box.hidden = false; box.setAttribute('aria-label', t('parentTitle'));
  box.querySelector('[data-close]').focus({ preventScroll: true });
}
