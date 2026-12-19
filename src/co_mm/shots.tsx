// The Silent Killer in the Room — MM-reels style re-edit. 59 shots on the creator's VO (times = seconds from each shot's start).
// Beat numbers match episodes/co-mm/BEAT_SHEET.md. Story in our diorama room; evidence on walnut; science on mustard; the fix on emerald.
import React from "react";
import { AbsoluteFill } from "remotion";
import { BG, clamp, Cross, DatePlate, Drift, Drop, easeIn, easeIO, easeOut, FlapPlate, Flash, Fly, H, lin, Look, Note, Pic, Pop, Rise, Ring, S, shake, Shot,
  SrcCard, Tick, Title, useT, W, Whip, ZoomBlur, ClockHands } from "./kit";

export const CUTS = [0, 3.10, 7.88, 8.96, 10.70, 12.96, 14.20, 17.20, 18.32, 19.54, 22.84, 23.82, 27.44, 28.56, 30.00, 32.60, 33.92, 35.96, 37.50, 40.44,
  42.32, 43.42, 45.90, 48.10, 50.64, 51.98, 54.48, 56.40, 57.86, 59.54, 61.24, 63.78, 64.78, 66.14, 68.06, 71.52, 77.14, 80.14, 81.70, 84.54,
  86.02, 87.20, 90.46, 94.40, 96.20, 97.66, 100.66, 102.94, 106.92, 109.74, 111.94, 113.50, 116.18, 117.60, 119.06, 122.34, 123.24, 126.00, 127.62];
export const END = 131.3;
const D = CUTS.map((c, i) => (CUTS[i + 1] ?? END) - c); // shot lengths; d(n) = beat n
const d = (n: number) => D[n - 1];

// ---------- the bedroom diorama ----------
export const Room: React.FC<{ morning?: boolean; pale?: boolean; ag?: string; co?: number; bulb?: "on" | "off" | null; fam?: string; glow?: number }> =
  ({ morning = false, pale = false, ag = "AG01", co = 0, bulb = null, fam, glow = 1 }) => {
    const t = useT(); const famK = fam ?? (pale ? "FM03" : morning ? "FM02" : "FM01");
    const flick = glow * (0.85 + S(t * 9) * 0.05 + S(t * 23) * 0.04);
    return <>
      <BG k={morning ? "SET01b" : "SET01"} filter={pale ? "saturate(0.6) brightness(0.9)" : undefined} />
      {bulb ? <Pic k={bulb === "on" ? "PR07" : "PR06"} x={540} y={180} w={170} fy={0} /> : null}
      <Pic k={famK} x={540} y={1230} w={1020} />
      <Pic k={ag} x={540} y={1690} w={420} />
      {!morning && !pale && ag !== "AG03" ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 88%, rgba(255,120,40,${0.38 * flick}), rgba(0,0,0,0) 55%)`, mixBlendMode: "screen" }} /> : null}
      {ag === "AG01" ? <Pic k="FX10" x={545} y={1420} w={360} opacity={0.55} /> : null}
      {co > 0 ? <Drift k="MO01" n={Math.round(8 + co * 30)} seed={11} vx={30} vy={-18} size={70} opacity={0.9 * clamp(co * 2)} area={[0, 250, W, 1500]} /> : null}
    </>;
  };
// the wide room (SET01W, 1536x1024 shown 2880 x 1920): bed left, empty floor, door right
const WW = 2880;
const WideRoom: React.FC<{ ag?: string; co?: number; haze?: number }> = ({ ag = "AG02", co = 0, haze = 0 }) => { const t = useT();
  return <div style={{ position: "absolute", width: WW, height: H }}>
    <Pic k="SET01W" x={WW / 2} y={H / 2} w={WW} />
    <Pic k={ag} x={1900} y={1600} w={380} />
    <div style={{ position: "absolute", left: 1500, top: 1250, width: 800, height: 600, background: `radial-gradient(ellipse at 50% 60%, rgba(255,110,40,${0.32 + S(t * 6) * 0.04}), rgba(0,0,0,0) 60%)`, mixBlendMode: "screen" }} />
    {co > 0 ? <Drift k="MO01" n={Math.round(10 + co * 40)} seed={30} vx={40} vy={-24} size={70} opacity={0.9 * clamp(co * 2)} area={[1350, 300, 1500, 1400]} /> : null}
    {haze > 0 ? <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(150,150,160,${0.45 * haze}) 0%, rgba(150,150,160,${0.25 * haze}) 55%, rgba(150,150,160,0) 100%)` }} /> : null}
  </div>; };
const GLOW = (x: number, y: number, a: number, r = 22) => <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,120,40,${a}), rgba(0,0,0,0) ${r}%)`, mixBlendMode: "screen" }} />;

// 1 0.00 "You think the warmest room in your house is the safest" — hook: 3 actions in 3 s
const C1 = () => { const t = useT(); const part = t < 1.0 ? 0 : t < 2.0 ? 1 : 2;
  const slide = lin(t, 2.25, 2.6, 0, 1, easeOut);
  return <Shot warm={part === 0 ? 0.14 : 0.06} title={<Title l1="The warmest room" t1={0.55} l2="is the safest?" t2={2.25} tone="gold" out={d(1)} />}>
    {part === 0 ? <Look keys={[[0, 540, 1250, 1.0], [1.0, 540, 1250, 1.12]]} dur={1}><BG k="SET01" blur={8} filter="brightness(0.55)" />
      <Pic k="HD01" x={540} y={1280} w={860} />{GLOW(540, 1420, 0.35 + S(t * 9) * 0.05, 30)}
      <Rise x={540} y={1200} n={6} seed={1} rate={0.5} height={500} size={50} opacity={0.6} /></Look> : null}
    {part === 1 ? <Look keys={[[1.0, 540, 1250, 1.15], [2.0, 540, 1200, 1.05]]}><BG k="SET01" /><Pic k="FM09" x={540} y={1250 - lin(t, 1.0, 1.6, 0, 26, easeOut)} w={1000} /></Look> : null}
    {part === 2 ? <Look keys={[[2.0, 560, 1000, 1.05], [2.55, 560, 1000, 1.3, easeOut]]} jolt={[2.55, 10]}><BG k="SET04" />
      <Pic k="FM11" x={lin(slide, 0, 1, 640, 540)} y={1000} w={700} rot={slide * -6} /></Look> : null}
    {part > 0 ? <Whip at={part === 1 ? 1.0 : 2.0} /> : null}
  </Shot>; };
// 2 3.10 "but in 2024, one coal pot killed a family of four before morning"
const C2 = () => { const t = useT(); const drain = clamp((t - 2.32) / 0.8);
  return <Shot warm={0.1 * (1 - drain)} title={<Title l1="One coal pot" t1={1.58} l2="family of four" t2={2.76} tone="pink" size2={138} out={d(2)} />}>
    <Look keys={[[0, 540, 1650, 1.6], [1.6, 540, 1600, 1.45], [2.9, 540, 1240, 1.0, easeIO]]} dur={d(2)}>
      <Room /><Rise x={545} y={1580} n={10} seed={2} rate={0.35} height={700} opacity={lin(t, 1.0, 2.0, 0, 1) * (1 - drain * 0.5)} />
      <AbsoluteFill style={{ opacity: drain }}><Room pale ag="AG02" /></AbsoluteFill>
      <Ring x={540} y={1190} rx={500} ry={250} at={3.25} width={10} /></Look>
  </Shot>; };
// 3 7.88 "Delhi"
const C3 = () => { const t = useT();
  return <Shot title={<Title l1="Delhi" t1={0.08} out={d(3)} />}>
    <Look keys={[[0, 540, 640, 1.3], [1.08, 540, 1160, 1.12]]} dur={1}><BG k="SET05" />
      {Array.from({ length: 16 }).map((_, i) => { const off = t > 0.25 + i * 0.045; return off ? null : <div key={i} style={{ position: "absolute", left: 90 + ((i * 137) % 900), top: 1000 + ((i * 89) % 620), width: 18, height: 18, borderRadius: 9,
        background: "radial-gradient(circle, rgba(255,170,80,0.95), rgba(255,120,40,0))" }} />; })}</Look>
  </Shot>; };
// 4 8.96 "January 2024" — brass date plate + the real headline
const C4 = () => (
  <Shot title={<Title l1="Alipur, Delhi" t1={0.05} l2="Jan 2024" t2={0.28} tone="peach" out={d(4)} />}>
    <Look keys={[[0, 540, 900, 1.12], [0.75, 540, 1200, 1.0]]} dur={d(4)}><BG k="MM02" />
      <DatePlate x={540} y={860} at={0} />
      <SrcCard x={540} y={1400} w={860} at={0.72} head={"Four of a family die after inhaling 'angithi' smoke in Delhi"} source="Lokmat Times · 14 January 2024" size={48} /></Look>
  </Shot>);
// 5 10.70 "the middle of a bitter cold wave"
const C5 = () => { const t = useT(); const frost = clamp((t - 0.2) / 1.6);
  return <Shot title={<Title l1="A bitter" t1={0.62} l2="cold wave" t2={0.96} tone="cyan" out={d(5)} />}>
    <Look keys={[[0, 470, 1000, 1.15], [1.1, 470, 1000, 1.15], [1.6, 760, 1250, 1.2, easeIO]]} dur={d(5)}><BG k="SET03" />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 45% 45%, rgba(220,240,255,0) ${lin(frost, 0, 1, 60, 18)}%, rgba(220,240,255,${0.35 * frost}) 70%)`, mixBlendMode: "screen" }} />
      <Drop k="PR02" x={820} y={1330} w={190} at={0.3} />
      <Pic k="FX13" x={lin(t, 0, 2.2, 300, 520)} y={1050} w={520} opacity={0.5} /></Look>
  </Shot>; };
// 6 12.96 "A husband, his wife,"
const C6 = () => { const t = useT(); const wife = t > 0.78;
  return <Shot warm={0.05} title={<Title l1="A husband" t1={0.08} l2="his wife" t2={0.78} tone="peach" out={d(6)} />}>
    <Look keys={wife ? [[0.78, 540, 1100, 1.0], [1.24, 540, 1100, 1.08]] : [[0, 540, 1100, 1.0], [0.78, 540, 1100, 1.08]]} drift={0}><BG k="WL01" />
      <Pic k={wife ? "FM05" : "FM04"} x={540} y={1120} w={1150} /></Look>
    {wife ? <Whip at={0.78} /> : null}
  </Shot>; };
// 7 14.20 "and their two young sons lock their door from the inside"
const C7 = () => { const t = useT(); const door = t > 1.0; const turn = lin(t, 1.3, 1.75, 0, 1, easeIO);
  return <Shot title={<>{!door ? <Title l1="Two young sons" t1={0.2} out={1.0} /> : <Title l1="Door locked" t1={1.05} l2="from inside" t2={2.12} tone="pink" out={d(7)} />}</>}>
    {!door ? <Look keys={[[0, 540, 1100, 1.0], [1.0, 540, 1100, 1.06]]} drift={0}><BG k="WL01" /><Pic k="FM06" x={540} y={1120} w={1150} /></Look>
      : <Look keys={[[1.0, 560, 1050, 1.0], [1.6, 560, 1000, 1.25, easeOut], [3.0, 560, 1000, 1.3]]} jolt={[1.75, 12]}><BG k="SET04" />
        <Pic k="FM11" x={lin(turn, 0, 1, 640, 540)} y={1000} w={700} rot={turn * -6} />
        <Ring x={560} y={980} rx={330} ry={220} at={2.12} /></Look>}
    {door ? <Whip at={1.0} /> : null}
  </Shot>; };
// 8 17.20 "pull up their quilts"
const C8 = () => { const t = useT();
  return <Shot warm={0.08} title={<Title l1="Quilts up" t1={0.12} out={99} />}>
    <Look keys={[[0, 540, 760, 1.2], [0.55, 540, 1150, 1.04, easeIO]]} dur={d(8)}><BG k="SET01" />
      <Pic k="FM09" x={540} y={1265 - lin(t, 0.1, 0.8, 0, 22, easeOut)} w={1000} /></Look>
  </Shot>; };
// 9 18.32 "and go to sleep" — light off
const C9 = () => { const t = useT(); const off = t > 0.34;
  return <Shot warm={off ? 0.12 : 0.04} title={<Title l1="Quilts up" t1={-1} l2="lights off" t2={0.34} tone="violet" out={d(9)} />}>
    <Look keys={[[0, 540, 1240, 1.03], [1.22, 540, 1240, 1.03]]} dur={1.2}><Room bulb={off ? "off" : "on"} /></Look>
    <AbsoluteFill style={{ background: "#000", opacity: off ? 0.28 : 0 }} />
  </Shot>; };
// 10 19.54 "Next to the bed, a small clay pot of burning coal"
const C10 = () => (
  <Shot warm={0.14} title={<Title l1="Next to the bed" t1={0.42} l2="burning coal" t2={2.12} tone="pink" out={d(10)} />}>
    <Look keys={[[0, 540, 1150, 1.1], [1.0, 540, 1180, 1.15], [2.2, 540, 1640, 1.85, easeIO]]} dur={d(10)}><Room />
      <Rise x={545} y={1600} n={8} seed={10} rate={0.4} height={500} size={46} opacity={0.7} /></Look>
  </Shot>);
// 11 22.84 "An angithi" — on mustard
const C11 = () => { const t = useT();
  return <Shot title={<Title l1="An" t1={0} l2="angithi" t2={0.12} tone="peach" out={d(11)} />}>
    <Look keys={[[0, 540, 1240, 1.0], [0.98, 540, 1250, 1.12]]} drift={0}><BG k="MM01" />
      <Drop k="AG01" x={540} y={1260} w={680} at={0.0} dur={0.42} />
      <Pic k="FX10" x={540} y={lin(t, 0.45, 0.98, 980, 900)} w={420} opacity={clamp((t - 0.45) * 3) * 0.6} /></Look>
    <Whip at={0} /></Shot>; };
// 12 23.82 "the same thing millions of Indian homes use every winter" — map + angithi tokens
const MAPX = 540, MAPY = 1200, MAPW = 900;
const TOK: [number, number][] = [[0.36, 0.22], [0.44, 0.27], [0.52, 0.24], [0.40, 0.33], [0.48, 0.35], [0.58, 0.31], [0.33, 0.29], [0.62, 0.38], [0.55, 0.42], [0.45, 0.43], [0.66, 0.30], [0.38, 0.40], [0.50, 0.18], [0.70, 0.36], [0.30, 0.36], [0.57, 0.48], [0.43, 0.50], [0.75, 0.33]];
const C12 = () => { const t = useT(); const mp = easeOut(clamp(t / 0.5)); const mh = MAPW / 0.952;
  return <Shot title={<Title l1="Millions of" t1={0.68} l2="Indian homes" t2={1.56} tone="gold" out={d(12)} />}>
    <Look keys={[[0, 540, 1000, 1.45], [0.7, 540, 1000, 1.45], [1.7, 540, 1240, 1.0, easeIO]]} dur={d(12)}><BG k="MM02" />
      <Pic k="MP01" x={MAPX} y={lin(mp, 0, 1, 2600, MAPY)} w={MAPW} rot={lin(mp, 0, 1, -7, -2)} shadow />
      {TOK.map(([u, v], i) => { const at = 0.7 + i * 0.1; if (t < at) return null; const p = clamp((t - at) / 0.22);
        const x = MAPX - MAPW / 2 + u * MAPW, y = MAPY - mh / 2 + v * mh;
        return <React.Fragment key={i}><div style={{ position: "absolute", left: x - 40, top: y - 30, width: 80, height: 80, borderRadius: 40, background: "radial-gradient(circle, rgba(255,140,50,0.8), rgba(255,120,40,0))", opacity: clamp(p * 2) * (0.7 + S(t * 8 + i) * 0.2) }} />
          <Pic k="AG01" x={x} y={lin(easeIn(p), 0, 1, y - 260, y)} w={62} opacity={clamp(p * 4)} /></React.Fragment>; })}</Look>
  </Shot>; };
// 13 27.44 "The next morning"
const C13 = () => { const t = useT(); const m = clamp((t - 0.1) / 0.8);
  return <Shot title={<Title l1="Next morning" t1={0.15} out={99} />}>
    <Look keys={[[0, 540, 820, 1.18], [1.12, 540, 1150, 1.08]]} dur={1}><BG k="SET03" /><AbsoluteFill style={{ opacity: m }}><BG k="SET03b" /></AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, rgba(255,245,220,${0.3 * m}), rgba(0,0,0,0) 55%)`, mixBlendMode: "screen" }} /></Look>
  </Shot>; };
// 14 28.56 "nobody opens the door" — the clock runs on
const C14 = () => (
  <Shot title={<Title l1="Next morning" t1={-1} l2="no one opens" t2={0.28} tone="peach" out={d(14)} />}>
    <Look keys={[[0, 540, 1150, 1.0], [1.44, 520, 1100, 1.1]]} dur={1.4}><BG k="SET06" />
      <Drop k="AL01" x={830} y={1430} w={290} at={0} dur={0.4} />
      <ClockHands x={830} y={1430 + 0.1 * 412} r={118} h0={7} h1={9.25} t0={0.45} t1={1.4} /></Look>
  </Shot>);
// 15 30.00 "From outside, everything looks normal"
const C15 = () => { const t = useT();
  return <Shot title={<Title l1="From outside" t1={0.34} l2="all normal" t2={1.68} tone="cyan" out={d(15)} />}>
    <Look keys={[[0, 420, 1240, 1.2], [2.6, 660, 1240, 1.2]]} dur={2.6}><BG k="SET02" filter="brightness(1.15) saturate(0.85) sepia(0.15)" />
      {[0, 1, 2].map((i) => <svg key={i} width={90} height={40} style={{ position: "absolute", left: lin(t, 0, 2.6, -100 - i * 110, 1200 - i * 110), top: 720 + i * 50 + S(t * 6 + i) * 12 }}>
        <path d={`M 5 20 Q 25 ${4 + 10 * Math.abs(S(t * 14 + i))} 45 20 Q 65 ${4 + 10 * Math.abs(S(t * 14 + i))} 85 20`} stroke="#1a1a22" strokeWidth={5} fill="none" strokeLinecap="round" /></svg>)}</Look>
  </Shot>; };
// 16 32.60 "The police break in"
const C16 = () => { const t = useT(); const open = t > 0.75;
  return <Shot title={<Title l1="Police" t1={0.05} l2="break in" t2={0.36} tone="pink" out={d(16)} />}>
    <Look keys={[[0, 540, 1000, 1.05], [0.75, 540, 1000, 1.05], [1.32, 540, 900, 1.5, easeIn]]} jolt={[0.38, 22]}><BG k="SET04" blur={open ? 0 : 2} />
      {!open ? <Pic k="PR04" x={540} y={1000} w={1050} sx={t > 0.38 ? 0.98 : 1} /> : <><AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,245,220,0.55), rgba(0,0,0,0) 55%)", mixBlendMode: "screen" }} />
        <Pic k="PR05" x={lin(t, 0.75, 1.1, 540, 380, easeOut)} y={1000} w={700} /></>}
      {t > 0.38 ? <Drift k="FX01" n={6} seed={16} vx={60} vy={-80} size={160} opacity={lin(t, 0.38, 1.2, 0.6, 0)} blur={false} /> : null}</Look>
    <Flash at={0.38} dur={0.1} max={0.25} /><Whip at={0} />
  </Shot>; };
// 17 33.92 "All four are unconscious"
const C17 = () => { const t = useT(); const drain = clamp((t - 0.6) / 1.0);
  return <Shot dark={0.62} title={<Title l1="All four" t1={0.12} l2="unconscious" t2={0.86} tone="pink" out={d(17)} />}>
    <Look keys={[[0, 540, 1220, 1.3], [1.6, 540, 1240, 1.0, easeIO]]} dur={2}><Room morning ag="AG03" glow={0} /><AbsoluteFill style={{ opacity: drain }}><Room morning pale ag="AG03" glow={0} /></AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(100deg, rgba(200,220,255,0) ${lin(t, 0, 2, -20, 80)}%, rgba(200,220,255,0.18) ${lin(t, 0, 2, 0, 100)}%, rgba(200,220,255,0) ${lin(t, 0, 2, 20, 120)}%)`, mixBlendMode: "screen" }} /></Look>
  </Shot>; };
// 18 35.96 "None of them survive"
const C18 = () => { const t = useT();
  return <Shot dark={0.7} title={<Title l1="None of them" t1={0.1} l2="survived" t2={0.5} tone="pink" out={d(18)} />}>
    <Look keys={[[0, 540, 1200, 1.0], [1.54, 540, 1200, 1.1]]} drift={0}><BG k="WL01" filter={`brightness(${lin(t, 0, 1.5, 0.85, 0.65)}) saturate(${lin(t, 0, 1.5, 1, 0.4)})`} />
      <Pic k="PR01" x={540} y={1250} w={940} filter={`saturate(${lin(t, 0, 1.5, 1, 0.35)})`} /></Look>
  </Shot>; };
// 19 37.50 "No fire. No smoke. No sound." — three props, a cross under each
const C19 = () => (
  <Shot title={<Title l1="No fire" t1={0.18} l2="no smoke" t2={1.08} tone="pink" l2b={["no sound", 2.04]} out={d(19)} />}>
    <Look keys={[[0, 250, 1250, 1.35], [0.85, 250, 1250, 1.35], [1.1, 540, 1250, 1.35], [1.85, 540, 1250, 1.35], [2.1, 830, 1250, 1.35], [2.6, 540, 1280, 1.0]]} drift={0}><BG k="MM01" />
      <Drop k="FL01" x={250} y={1250} w={100} at={0.0} dur={0.4} /><Cross x={250} y={1590} size={100} at={0.5} />
      <Pop k="SM01" x={540} y={1240} w={300} at={0.95} /><Cross x={540} y={1590} size={100} at={1.4} />
      <Drop k="BE01" x={830} y={1250} w={220} at={1.88} dur={0.4} /><Cross x={830} y={1590} size={100} at={2.36} /></Look>
  </Shot>);
// 20 40.44 "So what killed them?"
const C20 = () => { const t = useT(); const go = easeIn(clamp(t / 0.35));
  return <Shot title={<Title l1="So what" t1={0.1} l2="killed them?" t2={0.56} tone="gold" out={d(20)} />}>
    <Look keys={[[0, 540, 1280, 1.0], [0.5, 540, 1280, 1.0], [0.85, 540, 1240, 1.25, easeOut], [1.88, 540, 1240, 1.3]]} drift={0}><BG k="MM01" />
      {go < 1 ? <><Pic k="FL01" x={250 - go * 500} y={1250} w={100} /><Pic k="SM01" x={540} y={1240 + go * 900} w={300} opacity={1 - go} /><Pic k="BE01" x={830 + go * 500} y={1250} w={220} /></> : null}
      <Drop k="QM01" x={540} y={1230} w={380} at={0.12} dur={0.45} /></Look>
  </Shot>; };
// 21 42.32 "When coal burns"
const C21 = () => (
  <Shot warm={0.12} title={<Title l1="When coal" t1={0.1} l2="burns" t2={0.46} tone="peach" out={d(21)} />}>
    <Look keys={[[0, 540, 1240, 1.0], [1.1, 540, 1240, 1.15]]} drift={0}><BG k="CO01" /><Drift k="FX01" n={4} seed={21} vx={20} vy={-120} size={400} opacity={0.5} blur={false} /></Look>
  </Shot>);
// 22 43.42 "it gives off a gas called carbon monoxide" — zoom-through onto mustard, molecules rise
const C22 = () => { const t = useT(); const thru = t < 0.42; const up = easeOut(clamp((t - 0.6) / 0.6));
  return <Shot title={<Title l1="A gas called" t1={0.5} l2="carbon monoxide" t2={1.04} tone="cyan" size2={116} out={d(22)} />}>
    {thru ? <ZoomBlur amt={lin(t, 0, 0.42, 0.3, 1.4)}><BG k="CO01" zoom={lin(t, 0, 0.42, 1.15, 3.5, easeIn)} /></ZoomBlur>
      : <Look keys={[[0.42, 540, 1300, 1.25], [0.9, 540, 1300, 1.0, easeOut], [1.0, 540, 1300, 1.0], [1.35, 540, 1050, 1.2, easeOut], [2.48, 540, 1040, 1.25]]} drift={0}><BG k="MM01" />
        <Pic k="AG01" x={540} y={1560} w={520} /><Rise x={540} y={1420} n={12} seed={22} rate={0.45} height={800} size={64} />
        <Pic k="CO03" x={540} y={lin(up, 0, 1, 1400, 1020)} w={lin(up, 0, 1, 160, 460)} rot={t * 50} opacity={clamp(up * 3)} /></Look>}
    {thru ? null : <Flash at={0.42} dur={0.14} color="#fff4d8" max={0.5} />}
  </Shot>; };
// 23 45.90 "You can't see it, you can't smell it"
const C23 = () => (
  <Shot title={<Title l1="Can't see it" t1={0.38} l2="can't smell it" t2={1.38} tone="cyan" out={d(23)} />}>
    <Look keys={[[0, 330, 1250, 1.3], [0.95, 330, 1250, 1.3], [1.25, 760, 1250, 1.3], [2.2, 540, 1280, 1.05]]} drift={0}><BG k="MM01" />
      <Drift k="MO01" n={10} seed={23} vx={90} vy={-12} size={60} opacity={0.18} area={[0, 900, W, 800]} />
      <Drop k="EB01" x={330} y={1200} w={330} at={0.02} dur={0.4} /><Cross x={330} y={1560} size={100} at={0.5} />
      <Drop k="NO01" x={760} y={1200} w={260} at={0.95} dur={0.4} /><Cross x={760} y={1560} size={100} at={1.45} /></Look>
  </Shot>);
// 24 48.10 "That's why doctors call it the silent killer"
const C24 = () => { const t = useT(); const dark = clamp((t - 1.3) / 0.5);
  return <Shot title={<Title l1="The silent" t1={1.28} l2="killer" t2={1.7} tone="pink" out={d(24)} />}>
    <Look keys={[[0, 540, 1300, 1.0], [1.4, 540, 1300, 1.0], [1.8, 540, 1100, 1.18, easeOut], [2.54, 540, 1100, 1.2]]} drift={0}><BG k="MM01" />
      <Drop k="ST01" x={540} y={1440} w={440} at={0.3} dur={0.42} />
      <Pic k="CO03" x={540} y={1000 + S(t * 1.5) * 10} w={420} rot={S(t * 0.8) * 20 + t * 15} filter={`brightness(${1 - dark * 0.55}) saturate(${1 - dark * 0.3})`} />
      {dark > 0 ? <div style={{ position: "absolute", left: 540 - 320, top: 1000 - 320, width: 640, height: 640, borderRadius: 320, background: `radial-gradient(circle, rgba(255,40,40,${0.45 * dark}), rgba(255,40,40,0) 65%)`, mixBlendMode: "screen" }} /> : null}</Look>
  </Shot>; };
// 25 50.64 "And here's the trap"
const C25 = () => (
  <Shot warm={0.12} title={<Title l1="Here's the" t1={0.18} l2="trap" t2={0.56} tone="gold" out={d(25)} />}>
    <Look keys={[[0, 540, 1400, 1.2], [0.56, 540, 1600, 1.6, easeOut], [1.34, 540, 1600, 1.62]]} jolt={[0.56, 14]} drift={0}><Room /></Look><Whip at={0} />
  </Shot>);
// 26 51.98 "Once the flames die down and the smoke is gone"
const C26 = () => { const t = useT(); const k = clamp((t - 0.35) / 1.5);
  return <Shot title={<Title l1="Flames gone" t1={0.4} l2="smoke gone" t2={1.5} tone="cyan" out={d(26)} />}>
    <Look keys={[[0, 540, 1200, 1.0], [2.5, 540, 1200, 1.1]]} drift={0}><BG k="WL03" />
      <Pic k="AG02" x={540} y={1200} w={880} /><AbsoluteFill style={{ opacity: 1 - k }}><Pic k="AG01" x={540} y={1200} w={880} /></AbsoluteFill>
      <Pic k="FX10" x={540} y={lin(t, 0, 2.5, 700, 560)} w={600} opacity={0.6 * (1 - clamp((t - 1.0) / 1.0))} /></Look>
  </Shot>; };
// 27 54.48 "the coal keeps glowing red"
const C27 = () => { const t = useT();
  return <Shot warm={0.16} title={<Title l1="But the coal" t1={0.08} l2="still glows" t2={0.9} tone="pink" out={d(27)} />}>
    <Look keys={[[0, 540, 1240, 1.0], [0.8, 540, 1240, 1.0], [1.25, 540, 1300, 1.25, easeOut], [1.92, 540, 1300, 1.28]]} drift={0}><BG k="CO02" filter={`brightness(${0.95 + S(t * 5) * 0.1})`} /></Look>
  </Shot>; };
// 28 56.40 "and it keeps making the gas"
const C28 = () => (
  <Shot warm={0.12} title={<Title l1="And it keeps" t1={0.08} l2="making gas" t2={0.64} tone="pink" out={d(28)} />}>
    <Look keys={[[0, 540, 1500, 1.15], [1.46, 540, 1000, 1.15]]} drift={0}><BG k="CO02" /><Rise x={540} y={1700} n={26} seed={28} rate={0.6} spread={900} height={1500} size={80} /></Look>
  </Shot>);
// 29 57.86 "In a closed room" — the wide room, the door ringed
const C29 = () => { const t = useT();
  return <Shot warm={0.08} title={<Title l1="In a" t1={0.1} l2="closed room" t2={0.72} tone="pink" out={d(29)} />}>
    <Look ww={WW} keys={[[0, 1950, 1480, 1.3], [1.1, 2280, 1240, 1.0, easeIO]]} drift={0}><WideRoom co={lin(t, 0, 1.68, 0.2, 0.45)} />
      <Ring x={2620} y={994} rx={250} ry={460} at={0.8} width={14} /></Look>
  </Shot>; };
// 30 59.54 "there's nowhere for it to go"
const C30 = () => { const t = useT();
  return <Shot warm={0.06} title={<Title l1="Nowhere" t1={0.18} l2="to go" t2={1.02} tone="pink" out={d(30)} />}>
    <Look ww={WW} keys={[[0, 2280, 1240, 1.0], [1.7, 2050, 1240, 1.12]]} drift={0}><WideRoom co={lin(t, 0, 1.7, 0.45, 1)} haze={lin(t, 0, 1.7, 0.1, 0.6)} /></Look>
  </Shot>; };
// 31 61.24 "So with every breath, it goes in"
const C31 = () => { const t = useT(); const nose = { x: 470, y: 760 };
  return <Shot warm={0.08} title={<Title l1="With every" t1={0.2} l2="breath" t2={0.58} tone="cyan" out={d(31)} />}>
    <Look keys={[[0, 640, 1000, 1.0], [2.54, nose.x, nose.y + 300, 1.3, easeIO]]} drift={0}><BG k="SET01" blur={5} />
      <Pic k="FM07" x={540} y={1050} w={1250} sy={1 + S(t * 2.2) * 0.006} />
      {Array.from({ length: 10 }).map((_, i) => { const p = (t * 0.5 + i / 10) % 1; return <Pic key={i} k="MO01" x={lin(p, 0, 1, 1150, nose.x + 30)} y={lin(p, 0, 1, 500 + (i % 5) * 120, nose.y)} w={lin(p, 0, 1, 90, 30)} rot={t * 120 + i * 30} opacity={clamp(p * 5) * clamp((1 - p) * 6)} />; })}</Look>
  </Shot>; };
// 32 63.78 "Through the nose" — NS01 -> remade MN03
const C32 = () => { const t = useT(); const first = t < 0.5;
  return <Shot bg="#120507" title={<Title l1="Through" t1={0} l2="the nose" t2={0.3} tone="cyan" out={d(32)} />}>
    <ZoomBlur amt={first ? lin(t, 0.25, 0.5, 0, 1) : lin(t, 0.5, 1.0, 0.6, 1.4)}>
      {first ? <Pic k="NS01" x={W / 2} y={H / 2 + 200} w={1900 * lin(t, 0, 0.5, 1, 3.4, easeIn)} fx={0.68} fy={0.61} />
        : <><Pic k="MN03" x={W / 2} y={H / 2 + 200} w={1300 * lin(t, 0.5, 1.0, 1, 6.5, easeIn)} fx={0.47} fy={0.5} />
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 60%, rgba(40,4,8,${lin(t, 0.7, 1.0, 0, 1)}) ${lin(t, 0.7, 1.0, 0, 60)}%, rgba(0,0,0,0) 80%)` }} /></>}
    </ZoomBlur>
    <Pic k="MO03" x={lin(t, 0, 1, 200, 540)} y={lin(t, 0, 1, 900, 1160)} w={240} opacity={0.85} rot={-20} />
  </Shot>; };
// 33 64.78 "down into the lungs"
const C33 = () => { const t = useT(); const lungs = t > 0.6;
  return <Shot bg="#2a0508" title={<Title l1="Down into" t1={0} l2="the lungs" t2={0.7} tone="cyan" out={d(33)} />}>
    <ZoomBlur amt={0.7} cy={1240}>
      {!lungs ? <><BG k="BG02" zoom={lin(t, 0, 0.6, 1.1, 2.0, easeIn)} fy={0.55} /><Pic k="LG01" x={W / 2} y={1240} w={lin(t, 0, 0.6, 300, 2600, easeIn)} fy={0.35} opacity={0.9} /></>
        : <><BG k="BG03" zoom={lin(t, 0.6, 1.36, 1.05, 1.5)} fy={0.55} /><Pic k="LG02" x={W / 2} y={1240} w={lin(t, 0.6, 1.36, 500, 2200, easeIn)} /></>}
    </ZoomBlur><Fly k="MO01" n={9} speed={1.3} seed={33} size={70} cy={1240} />
  </Shot>; };
// 34 66.14 "and straight into the blood"
const C34 = () => { const t = useT(); const blood = t > 0.5;
  return <Shot bg="#3a0710" title={<Title l1="Straight into" t1={0.1} l2="the blood" t2={1.1} tone="pink" out={d(34)} />}>
    <ZoomBlur amt={0.5} cy={1240}>
      {!blood ? <><BG k="BG03" zoom={1.5} /><Pic k="LG03" x={W / 2} y={1240} w={lin(t, 0, 0.5, 900, 5200, easeIn)} opacity={0.9} /></>
        : <><BG k="BG04" zoom={lin(t, 0.5, 1.92, 1.1, 1.5)} fy={0.6} /><Fly k={["RB01", "RB02", "RB03"]} n={14} speed={0.9} seed={34} size={150} cy={1240} /></>}
    </ZoomBlur><Flash at={0.5} dur={0.12} color="#ff6070" max={0.35} />
  </Shot>; };
// 35 68.06 "Your blood carries oxygen using a protein called haemoglobin"
const C35 = () => { const t = useT(); const hb = t > 0.9; const dock = clamp((t - 1.5) / 1.3);
  const pockets: [number, number][] = [[0.26, 0.30], [0.71, 0.31], [0.26, 0.68], [0.71, 0.68]]; const hbW = lin(t, 0.9, 3.4, 860, 960, easeOut), hbY = 1240;
  return <Shot bg="#2c0409" title={t < 2.3 ? <Title l1="Blood carries" t1={0.1} l2="oxygen" t2={0.8} tone="cyan" out={2.3} /> : <Title l1="A protein" t1={2.3} l2="haemoglobin" t2={2.42} tone="cyan" out={d(35)} />}>
    {!hb ? <ZoomBlur amt={0.4} cy={1240}><BG k="BG04" zoom={1.4} /><Drift k={["RB01", "RB03", "RB02"]} n={9} seed={35} vx={-420} vy={40} size={260} />
      <Pic k="RB05" x={W / 2} y={1240} w={lin(t, 0, 0.9, 700, 4200, easeIn)} opacity={1 - clamp((t - 0.75) / 0.15)} /></ZoomBlur>
      : <><BG k="BG05" zoom={1.2} blur={2} /><Drift k={["RB02", "RB01"]} n={5} seed={36} vx={-80} size={200} opacity={0.55} />
        <Pic k={t < 2.9 ? "HB01" : "HB01b"} x={W / 2} y={hbY + S(t * 1.5) * 10} w={hbW} rot={S(t * 0.8) * 3} />
        {t < 2.9 ? pockets.map(([px, py], i) => { const k = easeIO(clamp(dock * 1.15 - i * 0.05)); return <Pic key={i} k="MO02" x={lin(k, 0, 1, -200 + i * 450, W / 2 + (px - 0.5) * hbW)} y={lin(k, 0, 1, i < 2 ? 700 : 1800, hbY + (py - 0.5) * hbW)} w={lin(k, 0, 1, 160, 70)} rot={t * 140 + i * 60} />; }) : null}
        <Flash at={2.9} dur={0.25} color="#7ff5ff" max={0.22} /></>}
  </Shot>; };
// 36 71.52 "carbon monoxide grabs haemoglobin more than 200 times more strongly than oxygen does"
const C36 = () => { const t = useT(); const hit = 1.1; const locked = t > hit; const desk = t > 2.3;
  const pk = { x: W / 2, y: 1240 }, pw = 1200, iron = { x: pk.x + (0.47 - 0.5) * pw, y: pk.y };
  const coP = easeIn(clamp((t - 0.3) / (hit - 0.3))); const [sx, sy] = shake(t, locked && !desk ? lin(t, hit, hit + 0.6, 22, 0) : 0);
  return <Shot bg="#2a0307" warm={locked && !desk ? 0.08 : 0} title={<Title l1="CO grabs it" t1={0.9} l2="200 times" t2={2.5} tone="pink" out={d(36)} />}>
    {!desk ? <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${lin(t, 0, 2.3, 1.0, 1.12)})`, transformOrigin: `${iron.x}px ${iron.y}px` }}><BG k="BG05" zoom={1.3} blur={4} />
      <Drift k="MO02" n={5} seed={37} vx={40} size={90} opacity={0.5} />
      <Pic k={locked ? "HB04" : "HB03"} x={pk.x} y={pk.y} w={pw} />
      {!locked && t > 0.3 ? <Pic k={coP < 0.7 ? "MO03" : "MO01"} x={lin(coP, 0, 1, -250, iron.x)} y={lin(coP, 0, 1, 700, iron.y - 60)} w={lin(coP, 0, 1, 420, 150)} rot={-35 + coP * 20} /> : null}
      {locked ? <Pic k="MO02" x={iron.x + lin(t, hit, hit + 1.2, 0, 620, easeOut)} y={iron.y - 60 + lin(t, hit, hit + 1.2, 0, -560, easeOut)} w={lin(t, hit, hit + 1.2, 150, 230)} rot={(t - hit) * 520} opacity={lin(t, hit + 0.8, hit + 1.2, 1, 0)} /> : null}
      {locked ? <Pic k="FX02" x={iron.x} y={iron.y - 40} w={lin(t, hit, hit + 0.5, 120, 1400, easeOut)} opacity={lin(t, hit, hit + 0.55, 1, 0)} blend="screen" /> : null}
      {locked ? <AbsoluteFill style={{ background: `radial-gradient(circle at ${iron.x}px ${iron.y - 40}px, rgba(255,60,30,${0.35 + S(t * 9) * 0.1}), rgba(0,0,0,0) 22%)`, mixBlendMode: "screen" }} /> : null}
    </AbsoluteFill>
      : <Look keys={[[2.3, 540, 980, 1.2], [3.4, 540, 980, 1.2], [3.9, 540, 1240, 1.0, easeIO]]} drift={0}><BG k="MM02" />
        <FlapPlate x={540} y={880} text="200" unit="TIMES STRONGER" at={2.32} size={230} />
        <SrcCard x={540} y={1560} w={880} at={3.55} head={"Carbon monoxide binds haemoglobin over 200 times more strongly than oxygen."} source="ATSDR / CDC · Toxicological Profile for Carbon Monoxide" size={44} /></Look>}
    {locked && !desk ? <Flash at={hit} dur={0.14} color="#ffd0b0" max={0.55} /> : null}{desk ? <Whip at={2.3} /> : null}
  </Shot>; };
// 37 77.14 "So one by one, it takes oxygen's seat"
const C37 = () => { const t = useT(); const n = Math.min(4, Math.floor(t / 0.55));
  const pockets: [number, number][] = [[0.26, 0.30], [0.71, 0.31], [0.26, 0.68], [0.71, 0.68]]; const hbW = 960, hbY = 1240;
  const foc = n < 4 ? pockets[Math.min(3, n)] : [0.5, 0.5];
  return <Shot bg="#2a0307" title={<Title l1="One by one" t1={0.24} l2="oxygen's seat" t2={2.46} tone="pink" out={d(37)} />}>
    <Look keys={[[0, 540, 1240, 1.0], [Math.min(t, 2.2), W / 2 + (foc[0] - 0.5) * hbW * 0.5, hbY + (foc[1] - 0.5) * hbW * 0.5, 1.15], [3.0, 540, 1240, 1.05]]} drift={0}><BG k="BG05" zoom={1.2} blur={3} />
      <Pic k={n >= 4 ? "HB05" : "HB01b"} x={W / 2} y={hbY} w={hbW} />
      {n < 4 ? pockets.slice(0, n).map(([px, py], i) => <React.Fragment key={i}><Pic k="MO01" x={W / 2 + (px - 0.5) * hbW} y={hbY + (py - 0.5) * hbW} w={80} rot={30} />
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${W / 2 + (px - 0.5) * hbW}px ${hbY + (py - 0.5) * hbW}px, rgba(255,60,30,0.4), rgba(0,0,0,0) 8%)`, mixBlendMode: "screen" }} /></React.Fragment>) : null}
      {pockets.map(([px, py], i) => i < n ? <Pic key={`o${i}`} k="MO02" x={W / 2 + (px - 0.5) * hbW + lin(t, i * 0.55, i * 0.55 + 1, 0, (px - 0.5) * 900)} y={hbY + (py - 0.5) * hbW + lin(t, i * 0.55, i * 0.55 + 1, 0, (py - 0.5) * 900)} w={90} rot={t * 200} opacity={lin(t, i * 0.55 + 0.6, i * 0.55 + 1.2, 1, 0)} /> : null)}
    </Look></Shot>; };
// 38 80.14 "and it doesn't let go" — the padlock snaps shut
const C38 = () => { const t = useT(); const shut = t > 0.66;
  return <Shot title={<Title l1="And it doesn't" t1={0.06} l2="let go" t2={0.66} tone="pink" out={d(38)} />}>
    <Look keys={[[0, 540, 1240, 1.0], [0.66, 560, 1260, 1.12, easeOut], [1.56, 560, 1260, 1.13]]} jolt={[0.66, 14]} drift={0}><BG k="MM01" />
      <Pic k="HB05" x={330} y={1260} w={420} />
      <div style={{ position: "absolute", left: 330 - 210, top: 1260 - 210, width: 420, height: 420, borderRadius: 210, background: `radial-gradient(circle, rgba(255,50,30,${0.3 + Math.abs(S(t * 4)) * 0.15}), rgba(0,0,0,0) 65%)`, mixBlendMode: "screen" }} />
      <Drop k={shut ? "PL02" : "PL01"} x={780} y={1260} w={270} at={0.0} dur={0.42} /></Look>
    <Whip at={0} /></Shot>; };
// 39 81.70 "Your brain and your heart start running out of oxygen"
const Gauge: React.FC<{ x: number; y: number; at: number; a0: number; a1: number; t0: number; t1: number }> = ({ x, y, at, a0, a1, t0, t1 }) => { const t = useT(); if (t < at) return null;
  const k = 330 / 620; const p = easeOut(clamp((t - at) / 0.25));
  return <div style={{ position: "absolute", left: 0, top: 0, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}><Pic k="GA01" x={x} y={y} w={330} shadow />
    <Pic k="GA02" x={x + (528 - 540) * k} y={y + (1000 - 1050) * k} w={300 * k} fx={0.47} fy={0.89} rot={lin(t, t0, t1, a0, a1, easeIO)} /></div>; };
const C39 = () => { const t = useT(); const dim = clamp((t - 1.5) / 1.0);
  return <Shot title={<Title l1="Brain + heart" t1={0.16} l2="low oxygen" t2={2.12} tone="pink" out={d(39)} />}>
    <Look keys={[[0, 330, 1050, 1.25], [0.75, 330, 1050, 1.25], [1.0, 760, 1050, 1.25], [1.6, 540, 1240, 1.0, easeIO]]} drift={0}><BG k="MM01" />
      <Drop k="BR01" x={330} y={1000} w={420} at={0.0} dur={0.4} /><Drop k="HT01" x={760} y={1010} w={360} at={0.7} dur={0.4} />
      {t > 1.5 ? <><Pic k="BR02" x={330} y={1000} w={420} opacity={dim} /><Pic k="HT02" x={760} y={1010} w={360} opacity={dim} /></> : null}
      <Gauge x={330} y={1540} at={1.2} a0={30} a1={-62} t0={1.5} t1={2.5} /><Gauge x={760} y={1540} at={1.3} a0={30} a1={-62} t0={1.6} t1={2.6} /></Look>
  </Shot>; };
// 40 84.54 "And the scariest part?"
const C40 = () => { const t = useT();
  return <Shot dark={0.7} title={<Title l1="The scariest" t1={0.3} l2="part?" t2={0.66} tone="gold" out={d(40)} />}>
    <Look keys={[[0, 560, 1100, 1.0], [1.48, 500, 900, 1.15]]} drift={0}><BG k="SET01" blur={6} filter="brightness(0.45)" /><Pic k="FM07" x={540} y={1050} w={1250} filter="brightness(0.6)" />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 45% 45%, rgba(255,30,30,${0.12 + Math.abs(S(t * 3)) * 0.12}), rgba(0,0,0,0) 50%)`, mixBlendMode: "screen" }} /></Look>
    <Whip at={0} /></Shot>; };
// 41 86.02 "Your body doesn't panic" — slow, flat pulse line
const C41 = () => { const t = useT(); const pts = Array.from({ length: 80 }).map((_, i) => { const x = 120 + i * 11; const ph = ((x - 120) / 860 + t * 0.35) % 1; const beat = Math.abs(ph - 0.5) < 0.02 ? -60 * S((ph - 0.48) / 0.04 * Math.PI) : 0; return `${x},${1640 + beat}`; }).join(" ");
  return <Shot title={<Title l1="Your body" t1={0.1} l2="doesn't panic" t2={0.86} tone="violet" out={d(41)} />}>
    <Look keys={[[0, 540, 1100, 1.0], [1.18, 540, 1100, 1.05]]} drift={0}><BG k="SET01" blur={5} /><Pic k="FM07" x={540} y={1050} w={1250} sy={1 + S(t * 1.6) * 0.006} /></Look>
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, filter: "drop-shadow(0 0 8px rgba(120,255,160,0.7))" }}><polyline points={pts} stroke="#8CFFAE" strokeWidth={6} fill="none" /></svg>
  </Shot>; };
// 42 87.20 "You don't gasp. You don't feel like you're choking." — lungs (no gasp), alarm clock (no alarm)
const C42 = () => (
  <Shot title={<Title l1="No gasping" t1={0.78} l2="no choking" t2={2.46} tone="violet" out={d(42)} />}>
    <Look keys={[[0, 330, 1200, 1.3], [1.4, 330, 1200, 1.3], [1.7, 760, 1200, 1.3], [2.7, 540, 1260, 1.0, easeIO]]} drift={0}><BG k="MM01" />
      <Drop k="LU01" x={330} y={1180} w={400} at={0.1} dur={0.42} /><Cross x={330} y={1560} size={100} at={0.82} />
      <Drop k="AL01" x={770} y={1180} w={300} at={1.5} dur={0.42} /><Cross x={770} y={1560} size={100} at={2.48} /></Look>
  </Shot>);
// 43 90.46 "You just feel heavy. Sleepy. A slight headache."
const C43 = () => { const t = useT(); const heavy = clamp((t - 0.64) / 0.4);
  return <Shot dark={0.7} style={{ filter: `saturate(${lin(t, 1.78, 3.9, 1, 0.55)}) brightness(${lin(t, 1.78, 2.4, 1, 0.82)})` }}
    title={t < 1.78 ? <Title l1="Heavy" t1={0.62} out={1.9} /> : <Title l1="Heavy · sleepy" t1={1.78} l2="headache" t2={3.08} tone="violet" out={d(43)} />}>
    <Look keys={[[0, 560, 1050, 1.1], [3.0, 500, 860, 1.25], [3.3, 480, 820, 1.4, easeOut]]} drift={0}><BG k="SET01" blur={6} />
      <Pic k="FM07" x={540} y={1050} w={1250} /><AbsoluteFill style={{ opacity: heavy }}><Pic k="FM08" x={540} y={1050} w={1250} /></AbsoluteFill>
      <Ring x={400} y={640} rx={lin(t, 3.1, 3.9, 60, 150)} at={3.1} width={10} /></Look>
  </Shot>; };
// 44 94.40 "And the sleep gets deeper."
const C44 = () => { const t = useT();
  return <Shot dark={0.75} style={{ filter: `brightness(${lin(t, 0, 1.8, 0.85, 0.55)})` }} title={<Title l1="The sleep" t1={0.12} l2="gets deeper" t2={0.96} tone="violet" out={d(44)} />}>
    <Look keys={[[0, 540, 1240, 1.3], [1.8, 540, 1240, 1.0, easeIO]]} drift={0}><Room pale morning ag="AG02" fam="FM03" glow={0} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(120,120,140,${lin(t, 0, 1.8, 0.1, 0.4)}), rgba(0,0,0,0) 80%)` }} /></Look>
  </Shot>; };
// 45 96.20 "Even if you do wake up"
const C45 = () => { const t = useT();
  return <Shot bg="#0a0507" title={<Title l1="Even if" t1={0.12} l2="you wake up" t2={0.74} tone="cyan" out={d(45)} />}><BG k="SET01" blur={10} filter="brightness(0.5)" />
    <Look keys={[[0, 540, 1150, 1.0], [1.46, 540, 1150, 1.12]]} drift={0}><Pic k="EY01" x={540} y={1150} w={1500} blur={lin(t, 0, 0.8, 6, 0)} /></Look>
    <AbsoluteFill style={{ background: `linear-gradient(rgba(0,0,0,${lin(t, 0, 0.8, 0.9, 0.3)}) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 60%, rgba(0,0,0,${lin(t, 0, 0.8, 0.9, 0.3)}) 100%)` }} />
  </Shot>; };
// 46 97.66 "your body may already be too weak to reach the door" — travel bed -> door, the hand falls short
const C46 = () => { const t = useT(); const reach = lin(t, 0.3, 1.9, 0, 1, easeOut), droop = lin(t, 2.2, 2.9, 0, 1, easeIO);
  return <Shot dark={0.65} title={<Title l1="Too weak to reach" t1={1.42} l2="the door" t2={2.32} tone="pink" out={d(46)} />}>
    <Look ww={WW} keys={[[0, 600, 1240, 1.15], [2.4, 2520, 1150, 1.15, easeIO]]} drift={0}><div style={{ filter: `blur(${lin(t, 0.5, 2.4, 0, 4)}px) brightness(0.75) saturate(0.8)` }}><WideRoom ag="AG02" /></div></Look>
    <Pic k="HA01" x={lin(reach, 0, 1, -200, 330)} y={1560 + droop * 120} w={900} rot={droop * 14} filter="brightness(0.9)" />
  </Shot>; };
// 47 100.66 "And this isn't one family's story."
const C47 = () => { const t = useT();
  return <Shot title={<Title l1="Not just" t1={0.4} l2="one family" t2={1.02} tone="pink" out={d(47)} />}>
    <Look keys={[[0, 540, 1300, 1.6], [2.28, 540, 1240, 1.0, easeOut]]} drift={0}><BG k="SET05" />
      {Array.from({ length: 30 }).map((_, i) => { const on = t > 0.2 + i * 0.06; return on ? <div key={i} style={{ position: "absolute", left: 60 + ((i * 137) % 960), top: 860 + ((i * 89) % 900), width: 26, height: 26, borderRadius: 13,
        background: "radial-gradient(circle, rgba(255,150,60,0.95), rgba(255,120,40,0))", opacity: 0.6 + S(t * 6 + i) * 0.3 }} /> : null; })}</Look>
  </Shot>; };
// 48 102.94 "Every winter, the news reports the same thing again and again." — real headlines with their sources
const C48 = () => (
  <Shot title={<Title l1="Every winter" t1={0.1} l2="again & again" t2={2.42} tone="pink" out={d(48)} />}>
    <Look keys={[[0, 540, 900, 1.2], [1.0, 540, 1000, 1.15], [2.6, 540, 1240, 1.0, easeIO]]} drift={0}><BG k="MM02" />
      <SrcCard x={500} y={820} w={860} at={0.3} head={"Four of a family die after inhaling 'angithi' smoke in Delhi"} source="Lokmat Times" size={42} rot={-2.5} />
      <SrcCard x={580} y={1200} w={860} at={1.1} head={"Six die after inhaling toxic fumes from coal braziers in two separate incidents in Delhi"} source="Deccan Herald" size={42} rot={2} />
      <SrcCard x={510} y={1590} w={860} at={1.9} head={"Amid biting cold, 6 die from suffocation due to angithis in closed rooms"} source="The Statesman" size={42} rot={-1.5} /></Look>
  </Shot>);
// 49 106.92 "A heater, or a coal pot. A closed room."
const C49 = () => (
  <Shot title={<Title l1="Heater · coal pot" t1={0.94} l2="closed room" t2={1.8} tone="pink" out={d(49)} />}>
    <Look keys={[[0, 300, 1050, 1.25], [0.85, 300, 1050, 1.25], [1.1, 780, 1050, 1.25], [1.7, 540, 1300, 1.0, easeIO]]} drift={0}><BG k="MM01" />
      <Drop k="HE01" x={300} y={1050} w={360} at={0.04} dur={0.4} /><Drop k="AG01" x={780} y={1050} w={330} at={0.88} dur={0.4} />
      <Drop k="RM01" x={540} y={1500} w={440} at={1.75} dur={0.42} /></Look>
  </Shot>);
// 50 109.74 "A family that never wakes up."
const C50 = () => { const t = useT();
  return <Shot dark={0.72} style={{ filter: `brightness(${lin(t, 0, 2.2, 0.85, 0.45)})` }} title={<Title l1="A family that" t1={0.12} l2="never wakes up" t2={0.84} tone="pink" size2={130} out={d(50)} />}>
    <Look keys={[[0, 540, 1200, 1.15], [2.2, 540, 1240, 1.0]]} drift={0}><Room morning pale ag="AG03" glow={0} /></Look>
  </Shot>; };
// 51 111.94 "So here's what to remember." — tilt into emerald; the fix starts
const C51 = () => (
  <Shot title={<Title l1="So remember" t1={0.2} l2="this" t2={0.78} tone="lime" out={d(51)} />}>
    <Look keys={[[0, 540, 400, 1.1], [0.45, 540, 1240, 1.0, easeIO]]} drift={0}><BG k="MM03" />
      <SrcCard x={540} y={1300} w={880} at={0.35} kicker="What to remember" head={"1. Nothing burning at night\n2. Feel unwell? Fresh air, now"} size={46} rot={-1.5} /></Look>
  </Shot>);
// 52 113.50 "Never sleep with anything burning in a closed room."
const C52 = () => { const t = useT();
  return <Shot title={<Title l1="Never sleep" t1={0.1} l2="with fire inside" t2={1.26} tone="lime" size2={130} out={d(52)} />}>
    <Look keys={[[0, 540, 1240, 1.0], [1.1, 540, 1240, 1.0], [1.4, 540, 1300, 1.2, easeOut], [2.68, 540, 1300, 1.22]]} drift={0}><BG k="MM03" />
      <Drop k="AG01" x={540} y={1220} w={520} at={0.1} dur={0.42} />{GLOW(540, 1220, 0.25 + S(t * 7) * 0.05, 18)}
      <Cross x={540} y={1610} size={110} at={1.3} /></Look>
  </Shot>; };
// 53 116.18 "Put it out and take it"
const C53 = () => { const t = useT();
  return <Shot title={<Title l1="Put it" t1={0.08} l2="out" t2={0.62} tone="lime" out={d(53)} />}>
    <Look keys={[[0, 540, 1240, 1.0], [0.62, 540, 1100, 1.12, easeOut], [1.42, 540, 1050, 1.15]]} drift={0}><BG k="WL03" /><Pic k="AG04" x={540} y={1250} w={950} />
      <Pic k="FX11" x={540} y={lin(t, 0, 1.4, 850, 660)} w={lin(t, 0, 1.4, 500, 850)} opacity={0.75} /></Look>
  </Shot>; };
// 54 117.60 "outside before bed"
const C54 = () => { const t = useT();
  return <Shot title={<Title l1="Take it" t1={-1} l2="outside" t2={0.04} tone="lime" out={d(54)} />}>
    <Look keys={[[0, 480, 1300, 1.05], [1.46, 700, 1300, 1.1]]} drift={0}><BG k="SET06" /><Pic k="AG05" x={lin(t, 0, 1.46, 380, 760)} y={1450 - Math.abs(S(t * 8)) * 12} w={640} />
      <Tick x={lin(t, 0, 1.46, 380, 760) - 20} y={1810} size={110} at={0.8} /></Look>
  </Shot>; };
// 55 119.06 "If anyone gets a headache, feels dizzy or starts vomiting"
const C55 = () => (
  <Shot title={<Title l1="Watch for" t1={0.1} l2="these signs" t2={0.8} tone="gold" out={d(55)} />}>
    <Look keys={[[0, 330, 940, 1.2], [1.4, 330, 940, 1.2], [1.6, 760, 1180, 1.2], [2.3, 760, 1180, 1.2], [2.5, 420, 1480, 1.2], [3.28, 540, 1240, 1.0]]} drift={0}><BG k="MM03" />
      <Note x={330} y={940} w={380} at={0.8} text="HEADACHE" rot={-6} /><Note x={760} y={1180} w={380} at={1.56} text="DIZZY" rot={5} /><Note x={420} y={1480} w={380} at={2.5} text="VOMITING" rot={-3} /></Look>
  </Shot>);
// 56 122.34 "don't wait"
const C56 = () => { const t = useT(); const red = clamp((t - 0.2) / 0.2);
  return <Shot title={<Title l1="Don't" t1={0.04} l2="wait" t2={0.26} tone="pink" out={d(56)} />}>
    <Look keys={[[0, 540, 1240, 1.0], [0.9, 540, 1240, 1.05]]} jolt={[0.26, 14]} drift={0}><BG k="MM03" />
      <Note x={330} y={940} w={380} at={-1} text="HEADACHE" rot={-6} red={red} /><Note x={760} y={1150} w={380} at={-1} text="DIZZY" rot={5} red={red} /><Note x={420} y={1480} w={380} at={-1} text="VOMITING" rot={-3} red={red} />
      <Pic k="AL01" x={830} y={1590} w={280} rot={S(t * 60) * 4} /><ClockHands x={830} y={1590 + 0.1 * 398} r={104} h0={3} h1={3 + t * 2.5} t0={0} t1={0.9} /></Look>
  </Shot>; };
// 57 123.24 "Open the doors and get everyone into fresh air."
const C57 = () => { const t = useT(); const open = t > 0.42; const out = t > 1.5;
  return <Shot title={<Title l1="Open the doors" t1={0.1} l2="fresh air" t2={1.74} tone="lime" out={d(57)} />}>
    {!out ? <Look keys={[[0, 540, 1240, 1.0], [1.5, 540, 1000, 1.25, easeIn]]} drift={0}><BG k="SET04" />
      {!open ? <Pic k="FM11" x={560} y={1000} w={700} /> : <><AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(255,240,200,${lin(t, 0.42, 1.5, 0.2, 0.9)}), rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} />
        <Pic k="PR05" x={lin(t, 0.42, 0.9, 540, 360, easeOut)} y={1000} w={700} /><Pic k="FX12" x={540} y={900} w={lin(t, 0.42, 1.5, 600, 1400)} opacity={0.85} blend="screen" /></>}</Look>
      : <Look keys={[[1.5, 540, 1240, 1.12], [2.76, 540, 1240, 1.0, easeOut]]} drift={0}><BG k="SET07" /><Pic k="FM10" x={540} y={1650} w={980} /></Look>}
    <Flash at={1.5} dur={0.2} color="#fff8e0" max={0.7} />
  </Shot>; };
// 58 126.00 "And send this to your family." — the phone on the walnut desk
const C58 = () => { const t = useT(); const msg = "Never sleep with a coal pot or heater in a closed room ❤️"; const n = Math.floor(clamp((t - 0.3) / 1.1) * msg.length); const up = easeOut(clamp(t / 0.4));
  return <Shot title={<Title l1="Send this" t1={0.06} l2="to your family" t2={0.84} tone="lime" size2={136} out={d(58)} />}>
    <Look keys={[[0, 540, 1300, 1.0], [0.4, 540, 1300, 1.0], [0.9, 540, 1240, 1.1, easeOut], [1.62, 540, 1240, 1.12]]} drift={0}><BG k="MM02" />
      <div style={{ position: "absolute", left: 0, top: (1 - up) * 800 }}>
        <Pic k="PR08" x={540} y={1300} w={1150} />
        <div style={{ position: "absolute", left: 540 - 1150 * 0.22, top: 1300 - 1150 * 0.43, width: 1150 * 0.44, height: 1150 * 0.6, background: "#0c1320", borderRadius: 30, overflow: "hidden", padding: 30, boxSizing: "border-box" }}>
          <div style={{ fontFamily: "sans-serif", color: "#9fb3c8", fontSize: 40, marginBottom: 24 }}>👨‍👩‍👧‍👦 Family</div>
          <div style={{ background: "#1f6f4a", color: "#fff", fontFamily: "sans-serif", fontSize: 46, padding: 26, borderRadius: 24, marginLeft: 10 }}>{msg.slice(0, n)}<span style={{ opacity: S(t * 12) > 0 ? 1 : 0 }}>|</span></div>
        </div></div></Look>
  </Shot>; };
// 59 127.62 "One message could keep someone you love waking up tomorrow."
const C59 = () => { const t = useT();
  return <Shot warm={lin(t, 0, 3, 0.05, 0.2)} title={<Title l1="One message" t1={0.2} l2="can save them" t2={1.5} tone="lime" out={3.2} />}>
    <Look keys={[[0, 540, 1300, 1.12], [3.68, 540, 1240, 1.0]]} drift={0}><BG k="SET07" /><Pic k="FM10" x={540} y={1650} w={980} /></Look>
    <AbsoluteFill style={{ background: "#000", opacity: lin(t, 3.1, 3.68, 0, 1) }} />
  </Shot>; };

export const SHOTS = [C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20, C21, C22, C23, C24, C25, C26, C27, C28, C29, C30,
  C31, C32, C33, C34, C35, C36, C37, C38, C39, C40, C41, C42, C43, C44, C45, C46, C47, C48, C49, C50, C51, C52, C53, C54, C55, C56, C57, C58, C59];
export { W, H };
