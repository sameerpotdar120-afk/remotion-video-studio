import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';

/** Scene 29 (8:27.73–8:52.40): "1721 mein Sweden aakhirkar samjhauta karta hai. Russia ko Finland ki khadi se Riga tak ka poora
 * kinara mil jaata hai. 21 saal ki ladai, aur aakhir mein Baltic. 2 mahine baad Peter apne liye ek naya khitab chunta hai:
 * Emperor. Ab Russia sirf ek Tsardom nahi, ek Empire hai. Yaani ek aisa samrajya jahan ek shasak ke neeche kai desh aur kai log
 * rehte hain."
 * The treaty paper slides onto the board at Nystad and two seals stamp it → the coast from Vyborg to Riga is drawn in gold
 * → a 1700–1721 bar fills, "21 साल", and ends on a gold tick: Baltic → "2 महीने बाद": the plate pops up out of St
 * Petersburg, Peter in the imperial mantle, "एम्परर" → back out: the name card "रूस का ज़ारडम" is struck and becomes
 * "रूसी साम्राज्य" → the camera pulls out over the whole empire: one crown, and many lands and peoples pop up under it. */
export const S29_T0 = 507.73, S29_T1 = 532.4;
export const S29_DUR = S29_T1 - S29_T0;
const NEVER = 1e9;
const T = {
  mein: 507.73, sweden: 508.15, aakhir: 508.56, samjhauta: 509.31, karta: 509.84, russia: 510.6, finland: 511.15, khadi: 511.75,
  riga: 512.35, tak: 512.76, poora: 513.15, kinara: 513.62, mil: 513.96, jaata: 514.13, y21: 514.91, saal: 515.31, ladai: 515.87,
  aur: 516.24, aakhir2: 516.78, baltic: 517.64, do: 518.18, mahine: 518.76, baad: 519.16, peter: 519.4, apne: 519.89, liye: 520.22,
  ek: 520.56, naya: 520.78, khitab: 521.16, chunta: 521.49, emperor: 522.45, ab: 523.38, russia2: 523.58, sirf: 523.95,
  tsardom: 524.45, nahi: 524.93, ek3: 525.42, empire: 525.78, hai: 526.4, yani: 526.93, aisa: 527.44, samrajya: 527.8,
  jahan: 528.31, ek5: 528.87, shasak: 529.25, neeche: 529.78, kai: 530.11, desh: 530.49, aur2: 530.82, kai2: 531.18, log: 531.44,
  rehte: 531.69,
};
const POP0 = 518.05, POP1 = 523.25;
const NYS: [number, number] = [21.41, 60.8], SPB: [number, number] = [30.32, 59.94];

// prettier-ignore
const KEYS: CK[] = [
  K(507.73, 25.5, 59.3, 2400, 34),    // where scene 28 ended
  K(509.6, 24.0, 59.6, 2600, 34),     // Nystad
  K(511.0, 26.0, 58.9, 2300, 35),     // the coast, Vyborg to Riga
  K(514.4, 25.8, 58.6, 2500, 34),
  K(517.9, 29.0, 59.5, 1500, 38),     // St Petersburg
  K(523.4, 30.0, 59.4, 1700, 37),
  K(525.0, 36.0, 57.0, 6500, 30),
  K(527.6, 78.0, 57.0, 12800, 26),    // the whole empire
  K(532.4, 80.0, 56.5, 13500, 26),
];

const COAST = curve([[28.75, 60.7], [29.3, 60.15], [30.2, 59.93], [29.2, 59.9], [28.0, 59.45], [26.5, 59.6], [24.75, 59.44], [23.5, 58.9], [24.45, 58.4], [23.8, 57.6], [24.1, 57.0]], 6);

// the peoples of the empire, 1721 (where most of them lived)
const PEOPLES: [string, string, number, number][] = [
  ['रूसी', 'RUSSIANS', 37.6, 55.8], ['कोसैक', 'COSSACKS', 33.5, 49.5], ['तातार', 'TATARS', 49.1, 55.8], ['बश्किर', 'BASHKIRS', 56.0, 53.5],
  ['एस्टोनियाई', 'ESTONIANS', 25.5, 58.9], ['कोमी', 'KOMI', 53.5, 63.0], ['कलमीक', 'KALMYKS', 45.5, 47.5], ['ख़ांती', 'KHANTY', 70.0, 61.5],
  ['याकूत', 'YAKUTS', 129.7, 62.0], ['बुर्यात', 'BURYATS', 108.0, 52.5],
];
// the lands it held
const LANDS: [string, string, number, number][] = [
  ['वोल्गा', 'THE VOLGA', 47.0, 51.0], ['उराल', 'THE URALS', 60.0, 58.5], ['साइबेरिया', 'SIBERIA', 95.0, 64.0], ['सुदूर पूर्व', 'THE FAR EAST', 140.0, 59.0],
];

export const S29: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S29_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);

  const emp = clamp01((t - T.empire + 0.2) / 0.6);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.5, line: 0.85 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.42, line: 0.85 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.45, line: 0.9 },
    { rings: AZOV_RING, col: COL_OT, o: 0.55, line: 0.9 },
    { rings: GEO.baltic1710, col: COL.russia, o: 0.6 + 0.25 * win(t, T.russia, T.jaata + 0.3, 0.3, 0.5) * (0.5 + 0.5 * Math.sin(t * 6)), line: 0.95 },
    { rings: GEO.era['1700'], col: '#ff4a5e', o: 0.3 * emp * (1 - clamp01((t - T.yani) / 1.2)), line: 0 },
    { rings: GEO.baltic1710, col: '#ff4a5e', o: 0.3 * emp * (1 - clamp01((t - T.yani) / 1.2)), line: 0 },
  ];
  const lines: LineSpec[] = [
    { ring: COAST, f: inOut(clamp01((t - T.finland + 0.2) / 2.0)), col: COL.gold, w: 11, glow: true, o: win(t, T.finland - 0.3, T.y21, 0.1, 0.5) },
  ];

  const nys = projLL(c, ...NYS), spb = projLL(c, ...SPB);
  const paperK = clamp01((t - T.sweden + 0.2) / 0.45);
  const paperO = win(t, T.sweden - 0.2, T.russia + 0.3, 0.2, 0.4);
  const seal = (at: number) => clamp01((t - at) / 0.22);
  const barO = win(t, T.y21 - 0.2, T.do, 0.25, 0.35);
  const barF = inOut(clamp01((t - T.y21) / 1.0));
  const tickK = clamp01((t - T.baltic + 0.1) / 0.35);
  const cardO = win(t, T.ab - 0.2, T.yani + 0.2, 0.25, 0.35);
  const strike = clamp01((t - T.nahi + 0.1) / 0.35);
  const crownK = clamp01((t - T.shasak + 0.2) / 0.4);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the treaty of Nystad */}
      <Pin c={c} lon={NYS[0]} lat={NYS[1]} o={win(t, T.sweden - 0.2, T.finland, 0.3, 0.3)} hi="निस्ताद" en="NYSTAD" size={26} side="l" />
      {paperO > 0 && (
        <div style={{ position: 'absolute', left: Math.max(980, nys.x + 60), top: 230, width: 460, height: 330, opacity: paperO, transform: `translateY(${(1 - inOut(paperK)) * 120}px) rotate(${3 - 3 * inOut(paperK)}deg)` }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #f3e6c8, #e3cf9f)', borderRadius: 6, boxShadow: '0 16px 36px rgba(0,0,0,0.65)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 46, color: '#3a2a18' }}>निस्ताद की संधि</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 88, textAlign: 'center', fontFamily: EN, fontWeight: 800, fontSize: 16, letterSpacing: 4, color: '#6b5232' }}>TREATY OF NYSTAD · 10 SEPTEMBER 1721</div>
          {[128, 150, 172, 194].map((y, i) => <div key={y} style={{ position: 'absolute', left: 50, width: 360 - i * 40, top: y, height: 5, borderRadius: 3, background: 'rgba(58,42,24,0.25)' }} />)}
          {[[COL_SE, 120, T.samjhauta], [COL.russia, 340, T.samjhauta + 0.25]].map(([col, x, at]) => {
            const k = seal(at as number);
            return k > 0 ? <div key={x as number} style={{ position: 'absolute', left: (x as number) - 46, top: 220, width: 92, height: 92, borderRadius: 46, background: col as string, border: '4px solid rgba(0,0,0,0.25)', boxShadow: '0 6px 10px rgba(0,0,0,0.4)',
              transform: `scale(${1.8 - 0.8 * inOut(k)})`, opacity: k }}><div style={{ position: 'absolute', inset: 14, borderRadius: 32, border: '3px solid rgba(255,255,255,0.5)' }} /></div> : null;
          })}
        </div>
      )}
      <Words t={t} words={[['1721', T.mein - 0.2], ['में', T.mein], ['स्वीडन', T.sweden], ['आख़िरकार', T.aakhir], ['समझौता', T.samjhauta], ['करता', T.karta], ['है', T.karta + 0.29]]} y={70} size={96} hl={[0, 4]} hlCol={COL.gold} out={T.russia - 0.05} en="1721: SWEDEN FINALLY MAKES PEACE" enAt={T.samjhauta} />

      {/* the coast, Vyborg to Riga */}
      <Pin c={c} lon={24.1} lat={56.95} o={win(t, T.riga - 0.2, T.y21, 0.3, 0.3)} hi="रीगा" en="RIGA" size={28} side="l" />
      <Pin c={c} lon={28.75} lat={60.7} o={win(t, T.finland - 0.2, T.y21, 0.3, 0.3)} hi="वायबॉर्ग" en="VYBORG" size={26} side="r" />
      <Words t={t} words={[['रूस', T.russia], ['को', T.russia + 0.36], ['फ़िनलैंड', T.finland], ['की', T.khadi - 0.08], ['खाड़ी', T.khadi], ['से', T.khadi + 0.32], ['रीगा', T.riga], ['तक', T.tak]]} y={70} size={92} hl={[2, 4, 6]} hlCol={COL.gold} out={T.poora - 0.05} en="RUSSIA GETS THE GULF OF FINLAND" enAt={T.finland} />
      <Words t={t} words={[['पूरा', T.poora], ['किनारा', T.kinara], ['मिल', T.mil], ['जाता', T.jaata], ['है', T.jaata + 0.29]]} y={70} size={110} hl={[1]} hlCol={COL.gold} out={T.y21 - 0.05} en="THE WHOLE COAST, DOWN TO RIGA" enAt={T.kinara} />

      {/* 21 years, and the Baltic at last */}
      {barO > 0 && (
        <div style={{ position: 'absolute', left: 360, right: 360, top: 760, opacity: barO }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 30, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.15)' }} />
          <div style={{ position: 'absolute', left: 0, width: `${barF * 100}%`, top: 30, height: 16, borderRadius: 8, background: `linear-gradient(90deg, ${COL.russia}, #ff6a78)` }} />
          <div style={{ position: 'absolute', left: -20, top: 60, fontFamily: EN, fontWeight: 900, fontSize: 28, color: '#fff' }}>1700</div>
          <div style={{ position: 'absolute', right: -20, top: 60, fontFamily: EN, fontWeight: 900, fontSize: 28, color: barF > 0.98 ? COL.gold : 'rgba(255,255,255,0.5)' }}>1721</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: -64, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 58, color: '#fff', textShadow: '0 4px 12px #000' }}>{Math.round(21 * barF)} साल</div>
          {tickK > 0 && (
            <div style={{ position: 'absolute', right: -150, top: -40, width: 120, height: 120, borderRadius: 60, background: COL.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${back(tickK)})`, boxShadow: '0 0 30px rgba(255,210,63,0.7)' }}>
              <svg width={70} height={70} viewBox="0 0 70 70"><path d="M12 36 L28 52 L58 18" stroke="#1b1d21" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          )}
        </div>
      )}
      <Words t={t} words={[['21', T.y21], ['साल', T.saal], ['की', T.ladai - 0.14], ['लड़ाई', T.ladai]]} y={70} size={110} hl={[0, 1]} hlCol={COL.russia} out={T.aur - 0.05} en="TWENTY-ONE YEARS OF WAR" enAt={T.ladai} />
      <Words t={t} words={[['और', T.aur], ['आख़िर', T.aakhir2], ['में', T.aakhir2 + 0.38], ['बाल्टिक', T.baltic]]} y={70} size={110} hl={[3]} hlCol={COL.gold} out={T.do - 0.05} en="AND AT LAST, THE BALTIC" enAt={T.baltic} />

      {/* Emperor */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={projLL(c, ...SPB).x} ay={projLL(c, ...SPB).y} tilt={c.tilt} push={0.05} truck={0.8} fx="none"
        grade="contrast(1.05) saturate(0.9) brightness(0.98)"
        layers={[
          { src: PLATE('34'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('35'), x: 860, y: 320, w: 1080, depth: 110 },
        ]} />
      {t > POP0 && t < POP1 + 0.2 && (
        <>
          <Words t={t} words={[['2', T.do], ['महीने', T.mahine], ['बाद', T.baad]]} y={880} size={84} hl={[0, 1]} out={T.peter - 0.05} en="TWO MONTHS LATER" enAt={T.mahine} />
          <Words t={t} words={[['पीटर', T.peter], ['अपने', T.apne], ['लिए', T.liye], ['एक', T.ek], ['नया', T.naya], ['ख़िताब', T.khitab], ['चुनता', T.chunta], ['है', T.chunta + 0.3]]} y={880} size={76} hl={[5]} hlCol={COL.gold} out={T.emperor - 0.08} en="PETER PICKS A NEW TITLE FOR HIMSELF" enAt={T.khitab} />
          <Words t={t} words={[['एम्परर', T.emperor]]} y={820} size={150} hl={[0]} hlCol={COL.gold} out={POP1 - 0.05} en="EMPEROR OF ALL RUSSIA · 2 NOVEMBER 1721" enAt={T.emperor + 0.1} />
        </>
      )}
      <AiTag o={win(t, POP0 + 0.2, POP1, 0.3, 0.3)} text="IMAGE" />

      {/* Tsardom → Empire */}
      {cardO > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', opacity: cardO, transform: `scale(${back(clamp01((t - T.ab + 0.2) / 0.35))})` }}>
          <div style={{ display: 'inline-block', padding: '14px 40px 10px', borderRadius: 12, background: '#fff', boxShadow: '0 12px 30px rgba(0,0,0,0.6)', position: 'relative' }}>
            <div style={{ position: 'relative', display: 'inline-block', fontFamily: HI, fontWeight: 800, fontSize: 56, color: strike > 0.5 && t > T.empire - 0.1 ? '#aaa' : '#222', lineHeight: 1.05 }}>
              रूस का ज़ारडम
              <div style={{ position: 'absolute', left: -10, top: '52%', height: 8, width: `${(100 + 6) * strike}%`, background: COL.russia, borderRadius: 4 }} />
            </div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: '#777' }}>TSARDOM OF RUSSIA</div>
            {emp > 0 && (
              <div style={{ marginTop: 10, opacity: emp, transform: `translateY(${(1 - emp) * 16}px)` }}>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 78, color: COL.russia, lineHeight: 1.05 }}>रूसी साम्राज्य</div>
                <div style={{ fontFamily: EN, fontWeight: 900, fontSize: 18, letterSpacing: 5, color: '#333' }}>RUSSIAN EMPIRE · 1721</div>
              </div>
            )}
          </div>
        </div>
      )}
      <Words t={t} words={[['अब', T.ab], ['रूस', T.russia2], ['सिर्फ़', T.sirf], ['एक', T.sirf + 0.3], ['ज़ारडम', T.tsardom], ['नहीं', T.nahi]]} y={70} size={100} hl={[4]} out={T.ek3 - 0.05} en="RUSSIA IS NO LONGER JUST A TSARDOM" enAt={T.tsardom} />
      <Words t={t} words={[['एक', T.ek3], ['एम्पायर', T.empire], ['है', T.hai]]} y={70} size={120} hl={[1]} hlCol={COL.gold} out={T.yani - 0.05} en="IT IS AN EMPIRE" enAt={T.empire} />

      {/* one ruler, many lands, many peoples */}
      {crownK > 0 && (
        <svg width={160} height={130} viewBox="0 0 160 130" style={{ position: 'absolute', left: spb.x - 80, top: spb.y - 150, opacity: win(t, T.shasak - 0.2, NEVER, 0.2, 0.1), transform: `scale(${back(crownK)})`, filter: 'drop-shadow(0 0 18px rgba(255,210,63,0.7))' }}>
          <path d="M16 104 L8 34 L46 68 L80 16 L114 68 L152 34 L144 104 Z" fill={COL.gold} stroke="#7a5a10" strokeWidth={5} strokeLinejoin="round" />
          <rect x={14} y={104} width={132} height={18} rx={4} fill="#c9a227" stroke="#7a5a10" strokeWidth={4} />
          {[46, 80, 114].map((x) => <circle key={x} cx={x} cy={88} r={8} fill={COL.russia} />)}
        </svg>
      )}
      {LANDS.map(([hi, en, lon, lat], i) => {
        const at = T.desh - 0.15 + i * 0.12;
        const p = projLL(c, lon, lat);
        const k = clamp01((t - at) / 0.3);
        return k > 0 ? (
          <div key={en} style={{ position: 'absolute', left: p.x - 120, top: p.y - 30, width: 240, textAlign: 'center', opacity: k, transform: `scale(${back(k)})` }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: COL.gold, textShadow: '0 3px 10px #000' }}>{hi}</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.8)', textShadow: '0 2px 6px #000' }}>{en}</div>
          </div>
        ) : null;
      })}
      {PEOPLES.map(([hi, en, lon, lat], i) => {
        const at = T.kai2 - 0.1 + i * 0.07;
        const p = projLL(c, lon, lat);
        const k = clamp01((t - at) / 0.3);
        return k > 0 ? (
          <div key={en} style={{ position: 'absolute', left: p.x - 7, top: p.y - 7, opacity: k, transform: `scale(${back(k)})`, transformOrigin: '7px 7px' }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: '#fff', boxShadow: '0 0 10px rgba(255,255,255,0.8)' }} />
            <div style={{ position: 'absolute', left: 20, top: -12, whiteSpace: 'nowrap' }}>
              <div style={{ fontFamily: HI, fontWeight: 700, fontSize: 30, color: '#fff', textShadow: '0 2px 8px #000' }}>{hi}</div>
              <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 10, letterSpacing: 2, color: 'rgba(255,255,255,0.7)', textShadow: '0 2px 6px #000' }}>{en}</div>
            </div>
          </div>
        ) : null;
      })}
      <Words t={t} words={[['यानी', T.yani], ['एक', T.aisa - 0.24], ['ऐसा', T.aisa], ['साम्राज्य', T.samrajya]]} y={70} size={100} hl={[3]} hlCol={COL.gold} out={T.jahan - 0.05} en="AN EMPIRE: A STATE" enAt={T.samrajya} />
      <Words t={t} words={[['जहाँ', T.jahan], ['एक', T.ek5], ['शासक', T.shasak], ['के', T.neeche - 0.17], ['नीचे', T.neeche]]} y={70} size={104} hl={[2]} hlCol={COL.gold} out={T.kai - 0.05} en="WHERE UNDER ONE RULER" enAt={T.shasak} />
      <Words t={t} words={[['कई', T.kai], ['देश', T.desh], ['और', T.aur2], ['कई', T.kai2], ['लोग', T.log], ['रहते', T.rehte], ['हैं', T.rehte + 0.27]]} y={70} size={104} hl={[1, 4]} hlCol={COL.gold} en="LIVE MANY LANDS AND MANY PEOPLES" enAt={T.log} />

      <YearTag v={1721} o={win(t, S29_T0, POP0, 0.01, 0.3) + win(t, POP1 + 0.2, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s28_end.jpg" t={t} t0={S29_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · peoples placed where most of them lived`} />
    </AbsoluteFill>
  );
};
