// Everything saved on this device, under one key. Progress is per child and by level id, so updates can add
// or move levels without losing it.
const KEY = 'lawhati';
const fresh = () => ({ v: 1, lang: 'ar', mute: false, active: 'p1', profiles: [{ id: 'p1', name: '', color: '#2f7de1', stars: {}, fills: {} }] });

const read = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.profiles.length) return { ...fresh(), ...s };
  } catch { /* storage blocked or damaged: start fresh */ }
  return fresh();
};

export const state = read();
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* full or blocked: keep playing */ } };
export const child = () => state.profiles.find(p => p.id === state.active) || state.profiles[0];
export const starsOf = id => child().stars[id] || 0;
export const saveFills = (id, fills) => { (child().fills ||= {})[id] = fills; save(); };
export const addStars = (id, n) => { child().stars[id] = Math.max(starsOf(id), n); save(); };
