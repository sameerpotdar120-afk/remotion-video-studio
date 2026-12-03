import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, K, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Stat, Words, YearTag, camKeys, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 62 (20:55.29–21:07.58): "[1897] mein Empire ki pehli aur iklauti janganana hoti hai. Kareeb saadhe 12 crore log gine
 * jaate hain. Darjanon samudaay, kai dharm, kai bhaashaayein. Russian bhaasha bolne waale aadhe se bhi kam the."
 * On the 1897 card from scene 61 the camera settles on the empire → the census pops up out of a village (the clerk and the
 * family, AI image) → back on the map the count runs to 12,56,40,021 → "hello" in the empire's languages lands on their
 * places (Polish, Finnish, Estonian, Lithuanian, Ukrainian, Tatar, Georgian, Armenian, Kazakh, Uzbek...) → the share of
 * native Russian speakers: 44% of a bar, less than half (1897 census: "Great Russian" 44.3%). */
export const S62_T0 = 1255.29, S62_T1 = 1267.58;
export const S62_DUR = S62_T1 - S62_T0;
const T = {
  mein: 1255.29, empire: 1255.8, pehli: 1256.49, iklauti: 1257.27, janganana: 1257.84, kareeb: 1258.73, saadhe: 1259.4,
  crore: 1260.16, log: 1260.56, gine: 1260.87, darjanon: 1261.51, samudaay: 1262.38, dharm: 1263.31, bhasha: 1264.18,
  russian: 1264.69, bolne: 1265.78, aadhe: 1266.4, kam: 1267.18,
};
const NEVER = 99999;
const POP0 = 1255.75, POP1 = 1258.75;
const VILLAGE: [number, number] = [42.0, 56.5];
// "hello" in some of the empire's languages, each on its place (lon, lat)
const HELLO: { w: string; en: string; lon: number; lat: number }[] = [
  { w: 'Здравствуйте', en: 'RUSSIAN', lon: 39.0, lat: 56.5 },
  { w: 'Dzień dobry', en: 'POLISH', lon: 21.0, lat: 52.2 },
  { w: 'Hyvää päivää', en: 'FINNISH', lon: 30.0, lat: 61.0 },
  { w: 'Labas', en: 'LITHUANIAN', lon: 25.3, lat: 54.7 },
  { w: 'Tere', en: 'ESTONIAN', lon: 25.0, lat: 58.4 },
  { w: 'Добрий день', en: 'UKRAINIAN', lon: 31.5, lat: 49.0 },
  { w: 'Сәлам', en: 'TATAR', lon: 53.5, lat: 55.0 },
  { w: 'გამარჯობა', en: 'GEORGIAN', lon: 41.8, lat: 42.8 },
  { w: 'Բարեւ', en: 'ARMENIAN', lon: 46.2, lat: 39.4 },
  { w: 'Сәлем', en: 'KAZAKH', lon: 68.0, lat: 48.5 },
  { w: 'Salom', en: 'UZBEK', lon: 66.0, lat: 40.6 },
];

// prettier-ignore
const KEYS: CK[] = [
  K(1255.29, 80.0, 52.0, 15500, 14),  // where scene 61 ended: the 1897 card over Russia
  K(1256.0, 46.0, 55.0, 7000, 22),    // into European Russia: the village
  K(1258.9, 48.0, 53.0, 7600, 22),
  K(1261.4, 42.0, 51.0, 6400, 22),    // the empire's west and south: its languages
  K(1267.58, 43.0, 51.0, 6100, 22),
];

const fmtIN = (n: number) => { const s = String(Math.round(n)); if (s.length <= 3) return s; const last = s.slice(-3), rest = s.slice(0, -3); return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last; };

export const S62: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S62_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);
  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL.russia, o: 0.12 + 0.4 * zf, line: 0.8 },
    { rings: GEO.india, col: COL.india, o: 0.45 * win(t, 0, NEVER, 0.01, 0.1), line: 0.9 },
  ];
  const vil = projLL(c, ...VILLAGE);
  const count = 125640021 * inOut(clamp01((t - T.kareeb) / (T.gine - T.kareeb)));
  const share = clamp01((t - T.russian) / 0.9) * 0.443;
  const bar = win(t, T.russian - 0.1, NEVER, 0.3, 0.1);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} />
      <Shade c={c} />

      {/* the census pops up out of a village */}
      <Pin c={c} lon={VILLAGE[0]} lat={VILLAGE[1]} o={win(t, T.mein, POP0 + 0.1, 0.2, 0.1)} hi="एक गाँव" en="A VILLAGE" size={26} side="r" col={COL.gold} />
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={vil.x} ay={vil.y} tilt={c.tilt} push={0.06} truck={1}
        grade="contrast(1.05) saturate(0.85) brightness(0.97)"
        layers={[{ src: PLATE('69'), x: -110, y: -70, w: 2140, depth: 50 }]} />
      <AiTag o={win(t, POP0 + 0.3, POP1 - 0.1, 0.3, 0.3)} text="IMAGE" />
      <Words t={t} words={[['1897', T.mein - 0.05], ['में', T.mein], ['एम्पायर', T.empire], ['की', 1256.31], ['पहली', T.pehli], ['और', 1256.93], ['इकलौती', T.iklauti], ['जनगणना', T.janganana]]} y={t > POP0 - 0.05 && t < POP1 ? 840 : 70} size={t > POP0 - 0.05 && t < POP1 ? 80 : 92} hl={[0, 4, 6, 7]} out={T.kareeb - 0.08} en="1897: THE EMPIRE'S FIRST AND ONLY CENSUS" enAt={T.janganana} />

      {/* the count */}
      <Words t={t} words={[['करीब', T.kareeb], ['साढ़े', T.saadhe], ['12', 1259.84], ['करोड़', T.crore], ['लोग', T.log], ['गिने', T.gine], ['जाते', 1261.13], ['हैं', 1261.4]]} y={70} size={110} hl={[1, 2, 3]} out={T.darjanon - 0.06} en="ABOUT 125 MILLION PEOPLE ARE COUNTED" enAt={T.crore} />
      <Stat value={fmtIN(count)} hi="लोग · 1897" en="PEOPLE COUNTED · 1897 CENSUS" gold anchor="c" y={800} size={96} o={win(t, T.kareeb - 0.05, T.darjanon + 0.2, 0.25, 0.35)} pop={clamp01((t - T.kareeb + 0.05) / 0.35)} />

      {/* dozens of peoples, many faiths, many languages */}
      {HELLO.map((h, i) => { const at = T.darjanon + 0.05 + i * 0.2, o = win(t, at, T.russian + 0.2, 0.2, 0.4) * (h.en === 'RUSSIAN' ? 1 : 1 - 0.55 * bar), k = clamp01((t - at) / 0.3), p = projLL(c, h.lon, h.lat);
        return o > 0 ? (
          <div key={h.en} style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${back(k)})`, opacity: o, padding: '4px 14px 3px', borderRadius: 10, background: 'rgba(8,10,14,0.86)', border: `2px solid ${h.en === 'RUSSIAN' ? COL.russia : 'rgba(255,255,255,0.3)'}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
            <div style={{ fontFamily: 'RUMont, "DejaVu Sans", "FreeSerif", sans-serif', fontWeight: 700, fontSize: 34, color: '#fff', lineHeight: 1.15 }}>{h.w}</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 2.5, color: h.en === 'RUSSIAN' ? COL.russia : 'rgba(255,255,255,0.6)' }}>{h.en}</div>
          </div>) : null; })}
      <Words t={t} words={[['दर्जनों', T.darjanon], ['समुदाय', T.samudaay], ['कई', 1263.16], ['धर्म', T.dharm], ['कई', 1263.96], ['भाषाएँ', T.bhasha]]} y={70} size={110} hl={[0, 5]} out={T.russian - 0.06} en="DOZENS OF PEOPLES, MANY FAITHS, MANY LANGUAGES" enAt={T.bhasha} />

      {/* less than half spoke Russian as their first language */}
      <Words t={t} words={[['रशियन', T.russian], ['भाषा', 1265.47], ['बोलने', T.bolne], ['वाले', 1266.11], ['आधे', T.aadhe], ['से', 1266.89], ['भी', 1267.07], ['कम', T.kam], ['थे', 1267.35]]} y={70} size={100} hl={[0, 4, 7]} hlCol={COL.russia} en="RUSSIAN SPEAKERS WERE FEWER THAN HALF" enAt={T.aadhe} />
      {bar > 0 && (
        <div style={{ position: 'absolute', left: 960, top: 810, transform: 'translateX(-50%)', opacity: bar, width: 1100, padding: '16px 24px 14px', borderRadius: 16, background: 'rgba(8,10,14,0.88)', border: '2px solid rgba(255,255,255,0.18)' }}>
          <div style={{ position: 'relative', height: 54, borderRadius: 10, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${share * 100}%`, background: COL.russia }} />
            <div style={{ position: 'absolute', left: '50%', top: -6, bottom: -6, width: 4, background: '#fff', opacity: clamp01((t - T.aadhe + 0.2) / 0.3) }} />
            <div style={{ position: 'absolute', left: 18, top: 4, fontFamily: NUM, fontSize: 44, color: '#fff', lineHeight: 1.1 }}>{Math.round(share * 100)}%</div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff' }}>मातृभाषा रशियन <span style={{ fontFamily: EN, fontSize: 12, letterSpacing: 2.5, color: COL.russia }}>NATIVE RUSSIAN</span></div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: 'rgba(255,255,255,0.75)', opacity: clamp01((t - T.aadhe + 0.2) / 0.3) }}>आधा · HALF</div>
          </div>
        </div>
      )}

      <YearTag v={1897} o={win(t, T.mein, NEVER, 0.01, 0.1)} />
      <PrevEnd src="russia/fx/s61_end.jpg" t={t} t0={S62_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified (1914); India's boundary as per the Government of India · census figures: 1897 Russian Imperial Census · village: AI illustration`} />
    </AbsoluteFill>
  );
};
