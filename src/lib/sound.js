// Synthesized UI sound — no audio files. Off by default; the toggle counts as the
// user gesture browsers require before audio can start.

let ctx = null;
let master = null;
let drone = null;
let enabled = false;
let lastTick = 0;
const listeners = new Set();

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.0;
  master.connect(ctx.destination);
  return true;
}

function startDrone() {
  if (drone) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.035;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const oscs = [55, 55.4, 82.4].map((f, i) => {
    const o = ctx.createOscillator();
    o.type = i === 2 ? "sine" : "sawtooth";
    o.frequency.value = f;
    o.connect(filter);
    o.start();
    return o;
  });
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = 0.07;
  lfoGain.gain.value = 160;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  filter.connect(gain).connect(master);
  drone = { oscs, lfo, gain, filter };
}

function stopDrone() {
  if (!drone) return;
  drone.oscs.forEach((o) => o.stop());
  drone.lfo.stop();
  drone.gain.disconnect();
  drone = null;
}

function blip(freq, duration = 0.05, type = "sine", volume = 0.12, endFreq) {
  if (!enabled || !ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + duration + 0.02);
}

function noiseSweep(duration = 0.7, from = 300, to = 2400, volume = 0.08) {
  if (!enabled || !ctx) return;
  const t = ctx.currentTime;
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 6;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + duration);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + duration * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

export const sound = {
  isOn: () => enabled,
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  set(on) {
    try {
      if (on && !ensure()) return;
      enabled = on;
      if (ctx) {
        if (on) {
          ctx.resume();
          startDrone();
          master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.3);
        } else {
          master.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
          window.setTimeout(() => !enabled && stopDrone(), 600);
        }
      }
      try {
        window.localStorage.setItem("taos-sound", on ? "1" : "0");
      } catch {
        /* storage unavailable */
      }
    } catch {
      enabled = false;
    }
    listeners.forEach((fn) => fn(enabled));
  },
  toggle() {
    sound.set(!enabled);
  },
  tick() {
    const now = performance.now();
    if (now - lastTick < 45) return;
    lastTick = now;
    blip(2400, 0.025, "square", 0.025);
  },
  click() {
    blip(880, 0.06, "triangle", 0.12, 1760);
  },
  morph() {
    noiseSweep(0.8, 250, 2600, 0.05);
  },
  shock(strength = 1) {
    blip(140, 0.5, "sine", 0.25 * Math.min(1.5, strength), 40);
    noiseSweep(0.45, 3000, 200, 0.05 * Math.min(1.5, strength));
  },
  warp(power = 1) {
    // Hyperspace: falling noise sweep over a sub-bass drop.
    noiseSweep(1.1, 4200, 160, 0.07 * Math.min(1.2, power));
    blip(220, 0.9, "sawtooth", 0.05 * Math.min(1.2, power), 30);
    blip(70, 1.1, "sine", 0.22 * Math.min(1.2, power), 28);
  },
  key() {
    blip(1200 + Math.random() * 400, 0.018, "square", 0.02);
  }
};
