import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, Pin, PrevEnd, Shade, Tok, Words, YearTag, camKeys, drift, projLL } from './Doc';
import { mx, my, Ring } from './geo';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 67 (22:43.69–23:08.73): "Ab Zaar ki aakhiri ummeed thi Baltic se bheja gaya ek beda. Saat mahine se zyaada Africa
 * ka chakkar lagaate hue aadhi duniya ka safar. May 1905, Tsushima dweep ke paas aadhi duniya ghoomkar thaka hua beda
 * Japani navy ke saamne aata hai, aur kuch hi ghanton mein sab khatm. Adtees Russian jahaazon mein se Vladivostok pahunche
 * sirf teen. Russia..."
 * The empire → down to the Baltic: the squadron gathers at Libau (October 1904) → out to half the world: the route draws
 * round Africa with a month and km counter (Tangier, the Cape, Madagascar, Cam Ranh) → dive into the Korea Strait by
 * Tsushima (the new Tsushima plate): the tired red column, smoke trailing → the Japanese column crosses ahead, the two
 * battleships stand up facing each other → the battle (Veo, through the map) → back out: 38 ship tokens, 35 sink,
 * 3 sail on to Vladivostok. */
export const S67_T0 = 1363.69, S67_T1 = 1388.73;
export const S67_DUR = S67_T1 - S67_T0;
const T = {
  ab: 1363.69, zaar: 1364.42, aakhiri: 1364.98, ummeed: 1365.44, baltic: 1365.95, bheja: 1366.91, beda: 1367.76,
  saat: 1368.22, mahine: 1368.89, zyada: 1369.44, africa: 1369.89, chakkar: 1370.62, aadhi: 1371.6, duniya: 1372.27,
  safar: 1372.91, may: 1373.58, y1905: 1373.98, tsushima: 1375.49, dweep: 1375.93, aadhi2: 1376.73, ghoom: 1377.73,
  thaka: 1378.22, beda2: 1378.89, japani: 1379.35, navy: 1380.15, saamne: 1380.58, aur: 1381.36, ghanton: 1382.15,
  sab: 1383.07, khatm: 1383.35, adtees: 1383.91, russian: 1384.65, jahazon: 1385.02, vladi: 1385.84, pahunche: 1386.8,
  sirf: 1387.16, teen: 1387.55, russia: 1388.04,
};
const NEVER = 99999;
const JP = '#F4F5F6';
const CLIP0 = 1381.4, CLIP1 = 1383.85;
const ROUTE0 = 1368.2, ROUTE1 = 1373.9;
const LIBAU: [number, number] = [21.01, 56.51], TSU: [number, number] = [129.33, 34.42], VLAD: [number, number] = [131.89, 43.12];
const BATTLE: [number, number] = [129.95, 34.55];

// the voyage, in board metres
const FLEET = GEO.route_fleet as Ring, SURV = GEO.route_survivors as Ring;
const cumOf = (r: Ring) => { const d = [0]; for (let i = 1; i < r.length; i++) d.push(d[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); return d; };
const FCUM = cumOf(FLEET), SCUM = cumOf(SURV);
const along = (r: Ring, d: number[], f: number): [number, number] => {
  const L = d[d.length - 1] * clamp01(f);
  let i = 1;
  while (i < d.length - 1 && d[i] < L) i++;
  const q = (L - d[i - 1]) / Math.max(1, d[i] - d[i - 1]);
  return [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * q, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * q];
};
/** how far along the route a place is (the nearest route point) */
const fracOf = (lon: number, lat: number) => {
  const x = mx(lon), y = my(lat);
  let best = 0, bd = Infinity;
  FLEET.forEach(([a, b], i) => { const dd = Math.hypot(a - x, b - y); if (dd < bd) { bd = dd; best = i; } });
  return FCUM[best] / FCUM[FCUM.length - 1];
};
const toLL = ([x, y]: [number, number]): [number, number] => [x / 111319.49, (Math.atan(Math.exp(y / 6378137)) * 2 - Math.PI / 2) * 180 / Math.PI];
const STOPS: { ll: [number, number]; hi: string; en: string; side: 'r' | 'l' }[] = [
  { ll: [-5.8, 35.78], hi: 'टैंजियर', en: 'TANGIER', side: 'l' },
  { ll: [18.4, -33.9], hi: 'केप', en: 'CAPE OF GOOD HOPE', side: 'r' },
  { ll: [48.27, -13.32], hi: 'मेडागास्कर', en: 'NOSSI-BÉ, MADAGASCAR', side: 'r' },
  { ll: [109.2, 11.9], hi: 'कैम रान्ह', en: 'CAM RANH BAY', side: 'l' },
];
const STOPF = STOPS.map((s) => fracOf(...s.ll));
const routeF = (t: number) => inOut((t - ROUTE0) / (ROUTE1 - ROUTE0));

// the two columns at Tsushima (schematic)
const RU_COL = (k: number): [number, number][] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [129.05 + 0.6 * k + i * -0.16, 33.98 + 0.34 * k + i * -0.095]);
const JP_COL = (k: number): [number, number][] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [129.85 + 0.5 * k + i * -0.14, 35.0 - 0.3 * k + i * 0.085]);

// prettier-ignore
const KEYS: CK[] = [
  K(1363.69, 40.0, 54.0, 3900, 22),    // where scene 66 ended: the empire on fire
  K(1365.9, 21.6, 56.4, 1500, 33),     // the Baltic: the squadron at Libau
  K(1367.9, 21.2, 56.3, 1350, 34),
  K(1369.6, 45.0, 10.0, 13500, 18),    // half the world: round Africa
  K(1372.9, 75.0, 12.0, 13200, 18),
  K(1374.5, 129.7, 34.5, 900, 33),     // dive into the Korea Strait by Tsushima
  K(1376.6, 129.75, 34.5, 430, 37),
  K(1378.9, 129.85, 34.55, 330, 39),
  K(1381.3, 129.9, 34.55, 300, 40),
  K(1384.0, 131.0, 38.6, 1500, 30),    // (behind the clip) Tsushima to Vladivostok
  K(1386.2, 131.2, 39.0, 1550, 30),
  K(1388.73, 133.5, 41.5, 2700, 26),
];

/** a steam warship seen from the side: hull, deck, two funnels in the fleet's colour */
export const Steamer: React.FC<{ x: number; y: number; col: string; o: number; s?: number; flip?: boolean; tilt?: number }> = ({ x, y, col, o, s = 1, flip, tilt = 0 }) => o > 0.01 ? (
  <svg width={80 * s} height={44 * s} viewBox="0 0 80 44" style={{ position: 'absolute', left: x - 40 * s, top: y - 34 * s, opacity: o, transform: `${flip ? 'scaleX(-1) ' : ''}rotate(${tilt}deg)`, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.85))', overflow: 'visible' }}>
    <path d="M4 30 L76 30 L68 40 L10 40 Z" fill="#2b2f36" stroke="#fff" strokeWidth={1.6} />
    <rect x={18} y={23} width={40} height={7} fill="#4a505a" stroke="#fff" strokeWidth={1.2} />
    <rect x={28} y={10} width={7} height={13} fill={col} stroke="#fff" strokeWidth={1.2} />
    <rect x={40} y={10} width={7} height={13} fill={col} stroke="#fff" strokeWidth={1.2} />
    <rect x={8} y={25} width={9} height={5} fill="#4a505a" stroke="#fff" strokeWidth={1} />
    <path d="M60 25 h9 v5 h-9 Z M69 27 h7" fill="#4a505a" stroke="#fff" strokeWidth={1} />
    <path d="M22 23 V4 M54 23 V6" stroke="#fff" strokeWidth={1.2} />
  </svg>
) : null;

/** a flash at sea */
const Burst: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0 || k >= 1) return null;
  const r = (14 + 60 * Math.pow(k, 0.5)) * s;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', opacity: 1 - k, mixBlendMode: 'screen', background: 'radial-gradient(circle, rgba(255,255,240,1) 0%, rgba(255,190,80,0.95) 22%, rgba(230,90,30,0.6) 48%, transparent 100%)' }} />;
};

export const S67: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S67_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.25);
  const rf = routeF(t);
  const libau = projLL(c, ...LIBAU), battle = projLL(c, ...BATTLE);
  const sail = clamp01((t - T.aadhi2 + 0.3) / 4.4);           // the Russian column steams north-east
  const jpIn = clamp01((t - T.japani + 0.3) / 2.2);            // the Japanese column crosses ahead
  const survF = inOut(clamp01((t - T.vladi) / 1.9));
  const sinkK = clamp01((t - T.vladi + 0.1) / 0.9);

  const fills: FillSpec[] = [
    { rings: GEO.russia1905, col: COL.russia, o: 0.16 * clamp01((c.mpp - 700) / 1500), line: c.mpp > 800 ? 1 : 0 },
    { rings: GEO.japan1905, col: JP, o: 0.3 * win(t, T.may, NEVER, 0.5, 0.1), line: 1 },
  ];
  const lines: LineSpec[] = [
    { ring: FLEET, f: rf, col: COL.russia, w: 6, glow: true, head: true, o: win(t, ROUTE0 - 0.1, T.aadhi2, 0.2, 0.6) },
    { ring: SURV, f: survF, col: COL.russia, w: 5, dash: '10 8', head: true, glow: true, o: win(t, T.vladi - 0.1, NEVER, 0.2, 0.1) },
  ];
  const head = projLL(c, ...toLL(along(FLEET, FCUM, rf)));
  const kmNow = Math.round(33000 * rf / 100) * 100;
  const months = Math.min(7, Math.floor(7.4 * rf));

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the Tsar's last hope: the Baltic squadron at Libau */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const at = T.baltic + 0.15 + i * 0.09, p = projLL(c, 17.4 + (i % 5) * 0.8, 57.1 - Math.floor(i / 5) * 0.6);
        return <Steamer key={i} x={p.x} y={p.y} col={COL.russia} o={win(t, at, ROUTE0 + 0.3, 0.25, 0.4)} s={1.1 * back(clamp01((t - at) / 0.35))} />; })}
      <Pin c={c} lon={LIBAU[0]} lat={LIBAU[1]} o={win(t, T.baltic - 0.1, ROUTE0 + 0.6, 0.3, 0.4)} hi="लिबाउ" en="LIBAU (LIEPĀJA) · OCTOBER 1904" size={40} side="r" col={COL.gold} />
      {(() => { const o = win(t, T.beda - 0.1, ROUTE0 + 0.3, 0.25, 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: libau.x - 40, top: libau.y + 120, transform: `translate(-50%, 0) scale(${back(clamp01((t - T.beda + 0.1) / 0.3))})`, opacity: o, padding: '6px 20px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.86)', border: `2px solid ${COL.russia}`, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff' }}>बाल्टिक बेड़ा</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: COL.russia }}>THE BALTIC FLEET · 2ND PACIFIC SQUADRON</div>
        </div>) : null; })()}
      <Words t={t} words={[['अब', T.ab], ['ज़ार', T.zaar], ['की', 1364.78], ['आख़िरी', T.aakhiri], ['उम्मीद', T.ummeed], ['थी', 1365.76]]} y={70} size={120} hl={[3, 4]} hlCol={COL.gold} out={T.baltic - 0.06} en="NOW THE TSAR'S LAST HOPE..." enAt={T.aakhiri} />
      <Words t={t} words={[['बाल्टिक', T.baltic], ['से', 1366.75], ['भेजा', T.bheja], ['गया', 1367.22], ['एक', 1367.47], ['बेड़ा', T.beda]]} y={70} size={120} hl={[0, 5]} hlCol={COL.russia} out={T.saat - 0.06} en="...A FLEET SENT FROM THE BALTIC" enAt={T.beda} />

      {/* half the world, round Africa */}
      {STOPS.map((s, i) => <Pin key={s.en} c={c} lon={s.ll[0]} lat={s.ll[1]} o={win(t, ROUTE0 + (ROUTE1 - ROUTE0) * STOPF[i] - 0.1, T.may + 0.3, 0.25, 0.3)} hi={s.hi} en={s.en} size={30} side={s.side} col={COL.gold} />)}
      <Steamer x={head.x} y={head.y} col={COL.russia} o={win(t, ROUTE0, T.may + 0.4, 0.2, 0.3)} s={1.2} flip={rf > 0.05 && rf < 0.45} />
      {(() => { const o = win(t, ROUTE0 + 0.1, T.may + 0.2, 0.3, 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1460, top: 720, transform: 'translate(-50%, 0)', opacity: o, display: 'flex', gap: 18 }}>
          <div style={{ padding: '10px 22px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.88)', border: '2px solid rgba(255,255,255,0.2)', textAlign: 'center' }}>
            <div style={{ fontFamily: NUM, fontSize: 64, color: '#fff', lineHeight: 1.05 }}>{months}{rf > 0.97 ? '+' : ''}</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 26, color: '#fff' }}>महीने</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 10, letterSpacing: 2.5, color: 'rgba(255,255,255,0.6)' }}>MONTHS AT SEA</div>
          </div>
          <div style={{ padding: '10px 22px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.gold}`, textAlign: 'center' }}>
            <div style={{ fontFamily: NUM, fontSize: 64, color: COL.gold, lineHeight: 1.05 }}>{kmNow.toLocaleString('en-IN')}</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 26, color: '#fff' }}>किलोमीटर</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 10, letterSpacing: 2.5, color: 'rgba(255,255,255,0.6)' }}>KM · ABOUT 18,000 NAUTICAL MILES</div>
          </div>
        </div>) : null; })()}
      <Words t={t} words={[['सात', T.saat], ['महीने', T.mahine], ['से', 1369.31], ['ज़्यादा', T.zyada], ['अफ़्रीका', T.africa], ['का', 1370.47], ['चक्कर', T.chakkar], ['लगाते', 1370.96], ['हुए', 1371.36]]} y={70} size={100} hl={[0, 1, 4]} out={T.aadhi - 0.06} en="MORE THAN SEVEN MONTHS, ROUND AFRICA..." enAt={T.africa} />
      <Words t={t} words={[['आधी', T.aadhi], ['दुनिया', T.duniya], ['का', 1372.76], ['सफ़र', T.safar]]} y={70} size={120} hl={[0, 1]} out={T.may - 0.06} en="...HALF THE WORLD" enAt={T.duniya} />

      {/* Tsushima: the tired fleet meets the Japanese navy */}
      <Pin c={c} lon={TSU[0]} lat={TSU[1]} o={win(t, T.tsushima - 0.1, CLIP0 + 0.1, 0.3, 0.2)} hi="सुशिमा द्वीप" en="TSUSHIMA ISLAND" size={c.mpp > 600 ? 34 : 40} side="l" col={COL.gold} />
      {RU_COL(sail).map((p, i) => { const q = projLL(c, ...p), o = win(t, T.aadhi2 - 0.2 + i * 0.05, CLIP0 + 0.05, 0.3, 0.1);
        return o > 0 ? (
          <React.Fragment key={`r${i}`}>
            {[1, 2, 3].map((j) => <div key={j} style={{ position: 'absolute', left: q.x - 18 - j * 16, top: q.y - 30 - j * 5, width: 16 + j * 7, height: 12 + j * 5, borderRadius: '50%', background: 'rgba(70,70,72,0.55)', filter: 'blur(3px)', opacity: o }} />)}
            <Steamer x={q.x} y={q.y} col={COL.russia} o={o} s={0.85} tilt={-8} />
          </React.Fragment>) : null; })}
      {JP_COL(jpIn).map((p, i) => { const q = projLL(c, ...p); return <Steamer key={`j${i}`} x={q.x} y={q.y} col={JP} o={win(t, T.japani - 0.2 + i * 0.05, CLIP0 + 0.05, 0.3, 0.1)} s={0.85} flip tilt={6} />; })}
      {[0, 1, 2, 3, 4, 5].map((i) => { const ru = RU_COL(sail)[i], q = projLL(c, ru[0], ru[1]); return <Burst key={`b${i}`} x={q.x} y={q.y - 10} k={(t - T.saamne - 0.1 - i * 0.13) / 0.6} s={0.8} />; })}
      {(() => { const o = win(t, T.thaka - 0.1, T.japani, 0.25, 0.3), p = projLL(c, ...RU_COL(sail)[0]); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x + 60, top: p.y + 40, transform: `scale(${back(clamp01((t - T.thaka + 0.1) / 0.3))})`, transformOrigin: '0 0', opacity: o, padding: '5px 18px 3px', borderRadius: 10, background: 'rgba(8,10,14,0.86)', border: `2px solid ${COL.russia}`, whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#fff' }}>थका हुआ बेड़ा</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: COL.russia }}>7 MONTHS AT SEA · FOULED HULLS, WORN CREWS</div>
        </div>) : null; })()}
      {(() => { const o = win(t, T.navy - 0.1, T.aur, 0.25, 0.3), p = projLL(c, ...JP_COL(jpIn)[0]); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x + 50, top: p.y - 70, transform: `scale(${back(clamp01((t - T.navy + 0.1) / 0.3))})`, transformOrigin: '0 100%', opacity: o, padding: '5px 18px 3px', borderRadius: 10, background: 'rgba(8,10,14,0.86)', border: `2px solid ${JP}`, whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#fff' }}>जापानी नेवी</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.7)' }}>ADMIRAL TŌGŌ'S FLEET</div>
        </div>) : null; })()}
      <Tok src={IMG('91')} asp={ASP('91')} x={440} y={720} h={250} o={win(t, T.japani - 0.05, CLIP0 + 0.05, 0.3, 0.1)} pop={(t - T.japani + 0.05) / 0.4} i={1} />
      <Tok src={IMG('92')} asp={ASP('92')} x={1480} y={720} h={250} o={win(t, T.navy - 0.05, CLIP0 + 0.05, 0.3, 0.1)} pop={(t - T.navy + 0.05) / 0.4} i={2} />
      <AiTag o={win(t, T.japani + 0.3, CLIP0, 0.3, 0.1)} text="IMAGE" />
      <Words t={t} words={[['मई', T.may], ['1905', T.y1905], ['सुशिमा', T.tsushima], ['द्वीप', T.dweep], ['के', 1376.2], ['पास', 1376.33]]} y={70} size={120} hl={[0, 1, 2, 3]} hlCol={COL.gold} out={T.aadhi2 - 0.06} en="MAY 1905, OFF TSUSHIMA ISLAND" enAt={T.tsushima} />
      <Words t={t} words={[['आधी', T.aadhi2], ['दुनिया', 1377.29], ['घूमकर', T.ghoom], ['थका', T.thaka], ['हुआ', 1378.58], ['बेड़ा', T.beda2]]} y={70} size={110} hl={[3, 4]} hlCol={COL.russia} out={T.japani - 0.06} en="THE FLEET, WORN OUT FROM HALF A WORLD AT SEA..." enAt={T.thaka} />
      <Words t={t} words={[['जापानी', T.japani], ['नेवी', T.navy], ['के', 1380.42], ['सामने', T.saamne], ['आता', 1380.98], ['है', 1381.24]]} y={70} size={120} hl={[0, 1]} hlCol="#cfe2ff" out={CLIP0 - 0.05} en="...MEETS THE JAPANESE NAVY" enAt={T.navy} />

      {/* the battle (Veo, through the map) */}
      <Clip T0={S67_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V24.mp4" from={3.0} rate={1} enter="dive" exit="dive" ax={battle.x} ay={battle.y} tilt={c.tilt} grade="contrast(1.05) saturate(0.85)" />
      <AiTag o={win(t, CLIP0 + 0.3, CLIP1 - 0.3, 0.2, 0.2)} text="VIDEO" />
      <Words t={t} words={[['और', T.aur], ['कुछ ही', 1381.82], ['घंटों', T.ghanton], ['में', 1382.47], ['सब', T.sab], ['ख़त्म', T.khatm]]} y={840} size={110} hl={[1, 2, 5]} hlCol={COL.russia} out={CLIP1 + 0.05} en="AND IN A FEW HOURS IT IS ALL OVER" enAt={T.khatm} />

      {/* 38 ships, 3 reach Vladivostok */}
      <Pin c={c} lon={VLAD[0]} lat={VLAD[1]} o={win(t, T.vladi - 0.1, NEVER, 0.3, 0.1)} hi="व्लादिवोस्तोक" en="VLADIVOSTOK" size={40} side="r" col={COL.gold} />
      <Pin c={c} lon={TSU[0]} lat={TSU[1]} o={win(t, CLIP1 + 0.1, NEVER, 0.3, 0.1)} hi="सुशिमा" en="TSUSHIMA · 27–28 MAY 1905" size={30} side="l" col={COL.gold} />
      {[0, 1, 2].map((i) => { const q = projLL(c, ...toLL(along(SURV, SCUM, Math.max(0, survF - i * 0.06)))); return <Steamer key={`s${i}`} x={q.x + (i - 1) * 26} y={q.y + i * 10} col={COL.russia} o={win(t, T.vladi, NEVER, 0.3, 0.1)} s={0.9} />; })}
      {(() => { const o = win(t, T.adtees - 0.1, NEVER, 0.25, 0.1); if (o <= 0) return null; const survivors = [4, 17, 33];
        return (
          <div style={{ position: 'absolute', left: 1440, top: 250, transform: 'translate(-50%, 0)', opacity: o, padding: '12px 22px 10px', borderRadius: 16, background: 'rgba(8,10,14,0.86)', border: '2px solid rgba(255,255,255,0.18)' }}>
            <div style={{ position: 'relative', width: 10 * 52, height: 4 * 44 }}>
              {Array.from({ length: 38 }).map((_, i) => { const at = T.adtees + i * 0.025, live = survivors.includes(i), k = live ? 0 : clamp01((sinkK - (i % 7) * 0.05) / 0.6);
                return <Steamer key={i} x={(i % 10) * 52 + 26} y={Math.floor(i / 10) * 44 + 34 + 14 * k} col={live && sinkK > 0 ? COL.gold : COL.russia} o={clamp01((t - at) / 0.2) * (1 - 0.8 * k)} s={0.62} tilt={live ? 0 : 18 * k} />; })}
            </div>
            <div style={{ marginTop: 6 }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff' }}><span style={{ fontFamily: NUM, fontSize: 40 }}>38</span> रशियन जहाज़ <span style={{ fontFamily: EN, fontSize: 11, letterSpacing: 2.5, color: 'rgba(255,255,255,0.6)' }}>RUSSIAN SHIPS</span></div>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: COL.gold, opacity: clamp01((t - T.teen + 0.1) / 0.3) }}>पहुँचे सिर्फ़ <span style={{ fontFamily: NUM, fontSize: 52 }}>3</span> <span style={{ fontFamily: EN, fontSize: 11, letterSpacing: 2.5 }}>ALMAZ · BRAVY · GROZNY</span></div>
            </div>
          </div>); })()}
      <Words t={t} words={[['अड़तीस', T.adtees], ['रशियन', T.russian], ['जहाज़ों', T.jahazon], ['में', 1385.4], ['से', 1385.56]]} y={70} size={120} hl={[0]} hlCol={COL.russia} out={T.vladi - 0.06} en="OF THIRTY-EIGHT RUSSIAN SHIPS..." enAt={T.adtees} />
      <Words t={t} words={[['व्लादिवोस्तोक', T.vladi], ['पहुँचे', T.pahunche], ['सिर्फ़', T.sirf], ['तीन', T.teen]]} y={70} size={120} hl={[2, 3]} hlCol={COL.gold} out={T.russia - 0.06} en="...ONLY THREE REACHED VLADIVOSTOK" enAt={T.teen} />
      <Words t={t} words={[['रशिया', T.russia]]} y={70} size={120} hl={[0]} hlCol={COL.russia} />

      <YearTag v={t < T.baltic - 0.1 ? 1905 : t < T.y1905 ? 1904 : 1904 + clamp01((t - T.y1905) / 0.6)} o={win(t, T.ab, NEVER, 0.01, 0.1) * (1 - win(t, CLIP0, CLIP1, 0.2, 0.2))} />
      <PrevEnd src="russia/fx/s66_end.jpg" t={t} t0={S67_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified (1905); India's boundary as per the Government of India · route and fleet positions simplified · ships: AI illustration · battle: AI video`} />
    </AbsoluteFill>
  );
};
