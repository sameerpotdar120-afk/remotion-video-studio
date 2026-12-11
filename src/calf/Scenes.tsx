// "Your Second Heart": the full timeline. One scene at a time; each has a keyframed camera and its own
// way in and out (whip, zoom-through, pull-out). Times are VO seconds (see episodes/calf/words.json).
import React from "react";
import { AbsoluteFill } from "remotion";
import { VeinView, VeinState, clamp } from "./Body";
import { BodySection } from "./Calf";
import {
  CP, Cam, camK, camSpeed, CK, toScreen, punch, shk, sum2, Xf, Surface, ContactShadow, dropK, Classroom, CLASS_W, CLASS_CALF, landJit, kidUp, KID_HZ,
  FingerWag, Lens, Paper, Clock, Gauge, HalfRing, Graph, Arrow, Cutaway, calfWindow, AdultLegs, FlapPlate, DatePlate, Tick, ANTON, easeIn, easeOut, backOut, ez,
} from "./World";

type C = { x: number; y: number; s: number; r: number };
const withPunch = (c: C, z: number): C => ({ ...c, s: c.s * (1 + z) });
const mblur = (t: number, K: CK[], k = 0.0028, cap = 9) => Math.min(cap, camSpeed(t, K) * k);

// ======================= 0 – 3.65  classroom: the bouncing leg, the finger wag, tilt up into the notebook =======================
const K_CLASS_A: CK[] = [[0, 1020, 1790, 1.55], [1.0, 930, 1620, 1.25], [2.1, 820, 1470, 1.0], [2.7, 820, 1460, 1.0], [3.2, 1120, 1120, 1.05], [3.65, 1160, 392, 3.1]];
const ClassA: React.FC<{ t: number }> = ({ t }) => {
  const c = camK(t, K_CLASS_A); const [jx, jy] = landJit(t);
  return <Xf t={t} id="xa" out={{ at: 3.65, kind: "zoom" }}>
    <Cam c={c} jx={jx} jy={jy} blur={mblur(t, K_CLASS_A)}><Classroom t={t} /></Cam>
    <FingerWag t={t} at={1.14} out={2.45} />
  </Xf>;
};

// ======================= the walnut desk with the study (3.65 – 9.18 and 47.58 – 57.84) =======================
const PAPER1 = { kicker: "Am J Prev Med · 2016", head: "Sitting Time, Fidgeting, and All-Cause Mortality", src: "UK Women's Cohort Study · followed 12 years" };
const K_STUDY_A: CK[] = [[3.65, 540, 880, 1.0], [5.5, 540, 770, 1.12], [6.1, 540, 1240, 0.92], [7.5, 540, 1290, 0.96], [8.22, 540, 1210, 1.0], [9.18, 540, 1170, 1.1]];
const StudyA: React.FC<{ t: number }> = ({ t }) => {
  const c = withPunch(camK(t, K_STUDY_A), punch(t, 7.54, 0.09)); const [jx, jy] = shk(t, 7.54, 14);
  return <Xf t={t} id="xsa" inn={{ at: 3.65, kind: "zoom" }} out={{ at: 9.18, kind: "whip", dy: -1 }}>
    <Cam c={c} jx={jx} jy={jy} blur={mblur(t, K_STUDY_A)}>
      <Surface k="WD01" x={-400} y={-500} w={1900} h={3000} />
      <CP k="PL01" x={800} y={1720} w={820} rot={-22} shadow />
      <Paper t={t} x={540} y={860} w={880} at={3.5} {...PAPER1} hl="Sat 7+ hours a day, barely fidgeted: about 30% higher risk of death" hlAt={5.74} />
      <FlapPlate x={540} y={1560} text="+30%" unit="HIGHER RISK OF DYING" at={6.08} size={150} />
    </Cam>
  </Xf>;
};

// ======================= 9.18 – 10.74  back under the desk: slow-mo bounce, then the leg drops out =======================
const K_CLASS_S: CK[] = [[9.18, 990, 1610, 1.3], [10.4, 960, 1650, 1.42], [10.74, 960, 1700, 1.42]];
const ClassSlow: React.FC<{ t: number }> = ({ t }) => {
  const c = camK(t, K_CLASS_S), fall = easeIn(clamp((t - 10.42) / 0.32));
  return <Xf t={t} id="xcs" inn={{ at: 9.18, kind: "whip", dy: -1 }} out={{ at: 10.74, kind: "whip", dy: -1 }}>
    <Cam c={c} jy={landJit(t, 1.25, 3)[1]}><Classroom t={t} hz={1.25} legDy={fall * 1500} legBlur={fall * 12} /></Cam>
  </Xf>;
};

// ======================= 10.74 – 14.4  mustard paper: the leg and the heart drop in, the arrow, the flap opens =======================
const LEG_A = { x: 650, y: 1830, w: 1244 };
const WIN_A = calfWindow(LEG_A.x, LEG_A.y, LEG_A.w);
const K_MUST_A: CK[] = [[10.74, 540, 1450, 0.74], [11.05, 540, 1440, 0.76], [11.5, 480, 860, 0.98], [12.5, 500, 900, 1.0], [13.0, 540, 1640, 1.12],
  [13.35, 520, 1760, 1.3], [14.18, WIN_A.x, WIN_A.y, 3.7]];
const heartBeat = (t: number, at: number) => { if (t < at) return 0; const b = ((t - at) * 1.5) % 1; return 0.075 * Math.exp(-b * 9) + (b > 0.2 ? 0.045 * Math.exp(-(b - 0.2) * 9) : 0); };
const MustA: React.FC<{ t: number }> = ({ t }) => {
  const c = withPunch(camK(t, K_MUST_A), punch(t, 11.54, 0.07)); const [jx, jy] = sum2(shk(t, 11.0, 10, 0.25), shk(t, 11.35, 12, 0.3));
  const [ly, lsq, lb] = dropK(t, 10.74, 0.28); const [hy, hsq, hb] = dropK(t, 11.07, 0.28);
  const beat = heartBeat(t, 11.54), open = ez(t, 12.92, 13.38);
  const [ox, oy] = toScreen(camK(14.4, K_MUST_A), WIN_A.x, WIN_A.y);
  return <Xf t={t} id="xma" inn={{ at: 10.74, kind: "whip", dy: -1 }} out={{ at: 14.4, kind: "zoom", ox, oy }}>
    <Cam c={c} jx={jx} jy={jy} blur={mblur(t, K_MUST_A, 0.002, 6)}>
      <Surface k="MU01" x={-600} y={-500} w={2300} h={3700} />
      {t >= 10.74 ? <Cutaway x={LEG_A.x} y={LEG_A.y} w={LEG_A.w} open={open} dy={ly} sy={lsq} blur={lb} /> : null}
      {t >= 11.07 ? <>
        <div style={{ position: "absolute", left: 330 - 420, top: 560 - 420 + hy, width: 840, height: 840, borderRadius: "50%",
          background: `radial-gradient(circle, rgba(255,60,40,${0.25 + beat * 4}), rgba(255,60,40,0) 65%)` }} />
        <ContactShadow x={330} y={930} w={380} o={0.35 * clamp((t - 11.25) / 0.1)} />
        <CP k="HT01" x={330} y={560 + hy} w={540} sx={(1 + beat) * (2 - hsq)} sy={(1 + beat) * hsq} blur={hb} shadow />
      </> : null}
      <Arrow t={t} at={12.5} d="M 380 960 Q 360 1330 500 1560" len={640} head={[500, 1560, -30]} />
    </Cam>
  </Xf>;
};

// ======================= 14.4 – 42.08  inside the body (Calf.tsx BodySection) + the "more than half" ring =======================
const Body: React.FC<{ t: number }> = ({ t }) => <Xf t={t} id="xb" out={{ at: 42.08, kind: "whip", dx: -1 }}>
  <BodySection t={t} />
  <HalfRing t={t} at={38.36} x={790} y={1520} r={130} />
</Xf>;

// ======================= office: the still leg (42.08 – 47.58) and the bouncing legs (81.66 – 87.22) =======================
const OFFICE_LEGS = { x: -60, y: 1860, w: 1500 };
const OFFICE_SHIN = { x: OFFICE_LEGS.x + (0.62 - 0.0486) * OFFICE_LEGS.w, y: OFFICE_LEGS.y - (0.7315 - 0.57) * OFFICE_LEGS.w * 16 / 9 };
const K_OFF_A: CK[] = [[42.08, 800, 1420, 1.0], [45.4, 830, 1440, 1.1], [47.58, 850, 1450, 1.13]];
const OfficeA: React.FC<{ t: number }> = ({ t }) => {
  const c = camK(t, K_OFF_A); const [lx, ly] = toScreen(c, OFFICE_SHIN.x, OFFICE_SHIN.y);
  const r = 280 * easeOut(clamp((t - 45.45) / 0.4)); const slide = (1 - easeOut(clamp((t - 45.45) / 0.4))) * -500;
  return <Xf t={t} id="xoa" inn={{ at: 42.08, kind: "whip", dx: -1 }} out={{ at: 47.58, kind: "whip", dx: -1 }}>
    <Cam c={c}><CP k="BG02" x={0} y={0} w={1620} fx={0} fy={0} /><AdultLegs {...OFFICE_LEGS} up={false} /></Cam>
    {t > 45.45 ? <Lens x={lx + slide} y={ly} r={r}><BodySection t={t} /></Lens> : null}
  </Xf>;
};
const K_OFF_B: CK[] = [[81.66, 800, 1420, 1.0], [83.5, 820, 1450, 1.08], [84.7, 850, 1480, 1.15], [85.6, 980, 1330, 1.0], [87.22, 1010, 1300, 1.06]];
const OfficeB: React.FC<{ t: number }> = ({ t }) => {
  const c = camK(t, K_OFF_B);
  const bouncing = t >= 83.56 && t < 84.76, up = bouncing ? ((t * 4.5) % 1) < 0.5 : t > 84.9 && t < 85.55;
  const walk = easeIn(clamp((t - 85.8) / 0.45));
  const [jx, jy] = bouncing ? landJit(t, 4.5, 4) : [0, 0];
  const hrs = 9.75 + 0.25 * ez(t, 85.95, 86.25), cb = t > 85.95 && t < 86.25 ? 6 : 0;
  const [cy, csq] = dropK(t, 85.62, 0.3, 1500);
  return <Xf t={t} id="xob" inn={{ at: 81.66, kind: "whip", dx: -1 }} out={{ at: 87.22, kind: "whip", dx: 1 }}>
    <Cam c={c} jx={jx} jy={jy} blur={mblur(t, K_OFF_B)}>
      <CP k="BG02" x={0} y={0} w={1620} fx={0} fy={0} />
      <AdultLegs {...OFFICE_LEGS} up={up} dx={walk * 1700} blur={walk * 14} />
      {t >= 85.62 ? <div style={{ position: "absolute", left: 0, top: cy, transform: `scaleY(${csq})`, transformOrigin: "1100px 1500px" }}>
        <Clock x={1100} y={1180} r={230} h={hrs} blur={cb} /></div> : null}
    </Cam>
  </Xf>;
};

// ======================= 47.58 – 57.84  back to the study: paper, 12 years, the clock, +30% =======================
const K_STUDY_B: CK[] = [[47.58, 540, 900, 1.0], [49.0, 540, 600, 1.12], [50.6, 540, 610, 1.15], [51.0, 540, 1260, 1.0], [52.14, 540, 1290, 1.02],
  [52.5, 540, 2650, 1.0], [54.0, 540, 2650, 1.05], [55.38, 540, 2660, 1.07], [55.75, 540, 3350, 1.0], [57.84, 540, 3350, 1.08]];
const StudyB: React.FC<{ t: number }> = ({ t }) => {
  const c = withPunch(camK(t, K_STUDY_B), punch(t, 57.12, 0.08)); const [jx, jy] = shk(t, 57.12, 12);
  const h = 9 + 7 * ez(t, 52.55, 53.9), spin = t > 52.6 && t < 53.85 ? 7 : 0;
  const [cy, csq] = dropK(t, 52.1, 0.3, 1600);
  return <Xf t={t} id="xsb" inn={{ at: 47.58, kind: "whip", dx: -1 }} out={{ at: 57.84, kind: "whip", dx: -1 }}>
    <Cam c={c} jx={jx} jy={jy} blur={mblur(t, K_STUDY_B)}>
      <Surface k="WD01" x={-400} y={-500} w={1900} h={4800} />
      <CP k="PL01" x={260} y={1820} w={760} rot={14} shadow />
      <Paper t={t} x={540} y={820} w={880} at={47.62} {...PAPER1} hl="Thousands of women · 7+ hours of sitting a day" hlAt={52.58} />
      <DatePlate x={540} y={1500} at={50.95} tiles={["12", "YEARS"]} />
      {t >= 52.1 ? <div style={{ position: "absolute", left: 0, top: cy, transform: `scaleY(${csq})`, transformOrigin: "540px 2910px" }}>
        <Clock x={540} y={2650} r={260} h={h} blur={spin} label="SITTING" /></div> : null}
      <FlapPlate x={540} y={3350} text="+30%" unit="HIGHER RISK OF DYING" at={55.62} size={150} />
    </Cam>
  </Xf>;
};

// ======================= 57.84 – 60.52  truck along the waiting-room bench: the fidgeters, lime ticks =======================
const BENCH_W = 5400, FT_Y = 5100, FT_W = 1415;
const K_BENCH: CK[] = [[57.84, 1050, 5060, 1.0], [60.3, 4950, 5060, 1.0]];
const Bench: React.FC<{ t: number }> = ({ t }) => {
  const c = camK(t, K_BENCH);
  return <Xf t={t} id="xbe" inn={{ at: 57.84, kind: "whip", dx: -1 }} out={{ at: 60.52, kind: "whip", dx: -1 }}>
    <Cam c={c} blur={Math.min(5, mblur(t, K_BENCH, 0.0016))}>
      <div style={{ position: "absolute", left: 0, top: 0, filter: "blur(4px)" }}><CP k="BG07" x={0} y={0} w={BENCH_W} fx={0} fy={0} /></div>
      {["FT01", "FT02", "FT03", "FT04", "FT05"].map((k, i) => { const x = 1000 + 1000 * i, hz = 3.0 + 0.35 * i;
        const dy = -Math.max(0, Math.sin((t * hz + i * 0.37) * Math.PI * 2)) * 34;
        return <React.Fragment key={k}>
          <ContactShadow x={x} y={FT_Y + 10} w={900} o={0.4} />
          <CP k={k} x={x} y={FT_Y + dy} w={FT_W} fx={0.5} fy={0.738} />
          <Tick x={x + 300} y={4680} size={200} at={59.18 + i * 0.08} />
        </React.Fragment>; })}
    </Cam>
  </Xf>;
};

// ======================= 60.52 – 65.64  the Houston lab: seated heel raises, the sugary drink =======================
const LAB_LEGS = { x: 640, y: 1840, w: 786 };
const K_LAB: CK[] = [[60.52, 810, 1250, 1.0], [61.98, 900, 1480, 1.18], [63.5, 950, 1500, 1.28], [64.18, 1000, 1440, 1.15], [65.3, 1120, 1280, 1.5], [65.64, 1120, 1270, 1.55]];
const CUP = { x: 1250, y: 1200, w: 900 };
const Lab: React.FC<{ t: number }> = ({ t }) => {
  const c = camK(t, K_LAB);
  const up = t > 63.18 && ((t - 63.18) * 0.95) % 1 < 0.5;
  const cupIn = easeOut(clamp((t - 64.18) / 0.45));
  const [ox, oy] = toScreen(camK(65.64, K_LAB), CUP.x + (0.35 - 0.5) * CUP.w, CUP.y);
  return <Xf t={t} id="xl" inn={{ at: 60.52, kind: "whip", dx: -1 }} out={{ at: 65.64, kind: "zoom", ox, oy }}>
    <Cam c={c} blur={mblur(t, K_LAB)}>
      <CP k="BG06" x={0} y={0} w={1620} fx={0} fy={0} />
      <AdultLegs {...LAB_LEGS} up={up} />
      {t > 64.18 ? <CP k="HD02" x={CUP.x + (1 - cupIn) * 900} y={CUP.y} w={CUP.w} blur={(1 - cupIn) * 12} shadow /> : null}
    </Cam>
  </Xf>;
};
const GraphScene: React.FC<{ t: number }> = ({ t }) => <Xf t={t} id="xg" inn={{ at: 65.64, kind: "zoom" }} out={{ at: 68.02, kind: "whip", dx: -1 }}>
  <AbsoluteFill style={{ transform: `scale(${1 + 0.05 * ez(t, 65.64, 68.0) + punch(t, 67.28, 0.05)})` }}><Graph t={t} at={65.64} half={66.46} /></AbsoluteFill>
</Xf>;

// ======================= 68.02 – 71.82  the WHO report =======================
const K_WHO: CK[] = [[68.02, 540, 900, 1.0], [69.6, 540, 780, 1.12], [70.3, 540, 1250, 0.95], [71.82, 540, 1280, 1.02]];
const Who: React.FC<{ t: number }> = ({ t }) => {
  const c = camK(t, K_WHO);
  return <Xf t={t} id="xw" inn={{ at: 68.02, kind: "whip", dx: -1 }} out={{ at: 71.82, kind: "whip", dx: -1 }}>
    <Cam c={c} blur={mblur(t, K_WHO)}>
      <Surface k="WD01" x={-400} y={-500} w={1900} h={3000} />
      <Paper t={t} x={540} y={860} w={880} at={68.05} rot={2} kicker="World Health Organization · 2007" head="WRIGHT Project: Travel and Blood Clots"
        src="WHO Research Into Global Hazards of Travel" hl="4+ hours sitting still: about twice the risk of a clot" hlAt={69.54} />
      <FlapPlate x={540} y={1560} text="4+" unit="HOURS SITTING STILL" at={70.38} size={150} />
    </Cam>
  </Xf>;
};

// ======================= 71.82 – 73.6  plane, bus, road trip (one whip per word), then into the car =======================
const Travel: React.FC<{ t: number; k: string; a: number; b: number; zoomTo?: [number, number] }> = ({ t, k, a, b, zoomTo }) => {
  const K: CK[] = zoomTo ? [[a, 640, 1150, 1.0], [b, zoomTo[0], zoomTo[1], 2.6]] : [[a, 640, 1150, 1.0], [b, 640, 1100, 1.1]];
  const c = camK(t, K);
  return <Xf t={t} id={`xt${k}`} inn={{ at: a, kind: "whip", dx: -1 }} out={zoomTo ? { at: b, kind: "zoom" } : { at: b, kind: "whip", dx: -1 }}>
    <Cam c={c} blur={mblur(t, K, 0.002, 5)}><CP k={k} x={0} y={0} w={1280} fx={0} fy={0} /></Cam>
  </Xf>;
};

// ======================= 73.6 – 76.1  the clot =======================
const Clot: React.FC<{ t: number }> = ({ t }) => {
  const u = ez(t, 73.6, 76.1);
  const s: VeinState = { sq: 0, flow: (t - 73.6) * 0.12, valve: 0.3, pool: 0.65, clot: ez(t, 73.75, 75.4),
    cam: [0.45 - 0.1 * u, 0.9 - 0.45 * u, 5.4 - 1.4 * u], look: [0, 0.25, 0], fov: 30 };
  const [jx, jy] = shk(t, 74.0, 12);
  return <Xf t={t} id="xcl" inn={{ at: 73.6, kind: "zoom" }} out={{ at: 76.1, kind: "pull" }}>
    <AbsoluteFill style={{ transform: `translate(${jx}px,${jy}px) scale(${1 + punch(t, 74.0, 0.09)})` }}><VeinView s={s} t={t} /></AbsoluteFill>
    <FlapPlate x={540} y={1500} text="×2" unit="RISK OF A BLOOD CLOT" at={74.0} size={150} />
  </Xf>;
};

// ======================= 76.1 – 81.66  mustard: risk is still low; leg ≠ running shoes =======================
const K_MUST_B: CK[] = [[76.1, 540, 760, 1.0], [77.7, 540, 780, 1.04], [78.1, 540, 2200, 0.95], [79.9, 560, 2220, 1.0], [81.66, 720, 2300, 1.15]];
const MustB: React.FC<{ t: number }> = ({ t }) => {
  const c = camK(t, K_MUST_B);
  const v = t < 76.3 ? 0.85 : 0.85 - 0.67 * backOut(clamp((t - 76.3) / 0.7));
  const [ly, lsq, lb] = dropK(t, 77.88, 0.3); const [sy, ssq, sb] = dropK(t, 79.4, 0.3);
  const ne = easeOut(clamp((t - 78.88) / 0.3));
  return <Xf t={t} id="xmb" inn={{ at: 76.1, kind: "pull" }} out={{ at: 81.66, kind: "whip", dx: -1 }}>
    <Cam c={c} blur={mblur(t, K_MUST_B)}>
      <Surface k="MU01" x={-600} y={-500} w={2300} h={3700} />
      <Gauge x={540} y={700} r={330} v={v} label="STILL LOW" />
      {t >= 77.88 ? <div style={{ position: "absolute", left: 0, top: ly, transform: `scaleY(${lsq})`, transformOrigin: "290px 2870px", filter: lb > 0.3 ? `blur(${lb}px)` : undefined }}>
        <ContactShadow x={320} y={2860} w={420} /><CP k="LG03" x={290} y={2240} w={900} fx={0.527} fy={0.5} /></div> : null}
      {ne > 0 ? <svg width={1080} height={3000} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.35))" }}>
        <line x1={470} y1={2180} x2={470 + 200 * ne} y2={2180} stroke="#1f150c" strokeWidth={36} strokeLinecap="round" />
        <line x1={470} y1={2280} x2={470 + 200 * ne} y2={2280} stroke="#1f150c" strokeWidth={36} strokeLinecap="round" />
        <line x1={615} y1={2080} x2={615 - 90 * ne} y2={2080 + 300 * ne} stroke="#E3243B" strokeWidth={36} strokeLinecap="round" />
      </svg> : null}
      {t >= 79.4 ? <div style={{ position: "absolute", left: 0, top: sy, transform: `scaleY(${ssq})`, transformOrigin: "830px 2490px", filter: sb > 0.3 ? `blur(${sb}px)` : undefined }}>
        <ContactShadow x={835} y={2490} w={420} /><CP k="SH01" x={835} y={2340} w={560} shadow /></div> : null}
    </Cam>
  </Xf>;
};

// ======================= 87.22 – 96.2  classroom again; finger wag; x-ray of the pump; push into the first frame (loop) =======================
const K_CLASS_B: CK[] = [[87.22, 820, 1460, 1.0], [88.3, 840, 1480, 1.04], [90.9, 880, 1500, 1.08], [91.4, 900, 1540, 1.18], [93.42, 905, 1545, 1.2], [96.2, 1020, 1790, 1.55]];
const pumpState = (t: number): VeinState => { const ph = (t - 90.98) * 1.5, cyc = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
  return { sq: cyc, flow: (t - 90.98) * 1.4 + 0.35 * Math.sin(ph * Math.PI * 2), valve: cyc, pool: 0, clot: 0, cam: [0.3, 0.55, 6.6], look: [0, 0.35, 0], fov: 30 }; };
const ClassB: React.FC<{ t: number }> = ({ t }) => {
  const c = camK(t, K_CLASS_B); const [jx, jy] = landJit(t);
  const r = 290 * easeOut(clamp((t - 90.98) / 0.4)) * (1 - easeIn(clamp((t - 93.25) / 0.35)));
  const [lx, ly] = toScreen(c, CLASS_CALF.x, CLASS_CALF.y);
  return <Xf t={t} id="xcb" inn={{ at: 87.22, kind: "whip", dx: 1 }}>
    <Cam c={c} jx={jx} jy={jy} blur={mblur(t, K_CLASS_B)}><Classroom t={t} /></Cam>
    <FingerWag t={t} at={88.36} out={89.55} />
    {r > 2 ? <Lens x={lx} y={ly} r={r}><VeinView s={pumpState(t)} t={t} /></Lens> : null}
  </Xf>;
};

export const Scenes: React.FC<{ t: number }> = ({ t }) => {
  if (t < 3.65) return <ClassA t={t} />;
  if (t < 9.18) return <StudyA t={t} />;
  if (t < 10.74) return <ClassSlow t={t} />;
  if (t < 14.4) return <MustA t={t} />;
  if (t < 42.08) return <Body t={t} />;
  if (t < 47.58) return <OfficeA t={t} />;
  if (t < 57.84) return <StudyB t={t} />;
  if (t < 60.52) return <Bench t={t} />;
  if (t < 65.64) return <Lab t={t} />;
  if (t < 68.02) return <GraphScene t={t} />;
  if (t < 71.82) return <Who t={t} />;
  if (t < 72.38) return <Travel t={t} k="BG03" a={71.82} b={72.38} />;
  if (t < 73.04) return <Travel t={t} k="BG04" a={72.38} b={73.04} />;
  if (t < 73.6) return <Travel t={t} k="BG05" a={73.04} b={73.6} zoomTo={[640, 941]} />;
  if (t < 76.1) return <Clot t={t} />;
  if (t < 81.66) return <MustB t={t} />;
  if (t < 87.22) return <OfficeB t={t} />;
  return <ClassB t={t} />;
};
void CLASS_W; void kidUp; void KID_HZ; void ANTON;
