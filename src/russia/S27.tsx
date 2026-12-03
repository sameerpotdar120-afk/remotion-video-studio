import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';
import { Face } from './S25';

/** Scene 27 (7:44.29–8:06.40): "Par kahani yahin khatm nahi hoti. Turkish darbar mein baithkar Charles Sultan ko Russia ke
 * khilaf bhadkata hai. Aur 1711 mein Turks Peter ki sena ko Prut nadi ke kinare gher lete hain. Is baar Peter khud phanse hue
 * hain. Bachkar nikalne ki keemat hai: Azov. Jo dakshin ka samundar Peter ne itni mehnat se jeeta tha, wo haath se nikal jaata hai."
 * South to the Ottoman lands: Charles, in exile at Bender, whispers to the Sultan in Constantinople; the court fires up, an
 * orange arrow swings north → 1711: the Prut lights; Peter's camp on its bank; the Ottoman blocks close round it in a ring →
 * Peter's portrait inside the ring → the plate pops up: the Ottoman camp, guns aimed across the river at the Russian
 * hill → back out: a price tag swings from the ring, "क़ीमत: अज़ोव" → Azov, won in 1696, turns Ottoman orange. */
export const S27_T0 = 464.29, S27_T1 = 486.4;
export const S27_DUR = S27_T1 - S27_T0;
const NEVER = 1e9;
const T = {
  par: 464.29, kahani: 464.49, yahi: 465.02, khatm: 465.36, nahi: 465.69, turk: 466.49, darbar: 467.07, baithkar: 467.49,
  charles: 468.05, sultan: 468.62, russia: 469.42, khilaf: 469.95, bhadkata: 470.27, aur: 471.0, y1711: 471.49, turks: 472.62,
  peter: 473.2, sena: 473.78, prut: 474.29, nadi: 474.62, kinare: 475.04, gher: 475.38, lete: 475.73, is: 476.36, baar: 476.69,
  peter2: 476.96, khud: 477.47, phanse: 477.76, bachkar: 478.78, nikalne: 479.25, keemat: 479.76, azov: 480.69, jo: 481.51,
  dakshin: 481.71, samundar: 482.22, peter3: 482.65, itni: 483.25, mehnat: 483.67, jeeta: 484.25, wo: 485.11, haath: 485.2,
  nikal: 485.69, jaata: 485.98,
};
const POP0 = 476.3, POP1 = 478.7;
const BEN: [number, number] = [29.48, 46.83], CON: [number, number] = [28.98, 41.01], CAMP: [number, number] = [28.12, 46.62];
const AZOV: [number, number] = [39.42, 47.1];

// prettier-ignore
const KEYS: CK[] = [
  K(464.29, 22.0, 57.5, 7800, 28),    // where scene 26 ended
  K(466.3, 29.5, 45.0, 4800, 31),     // south: Bender and Constantinople
  K(470.6, 29.3, 44.2, 4200, 32),
  K(472.8, 28.6, 46.2, 2300, 35),     // the Prut
  K(475.0, 28.2, 46.62, 900, 41),     // the camp, ringed
  K(476.3, 28.15, 46.62, 700, 43),
  K(478.8, 28.2, 46.62, 900, 41),
  K(480.6, 28.25, 46.62, 1000, 40),
  K(481.4, 33.0, 46.8, 3400, 32),     // across to Azov
  K(484.3, 38.6, 47.2, 1700, 37),
  K(486.4, 38.0, 47.4, 2300, 35),
];

const PRUT = curve([[25.93, 48.29], [26.4, 48.33], [26.8, 48.26], [27.2, 47.85], [27.5, 47.55], [27.8, 47.21], [28.05, 46.85], [28.15, 46.6], [28.2, 46.48], [28.18, 45.9], [28.2, 45.47]], 6);
const WHISPER = curve([BEN, [30.2, 44.5], [29.7, 42.3], CON], 8);
const NORTH = curve([CON, [27.9, 43.0], [27.6, 44.6], [27.9, 45.8], [28.05, 46.45]], 8);
const TO_AZOV = curve([CAMP, [31.5, 47.6], [35.0, 47.8], AZOV], 8);

export const S27: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S27_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);

  const zf = clamp01((c.mpp - 600) / 1500);
  const lose = clamp01((t - T.nikal + 0.2) / 0.8);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.14 + 0.36 * zf, line: 0.85 },
    { rings: GEO.sweden1700, col: '#8a8f96', o: 0.38, line: 0.5 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.18 + 0.4 * zf, line: 0.9 },
    { rings: GEO.crimea1700, col: COL_OT, o: 0.18 + 0.4 * zf, line: 0.6 },
    { rings: AZOV_RING, col: COL.russia, o: 0.7 * win(t, T.jo - 0.3, NEVER, 0.4, 0.1) * (1 - lose), line: 0.9 * (1 - lose) },
    { rings: AZOV_RING, col: COL_OT, o: 0.75 * lose, wipe: { lon: 37.5, lat: 46.0, g: lose, R: 4e5 }, line: 0.9 },
  ];
  const lines: LineSpec[] = [
    { ring: WHISPER, f: inOut(clamp01((t - T.charles) / 0.9)), col: COL_SE, w: 6, dash: '10 12', o: win(t, T.charles - 0.1, T.y1711, 0.2, 0.4) },
    { ring: NORTH, f: inOut(clamp01((t - T.bhadkata + 0.1) / 1.6)), col: COL_OT, w: 15, head: true, glow: true, o: win(t, T.bhadkata - 0.2, T.gher + 0.3, 0.1, 0.5) },
    { ring: PRUT, f: inOut(clamp01((t - T.prut + 0.1) / 0.9)), col: '#7fd3ff', w: 9, glow: true, o: win(t, T.prut - 0.2, POP0, 0.1, 0.3) + 0.5 * win(t, POP1, T.jo, 0.2, 0.4) },
    { ring: TO_AZOV, f: inOut(clamp01((t - T.azov + 0.4) / 1.2)), col: COL.gold, w: 7, dash: '18 12', head: true, o: win(t, T.azov - 0.4, T.samundar, 0.2, 0.5) },
  ];

  const ben = projLL(c, ...BEN), con = projLL(c, ...CON), camp = projLL(c, ...CAMP), az = projLL(c, ...AZOV);
  const ring = clamp01((t - T.gher + 0.25) / 0.9);
  const ringO = win(t, T.sena - 0.2, T.jo + 0.3, 0.3, 0.4);
  const fire = clamp01((t - T.bhadkata) / 0.4);
  const year = yearAt([[S27_T0, 1709], [T.y1711 - 0.1, 1711]], t, 0.6);
  const tagK = clamp01((t - T.keemat + 0.15) / 0.5);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      <Words t={t} words={[['पर', T.par], ['कहानी', T.kahani], ['यहीं', T.yahi], ['ख़त्म', T.khatm], ['नहीं', T.nahi], ['होती', T.nahi + 0.4]]} y={70} size={104} hl={[3, 4]} hlCol={COL.gold} out={T.turk - 0.05} en="BUT THE STORY DOESN'T END THERE" enAt={T.nahi} />

      {/* Charles at the Sultan's court */}
      <Pin c={c} lon={CON[0]} lat={CON[1]} o={win(t, T.turk - 0.3, T.gher, 0.3, 0.3)} hi="कुस्तुंतुनिया" en="CONSTANTINOPLE · THE SULTAN'S COURT" size={30} side="r" col={COL_OT} />
      <Pin c={c} lon={BEN[0]} lat={BEN[1]} o={win(t, T.turk, T.y1711, 0.3, 0.3)} hi="बेंडर" en="BENDER" size={24} side="r" />
      <Face x={ben.x - 120} y={ben.y - 150} r={80} src={IMG('25')} w={1909} l={-834} tp={20} ring={COL_SE} o={win(t, T.charles - 0.25, T.y1711, 0.25, 0.3)} k={clamp01((t - T.charles + 0.25) / 0.4)} />
      {/* the crescent badge: the Sultan */}
      {t > T.sultan - 0.3 && t < T.gher && (
        <svg width={150} height={150} viewBox="0 0 150 150" style={{ position: 'absolute', left: con.x - 75, top: con.y - 200, opacity: win(t, T.sultan - 0.3, T.gher, 0.25, 0.3), transform: `scale(${back(clamp01((t - T.sultan + 0.3) / 0.35)) * (1 + 0.08 * fire * Math.sin(t * 18))})` }}>
          <circle cx={75} cy={75} r={62} fill="rgba(12,14,18,0.85)" stroke={fire > 0 ? COL_OT : '#fff'} strokeWidth={5} />
          <circle cx={70} cy={75} r={32} fill={COL_OT} />
          <circle cx={82} cy={72} r={27} fill="rgba(12,14,18,1)" />
          <path d="M104 62 l4 10 l11 1 l-8 7 l3 11 l-10 -6 l-10 6 l3 -11 l-8 -7 l11 -1 z" fill={COL_OT} />
          {fire > 0 && <circle cx={75} cy={75} r={62 + 40 * ((t * 1.6) % 1)} fill="none" stroke={COL_OT} strokeWidth={4} opacity={1 - ((t * 1.6) % 1)} />}
        </svg>
      )}
      <Words t={t} words={[['तुर्की', T.turk], ['दरबार', T.darbar], ['में', T.darbar + 0.26], ['बैठकर', T.baithkar]]} y={70} size={100} hl={[1]} hlCol={COL_OT} out={T.charles - 0.05} en="SITTING AT THE TURKISH COURT" enAt={T.darbar} />
      <Words t={t} words={[['चार्ल्स', T.charles], ['सुल्तान', T.sultan], ['को', T.sultan + 0.6], ['रूस', T.russia], ['के', T.russia + 0.42], ['ख़िलाफ़', T.khilaf], ['भड़काता', T.bhadkata], ['है', T.bhadkata + 0.49]]} y={70} size={92} hl={[0, 6]} hlCol={COL_OT} out={T.aur - 0.05} en="CHARLES TURNS THE SULTAN AGAINST RUSSIA" enAt={T.bhadkata} />

      {/* 1711: ringed on the Prut */}
      <Words t={t} words={[['1711', T.y1711], ['में', T.y1711 + 0.75], ['तुर्क', T.turks], ['पीटर', T.peter], ['की', T.peter + 0.44], ['सेना', T.sena], ['को', T.sena + 0.31]]} y={70} size={100} hl={[0, 2]} hlCol={COL_OT} out={T.prut - 0.05} en="1711: THE TURKS TRAP PETER'S ARMY" enAt={T.sena} />
      <Words t={t} words={[['प्रुट', T.prut], ['नदी', T.nadi], ['के', T.kinare - 0.15], ['किनारे', T.kinare], ['घेर', T.gher], ['लेते', T.lete], ['हैं', T.lete + 0.27]]} y={70} size={100} hl={[0, 4]} hlCol={COL_OT} out={POP0 + 0.1} en="SURROUNDED ON THE BANK OF THE PRUT" enAt={T.gher} />
      {ringO > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: ringO }}>
          {[[-30, -14], [26, -20], [-20, 22], [30, 18]].map(([dx, dy], i) => (
            <div key={`r${i}`} style={{ position: 'absolute', left: camp.x + dx - 28, top: camp.y + dy - 12, width: 56, height: 24, borderRadius: 3, background: COL.russia, border: '3px solid #fff', boxShadow: '0 4px 10px rgba(0,0,0,0.6)', transform: `scale(${back(clamp01((t - T.sena + 0.2 - i * 0.06) / 0.3))})` }} />
          ))}
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2 + 0.2;
            const r = 470 - 280 * inOut(ring);
            const k = clamp01((t - T.gher + 0.3 - i * 0.03) / 0.3);
            return <div key={`o${i}`} style={{ position: 'absolute', left: camp.x + Math.cos(a) * r * 1.25 - 30, top: camp.y + Math.sin(a) * r * 0.8 - 12, width: 60, height: 24, borderRadius: 3, background: COL_OT, border: '3px solid #fff', boxShadow: '0 4px 10px rgba(0,0,0,0.6)', opacity: k, transform: `rotate(${(a * 180) / Math.PI + 90}deg) scale(${0.5 + 0.5 * k})` }} />;
          })}
          <div style={{ position: 'absolute', left: camp.x - 230 * 1.25 - 20, top: camp.y - 230 * 0.8 - 20, width: 460 * 1.25 + 40, height: 460 * 0.8 + 40, borderRadius: '50%', border: `4px dashed ${COL_OT}`, opacity: 0.8 * clamp01((t - T.lete) / 0.3) }} />
        </div>
      )}
      <Pin c={c} lon={CAMP[0]} lat={CAMP[1]} o={win(t, T.prut, T.gher, 0.3, 0.3)} hi="पीटर की सेना" en="PETER'S ARMY · STĂNILEȘTI" size={26} side="r" col="#ff8b97" />

      {/* Peter himself, trapped: the Ottoman camp */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={camp.x} ay={camp.y} tilt={c.tilt} push={0.06} truck={0.9} fx="dust" fxAmt={0.6}
        grade="contrast(1.05) saturate(0.88) brightness(0.98)"
        layers={[
          { src: PLATE('32'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('33'), x: 900, y: 560, w: 1100, depth: 130 },
        ]}
        title={{ hi: 'प्रुट नदी', en: 'THE PRUT · JULY 1711', x: 90, y: 90, at: POP0 + 0.25, size: 96 }}>
        {/* Peter, on the hill across the river */}
        <Face x={1530} y={250} r={92} src={IMG('19')} w={727} l={-157} tp={-5} ring={COL.russia} o={win(t, T.peter2 - 0.2, NEVER, 0.25, 0.1)} k={clamp01((t - T.peter2 + 0.2) / 0.35)} />
      </Shot>
      {t > POP0 && t < POP1 + 0.2 && (
        <Words t={t} words={[['इस', T.is], ['बार', T.baar], ['पीटर', T.peter2], ['ख़ुद', T.khud], ['फँसे', T.phanse], ['हुए', T.phanse + 0.35], ['हैं', T.phanse + 0.53]]} y={880} size={80} hl={[3, 4]} hlCol={COL.russia} out={POP1 - 0.05} en="THIS TIME PETER HIMSELF IS TRAPPED" enAt={T.phanse} />
      )}
      <AiTag o={win(t, POP0 + 0.2, POP1, 0.3, 0.3)} text="IMAGE" />

      {/* the price: Azov */}
      {tagK > 0 && (
        <div style={{ position: 'absolute', left: camp.x + 40, top: camp.y - 40, opacity: win(t, T.keemat - 0.15, T.jo - 0.1, 0.15, 0.3), transformOrigin: '0 0', transform: `rotate(${-14 + 22 * Math.sin((t - T.keemat) * 5) * Math.exp(-(t - T.keemat) * 1.6)}deg) scale(${back(tagK)})` }}>
          <svg width={60} height={60} style={{ position: 'absolute', left: -10, top: -10 }}><path d="M10 10 L48 46" stroke="#d9d2c0" strokeWidth={3} /></svg>
          <div style={{ position: 'absolute', left: 40, top: 36, padding: '10px 30px 8px 46px', background: '#f4efe4', borderRadius: '10px 10px 10px 10px', clipPath: 'polygon(28px 0, 100% 0, 100% 100%, 28px 100%, 0 50%)', boxShadow: '0 10px 24px rgba(0,0,0,0.6)', whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: HI, fontWeight: 700, fontSize: 28, color: '#555', lineHeight: 1 }}>क़ीमत</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 64, color: COL.russia, lineHeight: 1.1, opacity: clamp01((t - T.azov) / 0.2) }}>अज़ोव</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: '#555', opacity: clamp01((t - T.azov) / 0.2) }}>THE PRICE: AZOV</div>
          </div>
        </div>
      )}
      <Words t={t} words={[['बचकर', T.bachkar], ['निकलने', T.nikalne], ['की', T.keemat - 0.13], ['क़ीमत', T.keemat], ['है', T.keemat + 0.35], ['अज़ोव', T.azov]]} y={70} size={100} hl={[3, 5]} hlCol={COL.russia} out={T.jo - 0.05} en="THE PRICE OF GETTING OUT: AZOV" enAt={T.azov} />

      {/* Azov goes back */}
      <Pin c={c} lon={AZOV[0]} lat={AZOV[1]} o={win(t, T.jo - 0.2, NEVER, 0.3, 0.1)} hi="अज़ोव" en={t < T.nikal ? 'AZOV · WON 1696' : 'AZOV · LOST 1711'} size={30} side="l" col={t < T.nikal ? '#ff8b97' : COL_OT} />
      {t > T.nikal - 0.1 && [0, 1, 2].map((k) => {
        const u = clamp01((t - T.nikal + 0.1 - k * 0.18) / 0.9);
        return u > 0 && u < 1 ? <div key={k} style={{ position: 'absolute', left: az.x - 30 - 150 * u, top: az.y - 30 - 100 * u, width: 60 + 300 * u, height: 60 + 200 * u, borderRadius: '50%', border: `${6 - 4 * u}px solid ${COL_OT}`, opacity: 1 - u }} /> : null;
      })}
      <Words t={t} words={[['जो', T.jo], ['दक्षिण', T.dakshin], ['का', T.dakshin + 0.34], ['समंदर', T.samundar], ['पीटर', T.peter3], ['ने', T.peter3 + 0.42], ['इतनी', T.itni], ['मेहनत', T.mehnat], ['से', T.jeeta - 0.16], ['जीता', T.jeeta], ['था', T.jeeta + 0.26]]} y={70} size={84} hl={[3, 7]} hlCol={COL.gold} out={T.wo - 0.05} en="THE SOUTHERN SEA PETER HAD WORKED SO HARD TO WIN" enAt={T.mehnat} />
      <Words t={t} words={[['वो', T.wo], ['हाथ', T.haath], ['से', T.haath + 0.33], ['निकल', T.nikal], ['जाता', T.jaata], ['है', T.jaata + 0.3]]} y={70} size={110} hl={[3]} hlCol={COL_OT} en="SLIPS OUT OF HIS HANDS" enAt={T.nikal} />

      <YearTag v={year} o={win(t, S27_T0, POP0, 0.01, 0.3) + win(t, POP1 + 0.2, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s26_end.jpg" t={t} t0={S27_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · army blocks schematic`} />
    </AbsoluteFill>
  );
};
