import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { ShipIcon } from './S28';

/** Scene 59 (19:53.20–20:16.60): "Udhar door poorab mein, China, Britain aur France se yuddh haarkar kamzor ho chuka tha.
 * Russia ne ye mauka bhi nahi chhoda. 1858 aur 1860 mein China Amur nadi ke kinaare ki aur Pacific tat ki zameen Russia ko de
 * deta hai. Pacific ke kinaare Russia ek naya port basaata hai, aur use naam deta hai Vladivostok. Matlab: poorab par raaj karo."
 * From India the camera flies to the far east → British and French ships at Canton and off Beijing, China stamped "defeated"
 * → Russia leans in → 1858: the land north of the Amur fills red, the river glows; 1860: the Pacific coast down to Korea →
 * the new port pops up (the harbour, the ships) → back on the board the name splits: VLADI (rule) + VOSTOK (the east). */
export const S59_T0 = 1193.2, S59_T1 = 1216.6;
export const S59_DUR = S59_T1 - S59_T0;
const T = {
  udhar: 1193.2, door: 1193.89, poorab: 1194.31, china: 1195.09, britain: 1195.56, france: 1196.42, yuddh: 1197.02, haar: 1197.49,
  kamzor: 1197.91, russia: 1198.95, mauka: 1200.29, chhoda: 1200.84, y1858: 1201.11, y1860: 1202.76, china2: 1204.09, amur: 1204.6,
  nadi: 1205.05, pacific: 1206.33, zameen: 1207.24, de: 1208.27, pacific2: 1208.76, naya: 1210.76, port: 1211.15, basata: 1211.44,
  naam: 1212.53, vladi: 1213.24, vostok: 1213.82, matlab: 1214.33, poorab2: 1215.07, raaj: 1215.98, karo: 1216.31,
};
const NEVER = 99999;
const VIOLET = '#7A4FE0';
const VLAD: [number, number] = [131.89, 43.12], BEIJING: [number, number] = [116.4, 39.9], CANTON: [number, number] = [113.26, 23.13];
const POP0 = 1210.35, POP1 = 1213.05;
export const AMUR = curve([[121.6, 53.3], [124.0, 53.3], [126.6, 52.0], [127.5, 50.3], [129.5, 49.4], [131.0, 47.7], [132.6, 47.8], [135.1, 48.5], [137.0, 50.3], [139.0, 51.8], [140.7, 53.1], [139.5, 54.2], [136.8, 54.6], [133.0, 55.4], [128.0, 55.6], [124.0, 55.1], [121.6, 53.3]], 4);
export const PRIM = curve([[135.1, 48.5], [134.2, 47.5], [133.6, 46.3], [133.1, 45.1], [132.4, 45.0], [131.2, 44.8], [131.0, 43.4], [130.65, 42.4], [131.3, 42.8], [131.9, 43.1], [132.9, 42.8], [135.5, 43.9], [137.8, 45.6], [138.6, 47.0], [140.4, 48.5], [140.8, 50.5], [140.7, 53.1], [139.0, 51.8], [137.0, 50.3], [135.1, 48.5]], 4);
const RIVER = curve([[121.6, 53.3], [124.0, 53.3], [126.6, 52.0], [127.5, 50.3], [129.5, 49.4], [131.0, 47.7], [132.6, 47.8], [135.1, 48.5], [137.0, 50.3], [139.0, 51.8], [140.7, 53.1]], 30);
const UK_IN = curve([[114.6, 21.4], [113.9, 22.2], [113.4, 22.8], [113.26, 23.13]], 16);
const BJ_IN = curve([[123.0, 37.0], [120.5, 38.4], [118.0, 38.9], [117.2, 39.2], [116.4, 39.9]], 20);

// prettier-ignore
const KEYS: CK[] = [
  K(1193.2, 74.5, 35.4, 1600, 31),    // where scene 58 ended
  K(1194.7, 116.0, 36.0, 7600, 28),   // the far east: China
  K(1198.8, 117.0, 36.0, 7300, 28),
  K(1200.2, 128.0, 47.5, 5600, 29),   // the Russia–China border
  K(1204.0, 130.0, 49.0, 5200, 29),
  K(1208.6, 131.0, 47.5, 4800, 29),
  K(1210.2, 131.9, 43.4, 1300, 32),   // Vladivostok
  K(1213.2, 131.9, 43.2, 950, 33),
  K(1216.6, 131.9, 43.2, 880, 33),
];

export const S59: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S59_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);
  const g58 = clamp01((t - T.y1858 + 0.1) / 0.9), g60 = clamp01((t - T.y1860 + 0.1) / 0.9);

  const fills: FillSpec[] = [
    { rings: GEO.era['1856'], col: COL.russia, o: (0.12 + 0.4 * zf) * (1 + 0.25 * Math.sin(Math.max(0, t - T.russia) * 8) * win(t, T.russia, T.y1858, 0.2, 0.3)), line: 0.8, grp: 'ru' },
    { rings: [AMUR], col: COL.russia, o: 0.12 + 0.4 * zf, line: 1.2, wipe: { lon: 127.5, lat: 53.5, g: g58, R: 1.6e6 }, grp: 'ru' },
    { rings: [PRIM], col: COL.russia, o: 0.12 + 0.4 * zf, line: 1.2, wipe: { lon: 135.1, lat: 48.5, g: g60, R: 1.4e6 }, grp: 'ru' },
    { rings: GEO.india, col: COL.india, o: 0.5 * win(t, 0, T.china, 0.01, 0.6), line: 0.9 },
  ];
  const lines: LineSpec[] = [
    { ring: UK_IN, f: inOut(clamp01((t - T.britain + 0.2) / 0.8)), col: COL.eic, w: 12, head: true, glow: true, o: win(t, T.britain - 0.2, T.russia + 0.3, 0.1, 0.4) },
    { ring: BJ_IN, f: inOut(clamp01((t - T.france + 0.2) / 0.9)), col: VIOLET, w: 12, head: true, glow: true, o: win(t, T.france - 0.2, T.russia + 0.3, 0.1, 0.4) },
    { ring: RIVER, f: inOut(clamp01((t - T.amur + 0.2) / 1.2)), col: '#7fc8ff', w: 8, glow: true, o: win(t, T.amur - 0.2, POP0, 0.1, 0.4) },
  ];
  const vl = projLL(c, ...VLAD);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* China, beaten by Britain and France */}
      <MapLabel c={c} lon={104.0} lat={34.0} hi="चाइना" en="CHINA · QING EMPIRE" size={56} col="#fff" o={win(t, T.china - 0.1, T.russia + 0.6, 0.3, 0.4)} />
      <ShipIcon x={projLL(c, 114.5, 21.6).x} y={projLL(c, 114.5, 21.6).y} col={COL.eic} o={win(t, T.britain - 0.1, T.russia + 0.3, 0.3, 0.4)} s={1.5} />
      <ShipIcon x={projLL(c, 122.6, 37.4).x} y={projLL(c, 122.6, 37.4).y} col={COL.eic} o={win(t, T.britain + 0.1, T.russia + 0.3, 0.3, 0.4)} s={1.5} />
      <ShipIcon x={projLL(c, 123.6, 36.4).x} y={projLL(c, 123.6, 36.4).y} col={VIOLET} o={win(t, T.france - 0.1, T.russia + 0.3, 0.3, 0.4)} s={1.5} />
      <Pin c={c} lon={CANTON[0]} lat={CANTON[1]} o={win(t, T.britain, T.russia + 0.3, 0.3, 0.4)} hi="कैंटन" en="CANTON" size={24} side="l" col={COL.eic} />
      <Pin c={c} lon={BEIJING[0]} lat={BEIJING[1]} o={win(t, T.france, T.russia + 0.3, 0.3, 0.4)} hi="बीजिंग" en="BEIJING · 1860" size={24} side="l" col={VIOLET} />
      {(() => { const o = win(t, T.haar - 0.1, T.russia + 0.3, 0.2, 0.4), k = clamp01((t - T.haar + 0.1) / 0.3), p = projLL(c, 97.5, 27.0); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) rotate(-8deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '4px 20px 2px', border: `6px solid ${COL.russia}`, borderRadius: 10, color: COL.russia, background: 'rgba(8,10,14,0.6)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 56, lineHeight: 1.1 }}>हार</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3 }}>SECOND OPIUM WAR · 1856–60</div>
        </div>) : null; })()}
      <Words t={t} words={[['उधर', T.udhar], ['दूर', T.door], ['पूरब', T.poorab], ['में', 1194.65]]} y={70} size={120} hl={[2]} out={T.china - 0.1} en="MEANWHILE, IN THE FAR EAST" enAt={T.poorab} />
      <Words t={t} words={[['चाइना', T.china], ['ब्रिटेन', T.britain], ['और', 1196.15], ['फ़्रांस', T.france], ['से', 1196.82], ['युद्ध', T.yuddh], ['हारकर', T.haar]]} y={70} size={110} hl={[1, 3, 6]} hlCol={COL.eic} out={T.kamzor - 0.1} en="CHINA, BEATEN IN WAR BY BRITAIN AND FRANCE" enAt={T.haar} />
      <Words t={t} words={[['कमज़ोर', T.kamzor], ['हो', 1198.42], ['चुका', 1198.55], ['था', 1198.76]]} y={70} size={120} hl={[0]} out={T.russia - 0.1} en="HAD BEEN WEAKENED" enAt={T.kamzor} />
      <Words t={t} words={[['रशिया', T.russia], ['ने', 1199.6], ['ये', 1199.93], ['मौक़ा', T.mauka], ['भी', 1200.55], ['नहीं', 1200.67], ['छोड़ा', T.chhoda]]} y={70} size={120} hl={[0, 3]} hlCol={COL.russia} out={T.y1858 - 0.08} en="RUSSIA DID NOT MISS THIS CHANCE EITHER" enAt={T.mauka} />

      {/* 1858 and 1860: the Amur and the Pacific coast */}
      {(() => { const o = win(t, T.y1858, POP0, 0.25, 0.3), p = projLL(c, 128.5, 53.6); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${back(clamp01((t - T.y1858) / 0.3))})`, opacity: o, padding: '4px 16px 2px', borderRadius: 8, background: 'rgba(8,10,14,0.86)', border: `3px solid ${COL.russia}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 40, color: '#fff', lineHeight: 1 }}>1858</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: COL.russia }}>TREATY OF AIGUN</div>
        </div>) : null; })()}
      {(() => { const o = win(t, T.y1860, POP0, 0.25, 0.3), p = projLL(c, 137.6, 46.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${back(clamp01((t - T.y1860) / 0.3))})`, opacity: o, padding: '4px 16px 2px', borderRadius: 8, background: 'rgba(8,10,14,0.86)', border: `3px solid ${COL.russia}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 40, color: '#fff', lineHeight: 1 }}>1860</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: COL.russia }}>CONVENTION OF PEKING</div>
        </div>) : null; })()}
      <MapLabel c={c} lon={128.6} lat={49.0} hi="अमूर नदी" en="AMUR RIVER" size={30} col="#9fd6ff" o={win(t, T.amur, POP0, 0.3, 0.3)} />
      <MapLabel c={c} lon={141.5} lat={41.0} hi="पैसिफ़िक" en="PACIFIC · SEA OF JAPAN" size={34} col="#fff" o={win(t, T.pacific, NEVER, 0.3, 0.1)} />
      <Words t={t} words={[['1858', T.y1858], ['और', 1202.56], ['1860', T.y1860], ['में', 1203.56], ['चाइना', T.china2]]} y={70} size={120} hl={[0, 2]} out={T.amur - 0.1} en="IN 1858 AND 1860, CHINA" enAt={T.y1860} />
      <Words t={t} words={[['अमूर', T.amur], ['नदी', T.nadi], ['के', 1205.29], ['किनारे', 1205.42], ['की', 1205.8], ['और', 1206.02], ['पैसिफ़िक', T.pacific], ['तट', 1206.82], ['की', 1207.1]]} y={70} size={100} hl={[0, 1, 6, 7]} out={T.zameen - 0.1} en="THE LAND ALONG THE AMUR AND THE PACIFIC COAST" enAt={T.pacific} />
      <Words t={t} words={[['ज़मीन', T.zameen], ['रशिया', 1207.62], ['को', 1208.15], ['दे', T.de], ['देता', 1208.38], ['है', 1208.64]]} y={70} size={120} hl={[0, 1]} hlCol={COL.russia} out={T.pacific2 - 0.1} en="GIVES THE LAND TO RUSSIA" enAt={T.de} />

      {/* the new port */}
      <Pin c={c} lon={VLAD[0]} lat={VLAD[1]} o={win(t, T.pacific2 + 0.5, POP0 + 0.1, 0.3, 0.1) + win(t, POP1 + 0.1, NEVER, 0.3, 0.1)} hi={t > T.vladi ? 'व्लादिवोस्तोक' : 'नया पोर्ट'} en={t > T.vladi ? 'VLADIVOSTOK · 1860' : 'A NEW PORT'} size={30} side="r" col={COL.gold} />
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={vl.x} ay={vl.y} tilt={c.tilt} push={0.07} truck={1}
        grade="contrast(1.05) saturate(0.85) brightness(0.97)"
        layers={[{ src: PLATE('67'), x: -110, y: -70, w: 2140, depth: 50 }]} />
      <AiTag o={win(t, POP0 + 0.3, POP1 - 0.1, 0.3, 0.3)} text="IMAGE" />
      <Words t={t} words={[['पैसिफ़िक', T.pacific2], ['के', 1209.55], ['किनारे', 1209.65], ['रशिया', 1210.07], ['एक', 1210.49], ['नया', T.naya], ['पोर्ट', T.port], ['बसाता', T.basata], ['है', 1211.87]]} y={t > POP0 - 0.1 && t < POP1 ? 840 : 70} size={t > POP0 - 0.1 && t < POP1 ? 82 : 92} hl={[5, 6]} out={1211.95} en="ON THE PACIFIC, RUSSIA BUILDS A NEW PORT" enAt={T.port} />
      <Words t={t} words={[['और', 1212.0], ['उसे', 1212.38], ['नाम', T.naam], ['देता', 1212.75], ['है', 1213.04]]} y={840} size={92} hl={[2]} out={T.vladi - 0.1} en="AND NAMES IT" enAt={T.naam} />

      {/* the name: VLADI + VOSTOK */}
      {(() => { const o = win(t, T.vladi - 0.1, NEVER, 0.25, 0.1); if (o <= 0) return null;
        const sp = inOut(clamp01((t - T.matlab + 0.1) / 0.5)), k1 = clamp01((t - T.raaj + 0.1) / 0.3), k2 = clamp01((t - T.poorab2 + 0.1) / 0.3);
        return (
          <div style={{ position: 'absolute', left: 960, top: 300, transform: 'translateX(-50%)', opacity: o, display: 'flex', alignItems: 'flex-start', gap: 30 * sp, whiteSpace: 'nowrap' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: '"RUSerif"', fontSize: 120, color: COL.gold, lineHeight: 1, textShadow: '0 8px 30px rgba(0,0,0,0.85)' }}>Vladi</div>
              <div style={{ opacity: k1, transform: `translateY(${(1 - k1) * 20}px)`, marginTop: 8, padding: '4px 16px 2px', borderRadius: 8, background: 'rgba(8,10,14,0.86)', border: `2px solid ${COL.gold}` }}>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>राज करो</div>
                <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.gold }}>RULE</div>
              </div>
            </div>
            <div style={{ fontFamily: '"RUSerif"', fontSize: 120, color: '#fff', lineHeight: 1, opacity: sp, width: 50 * sp, overflow: 'hidden' }}>+</div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: '"RUSerif"', fontSize: 120, color: COL.gold, lineHeight: 1, textShadow: '0 8px 30px rgba(0,0,0,0.85)' }}>vostok</div>
              <div style={{ opacity: k2, transform: `translateY(${(1 - k2) * 20}px)`, marginTop: 8, padding: '4px 16px 2px', borderRadius: 8, background: 'rgba(8,10,14,0.86)', border: `2px solid ${COL.gold}` }}>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>पूरब</div>
                <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.gold }}>THE EAST</div>
              </div>
            </div>
          </div>
        ); })()}
      <Words t={t} words={[['व्लादिवोस्तोक', T.vladi]]} y={70} size={130} hl={[0]} out={T.matlab - 0.1} en="VLADIVOSTOK" enAt={T.vostok} />
      <Words t={t} words={[['मतलब', T.matlab], ['पूरब', T.poorab2], ['पर', 1215.75], ['राज', T.raaj], ['करो', T.karo]]} y={70} size={120} hl={[1, 3, 4]} en="MEANING: RULE THE EAST" enAt={T.raaj} />

      <YearTag v={t < T.y1858 ? 1856 : t < T.y1860 ? 1858 : 1860} o={win(t, T.door, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s58_end.jpg" t={t} t0={S59_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified; India's boundary as per the Government of India · harbour: AI illustration`} />
    </AbsoluteFill>
  );
};
