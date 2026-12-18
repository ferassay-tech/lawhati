// Everything saved on this device, under one key. Progress is per child and by level id, so updates can add
// or move levels without losing it.
const KEY = 'lawhati';
export const CHILD_COLORS = ['#2f7de1', '#e8402f', '#2fb36b', '#8e4fd6', '#ff8a1f', '#ff7eb6'];
const newChild = (n = 0) => ({ id: 'p' + Date.now().toString(36) + n, name: '', color: CHILD_COLORS[n % CHILD_COLORS.length], stars: {}, fills: {} });
const fresh = () => ({ v: 1, lang: 'ar', mute: false, vol: { voice: 1, music: .4, fx: .8 }, active: 'p1', profiles: [{ ...newChild(), id: 'p1' }] });

const read = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.profiles.length) return { ...fresh(), ...s, vol: { ...fresh().vol, ...s.vol } };
  } catch { /* storage blocked or damaged: start fresh */ }
  return fresh();
};

export const state = read();
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* full or blocked: keep playing */ } };
export const child = () => state.profiles.find(p => p.id === state.active) || state.profiles[0];
export const starsOf = id => child().stars[id] || 0;
export const saveFills = (id, fills) => { (child().fills ||= {})[id] = fills; save(); };
export const addStars = (id, n) => { child().stars[id] = Math.max(starsOf(id), n); save(); };

// ---- children (parent area) ----
export const setActive = id => { state.active = id; save(); };
export const addChild = () => { const c = newChild(state.profiles.length); state.profiles.push(c); state.active = c.id; save(); return c; };
export const removeChild = id => {
  if (state.profiles.length < 2) return;
  state.profiles = state.profiles.filter(p => p.id !== id);
  if (!state.profiles.some(p => p.id === state.active)) state.active = state.profiles[0].id;
  save();
};
export const resetChild = () => { Object.assign(child(), { stars: {}, fills: {}, unlocked: false }); save(); };
