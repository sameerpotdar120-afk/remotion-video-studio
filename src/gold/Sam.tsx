// "The Man Who Sold the Shovels": the full Short on our own VO (1.10x, 100.7 s), in the mixed style of the trial:
// story layer (googly-eye cut-outs, camera moves, no hard cuts), 3D inside views, MM desk props, Anton titles,
// notebook overlay. Times are seconds on the VO (episodes/sam/words.json).
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useVideoConfig } from "remotion";
import { Actor, src, useT, wob, type Eyes } from "./lib";
import { camAt, clamp, easeIn, easeOut, Im, inside, pick, smooth, View, type CK } from "./Gold";
import { Cross, DatePlate, FlapPlate, Notebook, SrcCard, Title, Vig, type Tone } from "../co_mm/kit";

export const SAM_FPS = 24, SAM_END = 101.9, SAM_FRAMES = Math.round(SAM_END * SAM_FPS);
const S = Math.sin;
const drop = (t: number, at: number, d = 0.45) => easeIn((t - at) / d);
const W = 2880, X0 = -900;   // landscape plates are drawn 2880 x 1920 from x = -900
const Plate: React.FC<{ k: string; filter?: string }> = ({ k, filter }) => <Img src={src(k)} style={{ position: "absolute", left: X0, top: 0, width: W, height: 1920, filter }} />;
const cyc = (t: number, frames: string[], fps = 8) => frames[Math.floor(Math.max(0, t) * fps) % frames.length];
const WALK = ["SM09", "SM10", "SM11", "SM12"];
const SMUG: Eyes = { mood: "smug", seed: 3 };

// ================================ WORLDS ================================
// --- inside his store (BG01) ---
const SHOVELS: [number, number, number, number][] = [[300, 1268, 52, 1.36], [700, 1262, 38, 1.6], [470, 1250, 47, 1.84], [820, 1244, 57, 2.08], [380, 1232, 41, 2.32]];
const FACE = { x: -35 + 0.4919 * 1150, y: (1330 - 1150 * 0.9067) + 0.1937 * 1150 }, H05 = (0.0606 * 1150) / 0.1789;
const Interior: React.FC<{ t: number }> = ({ t }) => {
  const pose = pick(t, [[0, "SM01"], [3.2, "SM03"], [5.9, "SM14"], [12.9, "SM02"], [15.8, "SM13"], [18.2, "SM03"], [89.5, "SM14"]]);
  const ecu = 1 - smooth((t - 1.2) / 0.35);
  const bars = t > 90.9 && t < 94.5;
  return <>
    <Plate k="BG01" />
    <Actor k={pose} x={540} y={t > 89 ? 1560 : 1330} h={1150} eyes={{ ...SMUG, lookX: t > 15.8 && t < 18 ? 0.3 : 0.1 }} mouth="smirk" />
    {ecu > 0.01 ? <Actor k="SM05" x={FACE.x + (0.5 - 0.4898) * H05} y={FACE.y} h={H05} anchorY={0.5004} opacity={ecu} eyes={SMUG} mouth="smirk" /> : null}
    <Im k="PR01" x={540} y={1700} w={1700} />
    {t < 20 ? SHOVELS.map(([x, y, r, at], i) => t < at ? null : <Im key={i} k="PR06" x={x} y={-700 + (y + 700) * drop(t, at, 0.5)} w={520} rot={r + (1 - drop(t, at, 0.5)) * 40} />) : null}
    {bars ? <Im k="PR15" x={830} y={-500 + (1180 + 500) * drop(t, 90.98, 0.5)} w={420} /> : null}
    {t > 92.3 && t < 94.5 ? <Im k="PR06" x={150} y={1150} w={560} rot={-62} /> : null}
    <Actor k={t < 5.9 ? "CT01" : "CT02"} x={t > 89 ? 300 : 900} y={1322} h={330} eyes={{ lid: t < 5.9 ? 0.65 : 0.1, seed: 9, lookX: -0.4 }} />
    <Im k="FX02" x={820} y={520} w={1300} opacity={0.5 + wob(t, 0.6, 2) * 0.08} blend="screen" />
  </>;
};

// --- the mustard desk (MM01, mirrored either side) ---
const Mustard: React.FC<{ t: number }> = ({ t }) => {
  const hand: React.CSSProperties = { position: "absolute", fontFamily: "Georgia, 'DejaVu Serif', serif", fontStyle: "italic", color: "#3a2412" };
  const swing = (at: number) => t < at ? 0 : S((t - at) * 7) * 16 * Math.exp(-(t - at) * 1.8);
  const led = easeOut((t - 11.2) / 0.55);
  return <>
    {[-1080, 0, 1080].map((x, i) => <Img key={i} src={src("MM01")} style={{ position: "absolute", left: x, top: 0, width: 1080, height: 1920, transform: i === 1 ? undefined : "scaleX(-1)" }} />)}
    {t < 30 ? <>
      {t > 9.78 ? <Im k="PR02" x={310} y={-600 + (1050 + 600) * drop(t, 9.78)} w={420} /> : null}
      {t > 10.36 ? <Im k="PR07" x={770} y={-600 + (1060 + 600) * drop(t, 10.36)} w={430} rot={10} /> : null}
      {t > 10.6 ? <Im k="PR07" x={800} y={-600 + (1090 + 600) * drop(t, 10.6)} w={430} rot={-75} /> : null}
      {t > 11.2 ? <div style={{ position: "absolute", left: 0, top: (1 - led) * 700 }}>
        <Im k="PR09" x={540} y={1640} w={720} />
        <div style={{ ...hand, left: 245, top: 1450, fontSize: 34, fontWeight: 700, fontStyle: "normal" }}>ITEM</div>
        {["Shovels", "Pans", "Pickaxes"].map((s, i) => t > 11.4 + i * 0.12 ? <div key={s} style={{ ...hand, left: 245, top: 1520 + i * 78, fontSize: 44 }}>{s}</div> : null)}
        <div style={{ ...hand, left: 640, top: 1450, fontSize: 34, fontWeight: 700, fontStyle: "normal" }}>SOLD</div>
        {[0, 1, 2].map((i) => t > 11.8 + i * 0.12 ? <div key={i} style={{ ...hand, left: 672, top: 1508 + i * 78, fontSize: 58, color: "#7a1a12" }}>0</div> : null)}
      </div> : null}
      {t > 11.9 ? <Im k="FX04" x={300} y={980} w={420} opacity={clamp((t - 11.9) / 0.6) * 0.75} /> : null}
    </> : <>
      {/* 20 cents -> $15 -> 75 times */}
      {t > 82.1 ? <Im k="PR03" x={540} y={-600 + (1150 + 600) * drop(t, 82.1)} w={600} /> : null}
      {t > 83.3 ? <div style={{ position: "absolute", left: 790, top: 900, transformOrigin: "50% 0%", transform: `rotate(${swing(83.3)}deg)` }}>
        <Im k="PR08" x={0} y={130} w={150} />
        <div style={{ position: "absolute", left: -75, top: 150, width: 150, textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 52, color: t < 85.48 ? "#3a2412" : "#a3121a",
          transform: `scaleY(${t > 85.3 && t < 85.6 ? Math.abs(Math.cos((t - 85.3) / 0.3 * Math.PI)) : 1})` }}>{t < 85.45 ? "20¢" : "$15"}</div>
      </div> : null}
      <FlapPlate x={540} y={1650} text="75" unit="TIMES THE PRICE" at={86.9} size={200} />
    </>}
    <Im k="FX05" x={540 + S(t * 0.7) * 40} y={900} w={1000} opacity={0.32} blend="screen" />
  </>;
};

// --- the walnut desk (MM02): coins -> gold dust (beat 4); 1848, news, fake stories (beat 8) ---
const Walnut: React.FC<{ t: number }> = ({ t }) => {
  const cards: [number, number, number][] = [[300, 1250, -6], [770, 1310, 5], [540, 1560, -2]];
  return <>
    {[-1080, 0, 1080].map((x, i) => <Img key={i} src={src("MM02")} style={{ position: "absolute", left: x, top: 0, width: 1080, height: 1920, transform: i === 1 ? undefined : "scaleX(-1)" }} />)}
    {t < 40 ? <>
      {[0, 1, 2, 3].map((i) => { if (t < 23.32 + i * 0.12) return null; const y = -500 + (1130 - i * 10 + 500) * drop(t, 23.32 + i * 0.12, 0.35);
        return <div key={i} style={{ position: "absolute", left: 230 + i * 60, top: y - 22, width: 130, height: 44, borderRadius: "50%", background: "radial-gradient(ellipse at 40% 35%, #f4f4f0, #a9aaa6 60%, #6f706c)", boxShadow: "0 6px 10px rgba(0,0,0,0.45), inset 0 -4px 0 rgba(0,0,0,0.25)" }} />; })}
      <Cross x={380} y={1330} size={140} at={24.2} />
      {t > 24.6 ? <Im k="PR21" x={760} y={-600 + (1150 + 600) * drop(t, 24.6, 0.4)} w={440} /> : null}
      {t > 25.05 ? <Im k="FX06" x={680} y={1000 + (t - 25.05) * 60} w={130} opacity={clamp(1 - (t - 26.0) / 0.4)} /> : null}
      {t > 25.3 ? <div style={{ position: "absolute", left: 640, top: 1160, width: 90, height: 26, borderRadius: "50%", background: "radial-gradient(ellipse, #ffe38a, #c9971d 70%)", boxShadow: "0 0 18px rgba(255,210,80,0.8)", opacity: clamp((t - 25.3) / 0.3) }} /> : null}
    </> : <>
      <DatePlate x={540} y={820} at={45.6} tiles={["18", "48"]} />
      {cards.map(([x, y, r], i) => { const at = 49.84 + i * 0.45; if (t < at) return null; const p = easeOut((t - at) / 0.45);
        return <Im key={i} k="PR23" x={x} y={y + (1 - p) * 900} w={370} rot={r} />; })}
      {cards.map(([x, y], i) => <Cross key={i} x={x} y={y + 40} size={110} at={51.2 + i * 0.25} />)}
    </>}
  </>;
};

// --- the boardwalk across the street (BG03): trio, the neighbour, the run ---
const Town: React.FC<{ t: number }> = ({ t }) => {
  const trio = pick(t, [[0, "TF01"], [13.5, "TF02"], [34.4, "TF12"], [56.0, "TF13"]]);
  const nb = pick(t, [[0, "NB01"], [36.4, "NB02"], [71.9, "NB03"]]);
  const nbRun = t > 74.3;
  const elias = t > 68.8;
  const run = (t0: number, x0: number, x1: number, d = 1.6) => x0 + (x1 - x0) * clamp((t - t0) / d);
  const nbMouth = t > 37.6 && t < 40.1 ? { lip: [37.6, 40.0] as [number, number], base: "grin" as const } : t < 71.9 ? "grin" as const : "huh" as const;
  return <>
    <Plate k="BG03" />
    {t > 68.5 ? null : !elias ? <Actor k={trio} x={500} y={1760} h={1180} eyes={{ seed: 41, lookX: -0.6, mood: t > 56 ? "shock" : t > 34 ? undefined : "sideEye" }}
      mouthEach={trio === "TF02" ? ["smirk", null, "frown"] : trio === "TF12" ? ["grin", "grin", "grin"] : trio === "TF13" ? ["huh", "O", "huh"] : ["frown", "rest", "frown"]} shadow={0.5} />
      : null}
    {elias ? <>
        <Actor k={["TF07", "TF08"]} fps={7} x={run(68.8, 2200, -900, 2.4)} y={1780} h={1100} eyes={{ seed: 51, mood: "shock", lookX: -0.5 }} mouth="O" shadow={0.4} />
        {t > 72.6 ? <Actor k="CR02" x={run(72.6, 2300, -900, 2.2)} y={1800} h={900} eyes={{ seed: 61, scale: 0.8, mood: "shock" }} mouth="O" /> : null}
      </> : null}
    {!nbRun ? <Actor k={nb} x={1250} y={1770} h={1120} eyes={{ seed: 71, mood: t > 71.9 ? "shock" : undefined, lookX: -0.5 }} mouth={nbMouth} shadow={0.5} />
      : <Actor k={["NB04", "NB05"]} fps={7} x={run(74.3, 1250, -900, 1.6)} y={1780} h={1080} eyes={{ seed: 71, mood: "panic" }} mouth="O" shadow={0.4} />}
  </>;
};

// --- the street (BG02 with his store front SF01): the walk, the bottle, the rider, the empty town, the queue ---
const SF = { left: -1000, top: 600, w: 1500, h: 1000 };
const Street: React.FC<{ t: number }> = ({ t }) => {
  const walk = clamp((t - 26.5) / 2.5);
  const runL = (t0: number, d = 1.6) => 2100 - 3000 * clamp((t - t0) / d);
  return <>
    <Plate k="BG02" filter={t > 76.9 && t < 79 ? `saturate(${1 - clamp((t - 77.6) / 0.8) * 0.3})` : undefined} />
    <Img src={src("SF01")} style={{ position: "absolute", left: SF.left, top: SF.top, width: SF.w, height: SF.h }} />
    {/* beat 5: he walks in and lifts the bottle */}
    {t > 26 && t < 34.3 ? (t < 29.0
      ? <Actor k={cyc(t, WALK, 6)} x={1250 - 450 * walk} y={1100 + 650 * walk} h={300 + 950 * walk} eyes={SMUG} mouth="smirk" />
      : <Actor k="SM08" x={800} y={1750} h={1250} eyes={{ mood: t > 31.1 ? "shock" : "smug", seed: 3 }} mouth={{ lip: [31.1, 33.7], base: "grin" }} />) : null}
    {t > 29.1 && t < 34.3 ? <div style={{ position: "absolute", left: 692 - 160, top: 600 - 160, width: 320, height: 320, borderRadius: 160,
      background: "radial-gradient(circle, rgba(255,240,170,0.95), rgba(255,200,60,0.35) 35%, rgba(255,200,60,0) 70%)", mixBlendMode: "screen", opacity: 0.6 + 0.4 * Math.abs(S(t * 5)) }} /> : null}
    {/* beat 8: the news rider */}
    {t > 46.85 && t < 49.8 ? <Actor k={["RD01", "RD02"]} fps={6} x={1900 - 2000 * clamp((t - 46.85) / 2.9)} y={1500} h={620} flip eyes={{ seed: 81 }} mouth="rest" /> : null}
    {/* beat 11: the town runs out, then the queue at his door */}
    {t > 75.9 && t < 79.5 ? <>
      <Actor k="TF09" x={runL(76.0)} y={1780} h={1050} sy={1 + Math.abs(S(t * 18)) * 0.02} eyes={{ seed: 91, mood: "shock" }} mouth="O" shadow={0.4} />
      <Actor k="TF10" x={runL(76.5, 1.9)} y={1760} h={1000} sy={1 + Math.abs(S(t * 16)) * 0.02} eyes={{ seed: 92 }} mouth="huh" shadow={0.4} />
      <Actor k="TF11" x={runL(76.9)} y={1790} h={900} eyes={{ seed: 93, mood: "shock" }} mouth="O" shadow={0.4} />
    </> : null}
    {t > 78.5 && t < 82 ? <>
      <Actor k="SM07" x={-456} y={1530} h={720} eyes={SMUG} mouth="grin" shadow={0.45} />
      <Actor k="CR01" x={-60} y={1790} h={560} eyes={null} mouth={null} />
      <Actor k={["MN07", "MN08"]} fps={7} x={2000 - 1700 * clamp((t - 79.0) / 1.6)} y={1800} h={980} eyes={{ seed: 21 }} mouth="grin" shadow={0.4} />
    </> : null}
  </>;
};

// --- close-ups of his hands (street blurred behind; later the shocked trio) ---
const Hands: React.FC<{ t: number }> = ({ t }) => {
  const k = t < 41.44 ? "HN01" : t < 43.0 ? "HN02" : "HN03";
  return <>
    <Img src={src(t < 50 ? "BG02" : "BG03")} style={{ position: "absolute", left: -900, top: 0, width: 2880, height: 1920, filter: "blur(10px) brightness(0.85)" }} />
    {t > 50 ? <Actor k="TF13" x={540} y={1500} h={1250} eyes={{ seed: 41, mood: "shock", lookX: 0.1, lookY: 0.4 }} mouthEach={["huh", "O", "huh"]} filter="blur(2px)" /> : null}
    {k === "HN02" ? <Im k="FX06" x={520} y={1480} w={190} opacity={0.95} /> : null}
    <Im k={k} x={k === "HN01" ? 560 : 540} y={k === "HN03" ? 1400 : 1150 + S(t * 2) * 6} w={k === "HN01" ? 1000 : 1320} />
    {k === "HN03" ? <div style={{ position: "absolute", left: 380, top: 1230, width: 340, height: 220, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,230,140,0.75), rgba(255,200,60,0) 70%)", mixBlendMode: "screen", opacity: 0.55 + 0.25 * S(t * 6) }} /> : null}
  </>;
};

// --- the trading post up the river (BG06) ---
const Post: React.FC<{ t: number }> = ({ t }) => <>
  <Plate k="BG06" />
  {t < 30 ? <Actor k="MN09" x={250} y={1990} h={1050} eyes={{ seed: 21, lookX: 0.4 }} mouth="grin" />
    : <Actor k="SM06" x={1000} y={1235} h={640} eyes={SMUG} mouth="smirk" shadow={0.5} />}
</>;

// --- the river diggings (BG07) ---
const River: React.FC<{ t: number }> = ({ t }) => <>
  <Plate k="BG07" />
  <Actor k="MD01" x={170} y={1840} h={820} eyes={{ seed: 101, lookX: 0.3 }} mouth="grin" sy={1 + Math.abs(S(t * 6)) * 0.01} />
  <Actor k="MD02" x={900} y={1850} h={820} eyes={{ seed: 102, lookX: -0.3, mood: t > 63.3 && t < 64.5 ? "shock" : undefined }} mouth="grin" />
</>;

// --- the deserted street at dusk (BG08) ---
const Dusk: React.FC<{ t: number }> = ({ t }) => <>
  <Plate k="BG08" />
  <Im k="PR06" x={120} y={1230} w={520} rot={-70} />
  <Actor k="CT03" x={-120} y={1480} h={360} eyes={{ seed: 9, lid: 0.45, lookX: 0.2, lookY: 0.3 }} />
</>;

// ================================ THE TAKE ================================
type Scene = { a: number; b: number; W: React.FC<{ t: number }>; keys: CK[]; bx?: [number, number, number, number]; zin?: boolean; screen?: (t: number) => React.ReactNode };
const B_WIDE: [number, number, number, number] = [-900, 1980, 0, 1920], B_DESK: [number, number, number, number] = [-1080, 2160, 0, 1920];
const SCENES: Scene[] = [
  // 1 ECU grin -> pull back -> slow push (0 - 8.3)
  { a: 0, b: 8.35, W: Interior, keys: [[0, FACE.x, FACE.y + 60 / 4.7, 4.7], [1.2, FACE.x, FACE.y + 60 / 5.0, 5.0], [3.0, 540, 1000, 1.0], [8.35, 540, 900, 1.18]] },
  // 2 pan along the shelves, then down onto the mustard desk (8.35 - 12.9)
  { a: 8.35, b: 9.6, W: Interior, keys: [[8.35, 540, 900, 1.18], [9.6, 1400, 800, 1.4, easeIn]] },
  { a: 9.6, b: 12.9, W: Mustard, keys: [[9.6, 540, 1240, 1.3], [10.0, 540, 1240, 1.0, easeOut], [11.2, 540, 1240, 1.0], [12.0, 560, 1650, 1.12], [12.9, 1300, 1600, 1.12, easeIn]], bx: B_DESK, zin: true },
  // 3 whip to the town: "he's lost it" -> whip back to him patting the pocket (12.9 - 18.2)
  { a: 12.9, b: 15.4, W: Town, keys: [[12.9, -300, 1100, 1.05], [13.3, 500, 1100, 1.05, easeOut], [15.0, 520, 1050, 1.15], [15.4, 1400, 1050, 1.15, easeIn]] },
  { a: 15.4, b: 18.3, W: Interior, keys: [[15.4, -200, 900, 1.25], [15.8, 540, 900, 1.25, easeOut], [16.5, 520, 700, 1.7], [18.3, 520, 720, 2.6, easeIn]] },
  // 4 up the river to his other store; Hank pays with dust; the walnut desk (18.3 - 26.3)
  { a: 18.3, b: 23.3, W: Post, keys: [[18.3, -500, 900, 1.6], [20.0, -400, 1000, 1.15], [21.2, 700, 1100, 1.05], [23.3, 500, 1400, 1.25]], zin: true },
  { a: 23.3, b: 26.3, W: Walnut, keys: [[23.3, 540, 1240, 1.25], [23.7, 540, 1240, 1.0, easeOut], [25.0, 650, 1200, 1.15], [26.0, 660, 1200, 1.17], [26.3, 1500, 1150, 1.17, easeIn]], bx: B_DESK, zin: true },
  // 5 the street: he walks in, lifts the bottle, shouts (26.3 - 34.2)
  { a: 26.3, b: 34.2, W: Street, keys: [[26.3, 200, 1000, 1.0], [26.6, 900, 1100, 1.05, easeOut], [29.0, 820, 1150, 1.1], [31.1, 820, 1000, 1.35, easeOut], [33.8, 820, 960, 1.45], [34.2, 1700, 1000, 1.45, easeIn]] },
  // 6 the town laughs; the neighbour's joke (34.2 - 40.5)
  { a: 34.2, b: 40.5, W: Town, keys: [[34.2, -200, 1050, 1.1], [34.6, 600, 1050, 1.05, easeOut], [35.6, 900, 1000, 1.1], [37.4, 1250, 800, 1.6, easeOut], [40.1, 1250, 780, 1.7], [40.5, 400, 780, 1.7, easeIn]] },
  // 7 his hands: cork, pour, palm, then into the gold dust (40.5 - 45.6)
  { a: 40.5, b: 44.6, W: Hands, keys: [[40.5, 1200, 1100, 1.15], [40.85, 560, 1100, 1.0, easeOut], [43.0, 540, 1350, 1.15], [44.6, 540, 1380, 2.6, easeIn]] },
  { a: 44.6, b: 45.6, W: () => null, keys: [[44.6, 540, 960, 1]], screen: (t) => <><Img src={src("IV01")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${1.35 - 0.3 * easeOut((t - 44.6) / 1.0)})` }} /></> },
  // 8 1848, the news rider, fake stories, then the proof in his hand (45.6 - 59.9)
  { a: 45.6, b: 46.85, W: Walnut, keys: [[45.6, 540, 1000, 1.2], [46.85, 540, 900, 1.05]], bx: B_DESK, zin: true },
  { a: 46.85, b: 49.75, W: Street, keys: [[46.85, 1900, 1250, 1.1, (k: number) => k], [49.75, -100, 1250, 1.1, (k: number) => k]] },
  { a: 49.75, b: 55.0, W: Walnut, keys: [[49.75, 540, 1240, 1.15], [50.2, 540, 1300, 1.0, easeOut], [52.6, 540, 1300, 1.0], [55.0, 540, 1300, 1.1]], bx: B_DESK, zin: true },
  { a: 55.0, b: 59.9, W: Hands, keys: [[55.0, 540, 1300, 1.5], [56.6, 540, 1250, 1.05, easeOut], [59.9, 540, 1350, 1.3]] },
  // 9 into the riverbed, the diggers, the trail to his store (59.9 - 68.5)
  { a: 59.9, b: 61.3, W: () => null, keys: [[59.9, 540, 960, 1]], screen: (t) => <Img src={src("IV02")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${1.05 + 0.35 * easeIn((t - 59.9) / 1.4)})`, transformOrigin: "50% 75%" }} /> },
  { a: 61.3, b: 65.0, W: River, keys: [[61.3, 500, 1200, 1.4], [62.2, 500, 1300, 1.0, easeOut], [63.2, 900, 1350, 1.25], [63.9, 170, 1350, 1.25], [65.0, 300, 1100, 1.05]], zin: true },
  { a: 65.0, b: 68.5, W: Post, keys: [[65.0, -500, 1300, 1.1], [66.5, 400, 1100, 1.0], [67.6, 1000, 950, 1.5, easeOut], [68.5, 1000, 950, 1.55]] },
  // 10 the run: one man, ten more, the neighbour (68.5 - 76.0)
  { a: 68.5, b: 76.0, W: Town, keys: [[68.5, 1150, 1000, 1.05], [69.4, 1000, 1050, 1.05], [70.6, 100, 1050, 1.05], [71.6, 1250, 900, 1.35, easeOut], [72.8, 700, 1050, 1.05], [74.5, 1200, 1000, 1.1], [76.0, -300, 1050, 1.1]] },
  // 11 the street empties, the queue at his door (76.0 - 81.5)
  { a: 76.0, b: 81.5, W: Street, keys: [[76.0, 1300, 1150, 1.05], [77.6, 500, 1150, 1.0], [79.0, -200, 1250, 1.1], [81.5, -250, 1200, 1.2]] },
  // 12 20 cents -> $15 -> 75 times (81.5 - 89.4)
  { a: 81.5, b: 89.4, W: Mustard, keys: [[81.5, 540, 1240, 1.3], [81.9, 540, 1240, 1.0, easeOut], [84.0, 650, 1100, 1.15], [86.8, 540, 1350, 1.05], [89.4, 540, 1400, 1.12]], bx: B_DESK, zin: true },
  // 13 first millionaire (89.4 - 94.3)
  { a: 89.4, b: 94.3, W: Interior, keys: [[89.4, 540, 700, 1.3], [90.0, 600, 680, 1.05, easeOut], [94.3, 560, 640, 1.18]], zin: true },
  // 14 gold in the river? his was the people (94.3 - 101.9)
  { a: 94.3, b: 96.7, W: River, keys: [[94.3, 500, 1100, 1.1], [96.7, 700, 1150, 1.0]] },
  { a: 96.7, b: 101.9, W: Dusk, keys: [[96.7, 200, 1150, 1.5], [101.9, 400, 1100, 1.0]] },
];

const TITLES: { l1: string; t1: number; l2?: string; t2?: number; tone?: Tone; out: number; size2?: number }[] = [
  { l1: "A store full of", t1: 0.5, l2: "shovels", t2: 1.36, tone: "peach", out: 2.55 },
  { l1: "Nothing", t1: 2.58, l2: "to dig", t2: 3.18, tone: "pink", out: 4.1 },
  { l1: "In 1848", t1: 4.16, l2: "but why?", t2: 7.22, tone: "gold", out: 8.3 },
  { l1: "Pans & pickaxes", t1: 9.78, l2: "zero sold", t2: 11.34, tone: "pink", out: 12.85 },
  { l1: "The town thinks", t1: 12.94, l2: "he's lost it", t2: 13.8, tone: "gold", out: 15.3 },
  { l1: "He just smiles", t1: 15.14, l2: "a little bottle", t2: 16.44, tone: "peach", out: 18.2, size2: 136 },
  { l1: "Up the river", t1: 20.02, l2: "his other store", t2: 21.0, tone: "peach", out: 23.2, size2: 128 },
  { l1: "No coins", t1: 23.32, l2: "yellow dust", t2: 25.02, tone: "gold", out: 26.25 },
  { l1: "One morning", t1: 26.6, out: 30.9 },
  { l1: "Gold from the", t1: 31.18, l2: "American River!", t2: 32.72, tone: "gold", out: 34.15, size2: 124 },
  { l1: "The town", t1: 34.2, l2: "laughs", t2: 34.74, tone: "pink", out: 37.6 },
  { l1: "Only gold here?", t1: 37.9, l2: "the sunset!", t2: 39.48, tone: "gold", out: 40.45 },
  { l1: "He tips it", t1: 42.02, l2: "gold dust", t2: 43.08, tone: "gold", out: 45.5 },
  { l1: "1848 news", t1: 45.7, l2: "weeks late", t2: 48.74, tone: "peach", out: 49.7 },
  { l1: "Gold stories", t1: 49.84, l2: "often fake", t2: 51.14, tone: "pink", out: 52.7 },
  { l1: "Not a story", t1: 52.74, l2: "they see it", t2: 55.62, tone: "gold", out: 59.85 },
  { l1: "Up the river", t1: 59.94, l2: "knives & spoons", t2: 63.36, tone: "cyan", out: 64.9, size2: 124 },
  { l1: "The only store", t1: 65.2, l2: "is his", t2: 67.42, tone: "peach", out: 68.45 },
  { l1: "One man runs", t1: 68.56, l2: "then ten more", t2: 72.78, tone: "pink", out: 74.1 },
  { l1: "Then", t1: 74.18, l2: "the neighbour", t2: 74.68, tone: "pink", out: 75.95 },
  { l1: "Within days", t1: 76.12, l2: "town empty", t2: 77.64, tone: "pink", out: 78.7 },
  { l1: "Everyone stops", t1: 79.16, l2: "at his store", t2: 80.3, tone: "gold", out: 81.45 },
  { l1: "20 cents", t1: 83.62, l2: "$15", t2: 85.48, tone: "pink", out: 86.9 },
  { l1: "That's", t1: 87.0, l2: "75 times", t2: 87.42, tone: "gold", out: 89.35 },
  { l1: "California's", t1: 90.08, l2: "first millionaire", t2: 90.98, tone: "gold", out: 92.25, size2: 116 },
  { l1: "Without", t1: 92.3, l2: "a shovel", t2: 93.52, tone: "lime", out: 94.25 },
  { l1: "Gold in the river?", t1: 94.42, out: 96.65 },
  { l1: "His gold was", t1: 96.76, l2: "the people", t2: 98.06, tone: "lime", out: 99.75 },
  { l1: "Follow", t1: 99.84, l2: "for more", t2: 100.06, tone: "lime", out: 101.6 },
];

export const SamShort: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => {
  const t = useT(); const { fps } = useVideoConfig(); const dt = 1 / fps;
  const sc = SCENES.find((s) => t >= s.a && t < s.b) ?? SCENES[SCENES.length - 1];
  const bx = sc.bx ?? B_WIDE;
  const c = inside(camAt(t, sc.keys), ...bx), p = inside(camAt(Math.max(sc.a, t - dt), sc.keys), ...bx);
  const speed = Math.hypot(c.cx - p.cx, c.cy - p.cy) * c.z / dt;
  const enter = clamp((t - sc.a) / 0.16);
  const blur = Math.max(clamp((speed - 2200) / 9000) * 14, sc.zin ? (1 - enter) * 9 : 0);
  const first = SCENES.indexOf(sc) === 0;
  const W0 = sc.W;
  return <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ filter: "saturate(1.04) contrast(1.05)" }}>
      {sc.screen ? sc.screen(t) : <View cx={c.cx} cy={c.cy} z={c.z * (sc.zin && !first ? 1 + (1 - easeOut(enter)) * 0.18 : 1)} blur={blur}><W0 t={t} /></View>}
      <Vig warm={0.05} dark={0.42} />
    </AbsoluteFill>
    {TITLES.map((x, i) => <Title key={i} l1={x.l1} t1={x.t1} l2={x.l2} t2={x.t2} tone={x.tone} out={x.out} size2={x.size2} />)}
    {t > 91.3 && t < 94.3 ? <SrcCard x={540} y={1560} w={820} at={91.3} head={"The man who sold the shovels became California's first millionaire."} source="Wikipedia · PBS American Experience" size={44} /> : null}
    <Notebook />
    <AbsoluteFill style={{ background: "#000", opacity: clamp((t - 101.2) / 0.6) }} />
    {noAudio ? null : <Audio src={staticFile("sam/mix.wav")} />}
  </AbsoluteFill>;
};
