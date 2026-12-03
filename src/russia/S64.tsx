import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, ASP, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, PrevEnd, Shade, Shot, Tok, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { ShipIcon } from './S28';

/** Scene 64 (21:36.42–22:04.40): "[...lease] par le leta hai. Yellow Sea par ek aisa port jo kabhi nahi jamta. 1900 mein
 * Russian sainik Manchuria mein ghuste hain aur wahin ruk jaate hain. Par ye sab ek desh ko bilkul pasand nahi aaya: Japan.
 * Japan Korea ko apne asar ka ilaaka maanta tha, aur Russia ab uske darwaaze par khada tha. Aur Japan ab wo puraana Japan
 * nahi tha: kuch hi dashakon mein wo ek aadhunik taaqat ban chuka tha, ek mazboot navy ke saath. February 1904..."
 * The lease stamp finishes → Port Arthur pops up (the harbour, AI image) → 1900: out over Manchuria, red arrows in from the
 * Russian side, the squad stands at Harbin, Manchuria fills red, "stayed" → east to Japan (white, as in scene 3) → Korea, its
 * sphere, dashed white → a red arrow at the Yalu: Russia at the door → Japan lights up, "Meiji, from 1868" → a battleship
 * rises off Japan with a line of white ships → "February 1904", the camera turns to Port Arthur. */
export const S64_T0 = 1296.42, S64_T1 = 1324.4;
export const S64_DUR = S64_T1 - S64_T0;
const T = {
  par: 1296.42, yellow: 1297.11, kabhi: 1299.64, jamta: 1300.18, y1900: 1300.55, sainik: 1302.35, manchuria: 1302.78,
  ghuste: 1303.49, wahin: 1304.44, ruk: 1304.76, par2: 1305.89, desh: 1307.07, pasand: 1307.98, japan: 1308.76, japan2: 1309.64,
  korea: 1310.47, asar: 1311.6, ilaaka: 1312.05, aur: 1312.93, russia: 1313.35, darwaaze: 1314.33, khada: 1314.96, aur2: 1315.44,
  japan3: 1315.82, puraana: 1316.76, nahi: 1317.6, dashak: 1318.62, aadhunik: 1319.58, taaqat: 1320.07, mazboot: 1321.51,
  navy: 1322.04, feb: 1322.91, y1904: 1323.69,
};
const NEVER = 99999;
const POP0 = 1297.0, POP1 = 1300.45;
const PA: [number, number] = [121.25, 38.81], HARBIN: [number, number] = [126.63, 45.75];
const JP = '#F4F5F6';
const IN_ARROWS = [
  { p: [[113.5, 51.5], [119.0, 49.6], [123.9, 47.3]], at: 1302.1 },   // from Chita
  { p: [[127.5, 50.6], [127.0, 48.3], [126.7, 46.3]], at: 1302.3 },   // across the Amur at Blagoveshchensk
  { p: [[134.8, 48.2], [131.0, 46.6], [127.4, 45.9]], at: 1302.5 },   // from Khabarovsk
  { p: [[121.4, 39.1], [122.5, 40.6], [123.4, 41.8]], at: 1302.7 },   // north from Port Arthur to Mukden
].map((a) => ({ ...a, ring: curve(a.p as [number, number][], 20) }));
const SPHERE = curve([[131.0, 33.6], [129.6, 34.3], [128.6, 35.0], [127.6, 36.6]], 20);
const DOOR = curve([[125.2, 43.3], [124.9, 41.9], [124.6, 40.6]], 20);

// prettier-ignore
const KEYS: CK[] = [
  K(1296.42, 121.4, 38.95, 950, 32),   // where scene 63 ended: Port Arthur
  K(1297.0, 121.4, 38.95, 900, 32),
  K(1301.6, 125.5, 45.2, 4700, 26),    // Manchuria, 1900
  K(1305.6, 125.5, 45.0, 4500, 26),
  K(1308.6, 131.5, 39.5, 5600, 25),    // east: Japan, Korea
  K(1315.3, 131.0, 39.0, 5200, 25),
  K(1318.0, 135.0, 36.5, 3700, 27),    // Japan
  K(1322.6, 135.0, 35.5, 3500, 28),
  K(1324.4, 126.0, 38.6, 3600, 28),    // turning to Port Arthur: February 1904
];

export const S64: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S64_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);
  const jpGlow = win(t, T.aur2, T.feb, 0.4, 0.5);

  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL.russia, o: 0.12 + 0.4 * zf, line: 0.8 },
    { rings: GEO.kwantung, col: COL.russia, o: 0.55, line: 1.6 },
    { rings: GEO.manchuria, col: COL.russia, o: 0.34 * win(t, T.manchuria - 0.1, NEVER, 0.6, 0.1) + 0.12 * win(t, T.ruk, NEVER, 0.4, 0.1), line: 1.2, wipe: { lon: 126.0, lat: 47.5, g: clamp01((t - T.manchuria + 0.1) / 1.4), R: 2.4e6 } },
    { rings: GEO.korea, col: JP, o: 0.28 * win(t, T.korea - 0.1, NEVER, 0.4, 0.1), line: 1.4, wipe: { lon: 128.5, lat: 35.5, g: clamp01((t - T.korea + 0.1) / 1.0), R: 1.6e6 } },
    { rings: GEO.japan1905, col: JP, o: (0.4 + 0.25 * jpGlow * (0.6 + 0.4 * Math.sin(t * 6))) * win(t, T.japan - 0.1, NEVER, 0.4, 0.1), line: 1.2 + 1.2 * jpGlow, wipe: { lon: 137.0, lat: 36.0, g: clamp01((t - T.japan + 0.1) / 1.0), R: 2.6e6 } },
  ];
  const lines: LineSpec[] = [
    ...IN_ARROWS.map((a) => ({ ring: a.ring, f: inOut(clamp01((t - a.at) / 0.8)), col: COL.russia, w: 12, head: true, glow: true, o: win(t, a.at - 0.05, T.par2, 0.1, 0.5) })),
    { ring: SPHERE, f: inOut(clamp01((t - T.asar + 0.1) / 0.7)), col: JP, w: 9, dash: '14 10', head: true, o: win(t, T.asar - 0.1, T.aur2, 0.1, 0.5) },
    { ring: DOOR, f: inOut(clamp01((t - T.darwaaze + 0.2) / 0.6)), col: COL.russia, w: 14, head: true, glow: true, o: win(t, T.darwaaze - 0.2, T.aur2 + 0.3, 0.1, 0.5) },
  ];
  const pa = projLL(c, ...PA), hb = projLL(c, ...HARBIN), door = projLL(c, 124.0, 40.0), jp = projLL(c, 138.5, 36.4), sea = projLL(c, 142.5, 29.8);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the lease, the harbour */}
      <Pin c={c} lon={PA[0]} lat={PA[1]} o={win(t, 0, POP0 + 0.1, 0.01, 0.1) + win(t, POP1 + 0.1, T.par2, 0.3, 0.4)} hi="पोर्ट आर्थर" en="PORT ARTHUR · LÜSHUN" size={t < POP0 ? 38 : 28} side="l" col={COL.gold} />
      {(() => { const o = win(t, 0, POP0 + 0.05, 0.01, 0.15); return o > 0 ? (
        <div style={{ position: 'absolute', left: pa.x + 330, top: pa.y - 230, transform: 'translate(-50%, -50%) rotate(-6deg)', opacity: o, padding: '4px 22px 2px', border: `6px solid ${COL.russia}`, borderRadius: 10, color: COL.russia, background: 'rgba(8,10,14,0.6)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: '#fff' }}>लीज़ · पट्टा</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4 }}>LEASED FROM CHINA · 1898</div>
        </div>) : null; })()}
      <Words t={t} words={[['पर', T.par], ['ले', 1296.6], ['लेता', 1296.71], ['है', 1296.98]]} y={70} size={120} out={POP0 + 0.1} en="...TAKES ON LEASE" enAt={T.par} />
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={pa.x} ay={pa.y} tilt={c.tilt} push={0.07} truck={1}
        grade="contrast(1.05) saturate(0.85) brightness(0.97)"
        layers={[{ src: PLATE('70'), x: -110, y: -70, w: 2140, depth: 50 }]} />
      <AiTag o={win(t, POP0 + 0.3, POP1 - 0.1, 0.3, 0.3)} text="IMAGE" />
      <Words t={t} words={[['येलो', T.yellow], ['सी', 1297.76], ['पर', 1298.06], ['एक', 1298.2], ['ऐसा', 1298.62], ['पोर्ट', 1298.96], ['जो', 1299.25], ['कभी', T.kabhi], ['नहीं', 1300.02], ['जमता', T.jamta]]} y={840} size={80} hl={[0, 1, 7, 8, 9]} out={POP1 - 0.05} en="ON THE YELLOW SEA: A PORT THAT NEVER FREEZES" enAt={T.kabhi} />

      {/* 1900: into Manchuria, and staying */}
      <MapLabel c={c} lon={124.5} lat={43.2} hi="मंचूरिया" en="MANCHURIA (CHINA) · SIMPLIFIED" size={54} col="#fff" o={win(t, T.manchuria - 0.1, T.desh, 0.3, 0.5)} />
      <Tok src={IMG('66')} asp={ASP('66')} x={hb.x} y={hb.y} h={150} o={win(t, T.sainik - 0.1, T.par2 + 0.2, 0.3, 0.4)} pop={(t - T.sainik + 0.1) / 0.35} />
      <AiTag o={win(t, T.sainik + 0.1, T.par2, 0.3, 0.3)} text="IMAGE" />
      {(() => { const o = win(t, T.ruk - 0.05, T.desh, 0.15, 0.4), k = clamp01((t - T.ruk + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: hb.x + 280, top: hb.y + 140, transform: `translate(-50%, -50%) rotate(-7deg) scale(${1.4 - 0.4 * back(k)})`, opacity: o, padding: '4px 22px 2px', border: `6px solid ${COL.russia}`, borderRadius: 10, color: COL.russia, background: 'rgba(8,10,14,0.6)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 52, lineHeight: 1.1, color: '#fff' }}>रुके रहे</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4 }}>AND STAYED</div>
        </div>) : null; })()}
      <Words t={t} words={[['1900', T.y1900], ['में', 1301.29], ['रशियन', 1302.02], ['सैनिक', T.sainik], ['मंचूरिया', T.manchuria], ['में', 1303.38], ['घुसते', T.ghuste], ['हैं', 1303.82]]} y={70} size={100} hl={[0, 4]} hlCol={COL.russia} out={1304.25} en="IN 1900 RUSSIAN TROOPS ENTER MANCHURIA" enAt={T.manchuria} />
      <Words t={t} words={[['और', 1304.29], ['वहीं', T.wahin], ['रुक', T.ruk], ['जाते', 1305.22], ['हैं', 1305.53]]} y={70} size={120} hl={[1, 2]} hlCol={COL.russia} out={T.par2 - 0.06} en="AND STAY THERE" enAt={T.ruk} />

      {/* Japan; Korea, its sphere; Russia at the door */}
      <Words t={t} words={[['पर', T.par2], ['ये', 1306.13], ['सब', 1306.38], ['एक', 1306.69], ['देश', T.desh], ['को', 1307.33], ['बिल्कुल', 1307.53], ['पसंद', T.pasand], ['नहीं', 1308.22], ['आया', 1308.47]]} y={70} size={96} hl={[4, 7, 8]} out={T.japan - 0.06} en="BUT ONE COUNTRY DID NOT LIKE THIS AT ALL" enAt={T.pasand} />
      <Words t={t} words={[['जापान', T.japan]]} y={70} size={150} hl={[0]} hlCol={JP} out={T.japan2 - 0.06} en="JAPAN" enAt={T.japan} />
      <MapLabel c={c} lon={138.6} lat={37.4} hi="जापान" en="JAPAN" size={56} col="#fff" o={win(t, T.japan, NEVER, 0.3, 0.1)} />
      <MapLabel c={c} lon={127.8} lat={37.9} hi="कोरिया" en="KOREA" size={42} col="#fff" o={win(t, T.korea - 0.1, NEVER, 0.3, 0.1)} />
      {(() => { const o = win(t, T.ilaaka - 0.1, T.aur2, 0.3, 0.4), p = projLL(c, 127.5, 35.6), k = clamp01((t - T.ilaaka + 0.1) / 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x - 30, top: p.y + 60, transform: `translate(-100%, 0) scale(${back(k)})`, transformOrigin: '100% 0%', opacity: o, padding: '4px 16px 2px', borderRadius: 8, background: 'rgba(8,10,14,0.88)', border: `2px solid ${JP}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', lineHeight: 1.1 }}>जापान का असर</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: JP }}>JAPAN'S SPHERE OF INFLUENCE</div>
        </div>) : null; })()}
      {(() => { const o = win(t, T.khada - 0.2, T.aur2 + 0.3, 0.3, 0.4), k = clamp01((t - T.khada + 0.2) / 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: door.x - 40, top: door.y, transform: `translate(-100%, -50%) scale(${back(k)})`, transformOrigin: '100% 50%', opacity: o, padding: '4px 16px 2px', borderRadius: 8, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.russia}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', lineHeight: 1.1 }}>दरवाज़े पर</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: COL.russia }}>AT KOREA'S DOOR · THE YALU</div>
        </div>) : null; })()}
      <Words t={t} words={[['जापान', T.japan2], ['कोरिया', T.korea], ['को', 1311.04], ['अपने', 1311.24], ['असर', T.asar], ['का', 1311.89], ['इलाक़ा', T.ilaaka], ['मानता', 1312.44], ['था', 1312.76]]} y={70} size={96} hl={[0, 1, 4]} hlCol={JP} out={T.aur - 0.06} en="JAPAN SAW KOREA AS ITS SPHERE OF INFLUENCE" enAt={T.asar} />
      <Words t={t} words={[['और', T.aur], ['रशिया', T.russia], ['अब', 1313.76], ['उसके', 1314.05], ['दरवाज़े', T.darwaaze], ['पर', 1314.82], ['खड़ा', T.khada], ['था', 1315.18]]} y={70} size={110} hl={[1, 4]} hlCol={COL.russia} out={T.aur2 - 0.06} en="AND RUSSIA NOW STOOD AT ITS DOOR" enAt={T.darwaaze} />

      {/* a new Japan: a modern power, a strong navy */}
      {(() => { const o = win(t, T.dashak - 0.1, T.feb, 0.3, 0.4), k = clamp01((t - T.dashak + 0.1) / 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: jp.x + 300, top: jp.y + 40, transform: `translate(-50%, -50%) scale(${back(k)})`, opacity: o, padding: '6px 22px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.9)', border: `3px solid ${JP}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 46, color: '#fff', lineHeight: 1 }}>1868 → 1904</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff', lineHeight: 1.2 }}>कुछ ही दशकों में आधुनिक</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: JP }}>MEIJI JAPAN MODERNISES</div>
        </div>) : null; })()}
      {[0, 1, 2, 3, 4].map((i) => { const at = T.navy + i * 0.12, p = projLL(c, 133.0 + i * 1.1, 30.2 - i * 0.2); return <ShipIcon key={i} x={p.x} y={p.y} col={JP} o={win(t, at, NEVER, 0.25, 0.1)} s={1.1} />; })}
      <Tok src={IMG('92')} asp={ASP('92')} x={sea.x - 60} y={sea.y + 40} h={150} o={win(t, T.mazboot - 0.1, NEVER, 0.3, 0.1)} pop={(t - T.mazboot + 0.1) / 0.4} />
      <AiTag o={win(t, T.mazboot + 0.1, NEVER, 0.3, 0.1)} text="IMAGE" />
      <Words t={t} words={[['और', T.aur2], ['जापान', T.japan3], ['अब', 1316.36], ['वो', 1316.64], ['पुराना', T.puraana], ['जापान', 1317.24], ['नहीं', T.nahi], ['था', 1317.85]]} y={70} size={110} hl={[1, 4, 6]} hlCol={JP} out={1318.0} en="AND JAPAN WAS NO LONGER THE OLD JAPAN" enAt={T.puraana} />
      <Words t={t} words={[['कुछ ही', 1318.02], ['दशकों', T.dashak], ['में', 1318.98], ['वो', 1319.24], ['एक', 1319.38], ['आधुनिक', T.aadhunik], ['ताक़त', T.taaqat], ['बन', 1320.42], ['चुका', 1320.58], ['था', 1320.84]]} y={70} size={96} hl={[1, 5, 6]} out={1321.05} en="IN A FEW DECADES IT HAD BECOME A MODERN POWER" enAt={T.aadhunik} />
      <Words t={t} words={[['एक', 1321.07], ['मज़बूत', T.mazboot], ['नेवी', T.navy], ['के', 1322.47], ['साथ', 1322.64]]} y={70} size={120} hl={[1, 2]} out={T.feb - 0.06} en="WITH A STRONG NAVY" enAt={T.navy} />
      <Words t={t} words={[['फ़रवरी', T.feb], ['1904', T.y1904]]} y={70} size={150} hl={[0, 1]} hlCol={COL.russia} en="FEBRUARY 1904" enAt={T.y1904} />

      <YearTag v={t < T.y1900 ? 1898 : t < T.y1904 ? 1900 : 1904} o={win(t, T.par, NEVER, 0.01, 0.1) * (1 - win(t, POP0, POP1, 0.2, 0.2))} />
      <PrevEnd src="russia/fx/s63_end.jpg" t={t} t0={S64_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified (1914; Manchuria and Korea illustrative); India's boundary as per the Government of India · harbour, soldiers, battleship: AI illustrations`} />
    </AbsoluteFill>
  );
};
