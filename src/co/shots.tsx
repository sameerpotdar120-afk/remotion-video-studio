// The Silent Killer in the Room: 60 shots on the creator's VO at 1.10x (times = seconds in the VO).
import React from "react";
import { AbsoluteFill } from "remotion";
import { BG, Cam, Card, clamp, Drift, easeIn, easeIO, easeOut, Finish, Flash, Flip, Fly, H, Headline, lin, Pic, PopWords, Rise, S, shake, useT, W, Whip, ZoomBlur, backOut } from "./kit";

// ---------- the bedroom diorama (reused 8 times) ----------
const Room: React.FC<{ morning?: boolean; pale?: boolean; ag?: string; co?: number; bulb?: "on" | "off" | null; fam?: string; glow?: number }> =
  ({ morning = false, pale = false, ag = "AG01", co = 0, bulb = null, fam, glow = 1 }) => {
    const t = useT();
    const famK = fam ?? (pale ? "FM03" : morning ? "FM02" : "FM01");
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

// 1 0.00 "You think the warmest room in your house is the safest"
const C1 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 3.1, 1.0, 1.08)} oy={1300}><Room /></Cam>
    <Headline small={["The warmest room", 0.4]} big={["in your house", 1.3]} /><Finish warm={0.1} /></AbsoluteFill>; };
// 2 3.10 "but in 2024, one coal pot killed a family of four before morning"
const C2 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 4.78, 1.15, 1.75, easeIO)} ox={540} oy={1690}><Room />
    <Rise x={545} y={1580} n={10} seed={2} rate={0.35} height={700} opacity={lin(t, 1.5, 3, 0, 1)} /></Cam>
    <Headline small={["One coal pot", 1.5]} big={["killed a family of four", 2.4]} /><Finish warm={0.12} /></AbsoluteFill>; };
// 3 7.88 "Delhi,"
const C3 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.08, 1.05, 1.15)} y={lin(t, 0, 1.08, 0, -60)}><BG k="SET02" /></Cam>
    <Headline small={["Delhi", 0.1]} /><Finish /></AbsoluteFill>; };
// 4 8.96 "January 2024,"
const C4 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.74, 1.0, 1.05)}><BG k="WL02" />
    <Flip text="14 JANUARY 2024" x={70} y={560} at={0.05} size={86} hi={[3, 4, 5, 6, 7, 8, 9]} />
    <Card k="PR10" x={560} y={1150} w={720} at={0.4} text="Family of four found dead" sub="Room locked from inside · coal angithi" rot={-4} /></Cam>
    <Finish /></AbsoluteFill>; };
// 5 10.70 "the middle of a bitter cold wave"
const C5 = () => { const t = useT(); const temp = lin(t, 0.2, 1.8, 0.5, 0.15, easeOut);
  return <AbsoluteFill><Cam z={lin(t, 0, 2.26, 1.02, 1.1)}><BG k="SET03" />
    <div style={{ position: "absolute", left: 760, top: 520 }}><Pic k="PR02" x={110} y={420} w={220} />
      <div style={{ position: "absolute", left: 104, top: 420 + 230 - 520 * temp, width: 12, height: 520 * temp, background: "#d21b1b", borderRadius: 6 }} /></div>
    <Pic k="FX13" x={lin(t, 0, 2.2, 300, 520)} y={1000} w={520} opacity={0.6} /></Cam>
    <Headline small={["A bitter", 0.2]} big={["cold wave", 0.7]} color="cyan" /><Finish /></AbsoluteFill>; };
// 6 12.96 "A husband, his wife, and their two young sons"
const C6 = () => { const t = useT(); const k = t < 0.72 ? "FM04" : t < 1.24 ? "FM05" : "FM06";
  return <AbsoluteFill><Cam z={lin(t, 0, 1.24, 1.0, 1.04)}><BG k="WL01" />
    <Pic k={k} x={540} y={980} w={1150} /></Cam>
    <Headline small={[t < 0.72 ? "A husband" : t < 1.24 ? "His wife" : "Two young sons", 0]} /><Finish warm={0.06} /></AbsoluteFill>; };
// 7 14.20 "lock their door from the inside"
const C7 = () => { const t = useT(); const turn = lin(t, 0.6, 1.4, 0, 1, easeIO);
  return <AbsoluteFill><Cam z={lin(t, 0, 3.0, 1.0, 1.12)} oy={900}><BG k="SET04" />
    <Pic k="FM11" x={lin(turn, 0, 1, 620, 540)} y={1000} w={700} rot={turn * -6} /></Cam>
    {t > 1.4 && t < 1.6 ? <Flash at={1.4} dur={0.12} max={0.15} /> : null}
    <Headline small={["Locked", 0.3]} big={["from the inside", 0.8]} /><Finish /></AbsoluteFill>; };
// 8 17.20 "pull up their quilts"
const C8 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.12, 1.0, 1.05)}><BG k="SET01" />
    <Pic k="FM09" x={540} y={1250} w={1000} sy={1 + S(t * 6) * 0.004} /></Cam><Finish warm={0.1} /></AbsoluteFill>; };
// 9 18.32 "and go to sleep" — light off
const C9 = () => { const t = useT(); const off = t > 0.5;
  return <AbsoluteFill><Cam z={1.03}><Room bulb={off ? "off" : "on"} /></Cam>
    <AbsoluteFill style={{ background: "#000", opacity: off ? 0.25 : 0 }} />
    <Headline small={["Goes to sleep", 0.1]} /><Finish warm={off ? 0.12 : 0.04} /></AbsoluteFill>; };
// 10 19.54 "Next to the bed, a small clay pot of burning coal"
const C10 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 3.3, 1.1, 2.0, easeIO)} ox={540} oy={1690}><Room /></Cam>
    <Headline small={["Next to the bed", 0.2]} big={["burning coal", 1.4]} /><Finish warm={0.14} /></AbsoluteFill>; };
// 11 22.84 "An angithi"
const C11 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 0.98, 1.0, 1.06)}><BG k="WL03" />
    <Pic k="AG01" x={540} y={1150} w={900} />
    <Pic k="FX10" x={540} y={620} w={600} opacity={0.6} /></Cam>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(255,120,40,0.25), rgba(0,0,0,0) 55%)", mixBlendMode: "screen" }} />
    <Headline small={["An", 0]} big={["angithi", 0.1]} /><Finish /></AbsoluteFill>; };
// 12 23.82 "the same thing millions of Indian homes use every winter"
const C12 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 3.62, 1.2, 1.0, easeOut)}><BG k="SET05" />
    {Array.from({ length: 24 }).map((_, i) => { const on = t > 0.2 + i * 0.1; return on ? <div key={i} style={{ position: "absolute", left: 80 + ((i * 137) % 920), top: 900 + ((i * 89) % 760), width: 22, height: 22, borderRadius: 11,
      background: "radial-gradient(circle, rgba(255,150,60,0.95), rgba(255,120,40,0))", opacity: 0.9 }} /> : null; })}</Cam>
    <Headline small={["Millions", 0.3]} big={["of Indian homes", 0.9]} /><Finish /></AbsoluteFill>; };
// 13 27.44 "The next morning"
const C13 = () => { const t = useT(); const m = lin(t, 0, 0.9, 0, 1);
  return <AbsoluteFill><Cam z={1.03}><Room ag="AG03" morning glow={0} /></Cam>
    <AbsoluteFill style={{ opacity: 1 - m }}><Cam z={1.03}><Room /></Cam></AbsoluteFill>
    <Headline small={["Next morning", 0.1]} /><Finish /></AbsoluteFill>; };
// 14 28.56 "nobody opens the door"
const C14 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.44, 1.0, 1.05)}><BG k="SET06" /></Cam>
    <Headline small={["Next morning", -1]} big={["nobody opens the door", 0.2]} /><Finish /></AbsoluteFill>; };
// 15 30.00 "From outside, everything looks normal"
const C15 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 2.6, 1.05, 1.18)}><BG k="SET06" /></Cam>
    {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: lin(t, 0, 2.6, -80 - i * 90, 1100 - i * 90), top: 300 + i * 40 + S(t * 6 + i) * 10, fontSize: 40, color: "#1a1a22" }}>⌒</div>)}
    <Headline small={["Everything", 0.2]} big={["looks normal", 0.8]} color="cyan" /><Finish /></AbsoluteFill>; };
// 16 32.60 "The police break in"
const C16 = () => { const t = useT(); const [sx, sy] = shake(t, t > 0.4 ? lin(t, 0.4, 1.0, 20, 0) : 0);
  return <AbsoluteFill><Cam x={sx} y={sy} z={1.05}><BG k="SET04" blur={2} />
    <Pic k="PR04" x={540} y={1000} w={1050} sx={t > 0.4 ? 0.98 : 1} /></Cam><Whip />
    <Flash at={0.4} dur={0.1} max={0.25} />
    <Headline small={["Police", 0.05]} big={["broke in", 0.35]} /><Finish /></AbsoluteFill>; };
// 17 33.92 "All four are unconscious"
const C17 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 2.04, 1.0, 1.08)} oy={1200}><Room morning pale ag="AG03" glow={0} /></Cam>
    <Headline small={["All four", 0.2]} big={["unconscious", 0.7]} /><Finish vignette={0.65} /></AbsoluteFill>; };
// 18 35.96 "None of them survive"
const C18 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.54, 1.0, 1.1)}><BG k="WL01" filter="brightness(0.8)" />
    <Pic k="PR01" x={540} y={1150} w={980} /></Cam>
    <Headline small={["None of them", 0.1]} big={["survived", 0.6]} /><Finish vignette={0.7} /></AbsoluteFill>; };
// 19 37.50 "No fire, no smoke, no sound"
const C19 = () => <AbsoluteFill style={{ background: "#050505" }}><PopWords words={[["No fire", 0], ["No smoke", 0.92], ["No sound", 1.88]]} y={700} /><Finish vignette={0.3} /></AbsoluteFill>;
// 20 40.44 "So what killed them?"
const C20 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.88, 1.0, 1.15)}><BG k="WL03" />
    <Pic k="AG02" x={540} y={1250} w={900} />
    <Rise x={540} y={1080} n={8} seed={20} rate={0.3} height={700} /></Cam>
    <Headline small={["So what", 0.1]} big={["killed them?", 0.5]} /><Finish /></AbsoluteFill>; };
// 21 42.32 "When coal burns"
const C21 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.1, 1.0, 1.1)}><BG k="CO01" /><Drift k="FX01" n={4} seed={21} vx={20} vy={-120} size={400} opacity={0.5} blur={false} /></Cam>
    <Headline small={["When coal burns", 0.05]} /><Finish warm={0.1} /></AbsoluteFill>; };
// 22 43.42 "it gives off a gas called carbon monoxide"
const C22 = () => { const t = useT(); const up = easeOut(clamp((t - 0.6) / 1.0));
  return <AbsoluteFill><Cam z={1.08}><BG k="CO01" blur={2} />
    <Pic k="CO03" x={540} y={lin(up, 0, 1, 1500, 900)} w={lin(up, 0, 1, 250, 620)} rot={t * 50} opacity={clamp(up * 3)} />
    <Rise x={540} y={1500} n={10} seed={22} rate={0.5} height={1100} /></Cam>
    <Headline small={["A gas called", 0.3]} big={["carbon monoxide", 1.4]} /><Finish warm={0.08} /></AbsoluteFill>; };
// 23 45.90 "You can't see it, you can't smell it"
const C23 = () => { const t = useT(); const vis = 0.25 + 0.75 * Math.abs(S(t * 3));
  return <AbsoluteFill><Cam z={lin(t, 0, 2.2, 1.05, 1.12)}><BG k="CO02" />
    <Rise x={540} y={1550} n={14} seed={23} rate={0.4} height={1200} opacity={vis} /></Cam>
    <Headline small={["You can't see it", 0.05]} big={["can't smell it", 1.0]} color="cyan" /><Finish /></AbsoluteFill>; };
// 24 48.10 "That's why doctors call it the silent killer"
const C24 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 2.54, 1.0, 1.1)}><BG k="WL04" />
    <Pic k="CO03" x={540} y={1050} w={780} rot={S(t * 0.8) * 20 + t * 15} /></Cam>
    <Headline small={["The silent", 0.6]} big={["killer", 1.3]} /><Finish /></AbsoluteFill>; };
// 25 50.64 "And here's the trap"
const C25 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.34, 1.08, 1.15)}><Room /></Cam><Whip />
    <Headline small={["Here's the", 0.2]} big={["trap", 0.6]} /><Finish warm={0.12} /></AbsoluteFill>; };
// 26 51.98 "Once the flames die down and the smoke is gone"
const C26 = () => { const t = useT(); const k = clamp((t - 0.6) / 1.2);
  return <AbsoluteFill><Cam z={lin(t, 0, 2.5, 1.0, 1.08)}><BG k="WL03" />
    <Pic k="AG02" x={540} y={1150} w={900} />
    <AbsoluteFill style={{ opacity: 1 - k }}><Pic k="AG01" x={540} y={1150} w={900} /><Pic k="FX10" x={540} y={620} w={600} opacity={0.6} /></AbsoluteFill></Cam>
    <Headline small={["Smoke", 1.2]} big={["gone", 1.7]} /><Finish /></AbsoluteFill>; };
// 27 54.48 "the coal keeps glowing red"
const C27 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.92, 1.0, 1.1)}><BG k="CO02" filter={`brightness(${0.95 + S(t * 5) * 0.08})`} /></Cam>
    <Headline small={["Still", 0.1]} big={["glowing red", 0.5]} /><Finish warm={0.15} /></AbsoluteFill>; };
// 28 56.40 "and it keeps making the gas"
const C28 = () => { const t = useT();
  return <AbsoluteFill><Cam z={1.1}><BG k="CO02" /><Rise x={540} y={1650} n={26} seed={28} rate={0.6} spread={900} height={1500} size={80} /></Cam>
    <Headline small={["Still glowing", -1]} big={["still making gas", 0.3]} /><Finish warm={0.12} /></AbsoluteFill>; };
// 29 57.86 "In a closed room"
const C29 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.68, 1.0, 1.04)}><Room ag="AG02" co={lin(t, 0, 1.68, 0.2, 0.5)} /></Cam>
    <Headline small={["In a closed room", 0.1]} /><Finish warm={0.1} /></AbsoluteFill>; };
// 30 59.54 "there's nowhere for it to go"
const C30 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.7, 1.04, 1.1)}><Room ag="AG02" co={lin(t, 0, 1.7, 0.5, 1)} /></Cam>
    <Headline small={["It fills", 0.2]} big={["the room", 0.6]} /><Finish warm={0.08} /></AbsoluteFill>; };
// 31 61.24 "So with every breath, it goes in"
const C31 = () => { const t = useT();
  const nose = { x: 470, y: 760 };
  return <AbsoluteFill><Cam z={lin(t, 0, 2.54, 1.0, 1.35)} ox={nose.x} oy={nose.y}><BG k="SET01" blur={5} />
    <Pic k="FM07" x={540} y={1050} w={1250} sy={1 + S(t * 2.2) * 0.006} />
    {Array.from({ length: 10 }).map((_, i) => { const p = (t * 0.5 + i / 10) % 1; return <Pic key={i} k="MO01" x={lin(p, 0, 1, 1150, nose.x + 30)} y={lin(p, 0, 1, 500 + (i % 5) * 120, nose.y)} w={lin(p, 0, 1, 90, 30)} rot={t * 120 + i * 30} opacity={clamp(p * 5) * clamp((1 - p) * 6)} />; })}</Cam>
    <Headline small={["With each", 0.1]} big={["breath", 0.5]} /><Finish warm={0.08} /></AbsoluteFill>; };
// 32 63.78 "Through the nose" — NS01 → MN03 zoom
const C32 = () => { const t = useT(); const first = t < 0.5;
  return <AbsoluteFill style={{ background: "#120507" }}>
    <ZoomBlur amt={first ? lin(t, 0.25, 0.5, 0, 1) : lin(t, 0.5, 1.0, 0.6, 1.4)}>
      {first ? <Pic k="NS01" x={W / 2} y={H / 2} w={1900 * lin(t, 0, 0.5, 1, 3.4, easeIn)} fx={0.68} fy={0.61} />
        : <><Pic k="MN03" x={W / 2} y={H / 2} w={1500 * lin(t, 0.5, 1.0, 1, 6.5, easeIn)} fx={0.45} fy={0.57} />
          <AbsoluteFill style={{ background: `radial-gradient(circle, rgba(40,4,8,${lin(t, 0.7, 1.0, 0, 1)}) ${lin(t, 0.7, 1.0, 0, 60)}%, rgba(0,0,0,0) 80%)` }} /></>}
    </ZoomBlur>
    <Pic k="MO03" x={lin(t, 0, 1, 200, 540)} y={lin(t, 0, 1, 700, 960)} w={240} opacity={0.85} rot={-20} />
    <Headline small={["Through", 0]} big={["the nose", 0.15]} /><Finish /></AbsoluteFill>; };
// 33 64.78 "down into the lungs"
const C33 = () => { const t = useT(); const lungs = t > 0.6;
  return <AbsoluteFill style={{ background: "#2a0508" }}><ZoomBlur amt={0.7}>
    {!lungs ? <><BG k="BG02" zoom={lin(t, 0, 0.6, 1.1, 2.0, easeIn)} /><Pic k="LG01" x={W / 2} y={H / 2 + 80} w={lin(t, 0, 0.6, 300, 2600, easeIn)} fy={0.35} opacity={0.9} /></>
      : <><BG k="BG03" zoom={lin(t, 0.6, 1.36, 1.05, 1.5)} /><Pic k="LG02" x={W / 2} y={H / 2} w={lin(t, 0.6, 1.36, 500, 2200, easeIn)} /></>}
  </ZoomBlur><Fly k="MO01" n={9} speed={1.3} seed={33} size={70} />
    <Headline small={["Down into", 0]} big={["the lungs", 0.1]} /><Finish /></AbsoluteFill>; };
// 34 66.14 "and straight into the blood"
const C34 = () => { const t = useT(); const blood = t > 0.5;
  return <AbsoluteFill style={{ background: "#3a0710" }}><ZoomBlur amt={0.5}>
    {!blood ? <><BG k="BG03" zoom={1.5} /><Pic k="LG03" x={W / 2} y={H / 2} w={lin(t, 0, 0.5, 900, 5200, easeIn)} opacity={0.9} /></>
      : <><BG k="BG04" zoom={lin(t, 0.5, 1.92, 1.1, 1.5)} /><Fly k={["RB01", "RB02", "RB03"]} n={14} speed={0.9} seed={34} size={150} /></>}
  </ZoomBlur><Flash at={0.5} dur={0.12} color="#ff6070" max={0.35} />
    <Headline small={["Straight", 0.1]} big={["into the blood", 0.3]} /><Finish /></AbsoluteFill>; };
// 35 68.06 "Your blood carries oxygen using a protein called haemoglobin"
const C35 = () => { const t = useT(); const hb = t > 0.9; const dock = clamp((t - 1.5) / 1.3);
  const pockets: [number, number][] = [[0.26, 0.30], [0.71, 0.31], [0.26, 0.68], [0.71, 0.68]]; const hbW = lin(t, 0.9, 3.4, 900, 1040, easeOut), hbY = H / 2 + 80;
  return <AbsoluteFill style={{ background: "#2c0409" }}>
    {!hb ? <ZoomBlur amt={0.4}><BG k="BG04" zoom={1.4} /><Drift k={["RB01", "RB03", "RB02"]} n={9} seed={35} vx={-420} vy={40} size={260} />
      <Pic k="RB05" x={W / 2} y={H / 2} w={lin(t, 0, 0.9, 700, 4200, easeIn)} opacity={1 - clamp((t - 0.75) / 0.15)} /></ZoomBlur>
      : <><BG k="BG05" zoom={1.2} blur={2} /><Drift k={["RB02", "RB01"]} n={5} seed={36} vx={-80} size={200} opacity={0.55} />
        <Pic k={t < 2.9 ? "HB01" : "HB01b"} x={W / 2} y={hbY + S(t * 1.5) * 10} w={hbW} rot={S(t * 0.8) * 3} />
        {t < 2.9 ? pockets.map(([px, py], i) => { const k = easeIO(clamp(dock * 1.15 - i * 0.05)); return <Pic key={i} k="MO02" x={lin(k, 0, 1, -200 + i * 450, W / 2 + (px - 0.5) * hbW)} y={lin(k, 0, 1, i < 2 ? 400 : 1700, hbY + (py - 0.5) * hbW)} w={lin(k, 0, 1, 160, 70)} rot={t * 140 + i * 60} />; }) : null}
        <Flash at={2.9} dur={0.25} color="#7ff5ff" max={0.22} /></>}
    {t < 2.8 ? <Headline small={["Your blood carries", 0.1]} big={["oxygen", 0.9]} color="cyan" /> : <Headline small={["A protein called", 2.8]} big={["haemoglobin", 2.95]} color="cyan" />}
    <Finish /></AbsoluteFill>; };
// 36–37 71.52 "carbon monoxide grabs haemoglobin more than 200 times more strongly"
const C36 = () => { const t = useT(); const hit = 2.3; const locked = t > hit;
  const pk = { x: W / 2, y: H / 2 + 40 }, pw = 1250, iron = { x: pk.x + (0.47 - 0.5) * pw, y: pk.y };
  const coP = easeIn(clamp((t - 0.6) / (hit - 0.6))); const [sx, sy] = shake(t, locked ? lin(t, hit, hit + 0.6, 22, 0) : 0);
  return <AbsoluteFill style={{ background: "#2a0307" }}>
    <Cam x={sx} y={sy} z={lin(t, 0, 5.6, 1.0, 1.12)} ox={iron.x} oy={iron.y}><BG k="BG05" zoom={1.3} blur={4} />
      <Drift k="MO02" n={5} seed={37} vx={40} size={90} opacity={0.5} />
      <Pic k={locked ? "HB04" : "HB03"} x={pk.x} y={pk.y} w={pw} />
      {!locked && t > 0.6 ? <Pic k={coP < 0.7 ? "MO03" : "MO01"} x={lin(coP, 0, 1, -250, iron.x)} y={lin(coP, 0, 1, 300, iron.y - 60)} w={lin(coP, 0, 1, 420, 150)} rot={-35 + coP * 20} /> : null}
      {locked ? <Pic k="MO02" x={iron.x + lin(t, hit, hit + 1.2, 0, 620, easeOut)} y={iron.y - 60 + lin(t, hit, hit + 1.2, 0, -760, easeOut)} w={lin(t, hit, hit + 1.2, 150, 230)} rot={(t - hit) * 520} opacity={lin(t, hit + 0.8, hit + 1.4, 1, 0)} /> : null}
      {locked ? <Pic k="FX02" x={iron.x} y={iron.y - 40} w={lin(t, hit, hit + 0.5, 120, 1400, easeOut)} opacity={lin(t, hit, hit + 0.55, 1, 0)} blend="screen" /> : null}
      {locked ? <AbsoluteFill style={{ background: `radial-gradient(circle at ${iron.x}px ${iron.y - 40}px, rgba(255,60,30,${0.35 + S(t * 9) * 0.1}), rgba(0,0,0,0) 22%)`, mixBlendMode: "screen" }} /> : null}
    </Cam><Flash at={hit} dur={0.14} color="#ffd0b0" max={0.55} />
    <Headline small={["Carbon monoxide", 0.1]} big={locked ? ["200× stronger", hit + 0.1] : undefined} /><Finish warm={locked ? 0.08 : 0} /></AbsoluteFill>; };
// 38 77.14 "So one by one, it takes oxygen's seat"
const C38 = () => { const t = useT(); const n = Math.min(4, Math.floor(t / 0.55));
  const pockets: [number, number][] = [[0.26, 0.30], [0.71, 0.31], [0.26, 0.68], [0.71, 0.68]]; const hbW = 1000, hbY = H / 2 + 80;
  return <AbsoluteFill style={{ background: "#2a0307" }}><Cam z={lin(t, 0, 3.0, 1.0, 1.08)}><BG k="BG05" zoom={1.2} blur={3} />
    <Pic k={n >= 4 ? "HB05" : "HB01b"} x={W / 2} y={hbY} w={hbW} />
    {n < 4 ? pockets.slice(0, n).map(([px, py], i) => <React.Fragment key={i}><Pic k="MO01" x={W / 2 + (px - 0.5) * hbW} y={hbY + (py - 0.5) * hbW} w={80} rot={30} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${W / 2 + (px - 0.5) * hbW}px ${hbY + (py - 0.5) * hbW}px, rgba(255,60,30,0.4), rgba(0,0,0,0) 8%)`, mixBlendMode: "screen" }} /></React.Fragment>) : null}
    {pockets.map(([px, py], i) => i < n ? <Pic key={`o${i}`} k="MO02" x={W / 2 + (px - 0.5) * hbW + lin(t, i * 0.55, i * 0.55 + 1, 0, (px - 0.5) * 900)} y={hbY + (py - 0.5) * hbW + lin(t, i * 0.55, i * 0.55 + 1, 0, (py - 0.5) * 900)} w={90} rot={t * 200} opacity={lin(t, i * 0.55 + 0.6, i * 0.55 + 1.2, 1, 0)} /> : null)}
    </Cam><Headline small={["It takes", 0.9]} big={["oxygen's seat", 1.3]} /><Finish /></AbsoluteFill>; };
// 39 80.14 "and it doesn't let go"
const C39 = () => { const t = useT();
  return <AbsoluteFill style={{ background: "#1e0205" }}><Cam z={lin(t, 0, 1.56, 1.1, 1.3)}><BG k="BG05" zoom={1.2} blur={4} /><Pic k="HB05" x={W / 2} y={H / 2 + 60} w={1000} /></Cam>
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 52%, rgba(255,40,20,${0.15 + Math.abs(S(t * 4)) * 0.2}), rgba(0,0,0,0) 45%)`, mixBlendMode: "screen" }} />
    <Headline small={["And it doesn't", 0.1]} big={["let go", 0.5]} /><Finish /></AbsoluteFill>; };
// 40 81.70 "Your brain and your heart start running out of oxygen"
const C40 = () => { const t = useT(); const dim = clamp((t - 1.2) / 1.4);
  return <AbsoluteFill><Cam z={lin(t, 0, 2.84, 1.0, 1.06)}><BG k="WL02" />
    <svg width={W} height={H} style={{ position: "absolute" }}><path d="M 380 820 C 380 1100, 700 1000, 700 1300" stroke={`rgba(200,30,30,${1 - dim * 0.7})`} strokeWidth={10} fill="none" /></svg>
    <Pic k="BR01" x={380} y={680} w={560} opacity={1 - dim} /><Pic k="BR02" x={380} y={680} w={560} opacity={dim} />
    <Pic k="HT01" x={700} y={1350} w={500} opacity={1 - dim} sx={1 + Math.abs(S(t * (6 - dim * 4))) * 0.03} sy={1 + Math.abs(S(t * (6 - dim * 4))) * 0.03} /><Pic k="HT02" x={700} y={1350} w={500} opacity={dim} />
    {Array.from({ length: 8 }).map((_, i) => { const p = (t * 0.35 + i / 8) % 1; return <Pic key={i} k="MO02" x={lin(p, 0, 1, 380, 700)} y={lin(p, 0, 1, 820, 1300)} w={60} rot={t * 100} opacity={(1 - dim) * 0.9} />; })}</Cam>
    <Headline small={["Brain, heart", 0.1]} big={["less oxygen", 1.0]} /><Finish /></AbsoluteFill>; };
// 41 84.54 "And the scariest part?"
const C41 = () => <AbsoluteFill style={{ background: "#050505" }}><Whip /><PopWords words={[["The scariest", 0.1], ["part?", 0.6]]} y={760} color="#ff8a3d" /><Finish vignette={0.3} /></AbsoluteFill>;
// 42 86.02 "Your body doesn't panic"
const C42 = () => { const t = useT(); const needle = 38 + S(t * 3) * 3;
  return <AbsoluteFill><Cam z={lin(t, 0, 1.18, 1.0, 1.05)}><BG k="AR01" />
    <Drift k="MO02" n={8} seed={42} vx={0} vy={-120} size={70} opacity={0.8} />
    <Pic k="GA01" x={540} y={1050} w={620} />
    <Pic k="GA02" x={528} y={1000} w={300} fx={0.47} fy={0.89} rot={needle} /></Cam>
    <Headline small={["Your body", 0.05]} big={["doesn't panic", 0.4]} color="cyan" /><Finish /></AbsoluteFill>; };
// 43 87.20 "You don't gasp. You don't feel like you're choking."
const C43 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 3.26, 1.0, 1.12)} ox={470} oy={760}><BG k="SET01" blur={5} />
    <Pic k="FM07" x={540} y={1050} w={1250} sy={1 + S(t * 2.2) * 0.006} />
    <Drift k="MO01" n={14} seed={43} vx={-40} vy={-10} size={70} opacity={0.85} /></Cam>
    <Headline small={["No gasping", 0.05]} big={["no choking", 1.6]} /><Finish warm={0.06} /></AbsoluteFill>; };
// 44 90.46 "You just feel heavy, sleepy, a slight headache."
const C44 = () => { const t = useT();
  return <AbsoluteFill style={{ filter: `saturate(${lin(t, 0, 3.9, 1, 0.55)}) brightness(${lin(t, 0, 3.9, 1, 0.8)})` }}><Cam z={lin(t, 0, 3.94, 1.12, 1.25)} ox={470} oy={760}><BG k="SET01" blur={6} />
    <Pic k="FM07" x={540} y={1050} w={1250} /></Cam>
    <PopWords words={[["Heavy", 0.05], ["Sleepy", 1.75], ["Headache", 2.75]]} y={1180} size={100} />
    <Finish vignette={0.7} /></AbsoluteFill>; };
// 45 94.40 "And the sleep gets deeper."
const C45 = () => { const t = useT();
  return <AbsoluteFill style={{ filter: `brightness(${lin(t, 0, 1.8, 0.85, 0.55)})` }}><Cam z={lin(t, 0, 1.8, 1.15, 1.02)}><Room pale morning ag="AG02" fam="FM03" glow={0} /></Cam>
    <Headline small={["The sleep", 0.1]} big={["gets deeper", 0.5]} color="cyan" /><Finish vignette={0.75} /></AbsoluteFill>; };
// 46 96.20 "Even if you do wake up"
const C46 = () => { const t = useT();
  return <AbsoluteFill style={{ background: "#0a0507" }}><BG k="SET01" blur={10} filter="brightness(0.5)" /><Cam z={lin(t, 0, 1.46, 1.0, 1.12)}><Pic k="EY01" x={540} y={1000} w={1500} /></Cam>
    <AbsoluteFill style={{ background: `linear-gradient(rgba(0,0,0,${lin(t, 0, 0.8, 0.9, 0.3)}) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 60%, rgba(0,0,0,${lin(t, 0, 0.8, 0.9, 0.3)}) 100%)` }} />
    <Headline small={["Even if", 0.1]} big={["you wake up", 0.5]} color="cyan" /><Finish /></AbsoluteFill>; };
// 47 97.66 "your body may already be too weak to reach the door"
const C47 = () => { const t = useT(); const far = lin(t, 0.6, 3.0, 1.8, 1.0, easeIO);
  return <AbsoluteFill><BG k="SET04" zoom={far} fy={0.45} blur={lin(t, 0.6, 3.0, 0, 3)} filter="brightness(0.8) saturate(0.8)" />
    <Pic k="FM08" x={540} y={1650} w={1150} />
    <Headline small={["Too weak", 0.2]} big={["to reach the door", 0.8]} /><Finish vignette={0.65} /></AbsoluteFill>; };
// 48 100.66 "And this isn't one family's story."
const C48 = () => { const t = useT(); const out = lin(t, 0, 2.28, 0, 1, easeIO);
  return <AbsoluteFill><BG k="SET05" zoom={lin(out, 0, 1, 2.4, 1.0)} fx={0.5} fy={0.6} />
    <AbsoluteFill style={{ opacity: 1 - clamp(out * 2.5) }}><Cam z={lin(out, 0, 1, 1, 0.35)}><Room /></Cam></AbsoluteFill>
    <Headline small={["Not just", 0.6]} big={["one home", 1.0]} /><Finish /></AbsoluteFill>; };
// 49 102.94 "Every winter, the news reports the same thing again and again."
const C49 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 3.98, 1.0, 1.06)}><BG k="WL02" />
    {[0, 1, 2, 3].map((i) => <Card key={i} k="PR10" x={540 + (i % 2 ? 90 : -90)} y={700 + i * 230} w={760} at={0.3 + i * 0.7} text={["Family found dead", "Couple dies in sleep", "Coal fire in closed room", "Heater left on overnight"][i]} sub="every winter" rot={i % 2 ? 4 : -4} />)}</Cam>
    <Headline small={["Every winter", 0.1]} big={["again and again", 1.6]} /><Finish /></AbsoluteFill>; };
// 50 106.92 "A heater, or a coal pot, a closed room."
const C50 = () => { const t = useT();
  return <AbsoluteFill><Cam z={1.02}><BG k="WL01" />
    <Card x={300} y={850} w={420} at={0} text="A heater" rot={-5} /><Card x={780} y={900} w={420} at={0.66} text="A coal pot" rot={4} />
    <Card x={540} y={1350} w={460} at={1.66} text="A closed room" rot={-2} /></Cam><Finish /></AbsoluteFill>; };
// 51 109.74 "A family that never wakes up."
const C51 = () => { const t = useT();
  return <AbsoluteFill style={{ filter: `brightness(${lin(t, 0, 2.2, 0.85, 0.5)})` }}><Cam z={lin(t, 0, 2.2, 1.0, 1.06)}><Room morning pale ag="AG03" glow={0} /></Cam>
    <Headline small={["A family that", 0.1]} big={["never wakes up", 0.6]} /><Finish vignette={0.7} /></AbsoluteFill>; };
// 52 111.94 "So here's what to remember."
const C52 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.56, 1.0, 1.04)}><BG k="WL02" /><Card x={540} y={1100} w={760} at={0.2} text="What to remember" rot={-2} /></Cam>
    <Whip /><Finish /></AbsoluteFill>; };
// 53 113.50 "Never sleep with anything burning in a closed room."
const C53 = () => { const t = useT(); const x = backOut(clamp((t - 1.3) / 0.25));
  return <AbsoluteFill><Cam z={1.04}><Room /></Cam>
    {t > 1.3 ? <svg width={W} height={H} style={{ position: "absolute" }}><g transform={`translate(540 1500) scale(${x})`}><path d="M -160 -160 L 160 160 M 160 -160 L -160 160" stroke="#e8262b" strokeWidth={34} strokeLinecap="round" /></g></svg> : null}
    <Headline small={["Nothing burning", 0.1]} big={["in a closed room", 0.7]} color="cyan" /><Finish /></AbsoluteFill>; };
// 54 116.18 "Put it out"
const C54 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 1.42, 1.0, 1.08)}><BG k="WL03" /><Pic k="AG04" x={540} y={1150} w={950} />
    <Pic k="FX11" x={540} y={lin(t, 0, 1.4, 750, 560)} w={lin(t, 0, 1.4, 500, 850)} opacity={0.75} /></Cam>
    <Headline small={["Put it", 0.05]} big={["out", 0.25]} color="cyan" /><Finish /></AbsoluteFill>; };
// 55 117.60 "and take it outside before bed"
const C55 = () => { const t = useT();
  return <AbsoluteFill><Cam z={1.03}><BG k="SET06" /><Pic k="AG05" x={lin(t, 0, 1.46, 380, 760)} y={1450 - Math.abs(S(t * 8)) * 12} w={700} /></Cam>
    <Headline small={["Take it", 0.05]} big={["outside", 0.4]} color="cyan" /><Finish /></AbsoluteFill>; };
// 56 119.06 "If anyone gets a headache, feels dizzy, or starts vomiting"
const C56 = () => { const t = useT();
  return <AbsoluteFill><Cam z={1.02}><BG k="WL01" />
    <Card k="PR12" x={330} y={800} w={430} at={0.05} text="Headache" rot={-6} pin={false} /><Card k="PR12" x={760} y={980} w={430} at={1.3} text="Dizzy" rot={5} pin={false} />
    <Card k="PR12" x={420} y={1380} w={430} at={2.1} text="Vomiting" rot={-3} pin={false} /></Cam>
    <Headline small={["Headache · dizzy", 0.05]} big={["vomiting?", 2.1]} color="cyan" /><Finish /></AbsoluteFill>; };
// 57 122.34 "don't wait"
const C57 = () => <AbsoluteFill style={{ background: "#0a0a0a" }}><Whip /><PopWords words={[["Don't wait", 0]]} y={860} size={140} color="#ff8a3d" /><Finish vignette={0.3} /></AbsoluteFill>;
// 58 123.24 "Open the doors and get everyone into fresh air."
const C58 = () => { const t = useT(); const open = t > 0.3; const out = t > 1.4;
  return <AbsoluteFill>
    {!out ? <><Cam z={1.04}><Room ag="AG02" co={0.8} /></Cam>
      {open ? <><AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, rgba(255,240,200,${lin(t, 0.3, 1.4, 0.2, 0.9)}), rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} />
        <Pic k="FX12" x={540} y={700} w={lin(t, 0.3, 1.4, 600, 1400)} opacity={0.85} blend="screen" /></> : null}</>
      : <Cam z={lin(t, 1.4, 2.76, 1.08, 1.0)}><BG k="SET07" /><Pic k="FM10" x={540} y={1650} w={980} /></Cam>}
    <Flash at={1.4} dur={0.2} color="#fff8e0" max={0.7} />
    <Headline small={["Open the doors", 0.05]} big={["fresh air", 1.0]} color="cyan" /><Finish /></AbsoluteFill>; };
// 59 126.00 "And send this to your family."
const C59 = () => { const t = useT(); const msg = "Never sleep with a coal pot or heater in a closed room ❤️"; const n = Math.floor(clamp((t - 0.4) / 1.1) * msg.length);
  return <AbsoluteFill><BG k="SET05" blur={3} />
    <Cam z={1.0}><Pic k="PR08" x={540} y={1220} w={1150} />
      <div style={{ position: "absolute", left: 540 - 1150 * 0.22, top: 1220 - 1150 * 0.43, width: 1150 * 0.44, height: 1150 * 0.6, background: "#0c1320", borderRadius: 30, overflow: "hidden", padding: 30, boxSizing: "border-box" }}>
        <div style={{ fontFamily: "sans-serif", color: "#9fb3c8", fontSize: 40, marginBottom: 24 }}>👨‍👩‍👧‍👦 Family</div>
        <div style={{ background: "#1f6f4a", color: "#fff", fontFamily: "sans-serif", fontSize: 46, padding: 26, borderRadius: 24, marginLeft: 10 }}>{msg.slice(0, n)}<span style={{ opacity: S(t * 12) > 0 ? 1 : 0 }}>|</span></div>
      </div></Cam>
    <Headline small={["Send this", 0.05]} big={["to your family", 0.4]} color="cyan" /><Finish /></AbsoluteFill>; };
// 60 127.62 "One message could keep someone you love waking up tomorrow."
const C60 = () => { const t = useT();
  return <AbsoluteFill><Cam z={lin(t, 0, 3.6, 1.0, 1.1)}><BG k="SET07" /><Pic k="FM10" x={540} y={1650} w={980} /></Cam>
    <AbsoluteFill style={{ background: "#000", opacity: lin(t, 3.0, 3.6, 0, 1) }} />
    <Headline small={["One message", 0.1]} big={["could save them", 1.0]} color="cyan" /><Finish warm={0.15} /></AbsoluteFill>; };

export const SHOTS = [C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20, C21, C22, C23, C24, C25, C26, C27, C28, C29, C30,
  C31, C32, C33, C34, C35, C36, C38, C39, C40, C41, C42, C43, C44, C45, C46, C47, C48, C49, C50, C51, C52, C53, C54, C55, C56, C57, C58, C59, C60];
export const CUTS = [0, 3.10, 7.88, 8.96, 10.70, 12.96, 14.20, 17.20, 18.32, 19.54, 22.84, 23.82, 27.44, 28.56, 30.00, 32.60, 33.92, 35.96, 37.50, 40.44,
  42.32, 43.42, 45.90, 48.10, 50.64, 51.98, 54.48, 56.40, 57.86, 59.54, 61.24, 63.78, 64.78, 66.14, 68.06, 71.52, 77.14, 80.14, 81.70, 84.54,
  86.02, 87.20, 90.46, 94.40, 96.20, 97.66, 100.66, 102.94, 106.92, 109.74, 111.94, 113.50, 116.18, 117.60, 119.06, 122.34, 123.24, 126.00, 127.62];
export const END = 131.3;
export { W, H, backOut, Fly };
