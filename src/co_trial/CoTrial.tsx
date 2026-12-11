// CO trial: 10 s "inside the body" fly-through (Zack D. Films style) built from layered GPT renders + code particles.
// 1080x1920 @30, render --scale=2 for 4K.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, random, Easing, delayRender, continueRender } from "remotion";

const W = 1080, H = 1920;
const src = (k: string) => staticFile(`co_trial/${k}.webp`);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lin = (t: number, a: number, b: number, v0: number, v1: number, e: (x: number) => number = (x) => x) => v0 + (v1 - v0) * e(clamp((t - a) / (b - a)));
const easeIO = Easing.bezier(0.45, 0, 0.2, 1), easeIn = Easing.bezier(0.6, 0, 0.9, 0.4), easeOut = Easing.bezier(0.1, 0.6, 0.3, 1);
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
const S = Math.sin;

// font (Oswald, SIL OFL, bundled)
const FONT = "OswaldLocal";
if (typeof document !== "undefined" && !(window as unknown as { __osw?: boolean }).__osw) {
  (window as unknown as { __osw?: boolean }).__osw = true;
  const h = delayRender("oswald");
  const f = new FontFace(FONT, `url(${staticFile("fonts/Oswald-700.woff2")}) format("woff2")`, { weight: "700" });
  f.load().then((x) => { (document.fonts as unknown as { add: (y: FontFace) => void }).add(x); continueRender(h); }).catch(() => continueRender(h));
}

// image placed by a focus point (fx, fy as fractions of the image) at screen (x, y), with zoom = image width in px
const Pic: React.FC<{ k: string; x: number; y: number; w: number; fx?: number; fy?: number; aspect?: number; rot?: number; opacity?: number; blur?: number; filter?: string; blend?: React.CSSProperties["mixBlendMode"] }> =
  ({ k, x, y, w, fx = 0.5, fy = 0.5, aspect = 1, rot = 0, opacity = 1, blur = 0, filter = "", blend }) => {
    const h = w / aspect;
    return <Img src={src(k)} style={{ position: "absolute", left: x - w * fx, top: y - h * fy, width: w, height: h, opacity, mixBlendMode: blend,
      transform: `rotate(${rot}deg)`, transformOrigin: `${fx * 100}% ${fy * 100}%`, filter: `${blur > 0.2 ? `blur(${blur}px)` : ""} ${filter}` }} />;
  };
const BG: React.FC<{ k: string; zoom?: number; fx?: number; fy?: number; blur?: number; filter?: string; opacity?: number }> = ({ k, zoom = 1, fx = 0.5, fy = 0.5, blur = 0, filter, opacity }) =>
  <Pic k={k} x={W / 2} y={H / 2} w={1300 * zoom} aspect={1024 / 1536} fx={fx} fy={fy} blur={blur} filter={filter} opacity={opacity} />;

// zoom-blur: several scaled copies of the children, fading, give a radial motion blur
const ZoomBlur: React.FC<{ amt: number; cx?: number; cy?: number; children: React.ReactNode }> = ({ amt, cx = W / 2, cy = H / 2, children }) =>
  <AbsoluteFill>
    {amt > 0.01 ? [5, 4, 3, 2, 1].map((i) => <AbsoluteFill key={i} style={{ transform: `scale(${1 + amt * i * 0.05})`, transformOrigin: `${cx}px ${cy}px`, opacity: 0.22 }}>{children}</AbsoluteFill>) : null}
    <AbsoluteFill style={{ opacity: amt > 0.01 ? 0.6 : 1 }}>{children}</AbsoluteFill>
  </AbsoluteFill>;

// particles flying toward the camera from a vanishing point (fly-through feel)
const Fly: React.FC<{ k: string | string[]; n: number; speed: number; seed: number; cx?: number; cy?: number; size?: number; t0?: number; opacity?: number }> =
  ({ k, n, speed, seed, cx = W / 2, cy = H / 2, size = 90, t0 = 0, opacity = 1 }) => {
    const t = useT() - t0;
    return <>{Array.from({ length: n }).map((_, i) => {
      const a = random(`a${seed}${i}`) * Math.PI * 2, ph = random(`p${seed}${i}`);
      const z = ((ph + t * speed) % 1); const d = Math.pow(z, 2.2);
      const r = 40 + d * 1500, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 1.2;
      const s = size * (0.15 + d * 3.2); const kk = Array.isArray(k) ? k[i % k.length] : k;
      return <Pic key={i} k={kk} x={x} y={y} w={s} rot={random(`r${seed}${i}`) * 360 + t * 90 * (i % 2 ? 1 : -1)} opacity={opacity * clamp(z * 6) * clamp((1 - z) * 8)} blur={d * 10} />;
    })}</>;
  };
// particles drifting across the screen (side-on)
const Drift: React.FC<{ k: string | string[]; n: number; seed: number; vx: number; vy?: number; size?: number; depthBlur?: boolean; opacity?: number; area?: [number, number, number, number] }> =
  ({ k, n, seed, vx, vy = 0, size = 80, depthBlur = true, opacity = 1, area = [0, 0, W, H] }) => {
    const t = useT();
    return <>{Array.from({ length: n }).map((_, i) => {
      const z = 0.3 + random(`z${seed}${i}`) * 0.9; const w = area[2] + 400;
      const x = area[0] - 200 + ((random(`x${seed}${i}`) * w + t * vx * z) % w + w) % w;
      const y = area[1] + random(`y${seed}${i}`) * area[3] + t * vy * z + S(t * 2 + i) * 14;
      const kk = Array.isArray(k) ? k[i % k.length] : k;
      return <Pic key={i} k={kk} x={x} y={y} w={size * z} rot={random(`r${seed}${i}`) * 360 + t * 60 * (i % 2 ? 1 : -1)} opacity={opacity} blur={depthBlur ? Math.abs(z - 0.75) * 9 : 0} />;
    })}</>;
  };

// headline: small white line + big orange line, revealed letter by letter
const Headline: React.FC<{ small?: [string, number]; big?: [string, number]; color?: string }> = ({ small, big, color = "#ff8a3d" }) => {
  const t = useT();
  const typed = (s: string, at: number) => s.slice(0, Math.floor(clamp((t - at) / 0.22) * s.length));
  const style = (sz: number, c: string): React.CSSProperties => ({ fontFamily: FONT, fontWeight: 700, fontSize: sz, color: c, letterSpacing: 1, lineHeight: 1.0, textTransform: "uppercase",
    textShadow: `0 0 18px ${c === "#ffffff" ? "rgba(255,255,255,0.35)" : "rgba(255,120,40,0.55)"}, 0 4px 10px rgba(0,0,0,0.6)` });
  return <div style={{ position: "absolute", left: 64, top: 150 }}>
    {small && t >= small[1] ? <div style={style(58, "#ffffff")}>{typed(small[0], small[1])}</div> : null}
    {big && t >= big[1] ? <div style={{ ...style(104, color), marginTop: 6 }}>{typed(big[0], big[1])}</div> : null}
  </div>;
};

// grade, board texture, vignette, grain
const Finish: React.FC<{ warm?: number }> = ({ warm = 0 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    <Img src={src("BG06")} style={{ position: "absolute", inset: 0, width: W, height: H, objectFit: "cover", mixBlendMode: "overlay", opacity: 0.22 }} />
    {warm > 0 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 60%, rgba(255,120,60,${warm}), rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} /> : null}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)" }} />
    <svg width={W} height={H} style={{ position: "absolute", opacity: 0.08, mixBlendMode: "overlay" }}>
      <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} /></filter><rect width={W} height={H} filter="url(#g)" /></svg>
  </AbsoluteFill>;
};
const Flash: React.FC<{ at: number; dur?: number; color?: string; max?: number }> = ({ at, dur = 0.15, color = "#fff", max = 0.7 }) => {
  const t = useT(); const o = t < at ? 0 : lin(t, at, at + dur, max, 0); return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o }} /> : null; };
const shakeXY = (t: number, amt: number, seed = 1) => [S(t * 71 + seed) * amt + S(t * 37) * amt * 0.5, S(t * 63 + seed * 2) * amt];

// ---------------- shots (local time from 0 = 60.77 s of the reference VO) ----------------
// S1 0.0–1.0 bedroom: sleeping man, CO drifting to his nose
const S1: React.FC = () => { const t = useT();
  const z = lin(t, 0, 1.0, 1.0, 1.25, easeIn);
  return <AbsoluteFill style={{ background: "#0a0a1a" }}>
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "62% 62%" }}>
      <BG k="BG01" zoom={1.0} filter="brightness(0.85) saturate(1.15)" />
      <Pic k="MN01" x={560} y={1290} w={1150} fx={0.5} fy={0.5} />
      <Pic k="FX03" x={lin(t, 0, 1, 560, 760)} y={1180} w={500} opacity={0.5} />
      {Array.from({ length: 12 }).map((_, i) => { const p = clamp((t * 0.95 + random(`c${i}`) * 0.95)); const x = lin(p, 0, 1, -80 + random(`cx${i}`) * 260, 600), y = lin(p, 0, 1, 700 + random(`cy${i}`) * 700, 1140);
        return <Pic key={i} k="MO01" x={x} y={y + S(t * 4 + i) * 20} w={lin(p, 0, 1, 120 + random(`s${i}`) * 60, 40)} rot={t * 200 + i * 40} opacity={clamp(p * 4) * clamp((1 - p) * 5)} blur={random(`b${i}`) > 0.6 ? 3 : 0} />; })}
    </AbsoluteFill>
    <Headline small={["With each breath", 0.29]} />
    <Finish warm={0.12} />
  </AbsoluteFill>; };
// S2 1.0–1.9 nose dive: MN02 nostril → MN03 hole → dark
const S2: React.FC = () => { const t = useT();
  const first = t < 0.45;
  const z1 = lin(t, 0, 0.45, 1.0, 3.6, easeIn), z2 = lin(t, 0.45, 0.9, 1.0, 7.0, easeIn);
  const blur = first ? lin(t, 0.25, 0.45, 0, 1) : lin(t, 0.45, 0.9, 0.6, 1.4);
  return <AbsoluteFill style={{ background: "#120507" }}>
    <ZoomBlur amt={blur} cy={H / 2}>
      {first ? <Pic k="MN02" x={W / 2} y={H / 2} w={2000 * z1} fx={0.76} fy={0.62} />
        : <><Pic k="MN03" x={W / 2} y={H / 2} w={1500 * z2} fx={0.45} fy={0.57} />
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(40,4,8,${lin(t, 0.6, 0.9, 0, 1)}) ${lin(t, 0.6, 0.9, 0, 60)}%, rgba(0,0,0,0) 80%)` }} /></>}
    </ZoomBlur>
    <Pic k="MO03" x={lin(t, 0, 0.9, 150, 540)} y={lin(t, 0, 0.9, 700, 960)} w={260} opacity={0.85} rot={-20} />
    <Headline small={["With each breath", -1]} big={["into the blood", 0.23]} />
    <Finish />
  </AbsoluteFill>; };
// S3 1.9–2.6 airway fly: windpipe tunnel → bronchial tree rushing past
const S3: React.FC = () => { const t = useT();
  return <AbsoluteFill style={{ background: "#2a0508" }}>
    <ZoomBlur amt={0.8}>
      <BG k="BG02" zoom={lin(t, 0, 0.7, 1.1, 2.2, easeIn)} fy={0.5} />
      <Pic k="LG01" x={W / 2} y={H / 2 + 80} w={lin(t, 0, 0.7, 300, 3200, easeIn)} fx={0.5} fy={0.35} opacity={0.9} />
    </ZoomBlur>
    <Fly k="MO01" n={10} speed={1.4} seed={3} size={70} />
    <Headline small={["With each breath", -1]} big={["into the blood", -1]} />
    <Finish />
  </AbsoluteFill>; };
// S4 2.6–3.4 alveoli → membrane wipes past → bloodstream with cells
const S4: React.FC = () => { const t = useT();
  const inBlood = t > 0.42;
  return <AbsoluteFill style={{ background: "#3a0710" }}>
    <ZoomBlur amt={0.5}>
      {!inBlood ? <><BG k="BG03" zoom={lin(t, 0, 0.42, 1.05, 1.6)} />
        <Pic k="LG02" x={W / 2} y={H / 2} w={lin(t, 0, 0.42, 500, 2600, easeIn)} opacity={0.95} /></>
        : <><BG k="BG04" zoom={lin(t, 0.42, 0.8, 1.1, 1.4)} /><Fly k={["RB01", "RB02", "RB03"]} n={14} speed={1.1} seed={4} size={150} /></>}
      {t > 0.3 && t < 0.6 ? <Pic k="LG03" x={W / 2} y={H / 2} w={lin(t, 0.3, 0.6, 900, 5200, easeIn)} opacity={lin(t, 0.3, 0.6, 0.9, 0.2)} /> : null}
    </ZoomBlur>
    <Flash at={0.42} dur={0.12} color="#ff6070" max={0.35} />
    <Headline small={["With each breath", -1]} big={["into the blood", -1]} />
    <Finish />
  </AbsoluteFill>; };
// S5 3.4–6.0 bloodstream → giant RBC → haemoglobin with O2 docking
const S5: React.FC = () => { const t = useT();
  const intoCell = lin(t, 0.0, 0.9, 0, 1, easeIn);
  const hb = t > 0.8;
  const dock = clamp((t - 1.2) / 0.9);
  const pockets: [number, number][] = [[0.26, 0.30], [0.71, 0.31], [0.26, 0.68], [0.71, 0.68]];
  const hbW = lin(t, 0.8, 2.6, 900, 1060, easeOut), hbX = W / 2, hbY = H / 2 + 60;
  return <AbsoluteFill style={{ background: "#2c0409" }}>
    {!hb ? <ZoomBlur amt={0.4}>
      <BG k="BG04" zoom={1.3 + intoCell * 0.3} />
      <Drift k={["RB01", "RB03", "RB02"]} n={10} seed={5} vx={-420} vy={40} size={260} />
      <Pic k="RB05" x={W / 2} y={H / 2} w={lin(intoCell, 0, 1, 700, 4200)} opacity={1 - clamp((t - 0.7) / 0.15)} />
    </ZoomBlur> : <>
      <BG k="BG05" zoom={1.25} blur={2} />
      <Drift k={["RB02", "RB01"]} n={6} seed={6} vx={-90} size={200} opacity={0.6} />
      <Pic k={t < 2.15 ? "HB01" : "HB01b"} x={hbX} y={hbY + S(t * 1.5) * 10} w={hbW} rot={S(t * 0.8) * 3} />
      {t < 2.15 ? pockets.map(([px, py], i) => { const sx = -200 + i * 450, sy = (i < 2 ? 400 : 1700);
        const tx = hbX + (px - 0.5) * hbW, ty = hbY + (py - 0.5) * hbW; const k = easeIO(clamp(dock * 1.15 - i * 0.05));
        return <Pic key={i} k="MO02" x={lin(k, 0, 1, sx, tx)} y={lin(k, 0, 1, sy, ty)} w={lin(k, 0, 1, 160, 70)} rot={t * 140 + i * 60} />; }) : null}
      {t > 2.1 && t < 2.35 ? <Flash at={2.1} dur={0.25} color="#7ff5ff" max={0.25} /> : null}
      <Drift k="MO02" n={7} seed={7} vx={60} vy={-30} size={70} opacity={0.75} />
    </>}
    <Headline small={hb ? ["Hemoglobin", -0.4] : undefined} big={hb ? ["carries oxygen", 0.6] : undefined} color="#5fe6ff" />
    <Finish />
  </AbsoluteFill>; };
// S6 6.0–8.8 one pocket: O2 sitting → CO shoots in → knock → lock
const S6: React.FC = () => { const t = useT();
  const hit = 1.15; // CO arrives (≈ "use oxygen se")
  const locked = t > hit;
  const pk = { x: W / 2, y: H / 2 + 40 }; const pw = 1250;
  const iron = { x: pk.x + (0.47 - 0.5) * pw, y: pk.y + (0.50 - 0.5) * pw };
  const coP = easeIn(clamp(t / hit));
  const [sx, sy] = shakeXY(t, locked ? lin(t, hit, hit + 0.6, 22, 0) : 0);
  const z = lin(t, 0, 2.8, 1.0, 1.12);
  return <AbsoluteFill style={{ background: "#2a0307" }}>
    <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${z})`, transformOrigin: `${iron.x}px ${iron.y}px` }}>
      <BG k="BG05" zoom={1.3} blur={4} />
      <Drift k="MO02" n={5} seed={8} vx={40} size={90} opacity={0.5} />
      <Pic k={locked ? "HB04" : "HB03"} x={pk.x} y={pk.y} w={pw} />
      {/* incoming CO */}
      {!locked ? <Pic k={coP < 0.7 ? "MO03" : "MO01"} x={lin(coP, 0, 1, -250, iron.x)} y={lin(coP, 0, 1, 300, iron.y - 60)} w={lin(coP, 0, 1, 420, 150)} rot={-35 + coP * 20} /> : null}
      {/* O2 knocked out */}
      {locked ? <Pic k="MO02" x={iron.x + lin(t, hit, hit + 1.2, 0, 620, easeOut)} y={iron.y - 60 + lin(t, hit, hit + 1.2, 0, -760, easeOut)} w={lin(t, hit, hit + 1.2, 150, 230)} rot={(t - hit) * 520} opacity={lin(t, hit + 0.8, hit + 1.4, 1, 0)} /> : null}
      {locked ? <Pic k="FX02" x={iron.x} y={iron.y - 40} w={lin(t, hit, hit + 0.5, 120, 1400, easeOut)} opacity={lin(t, hit, hit + 0.55, 1, 0)} blend="screen" /> : null}
      {locked ? <AbsoluteFill style={{ background: `radial-gradient(circle at ${iron.x}px ${iron.y - 40}px, rgba(255,60,30,${0.35 + S(t * 9) * 0.1}), rgba(0,0,0,0) 22%)`, mixBlendMode: "screen" }} /> : null}
    </AbsoluteFill>
    <Flash at={hit} dur={0.14} color="#ffd0b0" max={0.55} />
    <Headline small={["CO grips it", 0.05]} big={locked ? ["200× tighter", 1.5] : undefined} />
    <Finish warm={locked ? 0.08 : 0} />
  </AbsoluteFill>; };
// S7 8.8–10.0 pull back: all pockets CO, O2 drift away, colour cools
const S7: React.FC = () => { const t = useT();
  return <AbsoluteFill style={{ background: "#1c0206", filter: `saturate(${lin(t, 0, 1.2, 1, 0.75)}) brightness(${lin(t, 0, 1.2, 1, 0.85)})` }}>
    <BG k="BG05" zoom={1.2} blur={3} />
    <Pic k="HB05" x={W / 2} y={H / 2 + 60} w={lin(t, 0, 1.2, 1300, 980, easeOut)} rot={S(t) * 2} />
    {Array.from({ length: 8 }).map((_, i) => { const a = (i / 8) * Math.PI * 2 + 0.3; const r = lin(t, 0, 1.2, 380, 900, easeOut);
      return <Pic key={i} k="MO02" x={W / 2 + Math.cos(a) * r} y={H / 2 + 60 + Math.sin(a) * r * 1.1} w={110} rot={t * 120 + i * 45} opacity={lin(t, 0.6, 1.2, 1, 0.5)} />; })}
    <Headline small={["CO takes", 0.1]} big={["oxygen's seat", 0.3]} />
    <Finish />
  </AbsoluteFill>; };

export const CO_CUTS = [0, 1.0, 1.9, 2.6, 3.4, 6.0, 8.8, 10.0];
const SHOTS = [S1, S2, S3, S4, S5, S6, S7];
export const CO_FRAMES = 300;
export const CoTrial: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => {
  const { fps } = useVideoConfig();
  return <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((Sh, i) => { const a = Math.round(CO_CUTS[i] * fps), b = Math.round(CO_CUTS[i + 1] * fps);
      return <Sequence key={i} from={a} durationInFrames={b - a} name={`S${i + 1}`}><Sh /></Sequence>; })}
    {noAudio ? null : <Audio src={staticFile("co_trial/mix.wav")} />}
  </AbsoluteFill>;
};
