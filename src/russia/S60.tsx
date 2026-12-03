import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Stat, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { ShipIcon } from './S28';
import { AMUR, PRIM } from './S59';

/** Scene 60 (20:16.60–20:33.49): "Par jitna door Russia phail raha tha, utna hi mushkil ho raha tha sab sambhaalna. 1867 mein
 * Russia Alaska ko America ke haath bech deta hai. Keemat: bahattar laakh dollar. Itni door ki colony ko bachaane ke liye
 * Russia ke paas na paisa tha, na taaqat."
 * From Vladivostok the camera pulls out over the whole empire, St Petersburg to Alaska, one long line (about 6,950 km in a
 * straight line) → the empire strains (the fill throbs, the far edge flickers) → across the date line to Alaska, red
 * (Russian America, Novo-Arkhangelsk) → America's arrow reaches in, Alaska wipes from red to blue, "SOLD 1867" stamp →
 * the price, $7,200,000 → pull back: the far colony, British territory next door, the long line home → no money, no
 * power: a coin stack and a warship, both crossed out. The Pacific plate (tools: pacific_geo.jpg) carries the map past
 * 180°; Alaska's outline is shifted one world-width east so it sits beside Chukotka. */
export const S60_T0 = 1216.6, S60_T1 = 1233.49;
export const S60_DUR = S60_T1 - S60_T0;
const T = {
  par: 1216.6, jitna: 1217.16, door: 1217.6, russia: 1217.98, phail: 1218.36, utna: 1219.11, mushkil: 1219.87, sab: 1220.73,
  sambhal: 1221.11, y1867: 1221.67, russia2: 1223.31, alaska: 1223.73, america: 1224.53, haath: 1225.2, bech: 1225.44,
  keemat: 1226.16, bahattar: 1226.76, laakh: 1227.73, dollar: 1228.13, itni: 1228.51, door2: 1229.22, colony: 1229.75,
  bachane: 1230.2, russia3: 1230.98, paas: 1231.58, na1: 1231.87, paisa: 1232.09, na2: 1232.62, taqat: 1233.11,
};
const NEVER = 99999;
const USA = '#3D7DDE';
const SPB: [number, number] = [30.32, 59.94], SITKA: [number, number] = [224.67, 57.05];   // Sitka = -135.33°, one world east
const LONG = curve([[30.32, 59.94], [50.0, 60.6], [75.0, 61.5], [100.0, 62.2], [125.0, 62.4], [150.0, 61.6], [170.0, 60.6], [190.0, 59.6], [210.0, 58.4], [224.67, 57.05]], 60);
const BUY = curve([[238.0, 49.5], [232.0, 54.5], [224.0, 59.0], [214.0, 62.2]], 24);

// prettier-ignore
const KEYS: CK[] = [
  K(1216.6, 131.9, 43.2, 880, 33),    // where scene 59 ended: Vladivostok
  K(1218.4, 127.0, 58.0, 17500, 18),  // the whole empire, St Petersburg to Alaska
  K(1221.2, 128.0, 58.5, 16800, 18),
  K(1223.0, 210.0, 61.5, 3000, 30),   // across the date line: Alaska
  K(1226.0, 210.5, 61.3, 2850, 30),
  K(1228.3, 210.5, 61.3, 2750, 30),
  K(1230.0, 196.0, 60.0, 5600, 28),   // pull back: the far colony, British territory next door, the line home
  K(1233.49, 197.0, 60.0, 5300, 28),
];

/** a red cross over an icon */
const Cross: React.FC<{ k: number; s: number }> = ({ k, s }) => (
  <>
    {[45, -45].map((r, i) => (
      <div key={r} style={{ position: 'absolute', left: '50%', top: '50%', width: s * clamp01(k * 2 - i), height: 12, background: COL.russia, borderRadius: 6, transform: `translate(-50%, -50%) rotate(${r}deg)`, boxShadow: '0 2px 10px rgba(0,0,0,0.7)' }} />
    ))}
  </>
);

export const S60: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S60_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);
  const strain = win(t, T.utna, T.y1867, 0.3, 0.4);
  const sold = clamp01((t - T.bech + 0.1) / 1.0);

  const ruO = (0.12 + 0.4 * zf) * (1 + 0.35 * strain * (0.5 + 0.5 * Math.sin(t * 14)));
  const fills: FillSpec[] = [
    { rings: [...GEO.era['1856'], AMUR, PRIM, ...GEO.chukotka_e], col: COL.russia, o: ruO, line: 0.8, grp: 'ru' },
    { rings: GEO.alaska, col: COL.russia, o: ruO * (1 - sold) * (0.75 + 0.25 * (1 - strain * (0.5 + 0.5 * Math.sin(t * 23)))), line: 1.0, grp: 'ak' },
    { rings: GEO.alaska, col: USA, o: (0.2 + 0.4 * zf), line: 1.2, wipe: { lon: 218.0, lat: 61.0, g: sold, R: 7.5e6 } },
    { rings: GEO.canada_w, col: COL.eic, o: 0.42 * win(t, T.itni, NEVER, 0.6, 0.1), line: 1.0, wipe: { lon: 232.0, lat: 60.0, g: clamp01((t - T.itni) / 0.9), R: 5e6 } },
  ];
  const lines: LineSpec[] = [
    { ring: LONG, f: inOut(clamp01((t - T.door + 0.1) / 1.3)), col: COL.gold, w: 7, dash: '18 14', glow: true, o: win(t, T.door - 0.1, T.y1867 + 0.4, 0.2, 0.4) + win(t, T.itni, NEVER, 0.4, 0.1) },
    { ring: BUY, f: inOut(clamp01((t - T.america + 0.1) / 0.8)), col: USA, w: 12, head: true, glow: true, o: win(t, T.america - 0.1, T.keemat + 0.3, 0.1, 0.4) },
  ];
  const ak = projLL(c, 208.0, 64.0), mid = projLL(c, 120.0, 66.0);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the whole empire, one long line */}
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, T.door, T.y1867 + 0.3, 0.3, 0.3)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG" size={26} side="l" col={COL.gold} />
      <Pin c={c} lon={SITKA[0]} lat={SITKA[1]} o={win(t, T.russia + 0.3, NEVER, 0.3, 0.1)} hi="नोवो-आर्खांगेल्स्क" en="NOVO-ARKHANGELSK (SITKA) · CAPITAL OF RUSSIAN AMERICA" size={t < T.y1867 ? 24 : 30} side={t < T.y1867 ? 'r' : 'l'} col={COL.gold} />
      {(() => { const o = win(t, T.phail - 0.1, T.y1867 - 0.15, 0.3, 0.2), k = clamp01((t - T.phail + 0.1) / 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: mid.x, top: mid.y - 70, transform: `translate(-50%, -50%) scale(${back(k)})`, opacity: o, padding: '6px 22px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.88)', border: `3px solid ${COL.gold}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff', lineHeight: 1.1 }}>लगभग 7,000 km</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: COL.gold }}>ST PETERSBURG → ALASKA · STRAIGHT LINE</div>
        </div>) : null; })()}
      <Words t={t} words={[['पर', T.par], ['जितना', T.jitna], ['दूर', T.door], ['रशिया', T.russia], ['फैल', T.phail], ['रहा', 1218.69], ['था', 1218.91]]} y={70} size={110} hl={[2, 4]} out={T.utna - 0.1} en="THE FURTHER RUSSIA SPREAD" enAt={T.phail} />
      <Words t={t} words={[['उतना', T.utna], ['ही', 1219.75], ['मुश्किल', T.mushkil], ['हो', 1220.22], ['रहा', 1220.36], ['था', 1220.55], ['सब', T.sab], ['संभालना', T.sambhal]]} y={70} size={100} hl={[2, 7]} hlCol={COL.russia} out={T.y1867 - 0.08} en="THE HARDER IT WAS TO HOLD IT ALL" enAt={T.mushkil} />

      {/* Alaska: Russian America, sold */}
      <MapLabel c={c} lon={208.0} lat={65.2} hi="अलास्का" en={t < T.bech ? 'ALASKA · RUSSIAN AMERICA' : 'ALASKA · USA FROM 1867'} size={60} col="#fff" o={win(t, T.alaska - 0.2, T.itni, 0.3, 0.4)} />
      <MapLabel c={c} lon={180.5} lat={66.8} hi="रशिया" en="RUSSIA · CHUKOTKA" size={34} col="#fff" o={win(t, T.y1867 + 0.6, NEVER, 0.4, 0.1)} />
      <MapLabel c={c} lon={219.0} lat={56.2} hi="अमेरिका" en="USA · BUYER" size={40} col={USA} o={win(t, T.america - 0.2, T.keemat + 0.3, 0.3, 0.4)} />
      {(() => { const o = win(t, T.bech - 0.05, T.itni, 0.15, 0.4), k = clamp01((t - T.bech + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: ak.x + 40, top: ak.y + 150, transform: `translate(-50%, -50%) rotate(-9deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '4px 22px 2px', border: `6px solid ${USA}`, borderRadius: 10, color: USA, background: 'rgba(8,10,14,0.6)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 60, lineHeight: 1.1, color: '#fff' }}>बिक गया</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 16, letterSpacing: 4 }}>SOLD · 1867</div>
        </div>) : null; })()}
      <Words t={t} words={[['1867', T.y1867], ['में', 1222.89], ['रशिया', T.russia2], ['अलास्का', T.alaska], ['को', 1224.35]]} y={70} size={120} hl={[0, 3]} out={T.america - 0.08} en="IN 1867, RUSSIA..." enAt={T.alaska} />
      <Words t={t} words={[['अमेरिका', T.america], ['के', 1225.05], ['हाथ', T.haath], ['बेच', T.bech], ['देता', 1225.73], ['है', 1226.04]]} y={70} size={120} hl={[0, 3]} hlCol={USA} out={T.keemat - 0.08} en="...SELLS ALASKA TO AMERICA" enAt={T.bech} />
      <Words t={t} words={[['कीमत', T.keemat], ['बहत्तर', T.bahattar], ['लाख', T.laakh], ['डॉलर', T.dollar]]} y={70} size={120} hl={[1, 2, 3]} out={T.itni - 0.08} en="THE PRICE" enAt={T.keemat} />
      <Stat value="$72,00,000" hi="बहत्तर लाख डॉलर" en="7.2 MILLION US DOLLARS" gold anchor="c" y={800} size={96} o={win(t, T.bahattar - 0.1, T.itni + 0.2, 0.25, 0.35)} pop={clamp01((t - T.bahattar + 0.1) / 0.35)} />

      {/* too far to hold: British territory next door, no money, no power */}
      <MapLabel c={c} lon={236.0} lat={60.5} hi="ब्रिटिश इलाक़ा" en="BRITISH TERRITORY" size={30} col={COL.eic} o={win(t, T.itni + 0.4, NEVER, 0.4, 0.1)} />
      <Words t={t} words={[['इतनी', T.itni], ['दूर', T.door2], ['की', 1229.6], ['कॉलोनी', T.colony], ['को', 1230.11], ['बचाने', T.bachane], ['के', 1230.58], ['लिए', 1230.73]]} y={70} size={100} hl={[1, 3]} out={T.russia3 - 0.08} en="TO DEFEND A COLONY THIS FAR AWAY" enAt={T.colony} />
      <Words t={t} words={[['रशिया', T.russia3], ['के', 1231.44], ['पास', T.paas], ['न', T.na1], ['पैसा', T.paisa], ['था', 1232.44], ['न', T.na2], ['ताक़त', T.taqat]]} y={70} size={110} hl={[4, 7]} hlCol={COL.russia} en="RUSSIA HAD NEITHER THE MONEY NOR THE POWER" enAt={T.paisa} />
      {(() => { const o1 = win(t, T.paisa - 0.15, NEVER, 0.25, 0.1), o2 = win(t, T.taqat - 0.15, NEVER, 0.25, 0.1);
        const k1 = clamp01((t - T.paisa - 0.05) / 0.35), k2 = clamp01((t - T.taqat - 0.05) / 0.3);
        const card = (o: number, kids: React.ReactNode, hi: string, en: string, k: number) => (
          <div style={{ opacity: o, transform: `scale(${back(clamp01(o * 1.2))})`, width: 250, height: 210, position: 'relative', borderRadius: 16, background: 'rgba(8,10,14,0.88)', border: '2px solid rgba(255,255,255,0.2)', textAlign: 'center' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 18, height: 110 }}>{kids}<Cross k={k} s={150} /></div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 14 }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>{hi}</div>
              <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.7)' }}>{en}</div>
            </div>
          </div>);
        return o1 > 0 ? (
          <div style={{ position: 'absolute', left: 960, top: 700, transform: 'translateX(-50%) scale(1.3)', transformOrigin: '50% 0%', display: 'flex', gap: 40 }}>
            {card(o1, <div style={{ position: 'absolute', left: '50%', top: 8, transform: 'translateX(-50%)' }}>
              {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: 'absolute', left: -46, top: 70 - i * 16, width: 92, height: 26, borderRadius: '50%', background: 'linear-gradient(#ffe27a, #c99a1d)', border: '2px solid #7a5a10' }} />)}
            </div>, 'पैसा', 'MONEY', k1)}
            {card(o2, <ShipIcon x={125} y={92} col={COL.russia} o={1} s={1.4} />, 'ताक़त', 'POWER · NAVY', k2)}
          </div>) : null; })()}

      <YearTag v={t < T.y1867 ? 1860 : 1867} o={win(t, T.par, NEVER, 0.01, 0.1)} />
      <PrevEnd src="russia/fx/s59_end.jpg" t={t} t0={S60_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified; India's boundary as per the Government of India`} />
    </AbsoluteFill>
  );
};
