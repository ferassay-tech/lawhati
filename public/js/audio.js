// Sounds made in code: effects, a quiet tune, and spoken prompts. Nothing can play before the first tap
// (browser rule). Three volumes (voice, music, effects) from the parent area; mute silences everything.
// When the device has no voice for the language, a speech bubble and a chime are shown instead.
import { state } from './store.js';

let ac = null, master = null, fx = null, music = null, duck = null, playing = false, beat = 0, clock = 0, next = 0;
const MUSIC_LEVEL = .22; // the tune stays under the voice and the effects

export const refresh = () => {
  if (!ac) return;
  const now = ac.currentTime;
  master.gain.setTargetAtTime(state.mute ? 0 : 1, now, .05);
  fx.gain.setTargetAtTime(state.vol.fx, now, .05);
  music.gain.setTargetAtTime(state.vol.music * MUSIC_LEVEL, now, .2);
  if (!state.mute && state.vol.music > 0) startMusic(); else stopMusic();
};
export const wake = () => {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhone: play even with the silent switch
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.connect(ac.destination);
      fx = ac.createGain(); fx.connect(master);
      duck = ac.createGain(); duck.connect(master);
      music = ac.createGain(); music.gain.value = 0; music.connect(duck);
      refresh();
    }
    if (ac.state !== 'running') ac.resume();
  } catch { /* no web audio */ }
};
// the app went to the background: stop everything; back: carry on
export const sleep = () => { hush(); if (ac && ac.state === 'running') ac.suspend(); };
export const rouse = () => { if (ac && ac.state !== 'running') ac.resume(); };

const tone = (f, d = .12, v = .12, when = 0, out = fx, type = 'triangle') => {
  if (!ac || state.mute) return;
  const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + when;
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(v, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + d);
  o.connect(g).connect(out); o.start(at); o.stop(at + d + .02);
};
let lastTick = 0;
export const tick = (pct = 0) => { const now = performance.now(); if (now - lastTick > 90) { tone(500 + Math.min(1, Math.max(0, pct)) * 500, .07, .06); lastTick = now; } };
export const strokeDone = () => { tone(880, .2, .1); tone(1320, .25, .06, .08); };
export const pop = () => tone(620 + Math.random() * 300, .16, .13);
export const nope = () => tone(220, .15, .08, 0, fx, 'sine');
export const cheer = () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .3, .15, i * .11));
const chime = () => [784, 1046].forEach((f, i) => tone(f, .5, .12, i * .16, fx, 'sine'));

// ---- the tune: a soft pentatonic melody over a slow bass, made up as it goes ----
const midi = n => 440 * 2 ** ((n - 69) / 12);
const SCALE = [60, 62, 64, 67, 69, 72, 74, 76], BASS = [48, 45, 41, 43], STEP = .32; // seconds per note
let note = 2;
function schedule() {
  if (!playing) return;
  while (next < ac.currentTime + .6) {
    const t = next - ac.currentTime;
    if (beat % 8 === 0) tone(midi(BASS[(beat / 8) % 4]), STEP * 7, .5, t, music, 'sine');
    if (Math.random() < .72) {
      note = Math.max(0, Math.min(SCALE.length - 1, note + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)]));
      tone(midi(SCALE[note]), STEP * 2.2, .28, t, music, 'sine');
    }
    beat = (beat + 1) % 32; next += STEP;
  }
}
function startMusic() { if (playing || !ac) return; playing = true; next = ac.currentTime + .1; clock = setInterval(schedule, 150); }
function stopMusic() { playing = false; clearInterval(clock); }

// ---- speech ----
const synth = window.speechSynthesis;
let voices = [], speaking, undo = 0; // `speaking` keeps the utterance alive: Chrome can drop it mid-sentence otherwise
const loadVoices = () => { voices = synth.getVoices(); };
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }

const lower = on => { if (ac) duck.gain.setTargetAtTime(on ? .25 : 1, ac.currentTime, .15); };
let bubble = null, bubbleTimer = 0;
const show = text => {
  bubble ||= Object.assign(document.body.appendChild(document.createElement('div')), { id: 'bubble' });
  bubble.textContent = text; bubble.classList.add('show');
  clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => bubble.classList.remove('show'), 1500 + text.length * 120);
};
export const hush = () => { synth?.cancel(); lower(false); bubble?.classList.remove('show'); };
export const say = text => {
  if (state.mute) return;
  const voice = voices.find(v => v.lang.toLowerCase().replace('_', '-').startsWith(state.lang));
  if (!synth || (voices.length && !voice)) { show(text); chime(); return; } // no voice for this language
  if (state.vol.voice <= 0) return;
  hush();
  speaking = new SpeechSynthesisUtterance(text);
  speaking.lang = voice ? voice.lang : { ar: 'ar-SA', en: 'en-US' }[state.lang];
  if (voice) speaking.voice = voice;
  speaking.rate = .85; speaking.volume = state.vol.voice;
  lower(true);
  clearTimeout(undo);
  const done = () => { clearTimeout(undo); lower(false); };
  speaking.onend = speaking.onerror = done;
  undo = setTimeout(done, 1200 + text.length * 110); // some phones never send "end"
  synth.speak(speaking);
};
