import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, alongR, camKeys, curve, drift, proj, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, rnd, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';
import { Face } from './S25';
import { ShipIcon } from './S28';
import { CAT } from './S32';

/** Scene 36 (10:55.53–11:30.51): "Usi samjhaute se Crimean Khanate Sultan se azaad ho jaata hai. Par ye azaadi sirf kaagaz par
 * thi. Kyunki 1783 mein Catherine Crimea ko Russia ka hissa ghoshit kar deti hai. Wahan ki ek gehri surakshit khaadi mein Navy
 * ka adda banta hai. Aage chalkar yahi kehlata hai, Sevastopol. Kuch saal baad ek Turkish qile ki jagah par ek naya port basta
 * hai, Odessa. Isi port se Russian gehun jahaazon mein bharkar Europe jaayega. Jo kaam Peter adhoora chhod gaya tha, wo
 * Catherine ne poora kiya. Russia ke paas ab garm Black Sea tak raasta tha."
 * The chain from Crimea to Constantinople snaps → an "आज़ाद" paper over Crimea tears as Catherine arrives; Crimea wipes red
 * under a "1783" stamp → the camera dives into Sevastopol bay; the bay pops up as a painting with an anchor on the shore →
 * back out to an Ottoman fort that becomes the port of Odessa (1794); wheat rolls in from the steppe and ships carry it out
 * through the Straits → JOB 1 card returns: Peter left the south undone, Catherine ticks it → the Black Sea glows warm and a
 * gold road runs from Moscow to Sevastopol. */
export const S36_T0 = 655.53, S36_T1 = 690.51;
export const S36_DUR = S36_T1 - S36_T0;
const NEVER = 1e9;
const T = {
  usi: 655.53, samjhaute: 656.16, crimean: 656.98, khanate: 657.44, sultan: 657.91, azad: 658.73, par: 659.67, ye: 660.04,
  azadi: 660.2, sirf: 660.75, kagaz: 661.2, thi: 661.84, kyunki: 662.0, y1783: 662.45, catherine: 663.84, crimea: 664.33,
  russia: 665.25, hissa: 665.84, ghoshit: 666.11, vahan: 667.13, ek: 667.96, gehri: 668.25, surakshit: 668.64, khadi: 669.24,
  navy: 669.98, adda: 670.53, banta: 670.84, aage: 671.29, chalkar: 671.87, yahi: 672.27, kehlata: 672.64, sev: 673.53,
  kuch: 674.29, saal: 674.85, baad: 675.13, ek2: 675.45, turkish: 675.8, kile: 676.18, jagah: 676.56, naya: 677.35,
  port: 677.73, basta: 678.02, odesa: 678.51, isi: 679.33, port2: 679.91, russian: 680.44, gehun: 680.95, jahazon: 681.27,
  bharkar: 682.02, europe: 682.42, jayega: 682.89, jo: 683.31, kaam: 683.85, peter: 684.15, adhura: 684.58, chhod: 684.98,
  vo: 685.64, catherine2: 686.02, poora: 686.64, kiya: 687.05, russia2: 687.36, paas: 688.2, ab: 688.51, garm: 688.76,
  black: 689.16, rasta: 689.89, tha: 690.29,
};
const POP0 = 669.45, POP1 = 674.2;
const BAKH: [number, number] = [33.86, 44.75];     // Bakhchysarai, the Khan's seat
const CON: [number, number] = [28.98, 41.01];
const SEV: [number, number] = [33.525, 44.616];
const ODE: [number, number] = [30.733, 46.48];

// prettier-ignore
const KEYS: CK[] = [
  K(655.53, 29.5, 42.3, 2200, 33),    // where scene 35 ended
  K(657.6, 31.5, 43.2, 2300, 33),     // Crimea and Constantinople, on one string
  K(659.4, 32.3, 43.8, 2000, 33),
  K(661.0, 34.0, 45.25, 1300, 34),    // the paper over Crimea
  K(663.6, 34.1, 45.3, 1200, 34),
  K(666.9, 33.9, 45.1, 1000, 35),
  K(668.3, 33.6, 44.7, 90, 40),       // down into the bay
  K(669.45, 33.55, 44.617, 5, 44),
  K(674.2, 33.555, 44.617, 6, 44),
  K(675.7, 32.4, 45.6, 900, 36),      // out and west to the Turkish fort
  K(677.3, 30.76, 46.45, 260, 38),
  K(679.2, 30.74, 46.47, 220, 40),
  K(680.7, 31.4, 46.6, 800, 36),      // wheat from the steppe
  K(682.9, 29.6, 43.6, 2300, 33),     // ships out through the Straits
  K(686.8, 31.2, 44.4, 2500, 32),
  K(690.51, 35.5, 49.0, 5200, 30),    // Moscow down to the warm sea
];

const CHAIN_A = curve([BAKH, [32.6, 43.6], [31.0, 42.3], [30.0, 41.8]], 8);
const CHAIN_B = curve([CON, [29.4, 41.3], [29.7, 41.6], [30.0, 41.8]], 8);
const BAY = curve([[33.497, 44.6212], [33.52, 44.6202], [33.55, 44.6192], [33.575, 44.6172], [33.595, 44.6122], [33.61, 44.6062]], 6);
const OUT = curve([[30.75, 46.4], [30.9, 45.4], [30.4, 43.9], [29.5, 42.2], [29.13, 41.23], [29.0, 41.03], [28.2, 40.8], [26.95, 40.55], [26.45, 40.2], [26.22, 40.04], [25.6, 39.7]], 6);
const ROAD = curve([[37.62, 55.75], [36.6, 53.0], [35.4, 50.3], [34.4, 47.8], [33.9, 46.1], [33.6, 45.1], [33.53, 44.62]], 10);
const WHEAT = Array.from({ length: 18 }, (_, i) => [29.9 + 4.6 * rnd(i * 3 + 1), 47.0 + 1.6 * rnd(i * 3 + 2), rnd(i * 3 + 3)] as const);

/** an Ottoman fort: a walled square with a crescent flag */
const Fort: React.FC<{ x: number; y: number; o: number; k: number }> = ({ x, y, o, k }) => (o <= 0 ? null : (
  <svg width={150} height={150} viewBox="0 0 150 150" style={{ position: 'absolute', left: x - 75, top: y - 120, opacity: o, transform: `scale(${0.4 + 0.6 * back(k)})`, transformOrigin: '75px 120px', filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.7))' }}>
    <path d="M20 120 L20 70 L30 70 L30 62 L40 62 L40 70 L55 70 L55 62 L65 62 L65 70 L85 70 L85 62 L95 62 L95 70 L110 70 L110 62 L120 62 L120 70 L130 70 L130 120 Z" fill="#c9b48a" stroke="#3a2a18" strokeWidth={4} />
    <rect x={62} y={92} width={26} height={28} rx={13} fill="#3a2a18" />
    <path d="M75 62 L75 18" stroke="#3a2a18" strokeWidth={4} />
    <path d="M75 18 L118 26 L75 38 Z" fill={COL_OT} />
    <circle cx={92} cy={28} r={6} fill="#fff" /><circle cx={94.5} cy={27} r={5} fill={COL_OT} />
  </svg>
));

/** an ear of wheat */
const Ear: React.FC<{ x: number; y: number; o: number; s: number; r: number }> = ({ x, y, o, s, r }) => (o <= 0 ? null : (
  <svg width={60} height={90} viewBox="0 0 60 90" style={{ position: 'absolute', left: x - 30 * s, top: y - 80 * s, width: 60 * s, height: 90 * s, opacity: o, transform: `rotate(${r}deg)`, filter: 'drop-shadow(0 4px 4px rgba(0,0,0,0.6))' }}>
    <path d="M30 88 L30 30" stroke="#d9b45a" strokeWidth={3.5} />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} fill={COL.gold} stroke="#8a6a1f" strokeWidth={1.2}>
        <ellipse cx={23} cy={64 - i * 9} rx={6} ry={9} transform={`rotate(-28 23 ${64 - i * 9})`} />
        <ellipse cx={37} cy={64 - i * 9} rx={6} ry={9} transform={`rotate(28 37 ${64 - i * 9})`} />
      </g>
    ))}
    <ellipse cx={30} cy={16} rx={5.5} ry={10} fill={COL.gold} stroke="#8a6a1f" strokeWidth={1.2} />
  </svg>
));

export const S36: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S36_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);
  const zf = clamp01((c.mpp - 400) / 3000);

  const annex = clamp01((t - T.hissa + 0.3) / 1.1);
  const odesaG = clamp01((t - T.naya + 0.2) / 1.2);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.12 + 0.36 * zf, line: 0.85 },
    { rings: GEO.baltic1710, col: COL.russia, o: 0.12 + 0.44 * zf, line: 0.9 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.1 + 0.25 * zf, line: 0.8 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.12 + 0.25 * zf, line: 0.9 },
    { rings: AZOV_RING, col: COL.russia, o: 0.6, line: 0.9 },
    { rings: GEO.crimea1700, col: '#c9ced6', o: 0.35 * (1 - annex) * (0.3 + 0.7 * zf), line: 0.8 * (1 - annex), hatch: true },
    { rings: GEO.crimea1700, col: COL.russia, o: 0.14 + 0.36 * clamp01((c.mpp - 100) / 700), wipe: { lon: 33.8, lat: 46.1, g: annex }, line: 0.9 },
    // Odessa's coast, Russian from 1792: only the land round the port, so the later Polish partitions stay out
    { rings: GEO.era['1796'], col: COL.russia, o: 0.12 + 0.4 * zf, wipe: { lon: 30.9, lat: 46.7, g: odesaG, R: 170000 }, line: 0.9 * odesaG },
  ];

  const snap = inOut(clamp01((t - T.azad) / 0.5));
  const chainO = win(t, T.crimean - 0.2, T.par, 0.4, 0.4);
  const shipsF = (i: number) => inOut(clamp01((t - T.jahazon - 0.35 * i) / 2.6));
  const glow = win(t, T.garm - 0.3, NEVER, 0.5, 0.1);
  const lines: LineSpec[] = [
    { ring: CHAIN_A, f: 1 - snap, col: COL_OT, w: 7, dash: '14 8', o: chainO },
    { ring: CHAIN_B, f: 1 - snap, col: COL_OT, w: 7, dash: '14 8', o: chainO },
    { ring: BAY, f: inOut(clamp01((t - T.gehri + 0.1) / 0.8)), col: COL.gold, w: 16, glow: true, o: win(t, T.gehri - 0.2, POP0 + 0.3, 0.2, 0.3) },
    { ring: OUT, f: Math.min(1, shipsF(0) + 0.03), col: '#fff', w: 6, dash: '12 10', o: win(t, T.jahazon - 0.1, T.kaam, 0.2, 0.5) },
    { ring: ROAD, f: inOut(clamp01((t - T.rasta + 0.6) / 1.1)), col: COL.gold, w: 12, head: true, glow: true, o: win(t, T.rasta - 0.7, NEVER, 0.2, 0.1) },
  ];

  const year = yearAt([[0, 1774], [T.y1783 - 0.3, 1783], [T.kuch, 1794], [T.jo - 0.3, 1796]], t, 0.6);
  const bakh = projLL(c, ...BAKH);
  const mid = proj(c, ...alongR(CHAIN_A, 1));
  const crim = projLL(c, 34.2, 45.35);
  const paperK = clamp01((t - T.kagaz + 0.25) / 0.4);
  const rip = inOut(clamp01((t - T.catherine + 0.1) / 0.7));
  const paperO = win(t, T.kagaz - 0.25, T.catherine + 0.7, 0.2, 0.3);
  const stampK = clamp01((t - T.ghoshit + 0.05) / 0.22);
  const stampO = win(t, T.ghoshit - 0.05, T.gehri, 0.05, 0.4);
  const ode = projLL(c, ...ODE);
  const fortO = win(t, T.turkish - 0.2, T.basta + 0.2, 0.3, 0.4);
  const portK = clamp01((t - T.basta + 0.1) / 0.4);
  const cardO = win(t, T.jo - 0.15, T.russia2 + 0.2, 0.3, 0.35);
  const south = win(t, T.adhura - 0.1, T.poora, 0.2, 0.15);
  const tick = clamp01((t - T.poora) / 0.35);
  const sea = projLL(c, 34.0, 43.4);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the Khanate on a string to the Sultan: the string snaps */}
      <Pin c={c} lon={CON[0]} lat={CON[1]} o={win(t, T.usi, T.par, 0.2, 0.4)} hi="सुल्तान" en="CONSTANTINOPLE" size={t > T.sultan - 0.1 ? 30 : 24} side="l" col={t > T.sultan - 0.1 ? COL_OT : '#fff'} />
      <Pin c={c} lon={BAKH[0]} lat={BAKH[1]} o={win(t, T.crimean - 0.2, T.kagaz - 0.2, 0.3, 0.3)} hi="क्रीमियन ख़ानेट" en="THE CRIMEAN KHANATE" size={26} side="r" col="#c9ced6" />
      {t > T.azad - 0.05 && t < T.azad + 0.7 && (
        <svg width={240} height={240} viewBox="-120 -120 240 240" style={{ position: 'absolute', left: mid.x - 120, top: mid.y - 120, opacity: 1 - clamp01((t - T.azad) / 0.7) }}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2, r = 20 + 90 * inOut(clamp01((t - T.azad) / 0.5));
            return <path key={i} d={`M${Math.cos(a) * 14} ${Math.sin(a) * 14} L${Math.cos(a) * r} ${Math.sin(a) * r}`} stroke={COL.gold} strokeWidth={5} strokeLinecap="round" />;
          })}
        </svg>
      )}
      <Words t={t} words={[['उसी', T.usi], ['समझौते', T.samjhaute], ['से', 656.67], ['क्रीमियन', T.crimean], ['ख़ानेट', T.khanate]]} y={70} size={100} hl={[3, 4]} hlCol={COL.gold} out={T.sultan - 0.05} en="WITH THE SAME TREATY, THE CRIMEAN KHANATE" enAt={T.crimean} />
      <Words t={t} words={[['सुल्तान', T.sultan], ['से', 658.49], ['आज़ाद', T.azad], ['हो', 659.16], ['जाता', 659.27], ['है', 659.56]]} y={70} size={110} hl={[2]} hlCol={COL.gold} out={T.par - 0.05} en="BREAKS FREE OF THE SULTAN" enAt={T.azad} />

      {/* freedom on paper, torn when Catherine arrives */}
      {paperO > 0 && (
        <div style={{ position: 'absolute', left: crim.x - 200, top: crim.y - 150, width: 400, height: 230, opacity: paperO, transform: `translateY(${(1 - inOut(paperK)) * 90}px) rotate(${-4 + 2 * inOut(paperK)}deg)` }}>
          {[0, 1].map((h) => (
            <div key={h} style={{ position: 'absolute', left: h * 200, top: 0, width: 200, height: 230, overflow: 'hidden', transform: `translate(${(h ? 1 : -1) * 120 * rip}px, ${70 * rip}px) rotate(${(h ? 1 : -1) * 22 * rip}deg)`, transformOrigin: h ? '0% 100%' : '100% 100%',
              clipPath: h ? 'polygon(6% 0, 100% 0, 100% 100%, 0 100%, 8% 82%, 2% 64%, 9% 46%, 3% 28%, 10% 12%)' : 'polygon(0 0, 106% 0, 110% 12%, 103% 28%, 109% 46%, 102% 64%, 108% 82%, 100% 100%, 0 100%)' }}>
              <div style={{ position: 'absolute', left: -h * 200, top: 0, width: 400, height: 230, background: 'linear-gradient(160deg, #f3e6c8, #e0cb98)', boxShadow: '0 14px 30px rgba(0,0,0,0.6)' }}>
                <div style={{ position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 84, color: '#3a2a18' }}>आज़ाद</div>
                <div style={{ position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center', fontFamily: EN, fontWeight: 800, fontSize: 18, letterSpacing: 5, color: '#6b5232' }}>CRIMEA · "INDEPENDENT"</div>
                <div style={{ position: 'absolute', left: 0, right: 0, top: 174, textAlign: 'center', fontFamily: EN, fontWeight: 700, fontSize: 14, letterSpacing: 4, color: '#8a7350' }}>1774</div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Words t={t} words={[['पर', T.par], ['ये', T.ye], ['आज़ादी', T.azadi], ['सिर्फ़', T.sirf], ['काग़ज़', T.kagaz], ['पर', 661.62], ['थी', T.thi]]} y={70} size={104} hl={[3, 4]} hlCol={COL.gold} out={T.kyunki - 0.05} en="BUT THAT FREEDOM WAS ONLY ON PAPER" enAt={T.kagaz} />

      {/* 1783: Catherine makes Crimea Russian */}
      <Face x={crim.x - 470} y={crim.y - 70} r={110} src={PLATE('R3')} w={CAT.w} l={CAT.l} tp={CAT.tp} ring={t > T.ghoshit ? COL.gold : COL.russia}
        o={win(t, T.catherine - 0.25, T.vahan + 0.2, 0.25, 0.35)} k={clamp01((t - T.catherine + 0.25) / 0.4)} />
      {stampO > 0 && (
        <div style={{ position: 'absolute', left: crim.x - 190, top: crim.y - 30, width: 380, opacity: stampO, transform: `scale(${1.7 - 0.7 * inOut(stampK)}) rotate(-7deg)`, padding: '10px 0 8px', border: `7px solid ${COL.russia}`, borderRadius: 14, background: 'rgba(12,14,18,0.55)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 52, color: COL.russia, lineHeight: 1.1 }}>रूस का हिस्सा</div>
          <div style={{ fontFamily: EN, fontWeight: 900, fontSize: 20, letterSpacing: 5, color: COL.russia }}>ANNEXED · 1783</div>
        </div>
      )}
      <Words t={t} words={[['क्योंकि', T.kyunki], ['1783', T.y1783], ['में', 663.2], ['कैथरीन', T.catherine]]} y={70} size={110} hl={[1, 3]} hlCol={COL.gold} out={T.crimea - 0.05} en="BECAUSE IN 1783, CATHERINE" enAt={T.catherine} />
      <Words t={t} words={[['क्रीमिया', T.crimea], ['को', 665.04], ['रूस', T.russia], ['का', 665.71], ['हिस्सा', T.hissa], ['घोषित', T.ghoshit], ['कर', 666.53], ['देती', 666.71], ['है', 667.0]]} y={70} size={96} hl={[0, 4]} hlCol={COL.russia} out={T.vahan - 0.05} en="DECLARES CRIMEA PART OF RUSSIA" enAt={T.hissa} />

      {/* a deep, safe bay */}
      <MapLabel c={c} lon={33.56} lat={44.632} hi="गहरी, सुरक्षित खाड़ी" en="A DEEP, SHELTERED BAY" size={30} col={COL.gold} o={win(t, T.surakshit - 0.1, POP0 + 0.2, 0.3, 0.2)} />
      <Words t={t} words={[['वहाँ', T.vahan], ['की', 667.76], ['एक', T.ek], ['गहरी', T.gehri], ['सुरक्षित', T.surakshit], ['खाड़ी', T.khadi], ['में', 669.58]]} y={70} size={100} hl={[3, 4, 5]} hlCol={COL.gold} out={POP0 + 0.1} en="THERE, IN A DEEP, SAFE BAY" enAt={T.surakshit} />

      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={960} ay={560} tilt={c.tilt} push={0.07} truck={0.9} fx="dust" fxAmt={0.35}
        grade="contrast(1.06) saturate(0.85) brightness(0.97)"
        layers={[
          { src: PLATE('43'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('44'), x: 1040, y: 560, w: 960, depth: 120 },
        ]} />
      {t > POP0 && t < POP1 + 0.2 && (
        <>
          <Words t={t} words={[['नेवी', T.navy], ['का', 670.35], ['अड्डा', T.adda], ['बनता', T.banta], ['है', 671.16]]} y={850} size={100} hl={[0, 2]} hlCol={COL.gold} out={T.aage - 0.05} en="A NAVY BASE GOES UP" enAt={T.adda} />
          <Words t={t} words={[['आगे', T.aage], ['चलकर', T.chalkar], ['यही', T.yahi], ['कहलाता', T.kehlata], ['है', 673.13]]} y={880} size={84} out={T.sev - 0.05} en="AND IN TIME IT IS CALLED" enAt={T.yahi} />
          <Words t={t} words={[['सेवास्तोपोल', T.sev]]} y={820} size={140} hl={[0]} hlCol={COL.gold} out={POP1 - 0.05} en="SEVASTOPOL" enAt={T.sev + 0.1} />
        </>
      )}
      <AiTag o={win(t, POP0 + 0.2, POP1, 0.3, 0.3)} text="IMAGE" />
      <Pin c={c} lon={SEV[0]} lat={SEV[1]} o={win(t, POP1 + 0.3, NEVER, 0.3, 0.1)} hi="सेवास्तोपोल" en="SEVASTOPOL · 1783" size={26} side="r" col={COL.gold} />

      {/* a Turkish fort becomes the port of Odessa */}
      <Fort x={ode.x} y={ode.y} o={fortO} k={clamp01((t - T.turkish + 0.2) / 0.4)} />
      <MapLabel c={c} lon={ODE[0] + 0.3} lat={ODE[1] - 0.22} hi="तुर्की क़िला" en="KHADJIBEY · AN OTTOMAN FORT" size={24} col={COL_OT} o={win(t, T.kile - 0.1, T.basta, 0.3, 0.3)} />
      {portK > 0 && (
        <svg width={120} height={120} viewBox="0 0 100 100" style={{ position: 'absolute', left: ode.x - 60, top: ode.y - 175, opacity: clamp01(portK * 2), transform: `scale(${back(portK)})`, transformOrigin: '60px 120px', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.7))' }}>
          <circle cx={50} cy={50} r={46} fill="rgba(12,14,18,0.85)" stroke={COL.gold} strokeWidth={5} />
          <g stroke={COL.gold} strokeWidth={7} fill="none" strokeLinecap="round">
            <circle cx={50} cy={24} r={7} /><path d="M50 31 L50 80 M36 42 L64 42 M26 62 Q30 80 50 80 Q70 80 74 62" />
          </g>
        </svg>
      )}
      <Pin c={c} lon={ODE[0]} lat={ODE[1]} o={win(t, T.odesa - 0.15, NEVER, 0.25, 0.1)} hi="ओडेसा" en="ODESSA · 1794" size={t < T.isi + 1.5 ? 34 : 26} side="r" col={COL.gold} />
      <Words t={t} words={[['कुछ', T.kuch], ['साल', T.saal], ['बाद', T.baad]]} y={70} size={110} hl={[]} out={T.ek2 - 0.05} en="A FEW YEARS LATER" enAt={T.saal} />
      <Words t={t} words={[['एक', T.ek2], ['तुर्की', T.turkish], ['क़िले', T.kile], ['की', 676.44], ['जगह', T.jagah], ['पर', 676.84]]} y={70} size={104} hl={[1, 2]} hlCol={COL_OT} out={T.naya - 0.25} en="WHERE A TURKISH FORT STOOD" enAt={T.kile} />
      <Words t={t} words={[['एक', 677.15], ['नया', T.naya], ['पोर्ट', T.port], ['बसता', T.basta], ['है', 678.38]]} y={70} size={110} hl={[1, 2]} hlCol={COL.gold} out={T.odesa - 0.25} en="A NEW PORT GOES UP" enAt={T.port} />
      <Words t={t} words={[['ओडेसा', T.odesa]]} y={70} size={140} hl={[0]} hlCol={COL.gold} out={T.isi - 0.05} en="ODESSA" enAt={T.odesa + 0.1} />

      {/* wheat from the steppe, out by ship to Europe */}
      {WHEAT.map(([lon, lat, r], i) => {
        const at = T.gehun - 0.4 + 0.5 * r;
        const k = clamp01((t - at) / 0.3);
        const go = inOut(clamp01((t - T.jahazon + 0.2 - 0.4 * r) / 0.9));
        const p0 = projLL(c, lon, lat), p1 = projLL(c, ODE[0], ODE[1] + 0.05);
        const o = k * (1 - clamp01((go - 0.8) / 0.2));
        return <Ear key={i} x={p0.x + (p1.x - p0.x) * go} y={p0.y + (p1.y - p0.y) * go} o={o} s={(0.9 + 0.4 * r) * (1 - 0.5 * go) * back(k)} r={-12 + 24 * r} />;
      })}
      {[0, 1, 2].map((i) => {
        const fi = shipsF(i);
        const o = win(t, T.jahazon + 0.35 * i - 0.1, T.kaam, 0.3, 0.4) * (fi > 0 ? 1 : 0);
        if (o <= 0) return null;
        const p = proj(c, ...alongR(OUT, fi)), q = proj(c, ...alongR(OUT, Math.min(1, fi + 0.01)));
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: 0, transform: q.x < p.x - 0.5 ? 'scaleX(-1)' : undefined, transformOrigin: `${p.x}px ${p.y}px` }}>
            <ShipIcon x={p.x} y={p.y} col="#f3e6c8" o={o} s={1.3} />
          </div>
        );
      })}
      <MapLabel c={c} lon={27.2} lat={39.4} hi="यूरोप की ओर" en="WHEAT TO EUROPE" size={28} col={COL.gold} o={win(t, T.europe - 0.1, T.kaam, 0.3, 0.4)} />
      <Words t={t} words={[['इसी', T.isi], ['पोर्ट', T.port2], ['से', 680.16], ['रशियन', T.russian], ['गेहूँ', T.gehun]]} y={70} size={104} hl={[4]} hlCol={COL.gold} out={T.jahazon - 0.05} en="FROM THIS PORT, RUSSIAN WHEAT" enAt={T.gehun} />
      <Words t={t} words={[['जहाज़ों', T.jahazon], ['में', 681.85], ['भरकर', T.bharkar], ['यूरोप', T.europe], ['जाएगा', T.jayega]]} y={70} size={104} hl={[3]} hlCol={COL.gold} out={T.jo - 0.05} en="WILL SAIL TO EUROPE" enAt={T.europe} />

      {/* job 1 returns: Peter left the south undone, Catherine finishes it */}
      {cardO > 0 && (
        <div style={{ position: 'absolute', left: 670, top: 300, width: 580, height: 390, opacity: cardO, transform: `scale(${back(clamp01((t - T.jo + 0.15) / 0.4))})`, transformOrigin: 'center top' }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 18, background: 'linear-gradient(160deg, #1d222b, #0f1217)', border: `4px solid ${COL.gold}`, boxShadow: `0 16px 40px rgba(0,0,0,0.75), 0 0 ${40 * win(t, T.poora, NEVER, 0.1, 0.1)}px rgba(255,210,63,0.75)` }} />
          <div style={{ position: 'absolute', left: 26, top: 18, fontFamily: EN, fontWeight: 900, fontSize: 20, letterSpacing: 4, color: COL.gold }}>JOB 1</div>
          <svg viewBox="0 0 100 100" width={70} height={70} style={{ position: 'absolute', right: 26, top: 10 }}>
            <g fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round">{[34, 52, 70].map((y) => <path key={y} d={`M14 ${y} q9 -10 18 0 t18 0 t18 0 t18 0`} />)}</g>
          </svg>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#fff' }}>समुंदर तक पहुँचना</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 144, textAlign: 'center', fontFamily: EN, fontWeight: 700, fontSize: 16, letterSpacing: 4, color: 'rgba(255,255,255,0.7)' }}>REACH THE SEA</div>
          {[
            { hi: 'उत्तर · बाल्टिक सागर', en: 'NORTH · THE BALTIC · PETER', done: 1, glow: 0, y: 200 },
            { hi: 'दक्षिण · काला सागर', en: tick > 0 ? 'SOUTH · THE BLACK SEA · CATHERINE' : 'SOUTH · THE BLACK SEA', done: tick, glow: tick > 0 ? 0 : south, y: 290 },
          ].map((r) => (
            <div key={r.y} style={{ position: 'absolute', left: 34, right: 34, top: r.y, height: 74, borderRadius: 12, background: r.glow > 0 ? `rgba(229,57,70,${0.12 + 0.18 * r.glow * (0.5 + 0.5 * Math.sin(t * 8))})` : r.done > 0.5 ? 'rgba(255,210,63,0.12)' : 'rgba(255,255,255,0.05)', border: `2px solid ${r.glow > 0 ? COL.russia : r.done > 0.5 ? COL.gold : 'rgba(255,255,255,0.25)'}` }}>
              <div style={{ position: 'absolute', left: 14, top: 14, width: 46, height: 46, borderRadius: 10, border: `4px solid ${r.done > 0 ? COL.gold : 'rgba(255,255,255,0.75)'}`, background: r.done > 0 ? COL.gold : 'transparent' }}>
                {r.done > 0 && (
                  <svg width={46} height={46} viewBox="0 0 70 70" style={{ position: 'absolute', left: -4, top: -4, transform: `scale(${back(r.done)})` }}>
                    <path d="M14 36 L29 51 L57 19" stroke="#1b1d21" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                {r.glow > 0 && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: EN, fontWeight: 900, fontSize: 32, color: COL.russia, transform: `scale(${back(r.glow)})` }}>?</div>}
              </div>
              <div style={{ position: 'absolute', left: 80, top: 6, fontFamily: HI, fontWeight: 800, fontSize: 36, color: r.done > 0.5 ? COL.gold : '#fff' }}>{r.hi}</div>
              <div style={{ position: 'absolute', left: 82, top: 50, fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>{r.en}</div>
            </div>
          ))}
        </div>
      )}
      <Face x={540} y={520} r={105} src={IMG('19')} w={727} l={-157} tp={-5} ring={t > T.adhura ? COL.russia : '#fff'}
        o={win(t, T.peter - 0.25, T.russia2 + 0.2, 0.25, 0.35)} k={clamp01((t - T.peter + 0.25) / 0.4)} />
      <Face x={1380} y={520} r={105} src={PLATE('R3')} w={CAT.w} l={CAT.l} tp={CAT.tp} ring={t > T.poora ? COL.gold : COL.russia}
        o={win(t, T.catherine2 - 0.25, T.russia2 + 0.2, 0.25, 0.35)} k={clamp01((t - T.catherine2 + 0.25) / 0.4)} />
      <Words t={t} words={[['जो', T.jo], ['काम', T.kaam], ['पीटर', T.peter], ['अधूरा', T.adhura], ['छोड़', T.chhod], ['गया', 685.2], ['था', 685.42]]} y={70} size={100} hl={[2, 3]} hlCol={COL.russia} out={T.vo - 0.05} en="THE JOB PETER LEFT HALF DONE" enAt={T.adhura} />
      <Words t={t} words={[['वो', T.vo], ['कैथरीन', T.catherine2], ['ने', 686.45], ['पूरा', T.poora], ['किया', T.kiya]]} y={70} size={110} hl={[1, 3]} hlCol={COL.gold} out={T.russia2 - 0.05} en="CATHERINE FINISHED" enAt={T.poora} />

      {/* a road from Moscow to a warm sea */}
      {glow > 0 && (
        <div style={{ position: 'absolute', left: sea.x - 520, top: sea.y - 300, width: 1040, height: 600, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,150,60,0.55), rgba(255,120,40,0.2) 60%, transparent)', mixBlendMode: 'screen', opacity: glow * (0.8 + 0.2 * Math.sin(t * 3)) }} />
      )}
      <MapLabel c={c} lon={34.0} lat={43.3} hi="गर्म पानी" en="WARM WATER" size={34} col={COL.gold} o={win(t, T.garm, NEVER, 0.3, 0.1)} />
      <Pin c={c} lon={37.62} lat={55.75} o={win(t, T.rasta - 0.7, NEVER, 0.3, 0.1)} hi="मॉस्को" en="MOSCOW" size={26} side="r" col="#fff" />
      <Words t={t} words={[['रूस', T.russia2], ['के', 688.07], ['पास', T.paas], ['अब', T.ab], ['गर्म', T.garm], ['ब्लैक', T.black], ['सी', 689.51], ['तक', 689.71], ['रास्ता', T.rasta], ['था', T.tha]]} y={70} size={92} hl={[4, 5, 6, 8]} hlCol={COL.gold} en="NOW RUSSIA HAD A ROAD TO THE WARM BLACK SEA" enAt={T.garm} />

      <YearTag v={year} o={t > POP0 - 0.2 && t < POP1 + 0.3 ? 0 : 1} />
      <PrevEnd src="russia/fx/s35_end.jpg" t={t} t0={S36_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified`} />
    </AbsoluteFill>
  );
};
