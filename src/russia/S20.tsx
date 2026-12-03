import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, PrevEnd, Shade, Shot, Stat, Words, YearTag, alongR, camKeys, curve, drift, proj, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_CR, COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';

/** Scene 20 (4:58.33–5:19.47): "Par Peter jaanta tha ki sirf ek kila kaafi nahi. Use wo seekhna tha jo Europe jaanta tha.
 * To wo khud Europe chala gaya, ek bade dal ke saath, apna naam badalkar. Kaagaz par is safar ka maqsad tha Turks ke
 * khilaaf dost dhoondhna. Par Holland aur England me Tsar of Russia khud haath me aujaar lekar jahaaz banana seekh raha tha."
 * Azov is red, but the board pulls back: Kerch is still shut, "kaafi nahi" → west, Europe's ports light up → a dashed
 * route leaves Moscow, a long train of people behind it (~250) → the name card: पीटर struck out, "प्योत्र मिखाइलोव" →
 * an official paper: the aim, friends against the Turks (the Ottoman fill pulses) → Holland and England → the Amsterdam
 * shipyard pops up: the Tsar as a ship's carpenter. */
export const S20_T0 = 298.33, S20_T1 = 319.47;
export const S20_DUR = S20_T1 - S20_T0;
const NEVER = 1e9;
const T = {
  peter: 298.47, sirf: 299.64, ek: 299.95, kila: 300.31, kaafi: 300.56, nahi: 300.91, seekhna: 302.11, jo: 302.95, europe: 303.02,
  jaanta: 303.4, to: 303.91, khud: 304.65, europe2: 304.89, chala: 305.47, ek2: 306.25, bade: 306.44, dal: 306.76, saath: 307.15,
  apna: 307.58, naam: 307.98, badal: 308.31, kaagaz: 309.35, maqsad: 310.53, turks: 311.31, dost: 312.07, dhoondh: 312.42,
  par: 313.25, holland: 313.42, england: 314.04, tsar: 314.93, khud2: 315.67, haath: 316.02, aujaar: 316.69, jahaaz: 317.35,
  banana: 317.73, seekh: 318.07, raha: 318.31,
};
const POP0 = 314.55, POP1 = 319.0;       // the Amsterdam shipyard
const AMS: [number, number] = [4.9, 52.37], LON: [number, number] = [-0.13, 51.5], KERCH: [number, number] = [36.55, 45.3];

// prettier-ignore
const KEYS: CK[] = [
  K(298.33, 39.3, 47.6, 1700, 37),    // where scene 19 ended: Azov
  K(300.3, 36.4, 46.2, 2900, 33),     // pull back: Kerch is still shut
  K(302.6, 16.0, 52.0, 4700, 30),     // west: Europe
  K(305.6, 26.0, 54.5, 4400, 31),     // the route leaves Moscow
  K(309.2, 18.0, 53.5, 4400, 31),
  K(312.6, 17.0, 50.5, 5200, 30),     // the aim: the Turks, south
  K(313.9, 3.0, 52.2, 2300, 35),      // Holland and England
  K(314.6, 4.2, 52.4, 1900, 36),
  K(319.47, 3.8, 52.2, 2100, 35),
];
/** the Grand Embassy, 1697 (simplified): Moscow → Pskov → Riga → Königsberg → Berlin → Amsterdam → London */
const ROUTE = curve([[37.62, 55.75], [33.0, 57.2], [28.33, 57.82], [24.1, 56.95], [20.5, 54.7], [16.8, 53.6], [13.4, 52.5], [9.0, 52.6], [4.9, 52.37], [2.2, 51.9], [-0.13, 51.5]], 8);
const LIGHTS: [number, number][] = [[-0.13, 51.5], [4.9, 52.37], [4.4, 51.22], [2.35, 48.86], [10.0, 53.55], [12.33, 45.44], [-9.14, 38.72], [8.93, 44.41], [-0.58, 44.84], [-3.0, 53.4], [12.57, 55.68], [13.4, 52.52], [16.37, 48.21], [3.72, 51.05], [6.96, 50.94], [9.19, 45.46]];

export const S20: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S20_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);

  const otPulse = Math.max(0, 1 - Math.abs(t - T.turks - 0.3) / 0.7);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.5, line: 0.85 },
    { rings: AZOV_RING, col: COL.russia, o: 0.75, line: 1 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.5, line: 0.8 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.5 + 0.25 * otPulse, line: 0.8 + 0.2 * otPulse },
    { rings: GEO.crimea1700, col: COL_CR, o: 0.55 + 0.2 * otPulse, line: 0.85 },
  ];
  // the route: to Riga on "chala gaya", on to Berlin while the paper is read, to London on "England"
  const head = 0.33 * inOut((t - T.to - 0.4) / 1.3) + 0.35 * inOut((t - T.ek2) / 3.0) + 0.32 * inOut((t - T.par) / 1.0);
  const lines: LineSpec[] = [{ ring: ROUTE, f: head, col: COL.gold, w: 8, dash: '16 12', head: head > 0.01 && head < 0.995, o: win(t, T.to + 0.3, NEVER, 0.1, 0.1) }];

  const kerch = projLL(c, ...KERCH);
  const shut = clamp01((t - T.kaafi + 0.05) / 0.25) * (1 - clamp01((t - T.seekhna) / 0.4));
  const lightsO = win(t, T.seekhna - 0.2, T.to + 0.3, 0.5, 0.5);
  const dalO = win(t, T.ek2 - 0.1, T.par + 0.6, 0.3, 0.5);
  const nameO = win(t, T.apna - 0.1, T.kaagaz - 0.1, 0.3, 0.3);
  const strike = clamp01((t - T.naam) / 0.3);
  const alias = clamp01((t - T.badal) / 0.3);
  const paperK = clamp01((t - T.kaagaz + 0.1) / 0.4);
  const paperO = win(t, T.kaagaz - 0.1, T.par - 0.05, 0.3, 0.4);
  const ams = projLL(c, ...AMS);
  const year = yearAt([[S20_T0, 1696], [T.chala, 1697]], t, 0.5);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* one fortress is not enough: the strait is still shut */}
      <Pin c={c} lon={39.42} lat={47.1} o={win(t, S20_T0, T.seekhna, 0.01, 0.4)} hi="अज़ोफ़" en="AZOV" size={30} side="r" />
      {shut > 0 && (
        <div style={{ position: 'absolute', left: kerch.x - 70, top: kerch.y - 70, width: 140, height: 140, transform: `scale(${1.2 * back(clamp01((t - T.kaafi + 0.05) / 0.25))}) rotate(35deg)`, opacity: shut }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 60, height: 22, borderRadius: 5, background: `repeating-linear-gradient(135deg, ${COL.russia} 0 16px, #fff 16px 32px)`, boxShadow: '0 4px 14px rgba(0,0,0,0.6)' }} />
        </div>
      )}
      <MapLabel c={c} lon={34.2} lat={43.4} hi="काला सागर" en="BLACK SEA" size={34} col="#cfe3ff" o={win(t, T.sirf, T.seekhna, 0.3, 0.4)} />
      <Words t={t} words={[['सिर्फ़', T.sirf], ['एक', T.ek], ['किला', T.kila], ['काफ़ी', T.kaafi], ['नहीं', T.nahi]]} y={70} size={100} hl={[3, 4]} hlCol={COL.russia} out={T.seekhna - 0.3} en="ONE FORTRESS WAS NOT ENOUGH" enAt={T.nahi + 0.1} />

      {/* what Europe knew */}
      {lightsO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: lightsO }}>
          {LIGHTS.map(([lon, lat], i) => {
            const k = clamp01((t - T.seekhna + 0.1 - i * 0.04) / 0.3);
            const p = projLL(c, lon, lat);
            const tw = 0.8 + 0.2 * Math.sin(t * 5 + i * 1.7);
            return (
              <g key={i} opacity={k}>
                <circle cx={p.x} cy={p.y} r={22 * tw} fill="rgba(255,190,80,0.25)" />
                <circle cx={p.x} cy={p.y} r={6} fill="#fff1cc" style={{ filter: 'drop-shadow(0 0 6px rgba(255,200,90,1))' }} />
              </g>
            );
          })}
        </svg>
      )}
      <Words t={t} words={[['जो', T.jo], ['यूरोप', T.europe], ['जानता', T.jaanta], ['था', T.jaanta + 0.3]]} y={70} size={100} hl={[1]} out={T.to} en="WHAT EUROPE KNEW" enAt={T.jaanta} />

      {/* he went himself, with a big party, under another name */}
      <Pin c={c} lon={37.62} lat={55.75} o={win(t, T.to, T.kaagaz, 0.3, 0.4)} hi="मॉस्को" en="MOSCOW" size={30} side="r" />
      {dalO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: dalO }}>
          {Array.from({ length: 16 }, (_, k) => {
            const fk = head - 0.006 - k * 0.011;
            if (fk <= 0.002) return null;
            const p = proj(c, ...alongR(ROUTE, fk));
            const j = Math.sin(k * 2.3) * 7;
            const a = clamp01((t - T.ek2 - k * 0.06) / 0.3);
            return <circle key={k} cx={p.x + j * 0.6} cy={p.y + j} r={k === 0 ? 8 : 5.5} fill={k === 0 ? COL.gold : '#fff'} opacity={a} stroke="rgba(0,0,0,0.6)" strokeWidth={1.5} />;
          })}
        </svg>
      )}
      <Words t={t} words={[['ख़ुद', T.khud], ['यूरोप', T.europe2], ['चला', T.chala], ['गया', T.chala + 0.22]]} y={70} size={100} hl={[0]} out={T.ek2 - 0.1} en="SO HE WENT TO EUROPE HIMSELF" enAt={T.chala} />
      <Words t={t} words={[['एक', T.ek2], ['बड़े', T.bade], ['दल', T.dal], ['के', T.dal + 0.19], ['साथ', T.saath]]} y={70} size={100} hl={[2]} out={T.apna - 0.1} en="WITH A GREAT EMBASSY" enAt={T.saath} />
      <Stat value="~250" hi="लोगों का दल" en="THE GRAND EMBASSY, 1697" o={win(t, T.dal - 0.1, T.apna - 0.35, 0.25, 0.3)} pop={(t - T.dal + 0.1) / 0.35} x={70} y={70} anchor="r" />
      {nameO > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', opacity: nameO, transform: `scale(${back(clamp01((t - T.apna + 0.1) / 0.35))})` }}>
          <div style={{ display: 'inline-block', padding: '10px 34px 8px', borderRadius: 10, background: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,0.6)' }}>
            <span style={{ position: 'relative', fontFamily: HI, fontWeight: 800, fontSize: 54, color: strike > 0 ? '#888' : '#111' }}>
              पीटर
              <span style={{ position: 'absolute', left: -6, top: '52%', height: 7, width: `calc(${strike * 100}% + 12px)`, background: COL.russia, borderRadius: 4 }} />
            </span>
            <span style={{ display: 'inline-block', marginLeft: 26, fontFamily: HI, fontWeight: 800, fontSize: 54, color: '#111', opacity: alias, transform: `translateX(${(1 - alias) * 30}px)` }}>प्योत्र मिखाइलोव</span>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 3, color: '#555', opacity: alias }}>TRAVELLING AS "PYOTR MIKHAILOV"</div>
          </div>
        </div>
      )}
      <Words t={t} words={[['अपना', T.apna], ['नाम', T.naam], ['बदलकर', T.badal]]} y={70} size={100} hl={[1]} out={T.kaagaz - 0.1} en="UNDER ANOTHER NAME" enAt={T.badal + 0.1} />

      {/* on paper: friends against the Turks */}
      {paperO > 0 && (
        <div style={{ position: 'absolute', left: 1240, top: 250, width: 520, height: 420, opacity: paperO, transformOrigin: '50% 100%', transform: `perspective(1400px) rotateX(${(1 - inOut(paperK)) * 80}deg) rotate(-2deg)` }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 6, background: 'linear-gradient(160deg, #efe2c2, #d8c59a)', boxShadow: '0 18px 40px rgba(0,0,0,0.7)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontFamily: EN, fontWeight: 900, fontSize: 18, letterSpacing: 5, color: '#5a4320' }}>THE OFFICIAL AIM</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 58, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 42, color: '#2b1d0b' }}>सफ़र का मक़सद</div>
          {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 50, width: 420 * clamp01((t - T.maqsad + 0.2 - i * 0.2) / 0.4), top: 140 + i * 26, height: 5, borderRadius: 3, background: 'rgba(60,40,15,0.35)' }} />)}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 226, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 46, color: '#2b1d0b', opacity: clamp01((t - T.turks + 0.1) / 0.3) }}>
            <span style={{ color: '#b65a1c' }}>तुर्कों</span> के ख़िलाफ़
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 286, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 46, color: '#2b1d0b', opacity: clamp01((t - T.dost + 0.1) / 0.3) }}>दोस्त ढूँढना</div>
          <div style={{ position: 'absolute', right: 34, bottom: 22, width: 74, height: 74, borderRadius: 37, background: 'radial-gradient(circle at 40% 35%, #c83a3a, #7d1414)', boxShadow: '0 4px 10px rgba(0,0,0,0.5)', transform: `scale(${back(clamp01((t - T.dhoondh) / 0.3))})` }} />
        </div>
      )}
      <Words t={t} words={[['कागज़', T.kaagaz], ['पर', T.kaagaz + 0.38]]} y={70} size={100} hl={[0]} out={T.par - 0.05} en="ON PAPER" enAt={T.kaagaz + 0.3} />
      <MapLabel c={c} lon={32.0} lat={39.6} hi="ऑटोमन साम्राज्य" en="OTTOMAN EMPIRE" size={36} col="#ffd8b8" o={win(t, T.turks - 0.1, T.par, 0.3, 0.4)} />

      {/* Holland and England; the Tsar with a carpenter's tools */}
      <Pin c={c} lon={AMS[0]} lat={AMS[1]} o={win(t, T.holland - 0.1, POP0 + 0.1, 0.3, 0.2) + win(t, POP1 + 0.2, NEVER, 0.3, 0.1)} hi="एम्स्टर्डम" en="AMSTERDAM · HOLLAND" size={30} side="r" />
      <Pin c={c} lon={LON[0]} lat={LON[1]} o={win(t, T.england - 0.1, POP0 + 0.1, 0.3, 0.2) + win(t, POP1 + 0.2, NEVER, 0.3, 0.1)} hi="लंदन" en="LONDON · ENGLAND" size={30} side="l" />
      <Words t={t} words={[['हॉलैंड', T.holland], ['और', T.holland + 0.43], ['इंग्लैंड', T.england]]} y={70} size={100} hl={[0, 2]} out={POP0 + 0.1} en="HOLLAND AND ENGLAND" enAt={T.england + 0.1} />
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={ams.x} ay={ams.y} tilt={c.tilt} push={0.06} truck={1}
        grade="contrast(1.05) saturate(0.85) brightness(0.96)"
        layers={[
          { src: PLATE('20'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('21'), x: 30, y: 600, w: 820, depth: 90, blur: 1.0 },
          { src: IMG('22'), x: 900, y: 470, w: 980, depth: 160 },
        ]}
        title={{ hi: 'ज़ार, बढ़ई बनकर', en: 'THE TSAR OF RUSSIA AS A SHIP\'S CARPENTER · 1697', x: 90, y: 90, at: T.tsar, size: 96 }} />
      {t > POP0 && t < POP1 + 0.2 && (
        <Words t={t} words={[['हाथ', T.haath], ['में', T.haath + 0.47], ['औज़ार', T.aujaar], ['जहाज़', T.jahaaz], ['बनाना', T.banana], ['सीख', T.seekh], ['रहा', T.raha], ['था', T.raha + 0.2]]} y={300} size={70} hl={[2, 3]} out={POP1 - 0.1} />
      )}
      <AiTag o={win(t, POP0 + 0.2, POP1, 0.3, 0.3)} text="IMAGE" />

      <YearTag v={year} o={win(t, S20_T0, POP0, 0.01, 0.3) + win(t, POP1, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s19_end.jpg" t={t} t0={S20_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · the 1697–98 route simplified; ~250 people is the usual estimate`} />
    </AbsoluteFill>
  );
};
