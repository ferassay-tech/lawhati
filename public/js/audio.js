// Sounds made in code, and spoken prompts. Nothing can play before the first tap (browser rule).
import { state } from './store.js';

let ac = null;
export const wake = () => {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
  } catch { /* no web audio */ }
};

const tone = (f, d = .12, v = .12, when = 0) => {
  if (state.mute || !ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + when;
  o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + d);
  o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d);
};
let lastTick = 0;
export const tick = pct => { const now = performance.now(); if (now - lastTick > 90) { tone(500 + pct * 500, .07, .06); lastTick = now; } };
export const strokeDone = () => tone(880, .2, .1);
export const pop = () => tone(620 + Math.random() * 300, .16, .13);
export const nope = () => tone(220, .15, .08);
export const cheer = () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .3, .15, i * .11));

const synth = window.speechSynthesis;
let voices = [], speaking; // `speaking` keeps the utterance alive: Chrome can drop it mid-sentence otherwise
const loadVoices = () => { voices = synth.getVoices(); };
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }

export const hush = () => synth?.cancel();
export const say = text => {
  if (!synth || state.mute) return;
  const voice = voices.find(v => v.lang.toLowerCase().startsWith(state.lang));
  if (voices.length && !voice) return; // no voice for this language
  hush();
  speaking = new SpeechSynthesisUtterance(text);
  speaking.lang = voice ? voice.lang : { ar: 'ar-SA', en: 'en-US' }[state.lang];
  if (voice) speaking.voice = voice;
  speaking.rate = .85;
  synth.speak(speaking);
};
