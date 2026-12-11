// Sound effects for "Your Second Heart", all made in code -> public/calf/sfx.wav (no music, as agreed).
// Every transition and impact in src/calf/Scenes.tsx gets its own sound, on the same VO times.
// Usage: node scripts/calf_sfx.mjs
import fs from "node:fs";
const SR = 44100, TOTAL = 96.2, N = Math.ceil(TOTAL * SR);
const L = new Float32Array(N), R = new Float32Array(N);
let seed = 977; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const add = (buf, t0, gain = 1, pan = 0) => { const o = Math.round(t0 * SR);
  for (let i = 0; i < buf.length; i++) { const j = o + i; if (j < 0 || j >= N) continue; L[j] += buf[i] * gain * Math.min(1, 1 - pan); R[j] += buf[i] * gain * Math.min(1, 1 + pan); } };
const lp = (x, fc) => { let y = 0; const o = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { const f = typeof fc === "function" ? fc(i / SR) : fc; const a = 1 - Math.exp((-2 * Math.PI * f) / SR); y += a * (x[i] - y); o[i] = y; } return o; };
const hp = (x, fc) => { const l = lp(x, fc); return x.map((v, i) => v - l[i]); };
const noise = (d, env) => { const n = Math.round(d * SR), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = (rnd() * 2 - 1) * env(i / SR, d); return o; };
const sine = (f0, f1, d, decay) => { const n = Math.round(d * SR), o = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += (2 * Math.PI * (f0 + (f1 - f0) * Math.min(1, t / d))) / SR; o[i] = Math.sin(ph) * Math.exp(-t * decay) * Math.min(1, t * 400); } return o; };
const mix = (...b) => { const n = Math.max(...b.map((x) => x.length)), o = new Float32Array(n); for (const x of b) for (let i = 0; i < x.length; i++) o[i] += x[i]; return o; };
const gainB = (b, g) => b.map((v) => v * g);

// ---- the sounds ----
const whoosh = (d = 0.32) => lp(hp(noise(d, (t, D) => Math.sin(Math.PI * Math.min(1, t / D)) ** 2), 300), (t) => 900 + 5200 * Math.sin(Math.PI * Math.min(1, t / d)));
const riser = (d = 0.4) => mix(lp(hp(noise(d, (t, D) => (t / D) ** 2.2), 200), (t) => 600 + 9000 * (t / d) ** 2), gainB(sine(90, 260, d, 0.5), 0.25).map((v, i, a) => v * (i / a.length)));
const thud = () => mix(sine(120, 45, 0.35, 11), gainB(lp(noise(0.08, (t, D) => 1 - t / D), 1800), 0.5));
const paper = () => lp(hp(noise(0.28, (t, D) => Math.sin(Math.PI * t / D) * (0.6 + 0.4 * Math.sin(t * 90))), 1500), 7000);
const boom = () => mix(sine(70, 32, 0.9, 4.5), gainB(lp(noise(0.25, (t, D) => (1 - t / D) ** 2), 400), 0.6));
const click = () => mix(gainB(hp(noise(0.012, (t, D) => 1 - t / D), 2500), 0.9), gainB(sine(1800, 1200, 0.05, 80), 0.4));
const tap = () => mix(sine(180, 90, 0.09, 40), gainB(lp(noise(0.03, (t, D) => 1 - t / D), 2500), 0.35));
const lub = () => mix(sine(62, 40, 0.22, 14), gainB(lp(noise(0.05, (t, D) => 1 - t / D), 300), 0.5));
const flip = (d = 0.8) => { const o = new Float32Array(Math.round(d * SR)); for (let t = 0; t < d; t += 0.045 + rnd() * 0.02) { const c = click(); const s = Math.round(t * SR); for (let i = 0; i < c.length && s + i < o.length; i++) o[s + i] += c[i] * 0.55; } return o; };
const scratch = (d = 0.35) => bandish(noise(d, (t, D) => Math.sin(Math.PI * t / D) * (0.5 + 0.5 * Math.abs(Math.sin(t * 60)))));
function bandish(x) { return lp(hp(x, 2500), 6500); }
const squish = () => lp(noise(0.5, (t, D) => Math.sin(Math.PI * t / D) * (0.6 + 0.4 * Math.sin(t * 40))), (t) => 300 + 500 * Math.sin(Math.PI * t / 0.5));
const tick = () => gainB(mix(hp(noise(0.008, (t, D) => 1 - t / D), 3000), sine(3200, 3000, 0.02, 200)), 0.7);
const pop = () => mix(sine(500, 900, 0.08, 30), gainB(hp(noise(0.02, (t, D) => 1 - t / D), 3000), 0.4));

// ---- the cue sheet (VO seconds) ----
const W = (t, g = 0.5, pan = 0) => add(whoosh(), t - 0.16, g, pan);
// whips between scenes, and the finger wag
[9.18, 10.74, 42.08, 47.58, 57.84, 60.52, 68.02, 71.82, 72.38, 73.04, 81.66, 87.22].forEach((t) => W(t, 0.55));
[1.14, 88.36].forEach((t) => W(t + 0.1, 0.35, 0.4)); [2.45, 89.55].forEach((t) => W(t + 0.12, 0.3, 0.5));
// camera pans inside a world
[12.55, 51.0, 52.2, 55.45, 77.85].forEach((t) => W(t + 0.1, 0.25));
// zoom-throughs and pull-outs
[[3.65, 0.4], [14.4, 0.4], [65.64, 0.35], [73.6, 0.35], [18.62, 0.6], [23.7, 0.4]].forEach(([t, d]) => add(riser(d), t - d, 0.55));
add(gainB(riser(0.35).reverse(), 1), 76.1, 0.45);
// drops and paper
[[11.0, 0.8], [11.35, 0.7], [51.4, 0.6], [52.4, 0.7], [78.18, 0.7], [79.7, 0.7], [85.92, 0.6]].forEach(([t, g]) => add(thud(), t, g));
[3.55, 47.62, 68.05].forEach((t) => add(paper(), t, 0.5));
// punch-ins
[[7.54, 0.8], [11.54, 0.6], [17.88, 0.5], [21.64, 0.45], [35.48, 0.8], [57.12, 0.7], [74.0, 0.8], [44.76, 0.35]].forEach(([t, g]) => add(boom(), t, g));
// valves, the flap, ticks
[35.48, 35.52].forEach((t) => add(click(), t, 0.9)); [31.4, 38.6].forEach((t) => add(click(), t, 0.35));
add(click(), 12.95, 0.5); add(paper(), 12.95, 0.35);
[0, 1, 2, 3, 4].forEach((i) => add(pop(), 59.18 + i * 0.08, 0.35));
// counters (split-flap clatter)
[6.08, 55.62, 70.38, 74.0, 50.95].forEach((t) => add(flip(0.75), t + 0.3, 0.45));
// pen / highlighter / arrow / ≠
[5.74, 52.58, 69.54].forEach((t) => add(scratch(0.4), t, 0.3)); add(scratch(0.4), 12.5, 0.3); add(scratch(0.3), 78.88, 0.35);
add(scratch(0.7), 65.8, 0.25); add(scratch(0.7), 66.46, 0.25);
// heartbeat (switches on at "second heart")
for (let t = 11.54; t < 14.4; t += 1 / 1.5) { add(lub(), t, 0.7); add(lub(), t + 0.2 / 1.5, 0.45); }
// the squeeze and the blood rushing up
[30.8, 38.06].forEach((t) => add(squish(), t, 0.5)); [32.66, 38.4].forEach((t) => add(whoosh(0.7), t, 0.3));
// clock: spin ticking, and the whip to the hour
for (let t = 52.55; t < 53.9; t += 0.045) add(tick(), t, 0.35); add(whoosh(0.3), 85.95, 0.3); add(click(), 86.25, 0.6);
// gauge needle
add(whoosh(0.6), 76.3, 0.2); add(click(), 77.0, 0.4);
// foot taps on every landing of the bounce (soft)
const taps = (a, b, hz, g, off = 0.5) => { for (let k = Math.ceil(a * hz - off); (k + off) / hz < b; k++) { const t = (k + off) / hz; if (t >= a) add(tap(), t, g); } };
taps(0, 2.7, 4.2, 0.28); taps(9.18, 10.42, 1.25, 0.35); taps(83.56, 84.76, 4.5, 0.25); taps(87.22, 96.2, 4.2, 0.22);
taps(57.84, 60.52, 3.4, 0.12);

// ---- write ----
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = peak > 0.89 ? 0.89 / peak : 1;
const buf = Buffer.alloc(44 + N * 4); buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4); }
fs.writeFileSync("public/calf/sfx.wav", buf);
console.log("sfx.wav", TOTAL, "s, peak", peak.toFixed(2), "gain", g.toFixed(2));
